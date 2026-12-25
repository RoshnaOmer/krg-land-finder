"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  Search,
  MapPin,
  ExternalLink,
  FileSpreadsheet,
  Database,
  X,
  Info,
  Landmark,
  ChevronDown,
  ArrowUpDown,
  BarChart3,
} from "lucide-react";
import type {
  SearchFacets,
  SearchResultItem,
  SectorFilterOption,
  SectorPhaseRow,
  SortMode,
  SourceMeta,
  StatsMeta,
} from "@/lib/search";

import type { OverviewMapPoint } from "./OverviewMap";

const SectorMap = dynamic(() => import("./SectorMap"), {
  ssr: false,
  loading: () => (
    <div
      className="map-container"
      style={{ display: "grid", placeItems: "center", color: "#71717a" }}
    >
      Loading map...
    </div>
  ),
});

const OverviewMap = dynamic(() => import("./OverviewMap"), {
  ssr: false,
  loading: () => (
    <div
      className="overview-map-canvas"
      style={{ display: "grid", placeItems: "center", color: "#71717a" }}
    >
      Loading map...
    </div>
  ),
});

type Lang = "ku" | "en";
type Tab = "search" | "overview" | "sources";

function roundEstimate(n: number): string {
  if (n < 50) return `~${Math.max(10, Math.round(n / 10) * 10).toLocaleString()}`;
  return `~${(Math.round(n / 100) * 100).toLocaleString()}`;
}

const KRG_REGIONS = [
  { id: "Erbil", nameKu: "هەولێر", nameEn: "Erbil" },
  { id: "Sulaymaniyah", nameKu: "سلێمانی", nameEn: "Sulaymaniyah" },
  { id: "Duhok", nameKu: "دهۆک", nameEn: "Duhok" },
  { id: "Halabja", nameKu: "هەڵەبجە", nameEn: "Halabja" },
  { id: "Zakho", nameKu: "ئیدارەی زاخۆ", nameEn: "Zakho Administration" },
  { id: "Soran", nameKu: "ئیدارەی سۆران", nameEn: "Soran Administration" },
  { id: "Garmian", nameKu: "ئیدارەی گەرمیان", nameEn: "Garmian Administration" },
  { id: "Raparin", nameKu: "ئیدارەی ڕاپەڕین", nameEn: "Raparin Administration" },
] as const;

