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

export interface SectorFilterOption {
  id: string;
  nameKu: string;
  nameEn: string;
  governorateEn: string;
  count: number;
}

interface RawRecord {
  norm: string;
  normCompact: string;
  name: string;
  ministry: string;
  plot: string;
  sector: string;
  sectorId: string;
  sourceId: string;
}

export interface SearchResultItem {
  name: string;
  ministry: string;
  plot: string;
  sector: string;
  source: SourceMeta;
  location: {
    id: string;
    nameKu: string;
    nameEn: string;
    nearestKu: string;
    nearestEn: string;
    lat: number;
    lng: number;
    isApproximate: true;
  } | null;
}

export type SortMode = "relevance" | "alpha" | "location" | "phase";

export interface SectorPhaseRow {
  sectorId: string;
  nameKu: string;
  nameEn: string;
  nearestKu: string;
  nearestEn: string;
  lat: number | null;
  lng: number | null;
  governorateEn: string;
  municipalityKu: string;
  municipalityEn: string;
  phaseKu: string;
  phaseEn: string;
  count: number;
}

interface LoadedData {
  records: RawRecord[];
  sourcesById: Map<string, SourceMeta>;
  sources: SourceMeta[];
  stats: StatsMeta;
  sectors: SectorFilterOption[];
  sectorBreakdown: SectorPhaseRow[];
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
  const sectorMap = new Map<string, SectorFilterOption>();
  const breakdownMap = new Map<string, SectorPhaseRow>();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    const parts = line.split("\t");
    if (parts.length < 6) continue;
    const norm = parts[0];
    const sourceId = parts[5];
    const src = sourcesById.get(sourceId);
    const secInfo = src ? resolveSector(parts[4], src.governorate_en) : null;
    const sectorId = secInfo?.id ?? "";

    if (secInfo && src) {
      const existing = sectorMap.get(secInfo.id);
      if (existing) {
        existing.count++;
      } else {
        sectorMap.set(secInfo.id, {
          id: secInfo.id,
          nameKu: secInfo.nameKu,
          nameEn: secInfo.nameEn,
          governorateEn: secInfo.governorateEn,
          count: 1,
        });
      }

      const bKey = `${secInfo.governorateEn}::${src.municipality_en}::${src.phase_en}::${secInfo.id}`;
      const existingB = breakdownMap.get(bKey);
      if (existingB) {
        existingB.count++;
      } else {
        breakdownMap.set(bKey, {
          sectorId: secInfo.id,
          nameKu: secInfo.nameKu,
          nameEn: secInfo.nameEn,
          nearestKu: secInfo.nearestKu,
          nearestEn: secInfo.nearestEn,
          lat: secInfo.lat,
          lng: secInfo.lng,
          governorateEn: secInfo.governorateEn,
          municipalityKu: src.municipality_ku,
          municipalityEn: src.municipality_en,
          phaseKu: src.phase_ku,
          phaseEn: src.phase_en,
          count: 1,
        });
      }
    }

    records.push({
      norm,
      normCompact: norm.replace(/\s+/g, ""),
      name: parts[1],
      ministry: parts[2],
      plot: parts[3],
      sector: parts[4],
      sectorId,
      sourceId,
    });
  }

  const sectors = Array.from(sectorMap.values()).sort(
    (a, b) => b.count - a.count
  );
  const sectorBreakdown = Array.from(breakdownMap.values()).sort(
    (a, b) => b.count - a.count
  );

  cachedData = { records, sourcesById, sources, stats, sectors, sectorBreakdown };
  return cachedData;
}

export interface SearchOptions {
  query: string;
  governorate?: string;
  municipality?: string;
  sourceId?: string;
  sectors?: string[];
  sort?: SortMode;
  limit?: number;
}

export interface SearchFacets {
  governorates: Record<string, number>;
  municipalities: Record<string, number>;
  sectors: Record<string, number>;
  sources: Record<string, number>;
}

