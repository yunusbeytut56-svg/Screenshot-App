import { useCallback, useEffect, useRef } from "react";
import { AppState, AppStateStatus } from "react-native";
import * as MediaLibrary from "expo-media-library";

import { usePending } from "../store/pending";
import { useScreenshots } from "../store/screenshots";
import { useAppSettings } from "../store/appSettings";
import type { ScreenshotItem } from "../data/mockScreenshots";
import { ensureNotificationPermission, notifyNewScreenshots } from "../utils/notifications";

const SCREENSHOT_KEYWORDS = ["screenshot", "screen shot", "ekran görüntüsü", "ekran goruntusu", "ekran", "screenshots"];

function isScreenshotAsset(a: MediaLibrary.Asset) {
    const name = (a.filename ?? "").toLowerCase();
    const uri = (a.uri ?? "").toLowerCase();

    return name.includes("screenshot") || name.includes("ekran") || uri.includes("/screenshots/") || uri.includes("/screenshot/");
}

async function findScreenshotAlbum() {
    const albums = await MediaLibrary.getAlbumsAsync();
    const match = albums.find((album) => SCREENSHOT_KEYWORDS.some((k) => album.title.toLowerCase().includes(k)));
    return match ?? (await MediaLibrary.getAlbumAsync("Screenshots"));
}

/**
 * Auto scan:
 * - Interval ayarı değişince timer gerçekten güncellenir.
 * - pending/screenshots/lastScanTime değişimleri timer'ı resetlemez.
 */
export function useScreenshotScanner() {
    const { settings } = useAppSettings();
    const { pending, addPending, lastScanTime, setLastScanTime } = usePending();
    const { screenshots } = useScreenshots();

    const scanningRef = useRef(false);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // ---- keep latest values in refs (so scanNow stays stable)
    const pendingRef = useRef(pending);
    const screenshotsRef = useRef(screenshots);
    const lastScanTimeRef = useRef(lastScanTime);
    const settingsRef = useRef(settings);

    useEffect(() => {
        pendingRef.current = pending;
    }, [pending]);

    useEffect(() => {
        screenshotsRef.current = screenshots;
    }, [screenshots]);

    useEffect(() => {
        lastScanTimeRef.current = lastScanTime;
    }, [lastScanTime]);

    useEffect(() => {
        settingsRef.current = settings;
    }, [settings]);

    const scanNow = useCallback(async () => {
        if (scanningRef.current) return { added: 0 };
        scanningRef.current = true;

        let addedCount = 0;

        try {
            const { status } = await MediaLibrary.requestPermissionsAsync();
            if (status !== "granted") return { added: 0 };

            const album = await findScreenshotAlbum();

            let assets: MediaLibrary.Asset[] = [];

            if (album) {
                const res = await MediaLibrary.getAssetsAsync({
                    album,
                    mediaType: ["photo"],
                    sortBy: [MediaLibrary.SortBy.modificationTime],
                    first: 300,
                });
                assets = res.assets;
            }

            if (assets.length === 0) {
                const res = await MediaLibrary.getAssetsAsync({
                    mediaType: ["photo"],
                    sortBy: [MediaLibrary.SortBy.modificationTime],
                    first: 500,
                });

                assets = res.assets.filter(isScreenshotAsset);
            }

            if (assets.length === 0) return { added: 0 };

            const newestTime = Math.max(...assets.map((a) => a.modificationTime ?? a.creationTime ?? 0));

            const last = lastScanTimeRef.current;

            // İlk kez çalışıyorsa sadece referansı kur (spam ekleme yapmasın)
            if (last === 0) {
                setLastScanTime(newestTime);
                return { added: 0 };
            }

            const newAssets = assets.filter((asset) => {
                const assetTime = asset.modificationTime ?? asset.creationTime ?? 0;
                return assetTime > last;
            });

            const pendingNow = pendingRef.current;
            const screenshotsNow = screenshotsRef.current;

            newAssets.forEach((asset) => {
                const alreadyInPending = pendingNow.some((p) => p.id === asset.id);
                const alreadyInMain = screenshotsNow.some((s) => s.id === asset.id);
                if (alreadyInPending || alreadyInMain) return;

                const item: ScreenshotItem = {
                    id: asset.id,
                    image: asset.uri,
                    categoryKey: "new",
                    title: asset.filename ?? "Screenshot",
                };

                addPending(item);
                addedCount += 1;
            });

            if (newestTime > last) setLastScanTime(newestTime);

            const s = settingsRef.current;
            if (addedCount > 0 && s.notificationsEnabled && s.notifyOnNewScreenshots) {
                const ok = await ensureNotificationPermission();
                if (ok) await notifyNewScreenshots(addedCount);
            }

            return { added: addedCount };
        } catch {
            return { added: 0 };
        } finally {
            scanningRef.current = false;
        }
    }, [addPending, setLastScanTime]);

    // Auto-scan interval'ı: sadece ayar değişince kur/kaldır
    useEffect(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }

        if (!settings.autoScanEnabled) return;

        // İstersen bunu false yapıp "anında tarama"yı kapatabilirsin:
        const runImmediately = false;

        if (runImmediately) {
            void scanNow();
        }

        const intervalMs = settings.scanIntervalSec * 1000;
        intervalRef.current = setInterval(() => void scanNow(), intervalMs);

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [settings.autoScanEnabled, settings.scanIntervalSec, scanNow]);

    // App tekrar active olunca 1 kez tara (autoScan açıksa)
    useEffect(() => {
        const handleAppState = (state: AppStateStatus) => {
            if (state === "active" && settingsRef.current.autoScanEnabled) void scanNow();
        };

        const subscription = AppState.addEventListener("change", handleAppState);
        return () => subscription.remove();
    }, [scanNow]);

    return { scanNow };
}