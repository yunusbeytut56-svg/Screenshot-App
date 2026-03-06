import { View, Text, StyleSheet, Switch, Pressable, Alert, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { useLanguage } from "../../src/i18n/LanguageProvider";
import { useTranslation } from "../../src/i18n/useTranslation";
import { useAppSettings } from "../../src/store/appSettings";
import { useScreenshotScanner } from "../../src/hooks/useScreenshotScanner";

import { useScreenshots } from "../../src/store/screenshots";
import { useFavorites } from "../../src/store/favorites";
import { useFolders } from "../../src/store/folders";
import { usePending } from "../../src/store/pending";

type IntervalOption = { label: string; value: number };

export default function SettingsScreen() {
    const router = useRouter();
    const { t } = useTranslation();
    const { language, setLanguage } = useLanguage();

    const { settings, setAutoScanEnabled, setScanIntervalSec, setNotificationsEnabled, setNotifyOnNewScreenshots } =
        useAppSettings();

    const { scanNow } = useScreenshotScanner();

    // NEW: clear actions
    const { clearScreenshots } = useScreenshots();
    const { clearFavorites } = useFavorites();
    const { clearFolders } = useFolders();
    const { clearPending, setLastScanTime } = usePending();

    const [languageModalVisible, setLanguageModalVisible] = useState(false);
    const [intervalModalVisible, setIntervalModalVisible] = useState(false);

    // Buradaki seçenekleri appSettings store'un desteklediği değerlere göre tut.
    // (Senin store tipin 15|30|60 olabilir; o yüzden ekstra değer eklemedim.)
    const intervalOptions: IntervalOption[] = useMemo(
        () => [
            { label: "15 sn", value: 15 },
            { label: "30 sn", value: 30 },
            { label: "60 sn", value: 60 },
        ],
        []
    );

    const currentIntervalLabel =
        intervalOptions.find((o) => o.value === settings.scanIntervalSec)?.label ?? `${settings.scanIntervalSec} sn`;

    const handleManualScan = async () => {
        const res = await scanNow();
        Alert.alert("Tarama", res.added > 0 ? `${res.added} yeni screenshot bulundu.` : "Yeni screenshot bulunamadı.");
    };

    const handleClearData = () => {
        Alert.alert(
            "Verileri temizle",
            "Uygulamadaki tüm screenshotlar, favoriler, klasörler ve pending verileri silinecek. Emin misin?",
            [
                { text: t("common.cancel"), style: "cancel" },
                {
                    text: "Sil",
                    style: "destructive",
                    onPress: async () => {
                        // 1) UI state'i anında boşalt
                        clearScreenshots();
                        clearFavorites();
                        clearFolders();
                        clearPending();
                        setLastScanTime(0);

                        // 2) AsyncStorage temizle (app data)
                        await AsyncStorage.multiRemove(["screenshots:v1", "favorites:v1", "folders:v1", "pending:v1"]);

                        Alert.alert("Tamam", "Veriler temizlendi.");
                    },
                },
            ]
        );
    };

    return (
        <View style={styles.container}>
            <Text style={styles.header}>{t("settings.title")}</Text>

            {/* Bildirim Ayarları */}
            <Text style={styles.sectionTitle}>Bildirimler</Text>

            {/* Kritik fix: Switch satırının tamamı basılabilir ve Switch pointerEvents=none */}
            <Pressable style={styles.switchItem} onPress={() => setNotificationsEnabled(!settings.notificationsEnabled)}>
                <Text style={styles.itemText}>Bildirimleri Aç</Text>
                <View pointerEvents="none">
                    <Switch value={settings.notificationsEnabled} />
                </View>
            </Pressable>

            <Pressable
                style={[styles.switchItem, !settings.notificationsEnabled && styles.disabledItem]}
                disabled={!settings.notificationsEnabled}
                onPress={() => {
                    if (!settings.notificationsEnabled) return;
                    setNotifyOnNewScreenshots(!settings.notifyOnNewScreenshots);
                }}
            >
                <Text style={[styles.itemText, !settings.notificationsEnabled && styles.disabledText]}>
                    Yeni screenshot bulunduğunda bildir
                </Text>
                <View pointerEvents="none">
                    <Switch value={settings.notifyOnNewScreenshots} disabled={!settings.notificationsEnabled} />
                </View>
            </Pressable>

            {/* Tarama */}
            <Text style={styles.sectionTitle}>Tarama</Text>

            <Pressable style={styles.switchItem} onPress={() => setAutoScanEnabled(!settings.autoScanEnabled)}>
                <Text style={styles.itemText}>Otomatik Tarama</Text>
                <View pointerEvents="none">
                    <Switch value={settings.autoScanEnabled} />
                </View>
            </Pressable>

            <Pressable
                style={[styles.item, !settings.autoScanEnabled && styles.disabledItem]}
                onPress={() => setIntervalModalVisible(true)}
                disabled={!settings.autoScanEnabled}
            >
                <View>
                    <Text style={[styles.itemText, !settings.autoScanEnabled && styles.disabledText]}>Tarama Sıklığı</Text>
                    <Text style={styles.subText}>{currentIntervalLabel}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#888" />
            </Pressable>

            {!settings.autoScanEnabled && (
                <Pressable style={styles.primaryBtn} onPress={() => void handleManualScan()}>
                    <Ionicons name="scan-outline" size={18} color="#fff" />
                    <Text style={styles.primaryBtnText}>Şimdi Tara</Text>
                </Pressable>
            )}

            {/* Dil */}
            <Text style={styles.sectionTitle}>{t("settings.generalSection")}</Text>

            <Pressable style={styles.item} onPress={() => setLanguageModalVisible(true)}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Text style={styles.itemText}>{t("settings.language")}</Text>
                    <Text style={styles.languageHint}>
                        {language === "tr" ? t("settings.turkish") : t("settings.english")}
                    </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#888" />
            </Pressable>

            {/* Destek */}
            <Text style={styles.sectionTitle}>{t("settings.supportSection")}</Text>

            <Pressable style={styles.item} onPress={() => router.push("/settings/feedback")}>
                <Text style={styles.itemText}>{t("settings.feedback")}</Text>
                <Ionicons name="chevron-forward" size={18} color="#888" />
            </Pressable>

            <Pressable style={styles.item} onPress={() => router.push("/settings/privacy")}>
                <Text style={styles.itemText}>{t("settings.privacyPolicy")}</Text>
                <Ionicons name="chevron-forward" size={18} color="#888" />
            </Pressable>

            {/* Depolama */}
            <Text style={styles.sectionTitle}>Depolama</Text>

            <Pressable style={[styles.item, styles.dangerItem]} onPress={handleClearData}>
                <Text style={[styles.itemText, styles.dangerText]}>Verileri temizle</Text>
                <Ionicons name="trash-outline" size={18} color="#B42318" />
            </Pressable>

            {/* Interval modal */}
            <Modal
                transparent
                animationType="slide"
                visible={intervalModalVisible}
                onRequestClose={() => setIntervalModalVisible(false)}
            >
                <Pressable style={styles.overlay} onPress={() => setIntervalModalVisible(false)}>
                    <View style={styles.bottomSheet}>
                        <Text style={styles.modalTitle}>Tarama Sıklığı</Text>

                        {intervalOptions.map((opt) => (
                            <Pressable
                                key={opt.value}
                                style={styles.languageItem}
                                onPress={() => {
                                    setScanIntervalSec(opt.value as any);
                                    setIntervalModalVisible(false);
                                }}
                            >
                                <Text style={styles.itemText}>{opt.label}</Text>
                                {settings.scanIntervalSec === opt.value && (
                                    <Ionicons name="checkmark" size={18} color="#E74C3C" />
                                )}
                            </Pressable>
                        ))}
                    </View>
                </Pressable>
            </Modal>

            {/* Language modal */}
            <Modal
                transparent
                animationType="slide"
                visible={languageModalVisible}
                onRequestClose={() => setLanguageModalVisible(false)}
            >
                <Pressable style={styles.overlay} onPress={() => setLanguageModalVisible(false)}>
                    <View style={styles.bottomSheet}>
                        <Text style={styles.modalTitle}>{t("settings.chooseLanguage")}</Text>

                        <Pressable
                            style={styles.languageItem}
                            onPress={() => {
                                setLanguage("tr");
                                setLanguageModalVisible(false);
                            }}
                        >
                            <Text style={styles.itemText}>{t("settings.turkish")}</Text>
                            {language === "tr" && <Ionicons name="checkmark" size={18} color="#E74C3C" />}
                        </Pressable>

                        <Pressable
                            style={styles.languageItem}
                            onPress={() => {
                                setLanguage("en");
                                setLanguageModalVisible(false);
                            }}
                        >
                            <Text style={styles.itemText}>{t("settings.english")}</Text>
                            {language === "en" && <Ionicons name="checkmark" size={18} color="#E74C3C" />}
                        </Pressable>
                    </View>
                </Pressable>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#fff", padding: 16, paddingTop: 55 },
    header: { fontSize: 20, fontWeight: "600", textAlign: "center", marginBottom: 12 },
    sectionTitle: { marginTop: 14, marginBottom: 8, fontSize: 14, fontWeight: "600", color: "#555" },

    item: {
        minHeight: 52,
        backgroundColor: "#F7F8FA",
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 8,
    },
    switchItem: {
        height: 52,
        backgroundColor: "#F7F8FA",
        borderRadius: 12,
        paddingHorizontal: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 8,
    },

    itemText: { fontSize: 15, color: "#333", fontWeight: "500" },
    subText: { fontSize: 12, color: "#888", marginTop: 2 },

    disabledItem: { opacity: 0.55 },
    disabledText: { color: "#666" },

    languageHint: { fontSize: 12, color: "#888", marginTop: 2 },

    primaryBtn: {
        height: 46,
        borderRadius: 12,
        backgroundColor: "#2F80ED",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: 8,
        marginTop: 6,
        marginBottom: 8,
    },
    primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },

    dangerItem: { backgroundColor: "#FFF1F1", borderWidth: 1, borderColor: "#FEE4E2" },
    dangerText: { color: "#B42318", fontWeight: "700" },

    overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
    bottomSheet: { backgroundColor: "#fff", padding: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
    modalTitle: { fontSize: 16, fontWeight: "600", marginBottom: 16 },
    languageItem: { height: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});