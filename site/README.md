# 一盏双名 · A Cup, Two Names — Corpus Explorer (site/)

Pure static interactive website for the bilingual new-style tea menu corpus
(**616 entries**, canonical source: `03_语料库数据_1125.xlsx`).
Stack: HTML + CSS + vanilla JS + Apache ECharts 5.5.1 (vendored). No build step.

## Run
- GitHub Pages: the repository workflow publishes this folder as the Pages artifact.
- Local: open `index.html` directly (data falls back to `data.js`), or serve the folder, e.g.
  `python -m http.server 8000` -> http://localhost:8000

## Interface language (trilingual)
简体中文 / 繁體中文 / English — top-right 简 / 繁 / EN switch.
- The choice is stored in `localStorage` (`mtc_lang`) and in the URL (`?lang=zh-Hans|zh-Hant|en`).
- Legacy `?lang=zh` links resolve to 繁體中文.

## Structure
- `index.html`    single-page shell; routes: #/ , #/explorer , #/report , #/codebook , #/ai , #/404
- `app.js`        state + URL serialisation + i18n (en / zh-Hans / zh-Hant) + 4 linked charts + grid / sentence cards
- `data.json`     corpus (generated from `03_语料库数据_1125.xlsx` by `build_data.py`; column names unchanged)
- `data.js`       same data embedded as `window.DATA_INLINE` (file:// fallback; regenerated together)
- `build_data.py` Excel -> data.json + data.js converter (openpyxl; integrity asserts)
- `styles.css`, `echarts.min.js`, `404.html`

## Regenerate data after editing the Excel
    python build_data.py             # defaults to ../03_语料库数据_1125.xlsx
    python build_data.py path.xlsx   # or point at a newer file
The script asserts contiguous IDs, non-empty required fields, and ratios only on sentence units.

## Charts (all click-linked to the table)
1. **Sankey** — unit_type -> category flows (toggle: brand -> category). Click a band or node to filter.
2. **Brand x category stacked bars** — share % or raw counts. Click a segment (brand + category) or a brand label (brand only).
3. **Term network** — CN<->EN shared renderings; in sentence view it shows auto-extracted noun pairs. Click a node to search.
4. **Expansion-ratio histogram / brand boxplot** — histogram bins are fixed 0.1-wide from the full corpus; click a bar to filter that range (click again to clear). Boxplot shows per-brand spread (Tukey whiskers); click a box to filter the brand, an outlier dot to select the entry.

Every chart click updates the URL, the filter chips, all four charts and the grid / sentence list, then scrolls to the results. A toolbar self-check chip (`console.assert` per chart) verifies chart totals equal the filtered table count.

## Verified behaviours
- Every filter / search / chart click is reflected in the URL (`?category=C3&brand=CHAGEE&ratio=0.7-0.8&search=...`) so views are shareable.
- CSV export downloads the **current view + filters** (`corpus_view.csv`).
- Sentence cards: s1/s2 badges, a scissors badge for split segments (2026-11-24 cleaning), and noun-correspondence chips derived from exact two-sided matches in the term layer (display aid, not a coded field).
- `human_checked=yes` covers the reproducible 50-entry spot check and nothing else: **45 of 616** rows are marked checked (28 confirmed line by line against the archive, 17 reviewed without an independent source), the 5 sampled rows with confirmed defects stay `no` (#587/#592/#600/#601/#616, Charlie's Tea sentence rows), and **the other 566 rows are `no`** as well. The site and the report disclose this; nothing was silently rewritten, and no row claims a verification that did not hold.