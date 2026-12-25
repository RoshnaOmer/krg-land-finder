import { normalizeQuery } from "./normalize";

export interface SectorInfo {
  id: string;
  nameKu: string;
  nameEn: string;
  nearestKu: string;
  nearestEn: string;
  governorateEn: string;
  lat: number;
  lng: number;
  aliases: string[];
}

/**
 * Approximate center coordinates for KRG land distribution sectors (کەرت).
 * These indicate the general sector / nearest neighborhood only — exact parcel
 * boundaries are maintained by the respective Municipality Presidency.
 */
export const SECTORS: SectorInfo[] = [
  // --- Erbil City (North / Erbil-Duhok & Erbil-Bahrka corridor) ---
  {
    id: "shakholan",
    nameKu: "شاخۆڵان",
    nameEn: "Shakholan",
    nearestKu: "نزیک ڕێگای هەولێر - دهۆک / باکووری ڕۆژئاوای هەولێر",
    nearestEn: "Near Erbil–Duhok Highway, NW Erbil",
    governorateEn: "Erbil",
    lat: 36.265,
    lng: 43.945,
    aliases: ["شاخۆڵان", "شاخۆڵان 2", "شاخۆڵان 1", "شاخۆاڵن", "شاخۆڵا ن2", "شاخولان"],
  },
  {
    id: "gaynj",
    nameKu: "گاینج",
    nameEn: "Gaynj",
    nearestKu: "نزیک باکووری ڕۆژئاوای هەولێر / ڕێگای دهۆک",
    nearestEn: "NW Erbil, near Erbil–Duhok Road",
    governorateEn: "Erbil",
    lat: 36.272,
    lng: 43.928,
    aliases: ["گاینج", "کاینج"],
  },
  {
    id: "girdasher",
    nameKu: "گردەشێر",
    nameEn: "Girdasher",
    nearestKu: "نزیک باکووری هەولێر / ڕێگای بەحرکە - پیرمام",
    nearestEn: "North Erbil, near Bahrka / Pirmam axis",
    governorateEn: "Erbil",
    lat: 36.288,
    lng: 44.018,
    aliases: ["گردەشێر", "گردە شی ر", "گردە شی", "گردەشیر", "گرده شێر", "گردهشێر"],
  },
  {
    id: "shewarash",
    nameKu: "شیوەڕەش",
    nameEn: "Shewarash",
    nearestKu: "نزیک ڕێگای هەولێر - بەحرکە",
    nearestEn: "Near Erbil–Bahrka Road, North Erbil",
    governorateEn: "Erbil",
    lat: 36.276,
    lng: 44.035,
    aliases: ["شیوەڕەش", "شیوەرەش", "شیوه ره ش", "شیوهڕهش", "شیوە ڕە ش"],
  },
  {
    id: "saydan",
    nameKu: "سەیدان",
    nameEn: "Saydan",
    nearestKu: "نزیک شەقامی ١٥٠ مەتری و ڕێگای هەولێر - دهۆک",
    nearestEn: "Near 150m Ring Road & Erbil–Duhok Highway",
    governorateEn: "Erbil",
    lat: 36.258,
    lng: 43.958,
    aliases: ["سەیدان", "سەیدانa", "سەیدانb", "سەیدان a", "سەیدان b"],
  },
  {
    id: "daraban",
    nameKu: "دارەبەن",
    nameEn: "Daraban",
    nearestKu: "نزیک باکووری هەولێر / شەقامی ١٥٠ مەتری",
    nearestEn: "North Erbil, near 150m Ring Road",
    governorateEn: "Erbil",
    lat: 36.268,
    lng: 44.002,
    aliases: ["دارەبەن", "داره به ن"],
  },
  {
    id: "khrabadraw",
    nameKu: "خرابەدراو",
    nameEn: "Khrabadraw",
    nearestKu: "نزیک باکووری هەولێر / ڕێگای بەحرکە",
    nearestEn: "North Erbil, near Bahrka Road",
    governorateEn: "Erbil",
    lat: 36.281,
    lng: 43.988,
    aliases: ["خرابەدراو", "خەرەبەدراو", "خەرابەدراو", "خرابه دراو"],
  },
  {
    id: "barhushtr",
    nameKu: "بەرحوشتر",
    nameEn: "Barhushtr",
    nearestKu: "نزیک عەنکاوە و شەقامی ١٥٠ مەتری",
    nearestEn: "Near Ankawa & 150m Ring Road, North Erbil",
    governorateEn: "Erbil",
    lat: 36.256,
    lng: 43.992,
    aliases: ["بەرحوشتر", "به رحوشتر", "بهرحوشتر", "به رحوشیی"],
  },
  {
    id: "jazhnikan",
    nameKu: "جەژنیکان",
    nameEn: "Jazhnikan",
    nearestKu: "نزیک بەحرکە / باکووری هەولێر (شاکار ١ و ٢)",
    nearestEn: "Near Bahrka, North Erbil (Jazhnikan / Shakar 1 & 2)",
    governorateEn: "Erbil",
    lat: 36.298,
    lng: 43.995,
    aliases: [
      "جەژنیکان",
      "جەژنیکان-ابابکر",
      "جەژنیکان - ابابکر",
      "جەژنیکان ابابکر",
      "شاکار",
      "شاکار 1",
      "شاکار 2",
      "1 شاکار",
      "2 شاکار",
      "شاکا ر",
      "شاکا ر 2",
    ],
  },
  {
    id: "girdachal",
    nameKu: "گردەچاڵ",
    nameEn: "Girdachal",
    nearestKu: "نزیک ڕێگای هەولێر - بەحرکە / باکووری هەولێر",
    nearestEn: "North Erbil, near Erbil–Bahrka Road",
    governorateEn: "Erbil",
    lat: 36.282,
    lng: 44.012,
    aliases: ["گردەچاڵ", "گردەچال", "گرده چاڵ"],
  },
  {
    id: "girdaraq",
    nameKu: "گردعارەق",
    nameEn: "Girdaraq",
    nearestKu: "نزیک ڕۆژئاوای هەولێر / ڕێگای گوێڕ",
    nearestEn: "West Erbil, near Gwer Road",
    governorateEn: "Erbil",
    lat: 36.178,
    lng: 43.905,
    aliases: ["گردعارەق", "گرد عرق", "گ رد ع رق", "2 گرد عرق", "1 گرد عرق", "گردعارق"],
  },
  {
    id: "zhena",
    nameKu: "ژێنە",
    nameEn: "Zhena",
    nearestKu: "نزیک باکووری ڕۆژئاوای هەولێر / ڕێگای دهۆک",
    nearestEn: "NW Erbil, near Erbil–Duhok Highway",
    governorateEn: "Erbil",
    lat: 36.262,
    lng: 43.932,
    aliases: ["ژێنە", "ژینە"],
  },
  {
    id: "daratu",
    nameKu: "دارەتوو - ژین نوێ",
    nameEn: "Daratu (Zhin Nwe)",
    nearestKu: "باشووری ڕۆژهەڵاتی هەولێر / شارەوانیی دارەتوو",
    nearestEn: "SE Erbil, Daratu Municipality",
    governorateEn: "Erbil",
    lat: 36.133,
    lng: 44.072,
    aliases: ["دارەتوو", "دارەتوو - ژین نوێ", "ژین نوێ"],
  },

  // --- Sulaymaniyah ---
  {
    id: "sotka",
    nameKu: "سۆتکە",
    nameEn: "Sotka",
    nearestKu: "ڕۆژهەڵاتی سلێمانی / نزیک سۆتکە و تانجەرۆ",
    nearestEn: "East Sulaymaniyah, near Sotka / Tanjaro",
    governorateEn: "Sulaymaniyah",
    lat: 35.535,
    lng: 45.512,
    aliases: ["سۆتکە", "سوتکە"],
  },
  {
    id: "suli-farmanbaran",
    nameKu: "فەرمانبەران (سلێمانی)",
    nameEn: "Farmanbaran (Sulaymaniyah)",
    nearestKu: "ناوچەی فەرمانبەران / باشووری ڕۆژهەڵاتی سلێمانی",
    nearestEn: "Farmanbaran area, SE Sulaymaniyah",
    governorateEn: "Sulaymaniyah",
    lat: 35.528,
    lng: 45.485,
    aliases: ["فەرمانبەران"],
  },
  {
    id: "lawan",
    nameKu: "لاوان (سلێمانی)",
    nameEn: "Lawan (Sulaymaniyah)",
    nearestKu: "نزیک ڕۆژئاوای سلێمانی / ڕێگای تاسڵوجە",
    nearestEn: "West Sulaymaniyah, near Taslujah axis",
    governorateEn: "Sulaymaniyah",
    lat: 35.565,
    lng: 45.345,
    aliases: ["لاوان", "الوان"],
  },
];

