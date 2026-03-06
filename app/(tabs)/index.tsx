import { View, TextInput, StyleSheet, FlatList, Text, Pressable, Share, Alert } from "react-native";
import { useMemo, useState, useEffect } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import CategoryChip from "../../src/components/ui/CategoryChip";
import ScreenshotCard from "../../src/components/list/ScreenshotCard";
import ItemActionsSheet from "../../src/components/ui/ItemActionsSheet";

import { useScreenshots } from "../../src/store/screenshots";
import { usePending } from "../../src/store/pending";
import { useFavorites } from "../../src/store/favorites";
import { useFolders } from "../../src/store/folders";
import { useTranslation } from "../../src/i18n/useTranslation";
import { useUndo } from "../../src/store/undo";
import type { CategoryKey } from "../../src/data/mockScreenshots";

const HOME_CATEGORY_KEYS: CategoryKey[] = ["shopping", "messages", "ideas", "documents", "other"];

export default function HomeScreen() {
    const router = useRouter();
    const { t } = useTranslation();
    const { showUndo } = useUndo();

    const [query, setQuery] = useState("");
    const [activeCategoryKey, setActiveCategoryKey] = useState<CategoryKey | "all">("all");

    const { screenshots, removeScreenshot, addScreenshot } = useScreenshots();
    const { pending, removePending, addPending } = usePending();
    const { pendingCount } = usePending();

    const { favorites, addFavorite, removeFavorite, isFavorite } = useFavorites();
    const { customFolders, addScreenshotToFolder, removeScreenshotFromAllFolders } = useFolders();

    // actions sheet state
    const [actionsVisible, setActionsVisible] = useState(false);
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const favoriteIdSet = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);

    const selectedItem = useMemo(
        () => (selectedId ? screenshots.find((s) => s.id === selectedId) : undefined),
        [selectedId, screenshots]
    );

    const openActions = (id: string) => {
        setSelectedId(id);
        setActionsVisible(true);
    };

    const closeActions = () => {
        setActionsVisible(false);
        setSelectedId(null);
    };

    const toggleFavorite = (id: string) => {
        if (favoriteIdSet.has(id)) {
            removeFavorite(id);
            return;
        }
        const item = screenshots.find((s) => s.id === id);
        if (item) addFavorite(item);
    };

    const chipData = useMemo(() => {
        const data: Array<{ key: CategoryKey | "all"; label: string; count: number }> = [];

        data.push({ key: "all", label: t("categories.all"), count: screenshots.length });

        for (const key of HOME_CATEGORY_KEYS) {
            const count = screenshots.filter((s) => s.categoryKey === key).length;
            data.push({ key, label: t(`categories.${key}`), count });
        }

        return data;
    }, [screenshots, t]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();

        return screenshots.filter((item) => {
            const matchCategory = activeCategoryKey === "all" || item.categoryKey === activeCategoryKey;

            const matchQuery =
                q.length === 0 || item.title.toLowerCase().includes(q) || item.categoryKey.toLowerCase().includes(q);

            return matchCategory && matchQuery;
        });
    }, [query, activeCategoryKey, screenshots]);

    useEffect(() => {
        // noop - future use
    }, [t]);

    const handleDeleteFromSheet = () => {
        if (!selectedItem) return;

        const item = selectedItem;

        Alert.alert(t("common.delete"), `"${item.title}" ${t("common.delete")} ?`, [
            { text: t("common.cancel"), style: "cancel" },
            {
                text: t("common.delete"),
                style: "destructive",
                onPress: () => {
                    // undo snapshot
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
                            addScreenshot(item);
                            if (wasFav) addFavorite(item);
                            folderIds.forEach((fid) => addScreenshotToFolder(fid, item.id));
                            if (wasPending) addPending(item);
                        },
                    });

                    closeActions();
                },
            },
        ]);
    };

    const handleShareFromSheet = async () => {
        if (!selectedItem) return;
        try {
            await Share.share({
                message: `${selectedItem.title}\n${selectedItem.image}`,
                url: selectedItem.image,
            });
        } catch {
            Alert.alert(t("screenshotDetail.shareErrorTitle"), t("screenshotDetail.shareErrorMessage"));
        } finally {
            closeActions();
        }
    };

    const handleAddNoteFromSheet = () => {
        if (!selectedItem) return;
        // detail'a git + note modal aç
        router.push(`/screenshot/${selectedItem.id}?openNote=1`);
        closeActions();
    };

    return (
        <View style={styles.container}>
            <View style={styles.topSection}>
                <View style={styles.header}>
                    <Ionicons name="search-circle" size={30} color="#2F80ED" />
                    <Text style={styles.headerTitle}>{t("home.appTitle")}</Text>
                </View>

                {pendingCount > 0 && (
                    <Pressable style={styles.pendingCard} onPress={() => router.push("/pending")}>
                        <View style={styles.pendingLeft}>
                            <View style={styles.pendingBadge}>
                                <Text style={styles.pendingBadgeText}>{pendingCount}</Text>
                            </View>
                            <View>
                                <Text style={styles.pendingTitle}>{t("home.newScreenshotsTitle")}</Text>
                                <Text style={styles.pendingSubtitle}>
                                    {t("home.newScreenshotsSubtitle", { count: pendingCount })}
                                </Text>
                            </View>
                        </View>
                        <Text style={styles.pendingAction}>{t("home.edit")}</Text>
                    </Pressable>
                )}

                <View style={styles.searchWrapper}>
                    <TextInput
                        style={styles.searchInput}
                        placeholder={t("common.search")}
                        value={query}
                        onChangeText={setQuery}
                        placeholderTextColor="#8C8C8C"
                    />
                </View>

                <FlatList
                    data={chipData}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(item) => item.key}
                    renderItem={({ item }) => (
                        <CategoryChip
                            label={item.label}
                            count={item.count}
                            active={item.key === activeCategoryKey}
                            onPress={() => setActiveCategoryKey(item.key)}
                        />
                    )}
                    style={styles.chipList}
                />
            </View>

            {filtered.length === 0 ? (
                <Text style={styles.empty}>
                    {screenshots.length === 0 ? t("home.emptyNoScreenshots") : t("home.emptyNoResults")}
                </Text>
            ) : (
                <FlatList
                    data={filtered}
                    numColumns={2}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <ScreenshotCard
                            id={item.id}
                            image={item.image}
                            categoryKey={item.categoryKey}
                            title={item.title}
                            favoriteActive={favoriteIdSet.has(item.id)}
                            onToggleFavorite={toggleFavorite}
                            onPress={() => router.push(`/screenshot/${item.id}`)}
                            onLongPress={() => openActions(item.id)}
                        />
                    )}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                    initialNumToRender={8}
                    windowSize={5}
                    removeClippedSubviews
                />
            )}

            <ItemActionsSheet
                visible={actionsVisible}
                title={selectedItem?.title}
                favoriteActive={selectedItem ? isFavorite(selectedItem.id) : false}
                onClose={closeActions}
                onToggleFavorite={() => {
                    if (selectedItem) toggleFavorite(selectedItem.id);
                    closeActions();
                }}
                onAddNote={handleAddNoteFromSheet}
                onShare={handleShareFromSheet}
                onDelete={handleDeleteFromSheet}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, backgroundColor: "#FFF" },
    topSection: { marginTop: 55, marginBottom: 6 },
    header: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
    headerTitle: { fontSize: 18, fontWeight: "700", color: "#111" },

    pendingCard: {
        height: 62,
        borderRadius: 14,
        backgroundColor: "#EAF2FF",
        paddingHorizontal: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 10,
    },
    pendingLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
    pendingBadge: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: "#2F80ED",
        alignItems: "center",
        justifyContent: "center",
    },
    pendingBadgeText: { color: "#fff", fontWeight: "700" },
    pendingTitle: { fontWeight: "700", color: "#111" },
    pendingSubtitle: { color: "#4B5563", fontSize: 12 },
    pendingAction: { color: "#2F80ED", fontWeight: "700" },

    searchWrapper: { marginBottom: 10 },
    searchInput: {
        height: 44,
        borderRadius: 12,
        backgroundColor: "#F7F8FA",
        paddingHorizontal: 12,
        fontSize: 14,
        color: "#111",
    },
    chipList: { marginBottom: 8 },

    empty: { textAlign: "center", color: "#888", marginTop: 20 },
    listContent: { paddingBottom: 80 },
});