const COPY = {
  ku: {
    brandTitle: "دۆزینەوەی زەوی فەرمانبەران",
    brandSub: "هەرێمی کوردستان (٢٠٢٤ – ٢٠٢٦)",
    tabSearch: "گەڕان",
    tabOverview: "ئامارەکان",
    tabSources: "سەرچاوەکان",
    langToggle: "English",
    heroTitle: "ناوی خۆت بدۆزەرەوە لە لیستی زەوی فەرمانبەران",
    heroSubtitle:
      "گەڕانی خێرا بەناو لیستە بڵاوکراوەکانی شارەوانییەکاندا لەگەڵ نیشاندانی سەرچاوەی فەرمی و شوێنی نزیککراوەی کەرتەکە.",
    searchPlaceholder: "ناوی سیانی یان چواری بنووسە...",
    allGovs: "هەموو پارێزگا و ئیدارەکان",
    allMunis: "هەموو شارەوانییەکان",
    comingSoon: "هێشتا بڵاونەکراوەتەوە",
    erbil: "هەولێر",
    suli: "سلێمانی",
    allSources: "هەموو قۆناغ و فایلەکان",
    sectorsBtn: "کەرت / ناوچە",
    sectorsSelected: "کەرت هەڵبژێردراوە",
    sectorsTitle: "هەڵبژاردنی کەرتەکان",
    clearAll: "سڕینەوەی هەمووی",
    clearFilters: "پاککردنەوەی فلتەرەکان",
    legendLow: "کەمتر",
    legendHigh: "زیاتر",
    searchHint:
      "دەتوانیت هەر بەشێکی ناوەکە بە هەر ڕیزبەندییەک بنووسیت (بۆ نموونە ناوی یەکەم و باپیر). جیاوازیی پیتەکانی (ک/ك، ی/ي/ێ، ە/هـ/ة) بە خۆکار چارەسەر دەکرێت.",
    searching: "دەگەڕێت...",
    foundPrefix: "دۆزرایەوە:",
    matchesWord: "ئەنجام",
    showingTop: "پیشاندانی یەکەم",
    msWord: "مللیچرکە",
    sortLabel: "ڕیزکردن:",
    sortRelevance: "گونجاوترین (پاشان ئەلفوبێ)",
    sortAlpha: "ئەلفوبێ (أ – ي)",
    sortLocation: "بەپێی کەرت / شوێن",
    sortPhase: "بەپێی قۆناغ (نوێترین)",
    plotLabel: "ژمارەی زەوی:",
    sectorLabel: "کەرت:",
    sourcePrefix: "سەرچاوە:",
    openOriginal: "فایلی فەرمی",
    viewMap: "نەخشەی نزیککراوە",
    noResultsTitle: "هیچ ناوێک نەدۆزرایەوە",
    noResultsDesc:
      "دڵنیابە لە ڕێنووسی ناوەکە یان تەنها ناوی یەکەم و دووەم بنووسە. هەندێک قۆناغی شارەکانی تر هێشتا لە قۆناغی زیادکردندان.",
    idleTitle: "بۆ دەستپێکردن ناوەکەت لە سەرەوە بنووسە",
    idleDesc:
      "دەتوانیت بە ناوی تەواو یان تەنها دوو وشەی ناوەکە بگەڕێیت. هەر ئەنجامێک لینکی فایلی فەرمیی سەرچاوەکەی لەگەڵدایە.",
    statRecords: "کۆی ناوە تۆمارکراوەکان",
    statSources: "فایل و لیستی فەرمی",
    statSectors: "کەرت و ناوچەکان",
    overviewHeading: "ژمارەی نزیککراوەی زەوییەکان بەپێی کەرت",
    overviewSub:
      "دابەشبوونی ژمارەی نزیککراوەی پارچە زەوییەکان بەپێی پارێزگا، شارەوانی و قۆناغ.",
    allPhases: "هەموو قۆناغەکان",
    estTotalLabel: "کۆی نزیککراوە:",
    plotsWord: "پارچە زەوی",
    viewList: "لیست",
    viewMapTab: "نەخشە",
    noPinYet: "بێ نەخشە",
    searchInSector: "گەڕان لەم کەرتە",
    overviewEmpty: "هێشتا لیستی ئەم پارێزگایە/ئیدارەیە زیاد نەکراوە.",
    overviewFootnote:
      "ئەم ژمارانە تەنها خەمڵاندنن (نزیککراونەتەوە بۆ نزیکترین ١٠٠) لەسەر بنەمای لیستە گشتییە کۆکراوەکان و ژمارەی فەرمیی کۆتایی نین.",
    overviewMapNote:
      "بازنەکان شوێنی نزیککراوەی گوند و کەرتە پشتڕاستکراوەکان نیشان دەدەن (قەبارەی بازنە بەپێی ژمارەی نزیککراوەی زەوییەکانە).",
    sourcesHeading: "سەرچاوە و لیستە فەرمییەکان",
    sourcesSub:
      "هەموو زانیارییەکان لە فایلە بڵاوکراوەکانی شارەوانییەکان و میدیاکان کۆکراونەتەوە. کلیک لە هەر فایلێک بکە بۆ بینینی سەرچاوە ڕەسەنەکە.",
    recordsCount: "ناو",
    publisherLabel: "بڵاوکار:",
    dateLabel: "بەروار:",
    municipalityLabel: "شارەوانی:",
    newsLink: "پەڕەی هەواڵ",
    originalFileLink: "کردنەوەی فایلی ڕەسەن",
    mapModalTitle: "شوێنی نزیککراوەی کەرتەکە",
    approxNotice:
      "ئاگاداری: ئەم نەخشەیە تەنها شوێنی گشتیی کەرتەکە و نزیکترین گەڕەک نیشان دەدات و شوێنی وردی پارچە زەوییەکە نییە. نەخشەی وردی پارچە زەوییەکان تەنها لای شارەوانیی پەیوەندیدارە.",
    openGoogleMaps: "کردنەوە لە Google Maps",
    close: "داخستن",
    footerNote:
      "ئەم ماڵپەڕە پرۆژەیەکی سەربەخۆ و نافەرمییە بۆ ئاسانکاریی گەڕان لە لیستە گشتییە بڵاوکراوەکاندا. تکایە هەمیشە لە ڕێگەی فایلی فەرمی و شارەوانییەوە دڵنیاببەوە.",
    footerIssueNote:
      "ئەگەر هەڵەیەکت بینی یان داتایەک هەڵە بوو، تکایە وەک Issue لە GitHub ڕاپۆرتی بکە.",
    githubLink: "لینکی پرۆژەکە لە GitHub",
    githubIssueLink: "ڕاپۆرتکردنی هەڵە (GitHub Issue)",
    phase1MissingOption: "قۆناغی یەکەمی هەولێر — بەردەست نییە",
    phase1MissingNotice:
      "تێبینی: لیستی قۆناغی یەکەمی هەولێر (تشرینی یەکەمی ٢٠٢٤) لە ئێستادا لەم ماڵپەڕەدا نییە چونکە هیچ فایلێکی فەرمیی گشتی بۆ داگرتن بڵاونەکراوەتەوە.",
  },
  en: {
    brandTitle: "KRG Land Finder",
    brandSub: "Employee Land Lists (2024 – 2026)",
    tabSearch: "Search",
    tabOverview: "Overview",
    tabSources: "Sources",
    langToggle: "کوردی",
    heroTitle: "Find Your Name in KRG Employee Land Lists",
    heroSubtitle:
      "Instant search across published municipality spreadsheets & PDFs with clickable official source attribution and approximate sector maps.",
    searchPlaceholder: "Enter full or partial name...",
    allGovs: "All Governorates & Administrations",
    allMunis: "All Municipalities",
    comingSoon: "Not released yet",
    erbil: "Erbil",
    suli: "Sulaymaniyah",
    allSources: "All phases & files",
    sectorsBtn: "Sector / Area",
    sectorsSelected: "sectors",
    sectorsTitle: "Filter by sector",
    clearAll: "Clear all",
    clearFilters: "Clear filters",
    legendLow: "Lower",
    legendHigh: "Higher",
    searchHint:
      "Search any parts of the name in any order (e.g., first & last). Automatically normalizes ک/ك, ی/ي/ێ, and ە/ه/ة variations.",
    searching: "Searching...",
    foundPrefix: "Found:",
    matchesWord: "matches",
    showingTop: "showing top",
    msWord: "ms",
    sortLabel: "Sort:",
    sortRelevance: "Best match (then A–Z)",
    sortAlpha: "Alphabetical (A–Z)",
    sortLocation: "By Sector / Location",
    sortPhase: "By Phase (Newest)",
    plotLabel: "Plot #:",
    sectorLabel: "Sector:",
    sourcePrefix: "Source:",
    openOriginal: "Original File",
    viewMap: "Approximate Map",
    noResultsTitle: "No matching names found",
    noResultsDesc:
      "Try searching with just the first and second name, or clear the governorate/sector filter. Additional municipality lists are being added.",
    idleTitle: "Type a name above to search",
    idleDesc:
      "Search by full or partial name. Every result includes clickable tags linking straight back to the original official file.",
    statRecords: "Total Indexed Names",
    statSources: "Official Source Files",
    statSectors: "Indexed Sectors",
    overviewHeading: "Estimated Lands by Location",
    overviewSub:
      "Approximate distribution of indexed plots by governorate, municipality, and phase.",
    allPhases: "All Phases",
    estTotalLabel: "Estimated total:",
    plotsWord: "plots",
    viewList: "List",
    viewMapTab: "Map",
    noPinYet: "No pin yet",
    searchInSector: "Search this sector",
    overviewEmpty: "No lists have been added for this governorate/administration yet.",
    overviewFootnote:
      "Counts are rounded estimates (nearest 100) derived from indexed public lists and are not official government totals.",
    overviewMapNote:
      "Bubbles indicate verified approximate sector centers, sized by estimated plot count.",
    sourcesHeading: "Sources & Attribution",
    sourcesSub:
      "All records are aggregated from publicly released municipality spreadsheets, PDFs, and media links. Click any file below to verify the original source.",
    recordsCount: "names",
    publisherLabel: "Publisher:",
    dateLabel: "Date:",
    municipalityLabel: "Municipality:",
    newsLink: "Source Article",
    originalFileLink: "Open Original File",
    mapModalTitle: "Approximate Sector Location",
    approxNotice:
      "Disclaimer: This map shows the approximate sector / nearest neighborhood only — not the exact parcel boundary. Exact plot coordinates are held by the relevant Municipality.",
    openGoogleMaps: "Open in Google Maps",
    close: "Close",
    footerNote:
      "Unofficial community aggregator of publicly released municipality land lists. Always verify your allocation with the official file and municipality.",
    footerIssueNote:
      "If you find any error or wrong data, please report it as an issue on GitHub.",
    githubLink: "GitHub Project Link",
    githubIssueLink: "Report an Issue on GitHub",
    phase1MissingOption: "Erbil Phase 1 — Not available",
    phase1MissingNotice:
      "Note: Erbil Phase 1 (Oct 2024) is currently missing from this site because no public downloadable file was published online.",
  },
} as const;

