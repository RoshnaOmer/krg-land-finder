# KRG Employee Land Finder (دۆزینەوەی زەوی فەرمانبەران)

A fast, zero-database Next.js search web app for publicly released Kurdistan Regional Government (KRG) employee land-distribution lists (2024–2026), built for one-click deployment on **Vercel**.

## Features
- **Smart Kurdish & Arabic Name Search:** Automatically normalizes common Unicode variations (`ک/ك`, `ی/ي/ى/ێ`, `ە/ه/ھ/ة`, `أ/إ/آ/ئ`, diacritics, ZWNJ, and legacy PDF font encodings) so Ctrl+F mismatches never hide your name.
- **No External Database Needed:** All records are pre-indexed into a compact gzipped TSV (`data/records.tsv.gz`) bundled right in the repository and loaded in memory by the Vercel API route (~10–20 ms searches).
- **Full Source Attribution:** Every result displays clickable tags showing the governorate, phase, municipality, and a direct link to the original official Google Drive / PDF file.
- **Approximate Sector Map:** Interactive OpenStreetMap (Leaflet) modal showing the approximate sector / nearest neighborhood + one-click **Open in Google Maps** button (\$0 API cost, clear disclaimer that exact parcel boundaries are held by the Municipality).

## Project Structure
- `data/sources.csv` — Master registry of every source file (governorate, municipality, phase, publisher, news URL, original file URL).
- `data/sources.json` & `data/stats.json` — Generated metadata for the web app.
- `data/records.tsv.gz` — Generated normalized search index.
- `raw_data/` — Downloaded original `.xlsx` and `.pdf` files (archived in Git, excluded from Vercel via `.vercelignore`).
- `scripts/ingest.py` — Reproducible Python pipeline to parse Excel & PDF lists and rebuild `data/`.
- `src/` — Next.js App Router frontend, `/api/search`, `/api/meta`, and Leaflet map component.

## Adding New Lists
1. Place the new `.xlsx` or `.pdf` file inside `raw_data/`.
2. Add a row to `data/sources.csv` with its publisher and official URL.
3. Run:
   ```bash
   pip install openpyxl pymupdf
   python3 scripts/ingest.py
   ```
4. Commit and push to GitHub — Vercel will automatically redeploy with the new records.

## Running Locally
```bash
npm install
npm run dev
```

## Disclaimer
This is an unofficial community search tool aggregating publicly published municipality lists. Always verify your allocation directly with the official source file and relevant Municipality Presidency.