// Fallback city centers if a sector isn't in our curated list yet
const GOV_FALLBACK: Record<string, SectorInfo> = {
  Erbil: {
    id: "erbil-general",
    nameKu: "سنووری هەولێر",
    nameEn: "Erbil Area",
    nearestKu: "سنووری پارێزگای هەولێر (شوێنی نزیککراوە)",
    nearestEn: "Erbil Governorate (approximate city area)",
    governorateEn: "Erbil",
    lat: 36.1911,
    lng: 44.0091,
    aliases: [],
  },
  Sulaymaniyah: {
    id: "suli-general",
    nameKu: "سنووری سلێمانی",
    nameEn: "Sulaymaniyah Area",
    nearestKu: "سنووری پارێزگای سلێمانی (شوێنی نزیککراوە)",
    nearestEn: "Sulaymaniyah Governorate (approximate city area)",
    governorateEn: "Sulaymaniyah",
    lat: 35.557,
    lng: 45.435,
    aliases: [],
  },
};

const NORMALIZED_INDEX: Array<{ key: string; sector: SectorInfo }> = [];
for (const sec of SECTORS) {
  for (const alias of [sec.nameKu, ...sec.aliases]) {
    const k = normalizeQuery(alias);
    if (k) NORMALIZED_INDEX.push({ key: k, sector: sec });
  }
}

export function resolveSector(
  rawSector: string,
  governorateEn: string
): SectorInfo | null {
  const norm = normalizeQuery(rawSector);
  if (norm) {
    // 1. Exact alias match
    for (const item of NORMALIZED_INDEX) {
      if (item.key === norm) return item.sector;
    }
    // 2. Substring match (e.g. "شاخۆڵان 2" -> "شاخۆڵان", "سەیدانB" -> "سەیدان")
    for (const item of NORMALIZED_INDEX) {
      if (norm.includes(item.key) || item.key.includes(norm)) {
        return item.sector;
      }
    }
  }
  return GOV_FALLBACK[governorateEn] ?? null;
}