export function searchRecords(opts: SearchOptions): {
  results: SearchResultItem[];
  totalMatches: number;
  normalizedQuery: string;
  tookMs: number;
  facets: SearchFacets;
} {
  const t0 = performance.now();
  const { records, sourcesById } = loadData();
  const normQ = normalizeQuery(opts.query);
  const normQCompact = normQ.replace(/\s+/g, "");
  const limit = Math.min(Math.max(opts.limit ?? 60, 1), 150);
  const sort: SortMode = opts.sort ?? "relevance";

  const emptyFacets: SearchFacets = {
    governorates: {},
    municipalities: {},
    sectors: {},
    sources: {},
  };

  if (!normQ || normQ.length < 2) {
    return {
      results: [],
      totalMatches: 0,
      normalizedQuery: normQ,
      tookMs: Math.round(performance.now() - t0),
      facets: emptyFacets,
    };
  }

  const tokens = normQ.split(" ").filter(Boolean);
  const govFilter = opts.governorate?.trim() || "";
  const muniFilter = opts.municipality?.trim() || "";
  const srcFilter = opts.sourceId?.trim() || "";
  const sectorSet =
    opts.sectors && opts.sectors.length > 0 ? new Set(opts.sectors) : null;

  const matched: Array<{ score: number; rec: RawRecord }> = [];
  let totalMatches = 0;

  const facets: SearchFacets = {
    governorates: {},
    municipalities: {},
    sectors: {},
    sources: {},
  };

  for (let i = 0; i < records.length; i++) {
    const rec = records[i];

    // Match every token in any order; also check space-collapsed form so e.g. دەرباز matches دە رباز
    let allMatch = true;
    let usedCompact = false;
    for (let t = 0; t < tokens.length; t++) {
      const tok = tokens[t];
      if (!rec.norm.includes(tok)) {
        if (tok.length >= 3 && rec.normCompact.includes(tok)) {
          usedCompact = true;
        } else {
          allMatch = false;
          break;
        }
      }
    }
    if (!allMatch) continue;

    const src = sourcesById.get(rec.sourceId);
    if (!src) continue;

    // Tally hierarchical facets for this query so dropdowns only show options present in matches
    facets.governorates[src.governorate_en] =
      (facets.governorates[src.governorate_en] ?? 0) + 1;

    if (!govFilter || src.governorate_en === govFilter) {
      facets.municipalities[src.municipality_en] =
        (facets.municipalities[src.municipality_en] ?? 0) + 1;

      if (!muniFilter || src.municipality_en === muniFilter) {
        facets.sources[rec.sourceId] = (facets.sources[rec.sourceId] ?? 0) + 1;
        if (!srcFilter || rec.sourceId === srcFilter) {
          if (rec.sectorId) {
            facets.sectors[rec.sectorId] =
              (facets.sectors[rec.sectorId] ?? 0) + 1;
          }
        }
      }
    }

    // Apply active filters to the result list
    if (govFilter && src.governorate_en !== govFilter) continue;
    if (muniFilter && src.municipality_en !== muniFilter) continue;
    if (srcFilter && rec.sourceId !== srcFilter) continue;
    if (sectorSet && !sectorSet.has(rec.sectorId)) continue;

    totalMatches++;
    let score = usedCompact ? 1 : 2;
    if (rec.norm === normQ || rec.normCompact === normQCompact) {
      score = 5;
    } else if (rec.norm.startsWith(normQ)) {
      score = 4;
    } else if (rec.norm.includes(normQ)) {
      score = 3;
    }

    // Collect up to 2,000 candidates so alphabetical/location/phase sorting is accurate even on broad queries
    if (matched.length < 2000) {
      matched.push({ score, rec });
    } else if (sort === "relevance" && score > 2) {
      const idx = matched.findIndex((x) => x.score < score);
      if (idx !== -1) matched[idx] = { score, rec };
    }
  }

  if (sort === "alpha") {
    matched.sort((a, b) => a.rec.name.localeCompare(b.rec.name, "ar"));
  } else if (sort === "location") {
    matched.sort((a, b) => {
      const sCmp = (a.rec.sector || "ی").localeCompare(b.rec.sector || "ی", "ar");
      if (sCmp !== 0) return sCmp;
      return a.rec.plot.localeCompare(b.rec.plot, undefined, { numeric: true });
    });
  } else if (sort === "phase") {
    matched.sort((a, b) => {
      const da = sourcesById.get(a.rec.sourceId)?.published_date ?? "";
      const db = sourcesById.get(b.rec.sourceId)?.published_date ?? "";
      if (da !== db) return db.localeCompare(da);
      return a.rec.name.localeCompare(b.rec.name, "ar");
    });
  } else {
    // Relevance first, then alphabetical A-Z tie-breaker
    matched.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.rec.name.localeCompare(b.rec.name, "ar");
    });
  }

  const top = matched.slice(0, limit);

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
      location:
        secInfo && secInfo.lat !== null && secInfo.lng !== null
          ? {
              id: secInfo.id,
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
    facets,
  };
}
