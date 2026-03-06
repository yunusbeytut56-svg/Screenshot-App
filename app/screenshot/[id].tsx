import { View, Text, StyleSheet, Image, Pressable, Modal, TextInput, Alert, Share } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState, useEffect } from "react";

import { useFavorites } from "../../src/store/favorites";
import { useScreenshots } from "../../src/store/screenshots";
import { useFolders } from "../../src/store/folders";
import { usePending } from "../../src/store/pending";
import { useTranslation } from "../../src/i18n/useTranslation";
import { useUndo } from "../../src/store/undo";

export default function ScreenshotDetail() {
    const { id, openNote } = useLocalSearchParams();
    const screenshotId = String(id);

    const router = useRouter();
    const { t } = useTranslation();
    const { showUndo } = useUndo();

    const [tempNote, setTempNote] = useState("");
    const [noteModalVisible, setNoteModalVisible] = useState(false);
    const [folderModalVisible, setFolderModalVisible] = useState(false);

    const { addFavorite, removeFavorite, isFavorite } = useFavorites();
    const { findScreenshot, updateScreenshotNote, removeScreenshot, addScreenshot } = useScreenshots();
    const { pending, removePending, addPending } = usePending();
    const {
        removeScreenshotFromAllFolders,
        customFolders,
        addScreenshotToFolder,
        removeScreenshotFromFolder,
        isScreenshotInFolder,
    } = useFolders();

    const item = useMemo(() => findScreenshot(screenshotId), [screenshotId, findScreenshot]);
    const favoriteActive = isFavorite(screenshotId);

    useEffect(() => {
        setTempNote(item?.note ?? "");
    }, [item?.note]);

    // NEW: query param ile otomatik note modal aç
    useEffect(() => {
        if (String(openNote) === "1") {
            // item gelmişse aç
            setTimeout(() => {
                setTempNote(item?.note ?? "");
                setNoteModalVisible(true);
            }, 0);
        }
        // sadece ilk mount'ta çalışsın:
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const openNoteModal = () => {
        setTempNote(item?.note ?? "");
        setNoteModalVisible(true);
    };

    const saveNote = () => {
        updateScreenshotNote(screenshotId, tempNote.trim());
        setNoteModalVisible(false);
    };

    const toggleFavorite = () => {
        if (!item) return;
        favoriteActive ? removeFavorite(item.id) : addFavorite(item);
    };

    const categoryLabel = item ? t(`categories.${item.categoryKey}`) : t("categories.shopping");
    const shareText = item ? `${item.title} - ${categoryLabel}` : "Screenshot";
    const shareUrl = item?.image ?? `https://picsum.photos/500/700?${id}`;

    const handleSystemShare = async () => {
        try {
            await Share.share({
                message: `${shareText}\n${shareUrl}`,
                url: shareUrl,
            });
        } catch {
            Alert.alert(t("screenshotDetail.shareErrorTitle"), t("screenshotDetail.shareErrorMessage"));
        }
    };

    const toggleInFolder = (folderId: string) => {
        const exists = isScreenshotInFolder(folderId, screenshotId);
        if (exists) removeScreenshotFromFolder(folderId, screenshotId);
        else addScreenshotToFolder(folderId, screenshotId);
    };

    const openFolderModal = () => {
        if (!item) return;
        setFolderModalVisible(true);
    };

    const handleDelete = () => {
        if (!item) return;

        Alert.alert(t("common.delete"), `"${item.title}" ${t("common.delete")} ?`, [
            { text: t("common.cancel"), style: "cancel" },
            {
                text: t("common.delete"),
                style: "destructive",
                onPress: () => {
                    // undo snapshot
                    const snapItem = item;
                    const wasFav = isFavorite(item.id);
                    const folderIds = customFolders.filter((f) => f.screenshotIds.includes(item.id)).map((f) => f.id);
                    const wasPending = pending.some((p) => p.id === item.id);

                    // delete
                    removeScreenshot(item.id);
                    if (wasFav) removeFavorite(item.id);
                    removePending(item.id);
                    removeScreenshotFromAllFolders(item.id);

                    // undo
                    showUndo({
                        message: "Silindi",
                        durationMs: 4500,
                        onUndo: () => {
                            addScreenshot(snapItem);
                            if (wasFav) addFavorite(snapItem);
                            folderIds.forEach((fid) => addScreenshotToFolder(fid, snapItem.id));
                            if (wasPending) addPending(snapItem);
                        },
                    });

                    router.back();
                },
            },
        ]);
    };

    return (
        <View style={styles.container}>
            <View style={styles.topBar}>
                <Pressable onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="chevron-back" size={22} color="#111" />
                </Pressable>
                <Text style={styles.title}>{t("screenshotDetail.title")}</Text>
                <View style={{ width: 30 }} />
            </View>

            <View style={styles.card}>
                <Image source={{ uri: item?.image ?? `https://picsum.photos/500/700?${id}` }} style={styles.image} />
                <Text style={styles.cardTitle}>{item?.title ?? "Detail"}</Text>
            </View>

            <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>{t("screenshotDetail.category")}:</Text>
                <View style={styles.metaChip}>
                    <Text style={styles.metaChipText}>{categoryLabel}</Text>
                </View>
            </View>

            {!!item?.note?.length && (
                <View style={styles.noteBox}>
                    <Ionicons name="document-text-outline" size={16} color="#2F80ED" />
                    <Text style={styles.noteText}>{item.note}</Text>
                </View>
            )}

            <View style={styles.buttonRow}>
                <Pressable style={[styles.actionBtn, styles.primary]} onPress={openNoteModal}>
                    <Ionicons name="document-text-outline" size={18} color="#fff" />
                    <Text style={styles.btnText}>{t("screenshotDetail.viewTextOrAddNote")}</Text>
                </Pressable>
            </View>

            <View style={styles.buttonRow}>
                <Pressable style={[styles.actionBtn, styles.primary]} onPress={handleSystemShare}>
                    <Ionicons name="share-social-outline" size={18} color="#fff" />
                    <Text style={styles.btnText}>{t("screenshotDetail.share")}</Text>
                </Pressable>
                <Pressable style={[styles.actionBtn, styles.red]} onPress={toggleFavorite}>
                    <Ionicons name={favoriteActive ? "heart" : "heart-outline"} size={18} color="#fff" />
                    <Text style={styles.btnText}>
                        {favoriteActive ? t("screenshotDetail.removeFromFavorites") : t("screenshotDetail.addToFavorites")}
                    </Text>
                </Pressable>
            </View>

            <View style={styles.buttonRow}>
                <Pressable style={[styles.actionBtn, styles.dark]} onPress={openFolderModal} disabled={!item}>
                    <Ionicons name="folder-outline" size={18} color="#fff" />
                    <Text style={styles.btnText}>Add to folder</Text>
                </Pressable>
            </View>

            <View style={styles.buttonRow}>
                <Pressable style={[styles.actionBtn, styles.red]} onPress={handleDelete} disabled={!item}>
                    <Ionicons name="trash-outline" size={18} color="#fff" />
                    <Text style={styles.btnText}>{t("common.delete")}</Text>
                </Pressable>
            </View>

            {/* Note Modal */}
            <Modal
                visible={noteModalVisible}
                transparent
                animationType="fade"
                presentationStyle="overFullScreen"
                statusBarTranslucent
                onRequestClose={() => setNoteModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>{t("screenshotDetail.noteTitle")}</Text>
                        <TextInput
                            style={styles.modalInput}
                            placeholder={t("screenshotDetail.notePlaceholder")}
                            multiline
                            value={tempNote}
                            onChangeText={setTempNote}
                        />
                        <View style={styles.modalActions}>
                            <Pressable style={[styles.modalBtn, styles.cancel]} onPress={() => setNoteModalVisible(false)}>
                                <Text style={styles.modalBtnText}>{t("common.cancel")}</Text>
                            </Pressable>
                            <Pressable style={[styles.modalBtn, styles.save]} onPress={saveNote}>
                                <Text style={[styles.modalBtnText, { color: "#fff" }]}>{t("common.save")}</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Folder Modal */}
            <Modal
                visible={folderModalVisible}
                transparent
                animationType="fade"
                presentationStyle="overFullScreen"
                statusBarTranslucent
                onRequestClose={() => setFolderModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>Select folder</Text>

                        {customFolders.length === 0 ? (
                            <Text style={{ color: "#666", marginBottom: 10 }}>
                                No custom folders yet. Create one from the Folders tab.
                            </Text>
                        ) : (
                            <View style={{ gap: 10 }}>
                                {customFolders.map((f) => {
                                    const checked = isScreenshotInFolder(f.id, screenshotId);
                                    return (
                                        <Pressable
                                            key={f.id}
                                            onPress={() => toggleInFolder(f.id)}
                                            style={[
                                                styles.folderRow,
                                                checked ? styles.folderRowChecked : styles.folderRowUnchecked,
                                            ]}
                                        >
                                            <Text style={styles.folderRowText}>{f.title}</Text>
                                            <Ionicons
                                                name={checked ? "checkmark-circle" : "ellipse-outline"}
                                                size={22}
                                                color={checked ? "#2F80ED" : "#9AA0A6"}
                                            />
                                        </Pressable>
                                    );
                                })}
                            </View>
                        )}

                        <View style={styles.modalActions}>
                            <Pressable style={[styles.modalBtn, styles.cancel]} onPress={() => setFolderModalVisible(false)}>
                                <Text style={styles.modalBtnText}>{t("common.close")}</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#fff", padding: 16 },
    topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12, marginTop: 40 },
    backBtn: { width: 30, height: 30, alignItems: "center", justifyContent: "center" },
    title: { fontSize: 16, fontWeight: "600", color: "#111" },

    card: { backgroundColor: "#F7F8FA", borderRadius: 14, padding: 12, marginBottom: 16 },
    image: { width: "100%", height: 210, borderRadius: 10, marginBottom: 12 },
    cardTitle: { fontSize: 16, fontWeight: "600", color: "#1F2937", marginBottom: 6 },

    metaRow: { flexDirection: "row", alignItems: "center", marginBottom: 10, gap: 8 },
    metaLabel: { fontSize: 14, color: "#333", fontWeight: "600" },
    metaChip: { backgroundColor: "#2F80ED", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
    metaChipText: { color: "#fff", fontSize: 12, fontWeight: "600" },

    noteBox: { flexDirection: "row", gap: 6, alignItems: "center", backgroundColor: "#EEF4FF", borderRadius: 10, padding: 10, marginTop: 6 },
    noteText: { color: "#1F2937", fontSize: 13, flex: 1 },

    buttonRow: { flexDirection: "row", gap: 10, marginTop: 10 },
    actionBtn: { flex: 1, height: 44, borderRadius: 12, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
    primary: { backgroundColor: "#2F80ED" },
    red: { backgroundColor: "#E74C3C" },
    dark: { backgroundColor: "#2D2D2D" },
    btnText: { color: "#fff", fontWeight: "600", fontSize: 12 },

    modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", alignItems: "center", justifyContent: "center", padding: 20 },
    modalCard: { width: "100%", backgroundColor: "#fff", borderRadius: 14, padding: 16 },
    modalTitle: { fontSize: 16, fontWeight: "600", marginBottom: 10 },
    modalInput: { height: 100, borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 10, padding: 10, textAlignVertical: "top", marginBottom: 12 },
    modalActions: { flexDirection: "row", gap: 10 },
    modalBtn: { flex: 1, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center", paddingHorizontal: 14, marginTop: 10 },
    cancel: { backgroundColor: "#EDEFF2" },
    save: { backgroundColor: "#2F80ED" },
    modalBtnText: { color: "#111", fontWeight: "600" },

    folderRow: { height: 44, borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    folderRowChecked: { borderColor: "#2F80ED", backgroundColor: "#EEF4FF" },
    folderRowUnchecked: { borderColor: "#E5E7EB", backgroundColor: "#fff" },
    folderRowText: { fontWeight: "600", color: "#111" },
});