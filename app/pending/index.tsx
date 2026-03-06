import { View, Text, StyleSheet, FlatList, Pressable, Alert } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import ScreenshotCard from "../../src/components/list/ScreenshotCard";
import { usePending } from "../../src/store/pending";
import { useScreenshots } from "../../src/store/screenshots";
import { useTranslation } from "../../src/i18n/useTranslation";

export default function PendingScreen() {
    const router = useRouter();
    const { t } = useTranslation();

    const { pending, clearPending, removePending } = usePending();
    const { addScreenshot } = useScreenshots();

    const addAllToMain = () => {
        if (pending.length === 0) return;

        pending.forEach((item) => addScreenshot(item));
        clearPending();

        Alert.alert(t("pending.completedTitle"), t("pending.completedMessage"));
        router.back();
    };

    return (
        <View style={styles.container}>
            <View style={styles.headerRow}>
                <Pressable onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </Pressable>
                <Text style={styles.headerTitle}>{t("pending.title")}</Text>
                <View style={{ width: 24 }} />
            </View>

            <Pressable style={styles.addAllBtn} onPress={addAllToMain}>
                <Text style={styles.addAllText}>{t("pending.addAll")}</Text>
            </Pressable>

            {pending.length === 0 ? (
                <Text style={styles.empty}>{t("pending.empty")}</Text>
            ) : (
                <FlatList
                    data={pending}
                    numColumns={2}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <View style={{ flex: 1 }}>
                            <ScreenshotCard
                                id={item.id}
                                image={item.image}
                                categoryKey={item.categoryKey}
                                title={item.title}
                                showFavoriteButton={false}
                            />

                            <Pressable
                                style={styles.addOneBtn}
                                onPress={() => {
                                    addScreenshot(item);
                                    removePending(item.id);
                                }}
                            >
                                <Text style={styles.addOneText}>{t("pending.addToMain")}</Text>
                            </Pressable>
                        </View>
                    )}
                    contentContainerStyle={{ paddingBottom: 80 }}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, paddingTop: 55, backgroundColor: "#fff" },

    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12,
    },
    headerTitle: { fontSize: 18, fontWeight: "600" },

    addAllBtn: {
        height: 44,
        borderRadius: 12,
        backgroundColor: "#2F80ED",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 12,
    },
    addAllText: { color: "#fff", fontWeight: "700" },

    empty: { textAlign: "center", marginTop: 20, color: "#888" },

    addOneBtn: {
        height: 36,
        marginHorizontal: 4,
        marginTop: 6,
        marginBottom: 10,
        borderRadius: 10,
        backgroundColor: "#111",
        alignItems: "center",
        justifyContent: "center",
    },
    addOneText: { color: "#fff", fontWeight: "700", fontSize: 12 },
});