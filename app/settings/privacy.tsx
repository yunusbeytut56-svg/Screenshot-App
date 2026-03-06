import { SafeAreaView } from "react-native-safe-area-context";
import { ScrollView, Text, StyleSheet } from "react-native";

export default function PrivacyScreen() {
    return (
        <SafeAreaView style={styles.safe}>
            <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
                <Text style={styles.title}>GİZLİLİK POLİTİKASI</Text>
                <Text style={styles.subTitle}>Son Güncelleme: 2026</Text>

                <Text style={styles.section}>1. Genel Bilgilendirme</Text>
                <Text style={styles.text}>
                    Bu Gizlilik Politikası, “Screenshot Avcısı” mobil uygulamasını kullanan kullanıcıların
                    bilgilerinin nasıl işlendiğini açıklar. Uygulamayı kullanarak bu politikayı kabul etmiş sayılırsınız.
                </Text>

                <Text style={styles.section}>2. Toplanan Veriler</Text>
                <Text style={styles.text}>
                    Uygulamamız kullanıcıdan doğrudan kişisel veri talep etmez.{"\n\n"}
                    Ancak uygulama aşağıdaki verilere erişebilir:{"\n"}
                    • Cihaz galerisindeki ekran görüntüleri (yalnızca uygulama içinde görüntüleme amacıyla){"\n"}
                    • Kullanıcı tarafından eklenen notlar ve kategoriler{"\n"}
                    • Uygulama kullanım verileri (çökme raporları, performans verileri){"\n\n"}
                    Bu veriler cihazınızda saklanır ve izniniz olmadan dış sunuculara gönderilmez.
                </Text>

                <Text style={styles.section}>3. Fotoğraflar ve Dosyalar</Text>
                <Text style={styles.text}>
                    Uygulama:{"\n"}
                    • Fotoğrafları sunuculara yüklemez{"\n"}
                    • Fotoğrafları harici olarak paylaşmaz{"\n"}
                    • Fotoğrafları yalnızca cihaz içinde işler{"\n\n"}
                    Kullanıcı fotoğrafları istediği zaman silebilir.
                </Text>

                <Text style={styles.section}>4. Üçüncü Taraf Hizmetleri</Text>
                <Text style={styles.text}>
                    Uygulama aşağıdaki hizmetleri kullanabilir:{"\n"}
                    • Reklam servisleri{"\n"}
                    • Analitik servisleri{"\n"}
                    • Çökme raporlama araçları{"\n\n"}
                    Bu servisler anonim kullanım verileri toplayabilir.
                </Text>

                <Text style={styles.section}>5. Reklamlar</Text>
                <Text style={styles.text}>
                    Ücretsiz sürümde reklamlar gösterilebilir.{"\n"}
                    Reklam sağlayıcıları cihaz bilgisi, yaklaşık konum veya anonim kullanım verileri işleyebilir.{"\n\n"}
                    Premium sürüm satın alan kullanıcılara reklam gösterilmez.
                </Text>

                <Text style={styles.section}>6. Veri Güvenliği</Text>
                <Text style={styles.text}>
                    Kullanıcı verilerinin güvenliği önemlidir.{"\n"}
                    Bu nedenle uygulama:{"\n"}
                    • Verileri cihaz içinde saklar{"\n"}
                    • Harici veri paylaşımı yapmaz{"\n"}
                    • Gereksiz izin talep etmez{"\n\n"}
                    Ancak hiçbir dijital sistem %100 güvenli değildir.
                </Text>

                <Text style={styles.section}>7. Kullanıcı Hakları</Text>
                <Text style={styles.text}>
                    Kullanıcılar:{"\n"}
                    • Fotoğraflarını silebilir{"\n"}
                    • Notlarını silebilir{"\n"}
                    • Uygulamayı kaldırarak tüm verileri kaldırabilir
                </Text>

                <Text style={styles.section}>8. Çocukların Gizliliği</Text>
                <Text style={styles.text}>
                    Uygulama 13 yaş altındaki çocuklara özel olarak tasarlanmamıştır ve bilinçli şekilde veri toplamaz.
                </Text>

                <Text style={styles.section}>9. Politika Değişiklikleri</Text>
                <Text style={styles.text}>
                    Bu politika zaman zaman güncellenebilir. Güncellemeler uygulama içinde veya mağaza sayfasında duyurulur.
                </Text>

                <Text style={styles.section}>10. İletişim</Text>
                <Text style={styles.text}>
                    Gizlilik ile ilgili sorular için:{"\n"}
                    E-posta: seninmailin@example.com
                </Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: "#fff" },
    container: { flex: 1, padding: 16 },
    title: { fontSize: 20, fontWeight: "700", marginBottom: 6, textAlign: "center" },
    subTitle: { fontSize: 12, color: "#666", textAlign: "center", marginBottom: 16 },
    section: { fontSize: 14, fontWeight: "700", marginTop: 12, marginBottom: 6 },
    text: { fontSize: 14, color: "#333", lineHeight: 20 },
});