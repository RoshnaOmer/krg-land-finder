import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { normalizeQuery } from "./normalize";
import { resolveSector, type SectorInfo } from "./sectors";

export interface SourceArticle {
  label_ku: string;
  label_en: string;
  url: string;
}

export interface SourceMeta {
  id: string;
  file_type: string;
  governorate_ku: string;
  governorate_en: string;
  municipality_ku: string;
  municipality_en: string;
  phase_ku: string;
  phase_en: string;
  title_ku: string;
  title_en: string;
  published_date: string;
  publisher_ku: string;
  publisher_en: string;
  source_page_url: string;
  file_url: string;
  record_count: number;
  articles?: SourceArticle[];
}

export interface StatsMeta {
  total_records: number;
  total_sources: number;
  by_governorate: Record<string, number>;
  top_sectors: Array<[string, number]>;
}

interface RawRecord {
  norm: string;
  name: string;
  ministry: string;
  plot: string;
  sector: string;
  sourceId: string;
}

export interface SearchResultItem {
  name: string;
  ministry: string;
  plot: string;
  sector: string;
  source: SourceMeta;
  location: {
    nameKu: string;
    nameEn: string;
    nearestKu: string;
    nearestEn: string;
    lat: number;
    lng: number;
    isApproximate: true;
  } | null;
}

interface LoadedData {
  records: RawRecord[];
  sourcesById: Map<string, SourceMeta>;
  sources: SourceMeta[];
  stats: StatsMeta;
}

let cachedData: LoadedData | null = null;

function getDataDir(): string {
  return path.join(process.cwd(), "data");
}

export function loadData(): LoadedData {
  if (cachedData) return cachedData;

  const dataDir = getDataDir();
  const sources: SourceMeta[] = JSON.parse(
    fs.readFileSync(path.join(dataDir, "sources.json"), "utf8")
  );
  const stats: StatsMeta = JSON.parse(
    fs.readFileSync(path.join(dataDir, "stats.json"), "utf8")
  );
  const sourcesById = new Map<string, SourceMeta>(
    sources.map((s) => [s.id, s])
  );

  const gzBuf = fs.readFileSync(path.join(dataDir, "records.tsv.gz"));
  const tsv = zlib.gunzipSync(gzBuf).toString("utf8");
  const lines = tsv.split("\n");
  const records: RawRecord[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    const parts = line.split("\t");
    if (parts.length < 6) continue;
    records.push({
      norm: parts[0],
      name: parts[1],
      ministry: parts[2],
      plot: parts[3],
      sector: parts[4],
      sourceId: parts[5],
    });
  }

  cachedData = { records, sourcesById, sources, stats };
  return cachedData;
}

export interface SearchOptions {
  query: string;
  governorate?: string;
  sourceId?: string;
  limit?: number;
}

export function searchRecords(opts: SearchOptions): {
  results: SearchResultItem[];
  totalMatches: number;
  normalizedQuery: string;
  tookMs: number;
} {
  const t0 = performance.now();
  const { records, sourcesById } = loadData();
  const normQ = normalizeQuery(opts.query);
  const limit = Math.min(Math.max(opts.limit ?? 50, 1), 100);

  if (!normQ || normQ.length < 2) {
    return {
      results: [],
      totalMatches: 0,
      normalizedQuery: normQ,
      tookMs: Math.round(performance.now() - t0),
    };
  }

  const tokens = normQ.split(" ").filter(Boolean);
  const govFilter = opts.governorate?.trim() || "";
  const srcFilter = opts.sourceId?.trim() || "";

  // Score matches: 3 = exact normalized match, 2 = startsWith phrase, 1 = contains all tokens
  const scored: Array<{ score: number; rec: RawRecord }> = [];
  let totalMatches = 0;

  for (let i = 0; i < records.length; i++) {
    const rec = records[i];
    if (srcFilter && rec.sourceId !== srcFilter) continue;
    if (govFilter) {
      const src = sourcesById.get(rec.sourceId);
      if (!src || src.governorate_en !== govFilter) continue;
    }

    // Fast all-token check
    let allMatch = true;
    for (let t = 0; t < tokens.length; t++) {
      if (!rec.norm.includes(tokens[t])) {
        allMatch = false;
        break;
      }
    }
    if (!allMatch) continue;

    totalMatches++;
    let score = 1;
    if (rec.norm === normQ) {
      score = 4;
    } else if (rec.norm.startsWith(normQ)) {
      score = 3;
    } else if (rec.norm.includes(normQ)) {
      score = 2;
    }

    if (scored.length < limit * 4) {
      scored.push({ score, rec });
    } else if (score > 1) {
      // Replace a lower-scored entry if we have a stronger match
      const idx = scored.findIndex((x) => x.score < score);
      if (idx !== -1) scored[idx] = { score, rec };
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, limit);

  const results: SearchResultItem[] = top.map(({ rec }) => {
    const source = sourcesById.get(rec.sourceId)!;
    const secInfo: SectorInfo | null = resolveSector(
      rec.sector,
      source.governorate_en
    );
    return {
      name: rec.name,
      ministry: rec.ministry,
      plot: rec.plot,
      sector: rec.sector,
      source,
      location: secInfo
        ? {
            nameKu: secInfo.nameKu,
            nameEn: secInfo.nameEn,
            nearestKu: secInfo.nearestKu,
            nearestEn: secInfo.nearestEn,
            lat: secInfo.lat,
            lng: secInfo.lng,
            isApproximate: true,
          }
        : null,
    };
  });

  return {
    results,
    totalMatches,
    normalizedQuery: normQ,
    tookMs: Math.round(performance.now() - t0),
  };
}
