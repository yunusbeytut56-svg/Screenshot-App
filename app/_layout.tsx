import { Stack } from "expo-router";
import { FavoritesProvider } from "../src/store/favorites";
import { FoldersProvider } from "../src/store/folders";
import { ScreenshotsProvider } from "../src/store/screenshots";
import { PendingProvider } from "../src/store/pending";
import { useScreenshotScanner } from "../src/hooks/useScreenshotScanner";
import { LanguageProvider } from "../src/i18n/LanguageProvider";
import { AppSettingsProvider } from "../src/store/appSettings";

import UndoToast from "../src/components/ui/UndoToast";
import { UndoProvider, useUndo } from "../src/store/undo";

function ScreenshotScanner() {
    useScreenshotScanner();
    return null;
}

function GlobalUndoToast() {
    const { visible, message, durationMs, undo, hideUndo } = useUndo();

    return (
        <UndoToast
            visible={visible}
            message={message}
            durationMs={durationMs}
            actionLabel="Geri Al"
            onAction={undo}
            onDismiss={hideUndo}
        />
    );
}

export default function RootLayout() {
    return (
        <LanguageProvider>
            <AppSettingsProvider>
                <FoldersProvider>
                    <FavoritesProvider>
                        <ScreenshotsProvider>
                            <PendingProvider>
                                <UndoProvider>
                                    <ScreenshotScanner />
                                    <Stack screenOptions={{ headerShown: false }} />
                                    <GlobalUndoToast />
                                </UndoProvider>
                            </PendingProvider>
                        </ScreenshotsProvider>
                    </FavoritesProvider>
                </FoldersProvider>
            </AppSettingsProvider>
        </LanguageProvider>
    );
}