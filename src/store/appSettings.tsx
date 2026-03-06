import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type ScanIntervalSec = 15 | 30 | 60 | 300 | 1800;

export type AppSettingsState = {
    autoScanEnabled: boolean;
    scanIntervalSec: ScanIntervalSec;

    notificationsEnabled: boolean;
    notifyOnNewScreenshots: boolean;
};

const DEFAULT_SETTINGS: AppSettingsState = {
    autoScanEnabled: true,
    scanIntervalSec: 15,

    notificationsEnabled: true,
    notifyOnNewScreenshots: true,
};

const KEY_APP_SETTINGS = "@settings:app";

type AppSettingsContextValue = {
    settings: AppSettingsState;
    ready: boolean;

    setAutoScanEnabled: (value: boolean) => void;
    setScanIntervalSec: (value: ScanIntervalSec) => void;

    setNotificationsEnabled: (value: boolean) => void;
    setNotifyOnNewScreenshots: (value: boolean) => void;

    resetAppSettings: () => void;
};

const AppSettingsContext = createContext<AppSettingsContextValue | null>(null);

function isInterval(v: any): v is ScanIntervalSec {
    return v === 15 || v === 30 || v === 60;
}

async function loadAppSettings(): Promise<AppSettingsState> {
    const raw = await AsyncStorage.getItem(KEY_APP_SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;

    try {
        const parsed = JSON.parse(raw) as Partial<AppSettingsState>;

        return {
            autoScanEnabled:
                typeof parsed.autoScanEnabled === "boolean" ? parsed.autoScanEnabled : DEFAULT_SETTINGS.autoScanEnabled,
            scanIntervalSec: isInterval(parsed.scanIntervalSec) ? parsed.scanIntervalSec : DEFAULT_SETTINGS.scanIntervalSec,

            notificationsEnabled:
                typeof parsed.notificationsEnabled === "boolean"
                    ? parsed.notificationsEnabled
                    : DEFAULT_SETTINGS.notificationsEnabled,

            notifyOnNewScreenshots:
                typeof parsed.notifyOnNewScreenshots === "boolean"
                    ? parsed.notifyOnNewScreenshots
                    : DEFAULT_SETTINGS.notifyOnNewScreenshots,
        };
    } catch {
        return DEFAULT_SETTINGS;
    }
}

async function saveAppSettings(next: AppSettingsState) {
    await AsyncStorage.setItem(KEY_APP_SETTINGS, JSON.stringify(next));
}

export function AppSettingsProvider({ children }: { children: React.ReactNode }) {
    const [settings, setSettings] = useState<AppSettingsState>(DEFAULT_SETTINGS);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            const loaded = await loadAppSettings();
            if (!cancelled) {
                setSettings(loaded);
                setReady(true);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    const patch = (partial: Partial<AppSettingsState>) => {
        setSettings((prev) => {
            const next = { ...prev, ...partial };
            void saveAppSettings(next);
            return next;
        });
    };

    const value = useMemo(
        () => ({
            settings,
            ready,
            setAutoScanEnabled: (v: boolean) => patch({ autoScanEnabled: v }),
            setScanIntervalSec: (v: ScanIntervalSec) => patch({ scanIntervalSec: v }),
            setNotificationsEnabled: (v: boolean) => patch({ notificationsEnabled: v }),
            setNotifyOnNewScreenshots: (v: boolean) => patch({ notifyOnNewScreenshots: v }),
            resetAppSettings: () => patch(DEFAULT_SETTINGS),
        }),
        [settings, ready]
    );

    return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>;
}

export function useAppSettings() {
    const ctx = useContext(AppSettingsContext);
    if (!ctx) throw new Error("useAppSettings must be used within AppSettingsProvider");
    return ctx;
}