#!/usr/bin/env python3
"""
Ingest all official KRG land distribution spreadsheets (.xlsx) and PDFs (.pdf)
listed in data/sources.csv into a unified, normalized, gzip-compressed TSV index
plus sources.json and sector summary stats.

Usage:
    python3 scripts/ingest.py
"""
from __future__ import annotations

import csv
import gzip
import json
import os
import re
import unicodedata
from collections import Counter
from pathlib import Path

import openpyxl
import pymupdf

ROOT = Path(__file__).resolve().parent.parent
SOURCES_CSV = ROOT / "data" / "sources.csv"
OUT_RECORDS_GZ = ROOT / "data" / "records.tsv.gz"
OUT_SOURCES_JSON = ROOT / "data" / "sources.json"
OUT_STATS_JSON = ROOT / "data" / "stats.json"


# Minimal Kurdish / Arabic Unicode normalization (only K, E/Y, H/A+ZWNJ, Alef, digits)
_CHAR_MAP = str.maketrans({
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
    # Arabic-Indic & Eastern Arabic digits -> ASCII
    "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
    "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
    "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4",
    "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9",
})

_DIACRITICS_RE = re.compile(r"[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]")
_MULTISPACE_RE = re.compile(r"\s+")


def clean_display(text: str | None, fix_alik: bool = False) -> str:
    if not text:
        return ""
    s = unicodedata.normalize("NFKC", str(text))
    s = s.replace("\u0640", "")  # strip tatweel
    # Convert Arabic ه + ZWNJ (legacy Kurdish typing for ە) to proper Kurdish ە BEFORE stripping ZWNJ
    s = s.replace("ه\u200c", "ە").replace("ھ\u200c", "ە")
    s = s.replace("\u200c", "")  # strip remaining stray ZWNJ
    s = s.replace("\u200f", "").replace("\u200e", "").replace("\ufeff", "")
    # Fix reversed Arabic Allah ligatures produced by PDF font extraction
    s = (
        s.replace("اەلل", "الله")
        .replace("اهلل", "الله")
        .replace("هللا", "الله")
        .replace("االلە", "الله")
        .replace("االله", "الله")
    )
    if fix_alik:
        # Phase 5 & Phase 6 PDFs use legacy Kurdish font mapping where ھ -> ە and ض -> ێ
        s = s.replace("ھ", "ە").replace("ض", "ێ")
    s = _MULTISPACE_RE.sub(" ", s).strip()
    return s


def normalize_search(text: str) -> str:
    if not text:
        return ""
    s = unicodedata.normalize("NFKC", text).lower()
    s = s.replace("ه\u200c", "ە").replace("ھ\u200c", "ە")
    s = _DIACRITICS_RE.sub("", s)
    s = s.translate(_CHAR_MAP)
    s = re.sub(r"[^\w\s]", " ", s)
    return _MULTISPACE_RE.sub(" ", s).strip()


def is_header_or_noise(name: str) -> bool:
    if not name or len(name) < 3:
        return True
    norm = normalize_search(name)
    skip_terms = [
        "ناوی فەرمانبەر",
        "ناوى فەرمانبەر",
        "ناوی زیندانیکراو",
        "ناوى چوارى",
        "تیر و پشک",
        "تیروپشک",
        "زنجیرە",
        "سەرۆکایەتی شارەوانی",
        "وەجبەى دووەم",
        "نوسراوى",
    ]
    for term in skip_terms:
        if normalize_search(term) in norm:
            return True
    if norm in ("تیر", "پشک", "هەولێر", "سلێمانی", "ژمارەی زەوی"):
        return True
    # Purely numeric name is noise
    if re.fullmatch(r"[\d\s.\-/]+", norm):
        return True
    return False


