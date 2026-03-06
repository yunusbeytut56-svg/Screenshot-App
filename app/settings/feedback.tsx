import { SafeAreaView } from "react-native-safe-area-context";
import { View, Text, StyleSheet, TextInput, Pressable, Alert } from "react-native";
import { useState } from "react";
import { useTranslation } from "../../src/i18n/useTranslation";

export default function FeedbackScreen() {
    const { t } = useTranslation();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.container}>
                <Text style={styles.title}>{t("feedback.title")}</Text>

                <Text style={styles.label}>{t("feedback.fullName")}</Text>
                <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder={t("feedback.fullNamePlaceholder")}
                    style={styles.input}
                />

                <Text style={styles.label}>{t("feedback.email")}</Text>
                <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder={t("feedback.emailPlaceholder")}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={styles.input}
                />

                <Text style={styles.label}>{t("feedback.message")}</Text>
                <TextInput
                    value={message}
                    onChangeText={setMessage}
                    placeholder={t("feedback.messagePlaceholder")}
                    style={[styles.input, styles.textArea]}
                    multiline
                />

                <Pressable
                    style={styles.button}
                    onPress={() => Alert.alert(t("feedback.thanksTitle"), t("feedback.thanksMessage"))}
                >
                    <Text style={styles.buttonText}>{t("feedback.send")}</Text>
                </Pressable>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: "#fff" },
    container: { flex: 1, padding: 16, paddingTop: 55 },
    title: { fontSize: 20, fontWeight: "700", marginBottom: 12, textAlign: "center" },
    label: { fontSize: 13, color: "#666", marginTop: 10, marginBottom: 6 },
    input: {
        height: 44,
        borderRadius: 10,
        backgroundColor: "#F7F8FA",
        paddingHorizontal: 12,
        fontSize: 14,
    },
    textArea: {
        height: 110,
        paddingTop: 10,
        textAlignVertical: "top",
    },
    button: {
        height: 46,
        borderRadius: 12,
        backgroundColor: "#2F80ED",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 16,
    },
    buttonText: { color: "#fff", fontWeight: "600", fontSize: 15 },
});