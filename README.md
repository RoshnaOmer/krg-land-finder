# KRG Employee Land Finder (دۆزینەوەی زەوی فەرمانبەران)

An open-source, unofficial search tool for finding names in publicly released Kurdistan Regional Government (KRG) employee land-distribution lists (2024–2026).

## Features
- **Name Search:** Search across published municipality spreadsheets and PDFs by full or partial name in any order, with Kurdish and Arabic keyboard normalization (`ک`/`ك`, `ی`/`ي`/`ى`/`ێ`/`ئ`, `ە`/`ه`/`ھ`/`ة`).
- **Filtering & Sorting:** Filter results by governorate, sector (`کەرت`), or distribution phase, and sort by relevance, alphabetical order, location, or newest phase.
- **Source Attribution:** Every record links back to the original publicly shared municipality file alongside multi-outlet media coverage in the **Sources** directory.
- **Approximate Sector Map:** View the general sector / nearest area on OpenStreetMap with a link to open the approximate area in Google Maps.
- **Location Overview:** Explore estimated land counts by sector, filterable by city and phase.

## Project Structure
- `data/sources.csv` — Registry of source files, publishers, dates, and reference links.
- `data/sources.json`, `data/stats.json`, `data/records.tsv.gz` — Pre-built index and metadata used by the web application.
- `raw_data/` — Archived public `.xlsx` and `.pdf` source files.
- `scripts/ingest.py` — Data ingestion script to parse source spreadsheets/PDFs and rebuild `data/`.
- `src/` — Next.js App Router frontend, search/metadata API routes, and map components.

## Running Locally
```bash
npm install
npm run dev
```

To rebuild the index after updating `data/sources.csv`:
```bash
pip install openpyxl pymupdf
python3 scripts/ingest.py
```

## Disclaimer & Accuracy Notice
This is an **unofficial community project** that aggregates publicly published lists from municipalities and Kurdish media outlets. Because source files come in varying formats and may contain formatting or extraction errors, **the information shown here may not be 100% accurate or complete**. Always verify your allocation directly through the original official file and the relevant Municipality Presidency.
