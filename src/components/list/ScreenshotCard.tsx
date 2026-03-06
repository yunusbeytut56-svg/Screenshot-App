import React from "react";
import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type ScreenshotCardProps = {
    id: string;
    image: string;
    title: string;
    categoryKey: string;

    onPress?: () => void;

    // NEW
    onLongPress?: () => void;

    // mevcut projende kullanılanlar:
    favoriteActive?: boolean;
    onToggleFavorite?: (id: string) => void;
    showFavoriteButton?: boolean;
};

export default function ScreenshotCard({
    id,
    image,
    title,
    categoryKey,
    onPress,
    onLongPress,
    favoriteActive = false,
    onToggleFavorite,
    showFavoriteButton = true,
}: ScreenshotCardProps) {
    return (
        <Pressable style={styles.card} onPress={onPress} onLongPress={onLongPress} delayLongPress={260}>
            <Image source={{ uri: image }} style={styles.image} />

            <View style={styles.row}>
                <View style={{ flex: 1 }}>
                    <Text style={styles.title} numberOfLines={1}>
                        {title}
                    </Text>
                    <Text style={styles.sub} numberOfLines={1}>
                        {categoryKey}
                    </Text>
                </View>

                {showFavoriteButton && !!onToggleFavorite && (
                    <Pressable
                        onPress={() => onToggleFavorite(id)}
                        hitSlop={10}
                        style={styles.favBtn}
                    >
                        <Ionicons name={favoriteActive ? "heart" : "heart-outline"} size={18} color={favoriteActive ? "#E74C3C" : "#111"} />
                    </Pressable>
                )}
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        flex: 1,
        backgroundColor: "#F7F8FA",
        borderRadius: 14,
        padding: 10,
        margin: 6,
    },
    image: {
        width: "100%",
        height: 130,
        borderRadius: 12,
        marginBottom: 8,
        backgroundColor: "#E5E7EB",
    },
    row: { flexDirection: "row", alignItems: "center", gap: 10 },
    title: { fontWeight: "800", color: "#111", fontSize: 13 },
    sub: { color: "#6B7280", fontSize: 11, marginTop: 2 },
    favBtn: {
        width: 34,
        height: 34,
        borderRadius: 10,
        backgroundColor: "#fff",
        alignItems: "center",
        justifyContent: "center",
    },
});