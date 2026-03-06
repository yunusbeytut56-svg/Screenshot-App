import { createContext, useContext, useMemo, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ScreenshotItem } from "../data/mockScreenshots";
import { mockScreenshots } from "../data/mockScreenshots";

type ScreenshotsContextValue = {
    screenshots: ScreenshotItem[];
    addScreenshot: (item: ScreenshotItem) => void;
    removeScreenshot: (id: string) => void;
    findScreenshot: (id: string) => ScreenshotItem | undefined;
    updateScreenshotNote: (id: string, note: string) => void;
    hydrated: boolean;
    clearScreenshots: () => void;
};

const STORAGE_KEY = "screenshots:v1";
const ScreenshotsContext = createContext<ScreenshotsContextValue | null>(null);

export function ScreenshotsProvider({ children }: { children: React.ReactNode }) {
    const [screenshots, setScreenshots] = useState<ScreenshotItem[]>([]);
    const [hydrated, setHydrated] = useState(false);

    useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                const raw = await AsyncStorage.getItem(STORAGE_KEY);

                // storage boşsa: prod'da boş başla, dev'de mock gösterebilirsin
                if (!raw) {
                    if (!cancelled) setScreenshots(__DEV__ ? mockScreenshots : []);
                    return;
                }

                const parsed = JSON.parse(raw) as unknown;
                if (Array.isArray(parsed)) {
                    const restored = parsed.filter(Boolean) as ScreenshotItem[];
                    if (!cancelled) {
                        // restored boşsa dev'de mock, prod'da boş
                        setScreenshots(restored.length ? restored : (__DEV__ ? mockScreenshots : []));
                    }
                } else {
                    if (!cancelled) setScreenshots(__DEV__ ? mockScreenshots : []);
                }
            } catch {
                if (!cancelled) setScreenshots(__DEV__ ? mockScreenshots : []);
            } finally {
                if (!cancelled) setHydrated(true);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        if (!hydrated) return;
        (async () => {
            try {
                await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(screenshots));
            } catch {
                // ignore
            }
        })();
    }, [screenshots, hydrated]);

    const addScreenshot = (item: ScreenshotItem) => {
        setScreenshots((prev) => (prev.some((s) => s.id === item.id) ? prev : [item, ...prev]));
    };

    const removeScreenshot = (id: string) => {
        setScreenshots((prev) => prev.filter((s) => s.id !== id));
    };

    const clearScreenshots = () => {
        setScreenshots([]);
    };

    const findScreenshot = (id: string) => screenshots.find((s) => s.id === id);

    const updateScreenshotNote = (id: string, note: string) => {
        setScreenshots((prev) => prev.map((s) => (s.id === id ? { ...s, note } : s)));
    };

    const value = useMemo(
        () => ({
            screenshots,
            addScreenshot,
            removeScreenshot,
            findScreenshot,
            updateScreenshotNote,
            hydrated,
            clearScreenshots,
        }),
        [screenshots, hydrated]
    );

    return <ScreenshotsContext.Provider value={value}>{children}</ScreenshotsContext.Provider>;
}

export function useScreenshots() {
    const ctx = useContext(ScreenshotsContext);
    if (!ctx) throw new Error("useScreenshots must be used within ScreenshotsProvider");
    return ctx;
}