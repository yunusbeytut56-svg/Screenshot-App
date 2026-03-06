import React, { useEffect } from "react";
import { View, Text, Pressable, StyleSheet, Platform } from "react-native";

type UndoToastProps = {
    visible: boolean;
    message: string;
    durationMs?: number;
    actionLabel?: string;
    onAction: () => void;
    onDismiss: () => void;
};

export default function UndoToast({
    visible,
    message,
    durationMs = 4500,
    actionLabel = "Geri Al",
    onAction,
    onDismiss,
}: UndoToastProps) {
    useEffect(() => {
        if (!visible) return;
        const t = setTimeout(() => onDismiss(), durationMs);
        return () => clearTimeout(t);
    }, [visible, durationMs, onDismiss]);

    if (!visible) return null;

    return (
        <View pointerEvents="box-none" style={styles.root}>
            <View style={styles.toast}>
                <Text style={styles.msg} numberOfLines={2}>
                    {message}
                </Text>

                <Pressable
                    onPress={() => {
                        onAction();
                        onDismiss();
                    }}
                    style={styles.btn}
                >
                    <Text style={styles.btnText}>{actionLabel}</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    root: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: Platform.OS === "ios" ? 28 : 18,
        alignItems: "center",
        paddingHorizontal: 14,
    },
    toast: {
        width: "100%",
        maxWidth: 560,
        backgroundColor: "#111",
        borderRadius: 14,
        paddingVertical: 12,
        paddingHorizontal: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
    },
    msg: { color: "#fff", flex: 1, fontSize: 13, fontWeight: "600" },
    btn: {
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: 10,
        backgroundColor: "rgba(255,255,255,0.12)",
    },
    btnText: { color: "#fff", fontWeight: "800", fontSize: 13 },
});