export type CategoryKey =
    | "shopping"
    | "messages"
    | "ideas"
    | "documents"
    | "other"
    | "new";

export type ScreenshotItem = {
    id: string;
    image: string;
    categoryKey: CategoryKey;
    title: string;

    // Kalıcı not alanı (opsiyonel)
    note?: string;
};

export const mockScreenshots: ScreenshotItem[] = [
    { id: "1", image: "https://picsum.photos/300/400?1", categoryKey: "shopping", title: "Zara Sale" },
    { id: "2", image: "https://picsum.photos/300/400?2", categoryKey: "messages", title: "Customer Message" },
    { id: "3", image: "https://picsum.photos/300/400?3", categoryKey: "ideas", title: "UI Ideas" },
    { id: "4", image: "https://picsum.photos/300/400?4", categoryKey: "documents", title: "Invoice PDF" },
    { id: "5", image: "https://picsum.photos/300/400?5", categoryKey: "other", title: "Notes" },
];