def parse_xlsx(path: Path, source: dict) -> list[tuple[str, str, str, str, str]]:
    """Returns list of (display_name, ministry, plot, sector, source_id)."""
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    ws = wb.active
    records = []
    for i, row in enumerate(ws.iter_rows(values_only=True)):
        if i == 0:
            continue
        if not row or len(row) < 2:
            continue
        # Standard Erbil Phase 9 columns:
        # 0: serial, 1: name, 2: ministry, 3: lottery_code, 4: plot, 5: sector
        name = clean_display(row[1] if len(row) > 1 else "")
        if is_header_or_noise(name):
            continue
        ministry = clean_display(row[2] if len(row) > 2 else "") or source.get("default_ministry", "")
        plot = clean_display(row[4] if len(row) > 4 else "")
        sector = clean_display(row[5] if len(row) > 5 else "") or source.get("default_sector", "")
        records.append((name, ministry, plot, sector, source["id"]))
    wb.close()
    return records


def split_phase2_plot_sector(val: str) -> tuple[str, str]:
    """Splits values like '4869   سەیدانB' or 'سەیدان A 1234' into (plot, sector)."""
    val = clean_display(val)
    if not val:
        return "", ""
    m = re.match(r"^(\d+[\-/]?\d*)\s+(.+)$", val)
    if m:
        return m.group(1).strip(), m.group(2).strip()
    m2 = re.match(r"^(.+?)\s+(\d+[\-/]?\d*)$", val)
    if m2:
        return m2.group(2).strip(), m2.group(1).strip()
    return val, ""


def split_suli_plot_sector(val: str) -> tuple[str, str]:
    """Splits values like 'سۆتکە_SZ6-1074' or 'SZ6-1074 سۆتکە' into (plot, sector)."""
    val = clean_display(val)
    if "_" in val:
        parts = val.split("_", 1)
        sector, plot = parts[0].strip(), parts[1].strip()
    else:
        m = re.match(r"^([A-Z0-9\-]+)\s+(.+)$", val)
        if m:
            plot, sector = m.group(1).strip(), m.group(2).strip()
        else:
            return val, ""
    if sector == "الوان":
        sector = "لاوان"
    return plot, sector


def _detect_column_bounds(doc: pymupdf.Document, sid: str) -> list[tuple[float, float]]:
    """Detect column (x0, x1) boundaries once from the first page that has a table."""
    for pno in range(min(3, len(doc))):
        tabs = doc[pno].find_tables()
        if not tabs.tables:
            continue
        tab = tabs.tables[0]
        # Pick the row with the most non-None cells
        best_row = max(tab.rows, key=lambda r: sum(1 for c in r.cells if c is not None))
        bounds = [(c[0], c[2]) for c in best_row.cells if c is not None]
        if sid == "erbil-p6" and len(bounds) >= 7:
            bounds = bounds[:6]
        if len(bounds) >= 4:
            return bounds
    return []


def _extract_page_rows(
    page: pymupdf.Page,
    col_bounds: list[tuple[float, float]],
    fix_alik: bool,
) -> list[list[str]]:
    """Fast word-level extraction: assign each word by its own x-center and group by y-band."""
    words = page.get_text("words")
    items: list[tuple[float, float, str]] = []
    for w in words:
        x0, y0, x1, y1, raw_txt = w[0], w[1], w[2], w[3], w[4]
        txt = clean_display(raw_txt, fix_alik=fix_alik)
        if not txt:
            continue
        xc = (x0 + x1) * 0.5
        yc = (y0 + y1) * 0.5
        items.append((yc, xc, txt))

    if not items:
        return []

    # Sort by y, cluster into horizontal rows (y tolerance 5.5pt)
    items.sort(key=lambda t: t[0])
    rows_raw: list[list[tuple[float, float, str]]] = []
    cur: list[tuple[float, float, str]] = [items[0]]
    cur_y = items[0][0]
    for it in items[1:]:
        if abs(it[0] - cur_y) <= 5.5:
            cur.append(it)
        else:
            rows_raw.append(cur)
            cur = [it]
            cur_y = it[0]
    rows_raw.append(cur)

    ncols = len(col_bounds)
    out: list[list[str]] = []
    for r in rows_raw:
        cols: list[list[tuple[float, str]]] = [[] for _ in range(ncols)]
        for _, xc, txt in r:
            best_c = -1
            for idx, (bx0, bx1) in enumerate(col_bounds):
                if bx0 - 1.5 <= xc <= bx1 + 1.5:
                    best_c = idx
                    break
            if best_c == -1:
                best_c = min(
                    range(ncols),
                    key=lambda idx: abs(xc - (col_bounds[idx][0] + col_bounds[idx][1]) * 0.5),
                )
            cols[best_c].append((xc, txt))
        # Within each column, RTL words appear right-to-left (descending x)
        vals = [" ".join(t for _, t in sorted(c, key=lambda p: -p[0])).strip() for c in cols]
        out.append(vals)
    return out


