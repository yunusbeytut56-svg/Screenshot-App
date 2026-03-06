import MlkitOcr from "react-native-mlkit-ocr";
import type { CategoryKey } from "../data/mockScreenshots";

export type AutoCategoryKey = Exclude<CategoryKey, "new">;

const PRICE_REGEX =
  /(₺|tl|try|\$|usd|€|eur|¥|£)\s?\d+|\d+\s?(₺|tl|try|\$|usd|€|eur|¥|£)/i;

const RAW_KEYWORDS = {
  shopping: [
    "indirim",
    "kampanya",
    "sepet",
    "sipariş",
    "kargo",
    "ürün",
    "stok",
    "kupon",
    "bedava",
    "sepete ekle",
    "fiyat",
    "ödeme",
    "satın al",
    "mağaza",
    "trendyol",
    "hepsiburada",
    "amazon",
    "aliexpress",
    "zara",
    "hm",
    "nike",
    "adidas",
    "sale",
    "discount",
    "cart",
    "checkout",
  ],
  messages: [
    "yazıyor",
    "çevrimiçi",
    "online",
    "mesaj",
    "görüldü",
    "son görülme",
    "dm",
    "reply",
    "sent",
    "delivered",
    "seen",
    "whatsapp",
    "telegram",
    "instagram",
    "twitter",
    "snapchat",
    "discord",
    "slack",
    "message",
    "chat",
  ],
  documents: [
    "fatura",
    "iban",
    "tutar",
    "barkod",
    "pdf",
    "dekont",
    "sözleşme",
    "rapor",
    "kimlik",
    "adres",
    "vergi",
    "form",
    "dosya",
    "e-devlet",
    "vize",
    "bilet",
    "rezervasyon",
    "invoice",
    "receipt",
    "statement",
    "contract",
  ],
  ideas: [
    "design",
    "ui",
    "ux",
    "idea",
    "fikir",
    "inspiration",
    "moodboard",
    "layout",
    "wireframe",
    "typography",
    "color",
    "palette",
    "ilham",
    "figma",
    "dribbble",
    "behance",
  ],
};

// Türkçe/diakritik normalize
function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/İ/g, "i")
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ç/g, "c")
    .replace(/ö/g, "o")
    .replace(/ü/g, "u")
    .replace(/â|î|û/g, "i")
    .replace(/[^a-z0-9\s]/g, " ");
}

const KEYWORDS = {
  shopping: RAW_KEYWORDS.shopping.map(normalize),
  messages: RAW_KEYWORDS.messages.map(normalize),
  documents: RAW_KEYWORDS.documents.map(normalize),
  ideas: RAW_KEYWORDS.ideas.map(normalize),
} as const;

function countMatches(text: string, words: readonly string[]) {
  let count = 0;
  for (const w of words) {
    if (w && text.includes(w)) count++;
  }
  return count;
}

export function inferCategoryKeyFromText(text: string): AutoCategoryKey {
  const t = normalize(text);

  if (PRICE_REGEX.test(text)) return "shopping";

  const scores = {
    shopping: countMatches(t, KEYWORDS.shopping),
    messages: countMatches(t, KEYWORDS.messages),
    documents: countMatches(t, KEYWORDS.documents),
    ideas: countMatches(t, KEYWORDS.ideas),
  };

  const maxScore = Math.max(scores.shopping, scores.messages, scores.documents, scores.ideas);

  if (maxScore === 0) return "other";
  if (maxScore === scores.shopping) return "shopping";
  if (maxScore === scores.messages) return "messages";
  if (maxScore === scores.documents) return "documents";
  return "ideas";
}

export async function autoCategoryKeyFromImage(
  uri: string,
  fallbackText = ""
): Promise<AutoCategoryKey> {
  try {
    const blocks = await MlkitOcr.detectFromUri(uri);
    const ocrText = blocks.map((b: { text: string }) => b.text).join(" ");
    return inferCategoryKeyFromText(`${ocrText} ${fallbackText}`);
  } catch {
    return inferCategoryKeyFromText(fallbackText);
  }
}