import { View, Text, StyleSheet, FlatList, Pressable, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";

import ScreenshotCard from "../../src/components/list/ScreenshotCard";
import { useFolders } from "../../src/store/folders";
import { useScreenshots } from "../../src/store/screenshots";
import { useFavorites } from "../../src/store/favorites";
import { useTranslation } from "../../src/i18n/useTranslation";
import type { CategoryKey, ScreenshotItem } from "../../src/data/mockScreenshots";

function isCategoryKey(value: string): value is CategoryKey {
    return (
        value === "shopping" ||
        value === "messages" ||
        value === "ideas" ||
        value === "documents" ||
        value === "other" ||
        value === "new"
    );
}

export default function FolderDetailScreen() {
    const router = useRouter();
    const { t } = useTranslation();

    const params = useLocalSearchParams<{ name?: string }>();
    const routeNameRaw = typeof params.name === "string" ? params.name : "all";

    const { findCustomFolderByTitle, removeFolder } = useFolders();
    const { screenshots } = useScreenshots();

    const { favorites, addFavorite, removeFavorite } = useFavorites();
    const favoriteIdSet = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);

    const raw = decodeURIComponent(routeNameRaw).trim();
    const rawLower = raw.toLowerCase();
    const isAll = rawLower === "all";

    const customFolder = useMemo(() => {
        if (isAll) return undefined;
        if (isCategoryKey(rawLower)) return undefined;
        return findCustomFolderByTitle(raw);
    }, [findCustomFolderByTitle, isAll, raw, rawLower]);

    const headerTitle = useMemo(() => {
        if (isAll) return t("categories.all");
        if (isCategoryKey(rawLower)) return t(`categories.${rawLower}`);
        if (customFolder) return customFolder.title;
        return raw;
    }, [customFolder, isAll, raw, rawLower, t]);

    const items = useMemo(() => {
        if (isAll) return screenshots;

        if (isCategoryKey(rawLower)) {
            return screenshots.filter((s) => s.categoryKey === rawLower);
        }

        if (customFolder) {
            const map = new Map(screenshots.map((s) => [s.id, s] as const));
            return customFolder.screenshotIds.map((id) => map.get(id)).filter(Boolean) as ScreenshotItem[];
        }

        return [];
    }, [customFolder, isAll, rawLower, screenshots]);

    const toggleFavorite = (id: string) => {
        if (favoriteIdSet.has(id)) {
            removeFavorite(id);
            return;
        }

        const item = screenshots.find((s) => s.id === id);
        if (item) addFavorite(item);
    };

    const handleDelete = () => {
        if (!customFolder) return;

        Alert.alert(t("folders.deleteFolderTitle"), t("folders.deleteFolderConfirm", { title: customFolder.title }), [
            { text: t("common.cancel"), style: "cancel" },
            {
                text: t("common.delete"),
                style: "destructive",
                onPress: () => {
                    removeFolder(customFolder.id);
                    router.back();
                },
            },
        ]);
    };

    return (
        <View style={styles.container}>
            <View style={styles.headerRow}>
                <Pressable onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </Pressable>

                <Text style={styles.headerTitle}>{headerTitle}</Text>

                <View style={{ width: 24 }} />
            </View>

            {customFolder && (
                <Pressable style={styles.deleteButton} onPress={handleDelete}>
                    <Ionicons name="trash-outline" size={18} color="#fff" />
                    <Text style={styles.deleteText}>{t("folders.deleteFolderButton")}</Text>
                </Pressable>
            )}

            {items.length === 0 ? (
                <Text style={styles.empty}>{t("folders.empty")}</Text>
            ) : (
                <FlatList
                    data={items}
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
                        />
                    )}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 80 }}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#fff", padding: 16, paddingTop: 55 },

    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12,
    },
    headerTitle: { fontSize: 18, fontWeight: "600" },

    deleteButton: {
        height: 44,
        backgroundColor: "#E74C3C",
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: 6,
        marginBottom: 12,
    },
    deleteText: { color: "#fff", fontWeight: "600" },

    empty: { textAlign: "center", color: "#888", marginTop: 20 },
});