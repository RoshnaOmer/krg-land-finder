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
} from "lucide-react";
import type {
  SearchResultItem,
  SectorFilterOption,
  SortMode,
  SourceMeta,
  StatsMeta,
} from "@/lib/search";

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

type Lang = "ku" | "en";
type Tab = "search" | "sources";

const COPY = {
  ku: {
    brandTitle: "دۆزینەوەی زەوی فەرمانبەران",
    brandSub: "هەرێمی کوردستان (٢٠٢٤ – ٢٠٢٦)",
    tabSearch: "گەڕان",
    tabSources: "سەرچاوەکان",
    langToggle: "English",
    heroTitle: "ناوی خۆت بدۆزەرەوە لە لیستی زەوی فەرمانبەران",
    heroSubtitle:
      "گەڕانی خێرا بەناو لیستە بڵاوکراوەکانی شارەوانییەکاندا لەگەڵ نیشاندانی سەرچاوەی فەرمی و شوێنی نزیککراوەی کەرتەکە.",
    searchPlaceholder: "ناوی سیانی یان چواری بنووسە...",
    allGovs: "هەموو پارێزگاکان",
    erbil: "هەولێر",
    suli: "سلێمانی",
    allSources: "هەموو قۆناغ و فایلەکان",
    sectorsBtn: "کەرت / ناوچە",
    sectorsSelected: "کەرت هەڵبژێردراوە",
    sectorsTitle: "هەڵبژاردنی کەرتەکان",
    clearAll: "سڕینەوەی هەمووی",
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
    statErbil: "تۆمارەکانی هەولێر",
    statSuli: "تۆمارەکانی سلێمانی",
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
    githubLink: "لینکی پرۆژەکە لە GitHub",
  },
  en: {
    brandTitle: "KRG Land Finder",
    brandSub: "Employee Land Lists (2024 – 2026)",
    tabSearch: "Search",
    tabSources: "Sources",
    langToggle: "کوردی",
    heroTitle: "Find Your Name in KRG Employee Land Lists",
    heroSubtitle:
      "Instant search across published municipality spreadsheets & PDFs with clickable official source attribution and approximate sector maps.",
    searchPlaceholder: "Enter full or partial name...",
    allGovs: "All Governorates",
    erbil: "Erbil",
    suli: "Sulaymaniyah",
    allSources: "All phases & files",
    sectorsBtn: "Sector / Area",
    sectorsSelected: "sectors",
    sectorsTitle: "Filter by sector",
    clearAll: "Clear all",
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
    statErbil: "Erbil Records",
    statSuli: "Sulaymaniyah Records",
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
    githubLink: "GitHub Project Link",
  },
} as const;

export default function LandFinderApp() {
  const [lang, setLang] = useState<Lang>("ku");
  const [tab, setTab] = useState<Tab>("search");
  const [query, setQuery] = useState("");
  const [governorate, setGovernorate] = useState("");
  const [sourceId, setSourceId] = useState("");
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
  const [sectorMenuOpen, setSectorMenuOpen] = useState(false);
  const [sort, setSort] = useState<SortMode>("relevance");

  const [sources, setSources] = useState<SourceMeta[]>([]);
  const [stats, setStats] = useState<StatsMeta | null>(null);
  const [sectors, setSectors] = useState<SectorFilterOption[]>([]);

  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [totalMatches, setTotalMatches] = useState(0);
  const [tookMs, setTookMs] = useState(0);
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

  // Load metadata, sources, and sectors once
  useEffect(() => {
    fetch("/api/meta")
      .then((r) => r.json())
      .then((data) => {
        if (data.sources) setSources(data.sources);
        if (data.stats) setStats(data.stats);
        if (data.sectors) setSectors(data.sectors);
      })
      .catch((err) => console.error("Failed to load meta:", err));
  }, []);

  // Debounced search
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setTotalMatches(0);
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
  }, [query, governorate, sourceId, selectedSectors, sort]);

  const filteredSources = governorate
    ? sources.filter((s) => s.governorate_en === governorate)
    : sources;

  const filteredSectors = governorate
    ? sectors.filter((s) => s.governorateEn === governorate)
    : sectors;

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
                <div className="gov-pills">
                  <button
                    type="button"
                    className={`filter-pill ${governorate === "" ? "active" : ""}`}
                    onClick={() => {
                      setGovernorate("");
                      setSourceId("");
                      setSelectedSectors([]);
                    }}
                  >
                    {t.allGovs}
                  </button>
                  <button
                    type="button"
                    className={`filter-pill ${governorate === "Erbil" ? "active" : ""}`}
                    onClick={() => {
                      setGovernorate("Erbil");
                      setSourceId("");
                      setSelectedSectors([]);
                    }}
                  >
                    {t.erbil}
                  </button>
                  <button
                    type="button"
                    className={`filter-pill ${
                      governorate === "Sulaymaniyah" ? "active" : ""
                    }`}
                    onClick={() => {
                      setGovernorate("Sulaymaniyah");
                      setSourceId("");
                      setSelectedSectors([]);
                    }}
                  >
                    {t.suli}
                  </button>
                </div>

                <div className="filter-controls">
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
                          {filteredSectors.map((sec) => (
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
                      </div>
                    )}
                  </div>

                  {/* Phase / File select */}
                  <select
                    id="source-filter-select"
                    className="source-select"
                    value={sourceId}
                    onChange={(e) => setSourceId(e.target.value)}
                  >
                    <option value="">{t.allSources}</option>
                    {filteredSources.map((s) => (
                      <option key={s.id} value={s.id}>
                        {lang === "ku" ? s.title_ku : s.title_en} (
                        {s.record_count.toLocaleString()})
                      </option>
                    ))}
                  </select>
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
                      <div className="stat-value">
                        {(stats.by_governorate.Erbil ?? 0).toLocaleString()}
                      </div>
                      <div className="stat-label">{t.statErbil}</div>
                    </div>
                    <div className="stat-tile">
                      <div className="stat-value">
                        {(
                          stats.by_governorate.Sulaymaniyah ?? 0
                        ).toLocaleString()}
                      </div>
                      <div className="stat-label">{t.statSuli}</div>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          <section>
            <div className="hero-section" style={{ marginBottom: "1.25rem" }}>
              <h1 className="hero-title">{t.sourcesHeading}</h1>
              <p className="hero-subtitle" style={{ marginBottom: 0 }}>
                {t.sourcesSub}
              </p>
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
        <p style={{ marginTop: "0.45rem" }}>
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
