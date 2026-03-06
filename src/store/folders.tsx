import React, { createContext, useContext, useMemo, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type CustomFolder = {
    id: string;
    title: string;
    screenshotIds: string[];
};

type FolderContextValue = {
    customFolders: CustomFolder[];
    addFolder: (title: string) => void;
    removeFolder: (id: string) => void;

    findCustomFolderByTitle: (title: string) => CustomFolder | undefined;
    findCustomFolderById: (id: string) => CustomFolder | undefined;

    addScreenshotToFolder: (folderId: string, screenshotId: string) => void;
    removeScreenshotFromFolder: (folderId: string, screenshotId: string) => void;
    isScreenshotInFolder: (folderId: string, screenshotId: string) => boolean;

    removeScreenshotFromAllFolders: (screenshotId: string) => void;

    // NEW
    clearFolders: () => void;
};

const STORAGE_KEY = "folders:v1";
const FolderContext = createContext<FolderContextValue | null>(null);

export function FoldersProvider({ children }: { children: React.ReactNode }) {
    const [customFolders, setCustomFolders] = useState<CustomFolder[]>([]);
    const [hydrated, setHydrated] = useState(false);

    // load once
    useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                const raw = await AsyncStorage.getItem(STORAGE_KEY);
                if (!raw) return;

                const parsed = JSON.parse(raw) as unknown;
                if (Array.isArray(parsed)) {
                    const restored = parsed.filter(Boolean) as CustomFolder[];
                    if (!cancelled) setCustomFolders(restored);
                }
            } catch {
                // ignore
            } finally {
                if (!cancelled) setHydrated(true);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, []);

    // save on change (after hydration)
    useEffect(() => {
        if (!hydrated) return;

        (async () => {
            try {
                await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(customFolders));
            } catch {
                // ignore
            }
        })();
    }, [customFolders, hydrated]);

    const addFolder = (title: string) => {
        const clean = title.trim();
        if (!clean) return;

        setCustomFolders((prev) => {
            const exists = prev.some((f) => f.title.toLowerCase() === clean.toLowerCase());
            if (exists) return prev;

            return [{ id: `custom-${Date.now()}`, title: clean, screenshotIds: [] }, ...prev];
        });
    };

    const removeFolder = (id: string) => {
        setCustomFolders((prev) => prev.filter((f) => f.id !== id));
    };

    const clearFolders = () => {
        setCustomFolders([]);
    };

    const findCustomFolderByTitle = (title: string) =>
        customFolders.find((f) => f.title.toLowerCase() === title.toLowerCase());

    const findCustomFolderById = (id: string) => customFolders.find((f) => f.id === id);

    const addScreenshotToFolder = (folderId: string, screenshotId: string) => {
        setCustomFolders((prev) =>
            prev.map((f) => {
                if (f.id !== folderId) return f;
                if (f.screenshotIds.includes(screenshotId)) return f;
                return { ...f, screenshotIds: [screenshotId, ...f.screenshotIds] };
            })
        );
    };

    const removeScreenshotFromFolder = (folderId: string, screenshotId: string) => {
        setCustomFolders((prev) =>
            prev.map((f) => {
                if (f.id !== folderId) return f;
                return { ...f, screenshotIds: f.screenshotIds.filter((sid) => sid !== screenshotId) };
            })
        );
    };

    const removeScreenshotFromAllFolders = (screenshotId: string) => {
        setCustomFolders((prev) =>
            prev.map((f) => ({
                ...f,
                screenshotIds: f.screenshotIds.filter((sid) => sid !== screenshotId),
            }))
        );
    };

    const isScreenshotInFolder = (folderId: string, screenshotId: string) => {
        const folder = customFolders.find((f) => f.id === folderId);
        return folder ? folder.screenshotIds.includes(screenshotId) : false;
    };

    const value = useMemo(
        () => ({
            customFolders,
            addFolder,
            removeFolder,
            findCustomFolderByTitle,
            findCustomFolderById,
            addScreenshotToFolder,
            removeScreenshotFromFolder,
            isScreenshotInFolder,
            removeScreenshotFromAllFolders,
            clearFolders,
        }),
        [customFolders]
    );

    return <FolderContext.Provider value={value}>{children}</FolderContext.Provider>;
}

export function useFolders() {
    const ctx = useContext(FolderContext);
    if (!ctx) throw new Error("useFolders must be used within FoldersProvider");
    return ctx;
}