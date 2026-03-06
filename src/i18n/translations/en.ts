export const en = {
    common: {
        ok: "OK",
        cancel: "Cancel",
        close: "Close",
        save: "Save",
        delete: "Delete",
        search: "Search...",
        done: "Done",
    },

    tabs: {
        home: "Home",
        folders: "Folders",
        favorites: "Favorites",
        settings: "Settings",
    },

    home: {
        appTitle: "Screenshot Hunter",
        newScreenshotsTitle: "New screenshots",
        newScreenshotsSubtitle: "{{count}} new screenshot(s) found",
        edit: "Manage",
        emptyNoScreenshots:
            "No screenshots yet. When you take a new screenshot, it will appear here.",
        emptyNoResults: "No results found",
    },

    categories: {
        all: "All",
        shopping: "Shopping",
        messages: "Messages",
        ideas: "Ideas",
        documents: "Documents",
        other: "Other",
        new: "New",
    },

    pending: {
        title: "Pending",
        addAll: "Add all to main list",
        empty: "No pending screenshots",
        addToMain: "Add to main list",
        completedTitle: "Completed",
        completedMessage: "All pending items were added to the main list.",
    },

    favorites: {
        title: "Favorites",
        empty: "No favorites yet",
        gridSize: "Grid size",
        sizeSmall: "Small (3 columns)",
        sizeMedium: "Medium (2 columns)",
        sizeLarge: "Large (1 column)",
    },

    folders: {
        title: "Folders",
        createNew: "Create new folder",
        newFolderTitle: "New folder",
        folderNamePlaceholder: "Folder name",
        all: "All ({{count}})",
        empty: "No items in this folder",
        deleteFolderTitle: "Delete folder",
        deleteFolderConfirm: 'Do you want to delete "{{title}}"?',
        deleteFolderButton: "Delete folder",
    },

    screenshotDetail: {
        title: "Screenshot details",
        category: "Category",
        tags: "Tags",
        viewTextOrAddNote: "View text / Add note",
        share: "Share",
        addToFavorites: "Add to favorites",
        removeFromFavorites: "Remove from favorites",
        deleteDisabled: "Delete (coming soon)",
        shareErrorTitle: "Share error",
        shareErrorMessage: "Could not open share sheet.",
        noteTitle: "Add note",
        notePlaceholder: "e.g. Price info from a shopping app",
        discard: "Discard",
    },

    settings: {
        title: "Settings",

        privacySection: "Privacy & Security",
        clearData: "Clear data",
        clearDataInfoTitle: "Info",
        clearDataInfoMessage: "Clear data is not active yet.",

        premiumSection: "Premium features",
        ocrSearch: "Search inside screenshots",
        cloudBackup: "Cloud backup",
        goPremium: "Go Premium",

        generalSection: "General",
        language: "Language",
        chooseLanguage: "Choose language",
        turkish: "Turkish",
        english: "English",

        supportSection: "Support",
        feedback: "Help & Feedback",
        privacyPolicy: "Privacy policy",
    },

    feedback: {
        title: "Help & Feedback",
        fullName: "Full name",
        fullNamePlaceholder: "Your name",
        email: "Email",
        emailPlaceholder: "example@mail.com",
        message: "Message",
        messagePlaceholder: "Your message",
        send: "Send",
        thanksTitle: "Thanks",
        thanksMessage: "Form received (demo for now).",
    },

    privacy: {
        title: "PRIVACY POLICY",
        lastUpdated: "Last updated: 2026",
    },
} as const;