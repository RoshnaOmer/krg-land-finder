/**
 * Kurdish (Sorani) & Arabic Unicode normalizer for land-record name search.
 * Must stay in sync with scripts/ingest.py `normalize_search`.
 */

const CHAR_MAP: Record<string, string> = {
  "ك": "ک",
  "ي": "ی",
  "ى": "ی",
  "ێ": "ی",
  "ئ": "ی",
  "أ": "ا",
  "إ": "ا",
  "آ": "ا",
  "ٱ": "ا",
  "ة": "ە",
  "ه": "ە",
  "ھ": "ە",
  "ؤ": "و",
  "ۆ": "و",
  "ڕ": "ر",
  "ڵ": "ل",
  "ڤ": "ف",
  "پ": "ب",
  "چ": "ج",
  "ژ": "ز",
  "گ": "ک",
  // Arabic emphatics -> Kurdish plain equivalents (e.g. قصیدە <-> قەسیدە, صالح <-> ساڵح)
  "ص": "س",
  "ث": "س",
  "ط": "ت",
  "ض": "ز",
  "ظ": "ز",
  "ذ": "ز",
  "٠": "0",
  "١": "1",
  "٢": "2",
  "٣": "3",
  "٤": "4",
  "٥": "5",
  "٦": "6",
  "٧": "7",
  "٨": "8",
  "٩": "9",
  "۰": "0",
  "۱": "1",
  "۲": "2",
  "۳": "3",
  "۴": "4",
  "۵": "5",
  "۶": "6",
  "۷": "7",
  "۸": "8",
  "۹": "9",
};

const DIACRITICS_RE =
  /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

export function normalizeQuery(input: string): string {
  if (!input) return "";
  let s = input.normalize("NFKC").toLowerCase();
  s = s.replace(/ه\u200c/g, "ە").replace(/ھ\u200c/g, "ە");
  s = s.replace(DIACRITICS_RE, "");
  let mapped = "";
  for (const ch of s) {
    mapped += CHAR_MAP[ch] ?? ch;
  }
  mapped = mapped.replace(/وو+/g, "و");
  mapped = mapped.replace(/[^\p{L}\p{N}\s]/gu, " ");

  // Strip non-initial 'ە' per word so Kurdish vowel spelling matches Arabic consonant spelling
  const words = mapped
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => (w.length > 1 ? w[0] + w.slice(1).replace(/ە/g, "") : w));

  return words.join(" ");
}
