import { Platform } from "react-native";
import * as Notifications from "expo-notifications";

async function ensureAndroidChannel() {
    if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("default", {
            name: "default",
            importance: Notifications.AndroidImportance.DEFAULT,
        });
    }
}

export async function ensureNotificationPermission(): Promise<boolean> {
    await ensureAndroidChannel();

    const current = await Notifications.getPermissionsAsync();
    if (current.status === "granted") return true;

    const req = await Notifications.requestPermissionsAsync();
    return req.status === "granted";
}

export async function notifyNewScreenshots(count: number) {
    await ensureAndroidChannel();

    await Notifications.scheduleNotificationAsync({
        content: {
            title: "New screenshots",
            body: `${count} new screenshot(s) found.`,
        },
        trigger: null,
    });
}