import { View, Text, StyleSheet, Pressable, FlatList, Modal, TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { useRouter } from "expo-router";

import FolderItem from "../../src/components/list/FolderItem";
import { useFolders } from "../../src/store/folders";
import { useScreenshots } from "../../src/store/screenshots";
import { useTranslation } from "../../src/i18n/useTranslation";
import type { CategoryKey } from "../../src/data/mockScreenshots";

type Folder = { id: string; title: string; count: number; isCustom: boolean; routeName: string };

const CATEGORY_KEYS: CategoryKey[] = ["shopping", "messages", "ideas", "documents", "other", "new"];

export default function FoldersScreen() {
    const router = useRouter();
    const { t } = useTranslation();

    const { customFolders, addFolder, removeFolder } = useFolders();
    const { screenshots } = useScreenshots();

    const [modalVisible, setModalVisible] = useState(false);
    const [folderName, setFolderName] = useState("");

    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [selectedFolder, setSelectedFolder] = useState<{ id: string; title: string } | null>(null);

    const autoFolders = useMemo<Folder[]>(() => {
        const counts = new Map<CategoryKey, number>();
        for (const key of CATEGORY_KEYS) counts.set(key, 0);

        screenshots.forEach((s) => {
            counts.set(s.categoryKey, (counts.get(s.categoryKey) ?? 0) + 1);
        });

        return CATEGORY_KEYS.map((key) => ({
            id: `auto-${key}`,
            title: t(`categories.${key}`),
            count: counts.get(key) ?? 0,
            isCustom: false,
            routeName: key,
        }));
    }, [screenshots, t]);

    const folders: Folder[] = useMemo(() => {
        const custom: Folder[] = customFolders.map((f) => ({
            id: f.id,
            title: f.title,
            count: f.screenshotIds.length,
            isCustom: true,
            routeName: f.title,
        }));

        return [...autoFolders, ...custom];
    }, [autoFolders, customFolders]);

    const handleCreateFolder = () => {
        const name = folderName.trim();
        if (!name) return;

        const exists = folders.some((f) => f.title.toLowerCase() === name.toLowerCase());
        if (exists) return;

        addFolder(name);
        setFolderName("");
        setModalVisible(false);
    };

    const openFolder = (routeName: string) => {
        const slug = encodeURIComponent(routeName);
        router.push(`/folders/${slug}`);
    };

    const openDeleteModal = (id: string, title: string) => {
        setSelectedFolder({ id, title });
        setDeleteModalVisible(true);
    };

    const confirmDelete = () => {
        if (selectedFolder) removeFolder(selectedFolder.id);
        setDeleteModalVisible(false);
        setSelectedFolder(null);
    };

    return (
        <View style={styles.container}>
            <Text style={styles.header}>{t("folders.title")}</Text>

            <Pressable style={styles.createButton} onPress={() => setModalVisible(true)}>
                <Ionicons name="add" size={18} color="#fff" />
                <Text style={styles.createButtonText}>{t("folders.createNew")}</Text>
                <Ionicons name="add" size={18} color="#fff" />
            </Pressable>

            <FlatList
                data={folders}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <FolderItem
                        title={item.title}
                        count={item.count}
                        isCustom={item.isCustom}
                        onPress={() => openFolder(item.routeName)}
                        onLongPress={item.isCustom ? () => openDeleteModal(item.id, item.title) : undefined}
                    />
                )}
                contentContainerStyle={{ paddingTop: 8, paddingBottom: 20 }}
                showsVerticalScrollIndicator={false}
            />

            <Pressable style={styles.allItem} onPress={() => openFolder("all")}>
                <Ionicons name="albums-outline" size={22} color="#4F4F4F" />
                <Text style={styles.allText}>{t("folders.all", { count: screenshots.length })}</Text>
            </Pressable>

            {/* Create Folder Modal */}
            <Modal
                visible={modalVisible}
                transparent
                animationType="fade"
                presentationStyle="overFullScreen"
                statusBarTranslucent
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>{t("folders.newFolderTitle")}</Text>
                        <TextInput
                            style={styles.modalInput}
                            placeholder={t("folders.folderNamePlaceholder")}
                            value={folderName}
                            onChangeText={setFolderName}
                        />

                        <View style={styles.modalActions}>
                            <Pressable style={[styles.modalBtn, styles.cancel]} onPress={() => setModalVisible(false)}>
                                <Text style={styles.modalBtnText}>{t("common.cancel")}</Text>
                            </Pressable>
                            <Pressable style={[styles.modalBtn, styles.save]} onPress={handleCreateFolder}>
                                <Text style={[styles.modalBtnText, { color: "#fff" }]}>{t("common.save")}</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Delete Modal */}
            <Modal
                visible={deleteModalVisible}
                transparent
                animationType="fade"
                presentationStyle="overFullScreen"
                statusBarTranslucent
                onRequestClose={() => setDeleteModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.deleteCard}>
                        <Ionicons name="trash-outline" size={28} color="#E74C3C" />
                        <Text style={styles.deleteTitle}>{t("folders.deleteFolderTitle")}</Text>
                        <Text style={styles.deleteDesc}>
                            {t("folders.deleteFolderConfirm", { title: selectedFolder?.title ?? "" })}
                        </Text>

                        <View style={styles.deleteActions}>
                            <Pressable style={[styles.modalBtn, styles.cancel]} onPress={() => setDeleteModalVisible(false)}>
                                <Text style={styles.modalBtnText}>{t("common.cancel")}</Text>
                            </Pressable>
                            <Pressable style={[styles.modalBtn, styles.danger]} onPress={confirmDelete}>
                                <Text style={[styles.modalBtnText, { color: "#fff" }]}>{t("common.delete")}</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#fff", padding: 16, paddingTop: 55 },
    header: { fontSize: 20, fontWeight: "600", textAlign: "center", marginBottom: 16 },

    createButton: {
        height: 44,
        backgroundColor: "#2F80ED",
        borderRadius: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 14,
        marginBottom: 14,
    },
    createButtonText: { color: "#fff", fontWeight: "600", fontSize: 14 },

    allItem: {
        height: 54,
        borderRadius: 12,
        backgroundColor: "#F7F8FA",
        paddingHorizontal: 14,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginTop: 8,
    },
    allText: { fontSize: 16, color: "#333", fontWeight: "500" },

    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.35)",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
    },

    modalCard: { width: "100%", backgroundColor: "#fff", borderRadius: 14, padding: 16 },
    modalTitle: { fontSize: 16, fontWeight: "600", marginBottom: 10 },
    modalInput: {
        height: 44,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 10,
        paddingHorizontal: 10,
        marginBottom: 12,
    },
    modalActions: { flexDirection: "row", gap: 10 },
    modalBtn: { flex: 1, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
    cancel: { backgroundColor: "#EDEFF2" },
    save: { backgroundColor: "#2F80ED" },
    danger: { backgroundColor: "#E74C3C" },
    modalBtnText: { color: "#111", fontWeight: "600" },

    deleteCard: {
        width: "100%",
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 18,
        alignItems: "center",
    },
    deleteTitle: { fontSize: 16, fontWeight: "700", marginTop: 6 },
    deleteDesc: { textAlign: "center", color: "#555", marginTop: 8, marginBottom: 14 },
    deleteActions: { flexDirection: "row", gap: 10, width: "100%" },
});