def _extract_page_rows_spans(
    page: pymupdf.Page,
    col_bounds: list[tuple[float, float]],
    fix_alik: bool,
) -> list[list[str]]:
    """Gap-aware span-level extraction for legacy Kurdish font PDFs (Phase 5 & 6)."""
    d = page.get_text("dict")
    items: list[tuple[float, float, float, str]] = []
    for block in d.get("blocks", []):
        if block.get("type") != 0:
            continue
        for line in block.get("lines", []):
            for sp in line.get("spans", []):
                txt = clean_display(sp.get("text", ""), fix_alik=fix_alik)
                if not txt:
                    continue
                x0, y0, x1, y1 = sp["bbox"]
                items.append(((y0 + y1) * 0.5, x0, x1, txt))

    if not items:
        return []

    items.sort(key=lambda t: t[0])
    rows_raw: list[list[tuple[float, float, float, str]]] = []
    cur = [items[0]]
    cur_y = items[0][0]
    for it in items[1:]:
        if abs(it[0] - cur_y) <= 5.5:
            cur.append(it)
        else:
            rows_raw.append(cur)
            cur = [it]
            cur_y = it[0]
    rows_raw.append(cur)

    ncols = len(col_bounds)
    out: list[list[str]] = []
    for r in rows_raw:
        cols: list[list[tuple[float, float, str]]] = [[] for _ in range(ncols)]
        for _, x0, x1, txt in r:
            xc = (x0 + x1) * 0.5
            best_c = min(
                range(ncols),
                key=lambda i: 0
                if col_bounds[i][0] - 1.5 <= xc <= col_bounds[i][1] + 1.5
                else abs(xc - (col_bounds[i][0] + col_bounds[i][1]) * 0.5),
            )
            cols[best_c].append((x0, x1, txt))
        vals: list[str] = []
        for c in cols:
            c.sort(key=lambda p: -p[1])
            parts: list[str] = []
            for idx, (x0, x1, txt) in enumerate(c):
                if idx > 0 and (c[idx - 1][0] - x1) > 1.5:
                    parts.append(" ")
                parts.append(txt)
            vals.append("".join(parts).strip())
        out.append(vals)
    return out


def parse_pdf(path: Path, source: dict) -> list[tuple[str, str, str, str, str]]:
    """Fast PDF table extraction using page-0 column bounds."""
    sid = source["id"]
    fix_alik = sid in ("erbil-p5", "erbil-p6")
    default_sector = source.get("default_sector", "")
    default_ministry = source.get("default_ministry", "")
    doc = pymupdf.open(path)
    col_bounds = _detect_column_bounds(doc, sid)
    if not col_bounds:
        doc.close()
        return []

    ncols = len(col_bounds)
    records: list[tuple[str, str, str, str, str]] = []

    for page_idx in range(len(doc)):
        page = doc[page_idx]
        page_rows = (
            _extract_page_rows_spans(page, col_bounds, fix_alik)
            if fix_alik
            else _extract_page_rows(page, col_bounds, fix_alik)
        )
        for vals in page_rows:
            name = ""
            ministry = ""
            plot = ""
            sector = default_sector

            if sid == "suli-p1" and ncols >= 4:
                plot, sector = split_suli_plot_sector(vals[0])
                ministry = vals[1]
                name = vals[2]
            elif sid == "erbil-daratu" and ncols >= 8:
                sector = default_sector or vals[1]
                plot = vals[2]
                ministry = vals[3]
                name = vals[7]
            elif sid == "erbil-shamamk" and ncols >= 8:
                # [code, code2, neighborhood, plot, ministry, marital, spouse, name, serial]
                sector = default_sector or vals[2]
                plot = vals[3]
                ministry = vals[4]
                name = vals[7]
            elif sid == "erbil-rizgari" and ncols >= 9:
                # [code, neighborhood, plot, ministry_a, ministry_b, points, marital, spouse, name, ...]
                sector = default_sector or vals[1]
                plot = vals[2]
                ministry = vals[4] or vals[3]
                name = vals[8]
            elif sid == "erbil-p2" and ncols >= 5:
                plot, sector = split_phase2_plot_sector(vals[0])
                ministry = vals[2]
                name = vals[3]
            elif sid == "erbil-ankawa" and ncols >= 5:
                plot = vals[0]
                ministry = vals[2]
                name = vals[3]
                sector = default_sector
            elif ncols >= 6:
                sector = vals[0] or default_sector
                plot = vals[1]
                ministry = vals[3] or default_ministry
                name = vals[4]
            else:
                continue

            name = re.sub(r"^\d+\s*", "", name).strip()
            ministry = re.sub(r"\s*0\.\d+\s*", " ", ministry).strip()
            if is_header_or_noise(name):
                continue
            if sid == "erbil-p2" and ("وەزارەتى" in plot or "ژمارە" in plot or len(plot) > 15):
                continue
            if not ministry:
                ministry = default_ministry
            records.append((name, ministry, plot, sector, sid))

    doc.close()
    return records


