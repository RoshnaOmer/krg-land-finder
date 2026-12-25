import { normalizeQuery } from "./normalize";

export interface SectorInfo {
  id: string;
  nameKu: string;
  nameEn: string;
  nearestKu: string;
  nearestEn: string;
  governorateEn: string;
  /** Verified OpenStreetMap coordinates (null when not yet verified on OSM) */
  lat: number | null;
  lng: number | null;
  aliases: string[];
}

/**
 * Verified OpenStreetMap village/sector coordinates for KRG land distribution sectors (کەرت).
 * Coordinates indicate the general sector / nearest village only — exact parcel boundaries
 * are maintained by the respective Municipality Presidency.
 */
export const SECTORS: SectorInfo[] = [
  // --- Erbil Governorate (Verified OSM coordinates) ---
  {
    id: "shakholan",
    nameKu: "شاخۆڵان",
    nameEn: "Shakholan",
    nearestKu: "ناحیەی بەحرکە / باکووری ڕۆژئاوای هەولێر",
    nearestEn: "Bahrka sub-district, NW Erbil",
    governorateEn: "Erbil",
    lat: 36.3882419,
    lng: 43.8699975,
    aliases: ["شاخۆڵان", "شاخۆڵان 2", "شاخۆڵان 1", "شاخۆاڵن", "شاخۆڵا ن2", "شاخۆڵا ن 2", "شاخولان"],
  },
  {
    id: "gaynj",
    nameKu: "گاینج",
    nameEn: "Gaynj",
    nearestKu: "ناحیەی کەورگۆسک / ڕێگای جدیدەزاب - گاینج",
    nearestEn: "Kawrgosk sub-district, NW Erbil",
    governorateEn: "Erbil",
    lat: 36.3070585,
    lng: 43.7968206,
    aliases: ["گاینج", "کاینج"],
  },
  {
    id: "girdasher",
    nameKu: "گردەشێر",
    nameEn: "Girdasher",
    nearestKu: "ناحیەی کەورگۆسک / باکووری ڕۆژئاوای هەولێر",
    nearestEn: "Kawrgosk sub-district, NW Erbil",
    governorateEn: "Erbil",
    lat: 36.2950625,
    lng: 43.8412854,
    aliases: ["گردەشێر", "گردە شی ر", "گردە شی", "گردەشیر", "گرده شێر", "گردهشێر"],
  },
  {
    id: "saydan",
    nameKu: "سەیدان",
    nameEn: "Saydan",
    nearestKu: "باکووری ڕۆژئاوای هەولێر / نزیک بەرحوشتر و خرابەدراو",
    nearestEn: "NW Erbil, between Barhushtr & Khrabadraw",
    governorateEn: "Erbil",
    lat: 36.3345236,
    lng: 43.8668859,
    aliases: ["سەیدان", "سەیدانa", "سەیدانb", "سەیدان a", "سەیدان b"],
  },
  {
    id: "daraban",
    nameKu: "دارەبەن",
    nameEn: "Daraban",
    nearestKu: "ناحیەی بەحرکە / باکووری ڕۆژئاوای هەولێر",
    nearestEn: "Bahrka sub-district, NW Erbil",
    governorateEn: "Erbil",
    lat: 36.308802,
    lng: 43.9015715,
    aliases: ["دارەبەن", "داره به ن"],
  },
  {
    id: "khrabadraw",
    nameKu: "خرابەدراو",
    nameEn: "Khrabadraw",
    nearestKu: "ناحیەی کەورگۆسک / باکووری ڕۆژئاوای هەولێر",
    nearestEn: "Kawrgosk sub-district, NW Erbil",
    governorateEn: "Erbil",
    lat: 36.3064362,
    lng: 43.8674063,
    aliases: ["خرابەدراو", "خەرەبەدراو", "خەرابەدراو", "خرابه دراو"],
  },
  {
    id: "barhushtr",
    nameKu: "بەرحوشتر",
    nameEn: "Barhushtr",
    nearestKu: "باکووری ڕۆژئاوای هەولێر / نزیک سەیدان",
    nearestEn: "NW Erbil, northeast of Saydan",
    governorateEn: "Erbil",
    lat: 36.3513322,
    lng: 43.8876898,
    aliases: ["بەرحوشتر", "به رحوشتر", "بهرحوشتر", "به رحوشیی", "بەرحوشتر 2"],
  },
  {
    id: "jazhnikan",
    nameKu: "جەژنیکان",
    nameEn: "Jazhnikan",
    nearestKu: "ناحیەی بەحرکە / باکووری هەولێر (جەژنیکان و شاکار)",
    nearestEn: "Bahrka sub-district, North Erbil (Jazhnikan / Shakar)",
    governorateEn: "Erbil",
    lat: 36.3508831,
    lng: 44.0000433,
    aliases: [
      "جەژنیکان",
      "جێژنیکان",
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
    nearestKu: "باکووری هەولێر / نزیک بەرحوشتر و گردعارەق",
    nearestEn: "North Erbil, near Barhushtr & Girdaraq",
    governorateEn: "Erbil",
    lat: 36.358033,
    lng: 43.931795,
    aliases: ["گردەچاڵ", "گردەچال", "گرده چاڵ"],
  },
  {
    id: "girdaraq",
    nameKu: "گردعارەق",
    nameEn: "Girdaraq",
    nearestKu: "ناحیەی بەحرکە / باکووری هەولێر",
    nearestEn: "Bahrka sub-district, North Erbil",
    governorateEn: "Erbil",
    lat: 36.3418042,
    lng: 43.9620562,
    aliases: ["گردعارەق", "گرد عرق", "گ رد ع رق", "2 گرد عرق", "1 گرد عرق", "گردعارق"],
  },
  {
    id: "daratu",
    nameKu: "دارەتوو - ژین نوێ",
    nameEn: "Daratu (Zhin Nwe)",
    nearestKu: "شارەدێی دارەتوو / باشووری ڕۆژهەڵاتی هەولێر",
    nearestEn: "Daratu sub-district, SE Erbil",
    governorateEn: "Erbil",
    lat: 36.1196371,
    lng: 44.0628958,
    aliases: ["دارەتوو", "دارەتوو - ژین نوێ", "ژین نوێ"],
  },
  // Sectors without verified OSM village pins yet (lat/lng intentionally null to avoid misleading pins)
  {
    id: "shewarash",
    nameKu: "شیوەڕەش",
    nameEn: "Shewarash",
    nearestKu: "سنووری هەولێر",
    nearestEn: "Erbil Governorate",
    governorateEn: "Erbil",
    lat: null,
    lng: null,
    aliases: ["شیوەڕەش", "شیوەرەش", "شیوه ره ش", "شیوهڕهش", "شیوە ڕە ش"],
  },
  {
    id: "zhena",
    nameKu: "ژێنە",
    nameEn: "Zhena",
    nearestKu: "سنووری هەولێر",
    nearestEn: "Erbil Governorate",
    governorateEn: "Erbil",
    lat: null,
    lng: null,
    aliases: ["ژێنە", "ژینە"],
  },
  {
    id: "shamamk",
    nameKu: "شەمامک - فەرمانبەران",
    nameEn: "Shamamk (Farmanbaran)",
    nearestKu: "شارەدێی شەمامک / باشووری ڕۆژئاوای هەولێر",
    nearestEn: "Shamamk sub-district, SW Erbil",
    governorateEn: "Erbil",
    lat: null,
    lng: null,
    aliases: ["شەمامک", "شەمامک - فەرمانبەران"],
  },
  {
    id: "rizgari",
    nameKu: "ڕزگاری - فەرمانبەران",
    nameEn: "Rizgari (Farmanbaran)",
    nearestKu: "شارەدێی ڕزگاری (قەزای خەبات) / ڕۆژئاوای هەولێر",
    nearestEn: "Rizgari sub-district (Khabat), West Erbil",
    governorateEn: "Erbil",
    lat: null,
    lng: null,
    aliases: ["ڕزگاری", "رزگاری", "ڕزگاری - فەرمانبەران"],
  },

  // --- Sulaymaniyah Governorate ---
  {
    id: "sotka",
    nameKu: "سۆتکە",
    nameEn: "Sotka",
    nearestKu: "ناحیەی بەکرەجۆ / باکووری ڕۆژئاوای سلێمانی",
    nearestEn: "Bakrajow sub-district, NW Sulaymaniyah",
    governorateEn: "Sulaymaniyah",
    lat: 35.6545977,
    lng: 45.3383905,
    aliases: ["سۆتکە", "سوتکە"],
  },
  {
    id: "suli-farmanbaran",
    nameKu: "فەرمانبەران (سلێمانی)",
    nameEn: "Farmanbaran (Sulaymaniyah)",
    nearestKu: "سنووری شارەوانیی سلێمانی",
    nearestEn: "Sulaymaniyah Municipality",
    governorateEn: "Sulaymaniyah",
    lat: null,
    lng: null,
    aliases: ["فەرمانبەران"],
  },
  {
    id: "lawan",
    nameKu: "لاوان (سلێمانی)",
    nameEn: "Lawan (Sulaymaniyah)",
    nearestKu: "سنووری شارەوانیی سلێمانی",
    nearestEn: "Sulaymaniyah Municipality",
    governorateEn: "Sulaymaniyah",
    lat: null,
    lng: null,
    aliases: ["لاوان", "الوان"],
  },
];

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
  if (!norm) return null;

  // Prefer matching within the same governorate first
  for (const item of NORMALIZED_INDEX) {
    if (item.sector.governorateEn === governorateEn && item.key === norm) {
      return item.sector;
    }
  }
  for (const item of NORMALIZED_INDEX) {
    if (
      item.sector.governorateEn === governorateEn &&
      (norm.includes(item.key) || item.key.includes(norm))
    ) {
      return item.sector;
    }
  }
  return null;
}