export default function LandFinderApp() {
  const [lang, setLang] = useState<Lang>("ku");
  const [tab, setTab] = useState<Tab>("search");
  const [query, setQuery] = useState("");
  const [governorate, setGovernorate] = useState("");
  const [municipality, setMunicipality] = useState("");
  const [sourceId, setSourceId] = useState("");
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
  const [sectorMenuOpen, setSectorMenuOpen] = useState(false);
  const [sort, setSort] = useState<SortMode>("relevance");

  const [sources, setSources] = useState<SourceMeta[]>([]);
  const [stats, setStats] = useState<StatsMeta | null>(null);
  const [sectors, setSectors] = useState<SectorFilterOption[]>([]);
  const [sectorBreakdown, setSectorBreakdown] = useState<SectorPhaseRow[]>([]);
  const [overviewGov, setOverviewGov] = useState("");
  const [overviewMuni, setOverviewMuni] = useState("");
  const [overviewPhase, setOverviewPhase] = useState("");
  const [overviewMobileView, setOverviewMobileView] = useState<"list" | "map">("list");
  const [focusedMapSector, setFocusedMapSector] = useState<string | null>(null);
  const [mapResetTick, setMapResetTick] = useState(0);

  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [totalMatches, setTotalMatches] = useState(0);
  const [tookMs, setTookMs] = useState(0);
  const [facets, setFacets] = useState<SearchFacets | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const [mapTarget, setMapTarget] = useState<SearchResultItem | null>(null);
  const sectorPickerRef = useRef<HTMLDivElement | null>(null);

  const t = COPY[lang];

  // Sync HTML direction with language
  useEffect(() => {
    document.documentElement.dir = lang === "ku" ? "rtl" : "ltr";
    document.documentElement.lang = lang === "ku" ? "ckb" : "en";
  }, [lang]);

  // Close sector popover on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        sectorPickerRef.current &&
        !sectorPickerRef.current.contains(e.target as Node)
      ) {
        setSectorMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Load metadata, sources, sectors, and breakdown once
  useEffect(() => {
    fetch("/api/meta")
      .then((r) => r.json())
      .then((data) => {
        if (data.sources) setSources(data.sources);
        if (data.stats) setStats(data.stats);
        if (data.sectors) setSectors(data.sectors);
        if (data.sectorBreakdown) setSectorBreakdown(data.sectorBreakdown);
      })
      .catch((err) => console.error("Failed to load meta:", err));
  }, []);

  // Debounced search
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setTotalMatches(0);
      setFacets(null);
      setHasSearched(false);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ q: trimmed, sort });
        if (governorate) params.set("governorate", governorate);
        if (municipality) params.set("municipality", municipality);
        if (sourceId) params.set("source", sourceId);
        if (selectedSectors.length > 0) {
          params.set("sectors", selectedSectors.join(","));
        }
        const res = await fetch(`/api/search?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        setResults(data.results ?? []);
        setTotalMatches(data.totalMatches ?? 0);
        setTookMs(data.tookMs ?? 0);
        setFacets(data.facets ?? null);
        setHasSearched(true);
      } catch (err: unknown) {
        if ((err as { name?: string })?.name !== "AbortError") {
          console.error(err);
        }
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, governorate, municipality, sourceId, selectedSectors, sort]);

  const activeFacets = hasSearched && facets ? facets : null;
  const hasActiveFilters = Boolean(
    governorate || municipality || sourceId || selectedSectors.length > 0
  );

  // Distinct municipalities available for the selected governorate in Search (scoped to matches when searching)
  const searchMunis = (() => {
    if (!governorate) return [];
    const map = new Map<string, string>();
    for (const s of sources) {
      if (s.governorate_en !== governorate) continue;
      if (activeFacets && !(activeFacets.municipalities[s.municipality_en] > 0) && s.municipality_en !== municipality) {
        continue;
      }
      if (!map.has(s.municipality_en)) {
        map.set(s.municipality_en, s.municipality_ku);
      }
    }
    return Array.from(map.entries());
  })();

  const filteredSources = sources.filter((s) => {
    if (governorate && s.governorate_en !== governorate) return false;
    if (municipality && s.municipality_en !== municipality) return false;
    if (activeFacets && !(activeFacets.sources[s.id] > 0) && s.id !== sourceId) {
      return false;
    }
    return true;
  });

  const selectedSourceObj = sourceId
    ? sources.find((s) => s.id === sourceId) ?? null
    : null;

  // Build hierarchical sector groups scoped by Governorate -> Municipality -> Phase (and active search facets)
  const filteredSectorGroups = (() => {
    const groupMap = new Map<
      string,
      {
        muniEn: string;
        muniKu: string;
        sectors: Map<string, { id: string; nameKu: string; nameEn: string; count: number }>;
      }
    >();

    for (const r of sectorBreakdown) {
      if (governorate && r.governorateEn !== governorate) continue;
      if (municipality && r.municipalityEn !== municipality) continue;
      if (
        selectedSourceObj &&
        (r.municipalityEn !== selectedSourceObj.municipality_en ||
          r.phaseEn !== selectedSourceObj.phase_en)
      ) {
        continue;
      }
      if (
        activeFacets &&
        !(activeFacets.sectors[r.sectorId] > 0) &&
        !selectedSectors.includes(r.sectorId)
      ) {
        continue;
      }

      let grp = groupMap.get(r.municipalityEn);
      if (!grp) {
        grp = {
          muniEn: r.municipalityEn,
          muniKu: r.municipalityKu,
          sectors: new Map(),
        };
        groupMap.set(r.municipalityEn, grp);
      }
      const ex = grp.sectors.get(r.sectorId);
      const countVal = activeFacets
        ? activeFacets.sectors[r.sectorId] ?? 0
        : r.count;
      if (ex) {
        if (!activeFacets) ex.count += r.count;
      } else {
        grp.sectors.set(r.sectorId, {
          id: r.sectorId,
          nameKu: r.nameKu,
          nameEn: r.nameEn,
          count: countVal,
        });
      }
    }

    return Array.from(groupMap.values()).map((g) => ({
      muniEn: g.muniEn,
      muniKu: g.muniKu,
      items: Array.from(g.sectors.values()).sort((a, b) => b.count - a.count),
    }));
  })();

  const toggleSector = (id: string) => {
    setSelectedSectors((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <div className="brand" onClick={() => setTab("search")}>
            <div className="brand-mark">
              <Landmark size={20} />
            </div>
            <div>
              <div className="brand-title">{t.brandTitle}</div>
              <div className="brand-sub">{t.brandSub}</div>
            </div>
          </div>

          <div className="header-actions">
            <div className="nav-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "search"}
                className={`nav-tab ${tab === "search" ? "active" : ""}`}
                onClick={() => setTab("search")}
              >
                <Search size={15} />
                {t.tabSearch}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "overview"}
                className={`nav-tab ${tab === "overview" ? "active" : ""}`}
                onClick={() => setTab("overview")}
              >
                <BarChart3 size={15} />
                {t.tabOverview}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "sources"}
                className={`nav-tab ${tab === "sources" ? "active" : ""}`}
                onClick={() => setTab("sources")}
              >
                <Database size={15} />
                {t.tabSources}
                {stats ? ` (${stats.total_sources})` : ""}
              </button>
            </div>

            <button
              type="button"
              className="lang-btn"
              onClick={() => setLang(lang === "ku" ? "en" : "ku")}
            >
              {t.langToggle}
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {tab === "search" ? (
          <>
            <section className="hero-section">
              <h1 className="hero-title">{t.heroTitle}</h1>
              <p className="hero-subtitle">{t.heroSubtitle}</p>

              <div className="search-box-wrap">
                <Search size={20} className="search-icon" />
                <input
                  id="land-search-input"
                  type="search"
                  className="search-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  autoComplete="off"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    className="clear-btn"
                    onClick={() => setQuery("")}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="filters-row">
                <div className="filter-controls" style={{ width: "100%" }}>
                  {/* Governorate / Administration filter (scoped to matches when searching) */}
                  <select
                    id="gov-filter-select"
                    className="source-select"
                    value={governorate}
                    onChange={(e) => {
                      setGovernorate(e.target.value);
                      setMunicipality("");
                      setSourceId("");
                      setSelectedSectors([]);
                    }}
                  >
                    <option value="">{t.allGovs}</option>
                    {KRG_REGIONS.map((reg) => {
                      const label = lang === "ku" ? reg.nameKu : reg.nameEn;
                      if (activeFacets) {
                        const matchCount = activeFacets.governorates[reg.id] ?? 0;
                        if (matchCount === 0 && governorate !== reg.id) return null;
                        return (
                          <option key={reg.id} value={reg.id}>
                            {label} ({matchCount.toLocaleString()})
                          </option>
                        );
                      }
                      const hasData = (stats?.by_governorate[reg.id] ?? 0) > 0;
                      return (
                        <option key={reg.id} value={reg.id} disabled={!hasData}>
                          {hasData ? label : `${label} (${t.comingSoon})`}
                        </option>
                      );
                    })}
                  </select>

                  {/* Sub-lookup: Municipality (appears when governorate has multiple municipalities) */}
                  {searchMunis.length > 1 && (
                    <select
                      id="muni-filter-select"
                      className="source-select"
                      value={municipality}
                      onChange={(e) => {
                        setMunicipality(e.target.value);
                        setSourceId("");
                        setSelectedSectors([]);
                      }}
                    >
                      <option value="">{t.allMunis}</option>
                      {searchMunis.map(([mEn, mKu]) => {
                        const mLabel = lang === "ku" ? mKu : mEn;
                        const cnt = activeFacets?.municipalities[mEn];
                        return (
                          <option key={mEn} value={mEn}>
                            {cnt !== undefined
                              ? `${mLabel} (${cnt.toLocaleString()})`
                              : mLabel}
                          </option>
                        );
                      })}
                    </select>
                  )}

                  {/* Multi-select Sector Picker */}
                  <div className="sector-picker-wrap" ref={sectorPickerRef}>
                    <button
                      type="button"
                      className={`sector-picker-btn ${
                        selectedSectors.length > 0 ? "has-selection" : ""
                      }`}
                      onClick={() => setSectorMenuOpen((o) => !o)}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                        <MapPin size={14} />
                        {selectedSectors.length > 0
                          ? `${selectedSectors.length} ${t.sectorsSelected}`
                          : t.sectorsBtn}
                      </span>
                      <ChevronDown size={14} />
                    </button>

                    {sectorMenuOpen && (
                      <div className="sector-popover">
                        <div className="sector-popover-head">
                          <span>{t.sectorsTitle}</span>
                          {selectedSectors.length > 0 && (
                            <button
                              type="button"
                              className="sector-clear-link"
                              onClick={() => setSelectedSectors([])}
                            >
                              {t.clearAll}
                            </button>
                          )}
                        </div>
                        <div className="sector-options-list">
                          {filteredSectorGroups.map((grp) => (
                            <div key={grp.muniEn}>
                              {filteredSectorGroups.length > 1 && (
                                <div className="sector-group-label">
                                  {lang === "ku" ? grp.muniKu : grp.muniEn}
                                </div>
                              )}
                              {grp.items.map((sec) => (
                                <label key={sec.id} className="sector-option-row">
                                  <span className="sector-option-left">
                                    <input
                                      type="checkbox"
                                      checked={selectedSectors.includes(sec.id)}
                                      onChange={() => toggleSector(sec.id)}
                                    />
                                    <span>
                                      {lang === "ku" ? sec.nameKu : sec.nameEn}
                                    </span>
                                  </span>
                                  <span className="sector-option-count">
                                    {sec.count.toLocaleString()}
                                  </span>
                                </label>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Phase / File select */}
                  <select
                    id="source-filter-select"
                    className="source-select"
                    value={sourceId}
                    onChange={(e) => {
                      setSourceId(e.target.value);
                      setSelectedSectors([]);
                    }}
                  >
                    <option value="">{t.allSources}</option>
                    {filteredSources.map((s) => {
                      const cnt = activeFacets
                        ? activeFacets.sources[s.id] ?? 0
                        : s.record_count;
                      return (
                        <option key={s.id} value={s.id}>
                          {lang === "ku" ? s.title_ku : s.title_en} (
                          {cnt.toLocaleString()})
                        </option>
                      );
                    })}
                    {(governorate === "" || governorate === "Erbil") &&
                      (municipality === "" ||
                        municipality === "Erbil City Municipality") && (
                        <option value="" disabled>
                          {t.phase1MissingOption}
                        </option>
                      )}
                  </select>

                  {/* 1-click Clear all filters button */}
                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="clear-filters-btn"
                      onClick={() => {
                        setGovernorate("");
                        setMunicipality("");
                        setSourceId("");
                        setSelectedSectors([]);
                      }}
                    >
                      <X size={14} />
                      {t.clearFilters}
                    </button>
                  )}
                </div>
              </div>

              {selectedSectors.length > 0 && (
                <div className="selected-chips">
                  {selectedSectors.map((id) => {
                    const sec = sectors.find((s) => s.id === id);
                    if (!sec) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        className="selected-chip"
                        onClick={() => toggleSector(id)}
                      >
                        <span>{lang === "ku" ? sec.nameKu : sec.nameEn}</span>
                        <X size={12} />
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="search-hint">
                <Info size={15} />
                <span>{t.searchHint}</span>
              </div>
            </section>

            {/* Search results area */}
            {loading && (
              <div className="empty-state">
                <p>{t.searching}</p>
              </div>
            )}

            {!loading && hasSearched && (
              <>
                <div className="results-meta">
                  <div>
                    <strong>
                      {t.foundPrefix} {totalMatches.toLocaleString()}{" "}
                      {t.matchesWord}
                    </strong>
                    {totalMatches > results.length && (
                      <span>
                        {" "}
                        ({t.showingTop} {results.length})
                      </span>
                    )}
                    <span style={{ marginInlineStart: "0.5rem", opacity: 0.7 }}>
                      • {tookMs} {t.msWord}
                    </span>
                  </div>

                  <div className="sort-wrap">
                    <ArrowUpDown size={14} />
                    <label htmlFor="results-sort-select">{t.sortLabel}</label>
                    <select
                      id="results-sort-select"
                      className="sort-select"
                      value={sort}
                      onChange={(e) => setSort(e.target.value as SortMode)}
                    >
                      <option value="relevance">{t.sortRelevance}</option>
                      <option value="alpha">{t.sortAlpha}</option>
                      <option value="location">{t.sortLocation}</option>
                      <option value="phase">{t.sortPhase}</option>
                    </select>
                  </div>
                </div>

                {results.length === 0 ? (
                  <div className="empty-state">
                    <h3>{t.noResultsTitle}</h3>
                    <p>{t.noResultsDesc}</p>
                    <p
                      style={{
                        marginTop: "0.65rem",
                        fontSize: "0.86rem",
                        color: "var(--muted)",
                      }}
                    >
                      {t.phase1MissingNotice}
                    </p>
                  </div>
                ) : (
                  <div className="results-list">
                    {results.map((item, idx) => (
                      <article
                        key={`${item.source.id}-${item.plot}-${idx}`}
                        className="result-card"
                      >
                        <div className="result-top">
                          <div>
                            <div className="result-name">{item.name}</div>
                            {item.ministry && (
                              <div className="result-ministry">
                                {item.ministry}
                              </div>
                            )}
                          </div>

                          <div className="plot-badge-group">
                            {item.plot && (
                              <span className="plot-badge">
                                {t.plotLabel} {item.plot}
                              </span>
                            )}
                            {item.sector && (
                              <span className="sector-badge">
                                {t.sectorLabel} {item.sector}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="result-footer">
                          <div className="source-tags">
                            <button
                              type="button"
                              className="source-tag"
                              onClick={() => {
                                setSourceId(item.source.id);
                              }}
                              title={
                                lang === "ku"
                                  ? item.source.title_ku
                                  : item.source.title_en
                              }
                            >
                              <FileSpreadsheet size={13} />
                              <span>
                                {lang === "ku"
                                  ? `${item.source.governorate_ku} • ${item.source.phase_ku}`
                                  : `${item.source.governorate_en} • ${item.source.phase_en}`}
                              </span>
                            </button>

                            <a
                              href={item.source.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="source-tag"
                            >
                              <ExternalLink size={13} />
                              <span>
                                {t.openOriginal} (
                                {item.source.file_type.toUpperCase()})
                              </span>
                            </a>
                          </div>

                          {item.location && (
                            <button
                              type="button"
                              className="map-btn"
                              onClick={() => setMapTarget(item)}
                            >
                              <MapPin size={15} />
                              {t.viewMap}
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}

            {!loading && !hasSearched && (
              <>
                <div className="empty-state">
                  <h3>{t.idleTitle}</h3>
                  <p>{t.idleDesc}</p>
                </div>

                {stats && (
                  <div className="stats-strip">
                    <div className="stat-tile">
                      <div className="stat-value">
                        {stats.total_records.toLocaleString()}
                      </div>
                      <div className="stat-label">{t.statRecords}</div>
                    </div>
                    <div className="stat-tile">
                      <div className="stat-value">{stats.total_sources}</div>
                      <div className="stat-label">{t.statSources}</div>
                    </div>
                    <div className="stat-tile">
                      <div className="stat-value">{sectors.length}</div>
                      <div className="stat-label">{t.statSectors}</div>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        ) : tab === "overview" ? (
          (() => {
            const govRows = overviewGov
              ? sectorBreakdown.filter((r) => r.governorateEn === overviewGov)
              : sectorBreakdown;

            // Distinct municipalities for the selected governorate
            const muniMap = new Map<string, string>();
            for (const r of govRows) {
              if (!muniMap.has(r.municipalityEn)) {
                muniMap.set(r.municipalityEn, r.municipalityKu);
              }
            }
            const availableMunis = overviewGov ? Array.from(muniMap.entries()) : [];

            const muniRows = overviewMuni
              ? govRows.filter((r) => r.municipalityEn === overviewMuni)
              : govRows;

            // Distinct phases for the selected municipality (only show phase pills when a single municipality has multiple phases)
            const phaseMap = new Map<string, string>();
            if (overviewMuni || availableMunis.length === 1) {
              for (const r of muniRows) {
                if (!phaseMap.has(r.phaseEn)) phaseMap.set(r.phaseEn, r.phaseKu);
              }
            }
            const availablePhases = Array.from(phaseMap.entries());

            const filteredRows = overviewPhase
              ? muniRows.filter((r) => r.phaseEn === overviewPhase)
              : muniRows;

            // Aggregate by sector
            const aggMap = new Map<
              string,
              {
                id: string;
                nameKu: string;
                nameEn: string;
                nearestKu: string;
                nearestEn: string;
                lat: number | null;
                lng: number | null;
                gov: string;
                count: number;
              }
            >();
            for (const r of filteredRows) {
              const ex = aggMap.get(r.sectorId);
              if (ex) {
                ex.count += r.count;
              } else {
                aggMap.set(r.sectorId, {
                  id: r.sectorId,
                  nameKu: r.nameKu,
                  nameEn: r.nameEn,
                  nearestKu: r.nearestKu,
                  nearestEn: r.nearestEn,
                  lat: r.lat,
                  lng: r.lng,
                  gov: r.governorateEn,
                  count: r.count,
                });
              }
            }
            const chartRows = Array.from(aggMap.values()).sort(
              (a, b) => b.count - a.count
            );
            const totalCount = chartRows.reduce((acc, r) => acc + r.count, 0);
            const maxCount = chartRows[0]?.count ?? 1;
            const selectedReg = KRG_REGIONS.find((r) => r.id === overviewGov);

            const mapPoints: OverviewMapPoint[] = chartRows
              .filter((r) => r.lat !== null && r.lng !== null)
              .map((r) => ({
                id: r.id,
                name: lang === "ku" ? r.nameKu : r.nameEn,
                nearest: lang === "ku" ? r.nearestKu : r.nearestEn,
                gov: r.gov,
                lat: r.lat as number,
                lng: r.lng as number,
                count: r.count,
                estLabel: `${roundEstimate(r.count)} ${t.plotsWord}`,
              }));

            return (
              <section>
                <div className="hero-section" style={{ marginBottom: "1.25rem" }}>
                  <h1 className="hero-title">{t.overviewHeading}</h1>
                  <p className="hero-subtitle">{t.overviewSub}</p>

                  {/* Cascading Governorate -> Municipality filter */}
                  <div className="filter-controls">
                    <select
                      id="overview-gov-select"
                      className="source-select"
                      value={overviewGov}
                      onChange={(e) => {
                        setOverviewGov(e.target.value);
                        setOverviewMuni("");
                        setOverviewPhase("");
                        setFocusedMapSector(null);
                      }}
                    >
                      <option value="">{t.allGovs}</option>
                      {KRG_REGIONS.map((reg) => {
                        const hasData = (stats?.by_governorate[reg.id] ?? 0) > 0;
                        const label = lang === "ku" ? reg.nameKu : reg.nameEn;
                        return (
                          <option key={reg.id} value={reg.id} disabled={!hasData}>
                            {hasData ? label : `${label} (${t.comingSoon})`}
                          </option>
                        );
                      })}
                    </select>

                    {availableMunis.length > 1 && (
                      <select
                        id="overview-muni-select"
                        className="source-select"
                        value={overviewMuni}
                        onChange={(e) => {
                          setOverviewMuni(e.target.value);
                          setOverviewPhase("");
                          setFocusedMapSector(null);
                        }}
                      >
                        <option value="">{t.allMunis}</option>
                        {availableMunis.map(([mEn, mKu]) => (
                          <option key={mEn} value={mEn}>
                            {lang === "ku" ? mKu : mEn}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {/* Phase pills (only shown once a municipality with multiple phases is active) */}
                  {availablePhases.length > 1 && (
                    <div className="phase-pills">
                      <button
                        type="button"
                        className={`phase-pill ${
                          overviewPhase === "" ? "active" : ""
                        }`}
                        onClick={() => setOverviewPhase("")}
                      >
                        {t.allPhases}
                      </button>
                      {availablePhases.map(([pEn, pKu]) => (
                        <button
                          key={pEn}
                          type="button"
                          className={`phase-pill ${
                            overviewPhase === pEn ? "active" : ""
                          }`}
                          onClick={() => setOverviewPhase(pEn)}
                        >
                          {lang === "ku" ? pKu : pEn}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Mobile List | Map toggle */}
                <div className="overview-view-toggle">
                  <div className="nav-tabs">
                    <button
                      type="button"
                      className={`nav-tab ${
                        overviewMobileView === "list" ? "active" : ""
                      }`}
                      onClick={() => setOverviewMobileView("list")}
                    >
                      <BarChart3 size={14} />
                      {t.viewList}
                    </button>
                    <button
                      type="button"
                      className={`nav-tab ${
                        overviewMobileView === "map" ? "active" : ""
                      }`}
                      onClick={() => setOverviewMobileView("map")}
                    >
                      <MapPin size={14} />
                      {t.viewMapTab}
                    </button>
                  </div>
                </div>

                <div className="overview-split">
                  {/* Left / Primary: Stacked Bar Chart */}
                  <div
                    className={`chart-card ${
                      overviewMobileView !== "list" ? "overview-hidden-mobile" : ""
                    }`}
                  >
                    <div className="chart-header">
                      <div className="chart-title">
                        <button
                          type="button"
                          className="chart-crumb-btn"
                          onClick={() => {
                            setOverviewGov("");
                            setOverviewMuni("");
                            setOverviewPhase("");
                            setFocusedMapSector(null);
                            setMapResetTick((n) => n + 1);
                          }}
                        >
                          {t.allGovs}
                        </button>
                        {selectedReg && (
                          <>
                            <span style={{ color: "var(--ink-muted)" }}>/</span>
                            <button
                              type="button"
                              className="chart-crumb-btn"
                              onClick={() => {
                                setOverviewMuni("");
                                setOverviewPhase("");
                                setFocusedMapSector(null);
                                setMapResetTick((n) => n + 1);
                              }}
                            >
                              {lang === "ku"
                                ? selectedReg.nameKu
                                : selectedReg.nameEn}
                            </button>
                          </>
                        )}
                        {overviewMuni && (
                          <>
                            <span style={{ color: "var(--ink-muted)" }}>/</span>
                            <button
                              type="button"
                              className="chart-crumb-btn"
                              onClick={() => {
                                setOverviewPhase("");
                                setFocusedMapSector(null);
                                setMapResetTick((n) => n + 1);
                              }}
                            >
                              {lang === "ku"
                                ? muniMap.get(overviewMuni) ?? overviewMuni
                                : overviewMuni}
                            </button>
                          </>
                        )}
                        {overviewPhase && (
                          <>
                            <span style={{ color: "var(--ink-muted)" }}>/</span>
                            <button
                              type="button"
                              className="chart-crumb-btn"
                              onClick={() => {
                                setFocusedMapSector(null);
                                setMapResetTick((n) => n + 1);
                              }}
                            >
                              {lang === "ku"
                                ? phaseMap.get(overviewPhase) ?? overviewPhase
                                : overviewPhase}
                            </button>
                          </>
                        )}
                      </div>
                      <div className="chart-total">
                        {t.estTotalLabel} {roundEstimate(totalCount)} {t.plotsWord}
                      </div>
                    </div>

                    <div className="chart-list">
                      {chartRows.map((row) => {
                        const pct =
                          totalCount > 0
                            ? Math.round((row.count / totalCount) * 100)
                            : 0;
                        const barWidth = Math.max(
                          3,
                          Math.round((row.count / maxCount) * 100)
                        );
                        const hasPin = row.lat !== null && row.lng !== null;
                        return (
                          <button
                            key={row.id}
                            type="button"
                            className="chart-row"
                            onClick={() => {
                              if (hasPin) {
                                setFocusedMapSector(row.id);
                              } else {
                                setGovernorate(row.gov);
                                setMunicipality(overviewMuni);
                                setSelectedSectors([row.id]);
                                setSourceId("");
                                setTab("search");
                              }
                            }}
                          >
                            <div className="chart-row-top">
                              <span className="chart-row-name">
                                {lang === "ku" ? row.nameKu : row.nameEn}
                                {!hasPin && (
                                  <span className="no-pin-tag">{t.noPinYet}</span>
                                )}
                              </span>
                              <span className="chart-row-val">
                                {roundEstimate(row.count)}
                                <span className="chart-row-pct">({pct}%)</span>
                              </span>
                            </div>
                            <div className="chart-track">
                              <div
                                className="chart-fill"
                                style={{ width: `${barWidth}%` }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="chart-footnote">{t.overviewFootnote}</div>
                  </div>

                  {/* Right / Secondary: Proportional Bubble Map */}
                  <div
                    className={`overview-map-card ${
                      overviewMobileView !== "map" ? "overview-hidden-mobile" : ""
                    }`}
                  >
                    <OverviewMap
                      points={mapPoints}
                      focusedId={focusedMapSector}
                      resetTick={mapResetTick}
                      searchActionLabel={t.searchInSector}
                      onSelectSector={(pt) => {
                        setGovernorate(pt.gov);
                        setMunicipality(overviewMuni);
                        setSelectedSectors([pt.id]);
                        setSourceId("");
                        setTab("search");
                      }}
                    />
                    <div className="map-legend">
                      <span className="map-legend-ramp">
                        <span>{t.legendLow}</span>
                        <span
                          className="legend-dot"
                          style={{
                            width: 10,
                            height: 10,
                            background: "rgba(161, 161, 170, 0.35)",
                            border: "1.5px solid #52525b",
                          }}
                        />
                        <span
                          className="legend-dot"
                          style={{
                            width: 13,
                            height: 13,
                            background: "rgba(82, 82, 91, 0.42)",
                            border: "1.5px solid #27272a",
                          }}
                        />
                        <span
                          className="legend-dot"
                          style={{
                            width: 16,
                            height: 16,
                            background: "rgba(39, 39, 42, 0.48)",
                            border: "1.5px solid #18181b",
                          }}
                        />
                        <span
                          className="legend-dot"
                          style={{
                            width: 19,
                            height: 19,
                            background: "rgba(9, 9, 11, 0.56)",
                            border: "2px solid #09090b",
                          }}
                        />
                        <span>{t.legendHigh}</span>
                      </span>
                    </div>
                    <div className="chart-footnote" style={{ marginTop: "0.55rem" }}>
                      {t.overviewMapNote}
                    </div>
                  </div>
                </div>
              </section>
            );
          })()
        ) : (
          <section>
            <div className="hero-section" style={{ marginBottom: "1.25rem" }}>
              <h1 className="hero-title">{t.sourcesHeading}</h1>
              <p className="hero-subtitle" style={{ marginBottom: 0 }}>
                {t.sourcesSub}
              </p>
            </div>

            <div
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: "12px",
                padding: "0.85rem 1.05rem",
                marginBottom: "1.15rem",
                fontSize: "0.9rem",
                color: "var(--muted)",
                lineHeight: 1.6,
              }}
            >
              <span>{t.phase1MissingNotice} </span>
              <a
                href="https://github.com/RoshnaOmer/krg-land-finder/issues"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: "var(--ink)",
                  fontWeight: 600,
                  textDecoration: "underline",
                  textUnderlineOffset: "3px",
                }}
              >
                {t.githubIssueLink}
              </a>
            </div>

            <div className="sources-grid">
              {sources.map((src) => (
                <article key={src.id} className="source-card">
                  <div>
                    <div className="source-card-header">
                      <div className="source-card-title">
                        {lang === "ku" ? src.title_ku : src.title_en}
                      </div>
                      <span className="source-count-pill">
                        {src.record_count.toLocaleString()} {t.recordsCount}
                      </span>
                    </div>

                    <div
                      className="source-card-meta"
                      style={{ marginTop: "0.55rem" }}
                    >
                      <div>
                        <strong>{t.municipalityLabel}</strong>{" "}
                        {lang === "ku"
                          ? src.municipality_ku
                          : src.municipality_en}
                      </div>
                      <div>
                        <strong>{t.publisherLabel}</strong>{" "}
                        {lang === "ku" ? src.publisher_ku : src.publisher_en}
                      </div>
                      <div>
                        <strong>{t.dateLabel}</strong> {src.published_date}
                      </div>
                    </div>
                  </div>

                  <div className="source-card-links">
                    <a
                      href={src.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-btn primary"
                    >
                      <ExternalLink size={13} />
                      {t.originalFileLink}
                    </a>
                    {src.articles && src.articles.length > 0
                      ? src.articles.map((art, i) => (
                          <a
                            key={`${src.id}-art-${i}`}
                            href={art.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="link-btn"
                          >
                            <ExternalLink size={13} />
                            {lang === "ku" ? art.label_ku : art.label_en}
                          </a>
                        ))
                      : src.source_page_url && (
                          <a
                            href={src.source_page_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="link-btn"
                          >
                            <ExternalLink size={13} />
                            {t.newsLink}
                          </a>
                        )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <p>{t.footerNote}</p>
        <p style={{ marginTop: "0.35rem" }}>{t.footerIssueNote}</p>
        <p
          style={{
            marginTop: "0.55rem",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "center",
            gap: "0.45rem 1rem",
          }}
        >
          <a
            href="https://github.com/RoshnaOmer/krg-land-finder"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
              fontWeight: 600,
              color: "var(--ink)",
              textDecoration: "underline",
              textUnderlineOffset: "3px",
            }}
          >
            <ExternalLink size={13} />
            {t.githubLink}
          </a>
          <a
            href="https://github.com/RoshnaOmer/krg-land-finder/issues"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
              fontWeight: 600,
              color: "var(--ink)",
              textDecoration: "underline",
              textUnderlineOffset: "3px",
            }}
          >
            <ExternalLink size={13} />
            {t.githubIssueLink}
          </a>
        </p>
      </footer>

      {/* Approximate Sector Map Modal */}
      {mapTarget && mapTarget.location && (
        <div
          className="modal-backdrop"
          onClick={() => setMapTarget(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div className="modal-title">
                  {t.mapModalTitle}:{" "}
                  {lang === "ku"
                    ? mapTarget.location.nameKu
                    : mapTarget.location.nameEn}
                </div>
                <div className="modal-sub">
                  {lang === "ku"
                    ? mapTarget.location.nearestKu
                    : mapTarget.location.nearestEn}
                </div>
              </div>
              <button
                type="button"
                className="modal-close"
                aria-label={t.close}
                onClick={() => setMapTarget(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              <div className="approx-notice">{t.approxNotice}</div>

              <SectorMap
                lat={mapTarget.location.lat}
                lng={mapTarget.location.lng}
                label={
                  lang === "ku"
                    ? mapTarget.location.nameKu
                    : mapTarget.location.nameEn
                }
                nearest={
                  lang === "ku"
                    ? mapTarget.location.nearestKu
                    : mapTarget.location.nearestEn
                }
              />

              <div className="modal-actions">
                <div style={{ fontSize: "0.86rem", color: "#52525b" }}>
                  <strong>{mapTarget.name}</strong>
                  {mapTarget.plot ? ` • ${t.plotLabel} ${mapTarget.plot}` : ""}
                </div>

                <a
                  href={`https://www.google.com/maps?q=${mapTarget.location.lat},${mapTarget.location.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="map-btn"
                >
                  <ExternalLink size={15} />
                  {t.openGoogleMaps}
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