def main() -> None:
    with SOURCES_CSV.open("r", encoding="utf-8") as f:
        sources = list(csv.DictReader(f))

    all_records: list[tuple[str, str, str, str, str, str]] = []
    source_meta = []
    sector_counts: Counter[str] = Counter()
    gov_counts: Counter[str] = Counter()

    for src in sources:
        fpath = ROOT / src["local_path"]
        if not fpath.exists():
            print(f"[SKIP] Missing {fpath}")
            continue
        print(f"[INGEST] {src['id']} ({fpath.name})...", flush=True)
        if src["file_type"] == "xlsx":
            rows = parse_xlsx(fpath, src)
        else:
            rows = parse_pdf(fpath, src)

        print(f"   -> {len(rows):,} records", flush=True)
        for name, ministry, plot, sector, sid in rows:
            norm = normalize_search(name)
            if not norm:
                continue
            # Clean tabs/newlines for TSV safety
            clean_row = (
                norm.replace("\t", " "),
                name.replace("\t", " "),
                ministry.replace("\t", " "),
                plot.replace("\t", " "),
                sector.replace("\t", " "),
                sid,
            )
            all_records.append(clean_row)
            if sector:
                sector_counts[f"{src['governorate_en']}::{sector}"] += 1
            gov_counts[src["governorate_en"]] += 1

        meta = dict(src)
        meta["record_count"] = len(rows)
        raw_articles = meta.pop("source_articles", "") or ""
        articles = []
        for entry in raw_articles.split(";"):
            parts = [p.strip() for p in entry.split("|")]
            if len(parts) == 3 and parts[2]:
                articles.append({
                    "label_ku": parts[0],
                    "label_en": parts[1],
                    "url": parts[2],
                })
        meta["articles"] = articles
        meta.pop("local_path", None)
        source_meta.append(meta)

    # Write gzipped TSV
    with gzip.open(OUT_RECORDS_GZ, "wt", encoding="utf-8", compresslevel=6) as gz:
        for row in all_records:
            gz.write("\t".join(row) + "\n")

    with OUT_SOURCES_JSON.open("w", encoding="utf-8") as f:
        json.dump(source_meta, f, ensure_ascii=False, indent=2)

    stats = {
        "total_records": len(all_records),
        "total_sources": len(source_meta),
        "by_governorate": dict(gov_counts),
        "top_sectors": sector_counts.most_common(60),
    }
    with OUT_STATS_JSON.open("w", encoding="utf-8") as f:
        json.dump(stats, f, ensure_ascii=False, indent=2)

    size_mb = OUT_RECORDS_GZ.stat().st_size / (1024 * 1024)
    print(f"\nDONE! Total records: {len(all_records):,} | Output: {OUT_RECORDS_GZ.name} ({size_mb:.2f} MB)")
    print("Top sectors:")
    for sec, cnt in sector_counts.most_common(25):
        print(f"  {sec}: {cnt:,}")


if __name__ == "__main__":
    main()
