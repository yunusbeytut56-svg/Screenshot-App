export const tr = {
    common: {
        ok: "Tamam",
        cancel: "Vazgeç",
        close: "Kapat",
        save: "Kaydet",
        delete: "Sil",
        search: "Ara...",
        done: "Bitti",
    },

    tabs: {
        home: "Ana Sayfa",
        folders: "Klasörler",
        favorites: "Favoriler",
        settings: "Ayarlar",
    },

    home: {
        appTitle: "Screenshot Avcısı",
        newScreenshotsTitle: "Yeni Screenshotlar",
        newScreenshotsSubtitle: "{{count}} yeni ekran görüntüsü bulundu",
        edit: "Düzenle",
        emptyNoScreenshots:
            "Henüz ekran görüntüsü yok. Yeni bir screenshot aldığında burada görünecek.",
        emptyNoResults: "Sonuç bulunamadı",
    },

    categories: {
        all: "Tümü",
        shopping: "Alışveriş",
        messages: "Mesajlar",
        ideas: "Fikirler",
        documents: "Belgeler",
        other: "Diğer",
        new: "Yeni",
    },

    pending: {
        title: "Bekleyenler",
        addAll: "Tümünü Ana Listeye Ekle",
        empty: "Bekleyen screenshot yok",
        addToMain: "Ana listeye ekle",
        completedTitle: "Tamamlandı",
        completedMessage: "Tüm bekleyenler ana listeye eklendi.",
    },

    favorites: {
        title: "Favoriler",
        empty: "Henüz favori yok",
        gridSize: "Görsel boyutu",
        sizeSmall: "Küçük (3 sütun)",
        sizeMedium: "Orta (2 sütun)",
        sizeLarge: "Büyük (1 sütun)",
    },

    folders: {
        title: "Klasörler",
        createNew: "Yeni Klasör Oluştur",
        newFolderTitle: "Yeni Klasör",
        folderNamePlaceholder: "Klasör adı",
        all: "Tümü ({{count}})",
        empty: "Bu klasörde içerik yok",
        deleteFolderTitle: "Klasör Sil",
        deleteFolderConfirm: '"{{title}}" klasörünü silmek istiyor musun?',
        deleteFolderButton: "Klasörü Sil",
    },

    screenshotDetail: {
        title: "Ekran Görüntüsü Detayı",
        category: "Kategori",
        tags: "Etiketler",
        viewTextOrAddNote: "Metni Gör / Not Ekle",
        share: "Paylaş",
        addToFavorites: "Favorilere Ekle",
        removeFromFavorites: "Favorilerden Çıkar",
        deleteDisabled: "Sil (yakında)",
        shareErrorTitle: "Paylaşım hatası",
        shareErrorMessage: "Paylaşım ekranı açılamadı.",
        noteTitle: "Not Ekle",
        notePlaceholder: "Örn: Alışveriş sitesinden fiyat bilgisi",
        discard: "Vazgeç",
    },

    settings: {
        title: "Ayarlar",

        privacySection: "Gizlilik ve Güvenlik",
        clearData: "Verileri Temizle",
        clearDataInfoTitle: "Bilgi",
        clearDataInfoMessage: "Verileri temizleme şu an aktif değil.",

        premiumSection: "Premium Özellikler",
        ocrSearch: "Screenshot içi Arama",
        cloudBackup: "Bulut Yedekleme",
        goPremium: "Premium’a Geç",

        generalSection: "Genel",
        language: "Dil",
        chooseLanguage: "Dil Seç",
        turkish: "Türkçe",
        english: "English",

        supportSection: "Destek",
        feedback: "Yardım ve Geri Bildirim",
        privacyPolicy: "Gizlilik Politikası",
    },

    feedback: {
        title: "Yardım ve Geri Bildirim",
        fullName: "Ad Soyad",
        fullNamePlaceholder: "Adınız",
        email: "E-posta",
        emailPlaceholder: "ornek@mail.com",
        message: "Mesaj",
        messagePlaceholder: "Mesajınız",
        send: "Gönder",
        thanksTitle: "Teşekkürler",
        thanksMessage: "Form alındı (şimdilik demo).",
    },

    privacy: {
        title: "GİZLİLİK POLİTİKASI",
        lastUpdated: "Son Güncelleme: 2026",
    },
} as const;