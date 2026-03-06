import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";

import ScreenshotCard from "../../src/components/list/ScreenshotCard";
import { useFavorites } from "../../src/store/favorites";
import { useTranslation } from "../../src/i18n/useTranslation";

type SizeOption = "small" | "medium" | "large";

export default function FavoritesScreen() {
    const router = useRouter();
    const { t } = useTranslation();

    const { favorites } = useFavorites();

    const [size, setSize] = useState<SizeOption>("small");
    const [sizeModalVisible, setSizeModalVisible] = useState(false);

    const numColumns = useMemo(() => {
        if (size === "small") return 3;
        if (size === "medium") return 2;
        return 1;
    }, [size]);

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.container}>
                <View style={styles.headerRow}>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={24} color="#000" />
                    </TouchableOpacity>

                    <Text style={styles.header}>{t("favorites.title")}</Text>

                    <TouchableOpacity onPress={() => setSizeModalVisible(true)}>
                        <Ionicons name="grid-outline" size={22} color="#000" />
                    </TouchableOpacity>
                </View>

                {favorites.length === 0 ? (
                    <Text style={styles.empty}>{t("favorites.empty")}</Text>
                ) : (
                    <FlatList
                        key={`${size}-${numColumns}`}
                        data={favorites}
                        numColumns={numColumns}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <ScreenshotCard
                                id={item.id}
                                image={item.image}
                                categoryKey={item.categoryKey}
                                title={item.title}
                                size={size}
                                onPress={() => router.push(`/screenshot/${item.id}`)}
                                showFavoriteButton={false}
                            />
                        )}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 80 }}
                        columnWrapperStyle={numColumns > 1 ? { gap: 8 } : undefined}
                    />
                )}

                <Modal
                    visible={sizeModalVisible}
                    transparent
                    animationType="fade"
                    presentationStyle="overFullScreen"
                    statusBarTranslucent
                    onRequestClose={() => setSizeModalVisible(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalCard}>
                            <Text style={styles.modalTitle}>{t("favorites.gridSize")}</Text>

                            {[
                                { key: "small", label: t("favorites.sizeSmall") },
                                { key: "medium", label: t("favorites.sizeMedium") },
                                { key: "large", label: t("favorites.sizeLarge") },
                            ].map((opt) => (
                                <Pressable
                                    key={opt.key}
                                    style={[styles.optionRow, size === opt.key && styles.optionActive]}
                                    onPress={() => {
                                        setSize(opt.key as SizeOption);
                                        setSizeModalVisible(false);
                                    }}
                                >
                                    <Text style={styles.optionText}>{opt.label}</Text>
                                    {size === opt.key && <Ionicons name="checkmark" size={18} color="#2F80ED" />}
                                </Pressable>
                            ))}
                        </View>
                    </View>
                </Modal>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: "#fff" },
    container: { flex: 1, paddingHorizontal: 16, paddingTop: 10 },
    headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
    header: { fontSize: 18, fontWeight: "700" },
    empty: { textAlign: "center", color: "#888", marginTop: 20 },

    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.35)",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
    },
    modalCard: { width: "100%", backgroundColor: "#fff", borderRadius: 14, padding: 16 },
    modalTitle: { fontSize: 16, fontWeight: "700", marginBottom: 10 },
    optionRow: {
        height: 48,
        borderRadius: 12,
        paddingHorizontal: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    optionActive: { backgroundColor: "#EEF4FF" },
    optionText: { fontSize: 14, fontWeight: "600" },
});