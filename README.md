# 一盏双名 · A Cup, Two Names

**A bilingual corpus explorer for Chinese new-style tea menus abroad.**

616 Chinese–English entry pairs from eight brands (CHAGEE, HEYTEA, MIXUE, NAYUKI, ChaPanda, MOLLYTEA, AUNTEA, Charlie's Tea), collected from overseas ordering apps and web menus between 8 and 21 November 2026.

Course project for *Translation Technology in the Age of AI* (2026R1), Department of Translation, The Chinese University of Hong Kong.

> **Live site:** `https://<your-github-username>.github.io/naming-a-cup-of-tea-abroad/`  
> Replace this placeholder after the first successful Pages deployment.
>
> **Repository:** `https://github.com/<your-github-username>/naming-a-cup-of-tea-abroad`  
> Submit both this repository URL and the live-site URL.

---

## What is in the repository

| Path | What it is |
|---|---|
| `site/` | The static site: corpus explorer, learning report, Codebook and AI-use declaration. No build step or server is required. |
| `site/data.json`, `site/data.js` | The 616-entry corpus. `data.js` is the `file://` fallback. |
| `site/build_data.py` | Excel → JSON converter. It contains the explicit, auditable spot-check and adjudication overrides. |
| `03_语料库数据_1125.xlsx` | Canonical collection workbook: rows, cleaning notes and the old→new ID mapping. |
| `provenance/` | The 51 screenshots cited by the spot check (Chinese and English sides), plus the entry → image index with per-row OCR cross-checks. |
| `qa/spotcheck/` | The fixed-seed 50-entry spot-check tables and verification notes. |
| `qa/test_site.js`, `qa/verify_*.js` | Seven automated verification suites. |
| `qa/report.json`, `qa/*_report.json` | Machine-readable results from the last local run. |
| `qa/verification_summary_2026-12-09.txt` | Human-readable summary of the 133/133 verification run. |
| `.github/workflows/pages.yml` | GitHub Pages deployment workflow. |
| `index.html` | Repository-root redirect to `site/index.html` (also supports branch-root deployment). |

The full 359-image capture archive (about 159 MB), internal working notes, course materials and presentation drafts are intentionally **not** included.

## The corpus

- **616 entries**: 416 term-level items (drink names, toppings, tea bases, customisation options) and 200 sentence-level product descriptions, including 8 continuation segments.
- **Eight brands** and five mutually exclusive categories: C1 descriptive correspondence 483, C2 transliteration 37, C3 transcreation 72, C4 globalised borrowing 22, C5 absence/restructuring 2.
- **Snapshot window:** 8–21 November 2026; overseas mini-programs and web menus in Singapore, Malaysia, Japan and the UK.
- Terminology follows Newmark (semantic vs communicative translation) and Even-Zohar (norm theory). Definitions and boundary cases are in the site's **Codebook** page.

## Data quality and the two `human_checked` layers

**On the website, `human_checked = yes` means one thing: the row belonged to the reproducible 50-entry spot check and survived it. That is 45 of 616 rows; 571 are `no`.**

- The 2026-12-01 check drew 50 entries from the final 616 by simple random sampling without replacement under seed **2026** (`random.Random(2026).sample()`), covering all eight brands and all five categories.
- **28** rows were re-verified line by line against archived evidence and matched.
- **17** rows lacked an independent source and are reported as such. They were reviewed in full, nothing further was found, and they remain marked checked rather than being presented as independently verified.
- **5** sampled rows had confirmed defects: four English sides cut at the 300-character collection cap (#587, #592, #600, #601) and one English clause with no Chinese counterpart (#616). They remain `human_checked = no`.
- The other **566** rows fall outside the sample and therefore remain `no`. Together with the five defects, this produces **45 yes / 571 no**.

**Important archival note:** the Excel workbook preserves the original collection-time `human_checked` flags. The submitted website applies a stricter, reproducible audit layer in `site/build_data.py`, yielding the 45/571 presentation above. The workbook has not been silently rewritten; this note makes the difference between the collection record and the submitted audit explicit.

Known limitations, also disclosed on the site:

1. The `source` field records collection channel, target market and screenshot ID (e.g. `S1`, `M12`), not a per-entry URL. Most listings sit inside brand mini-programs without stable links, so provenance rests on the screenshot archive.
2. Absence claims (C5) are snapshot-bound: menus change, so they hold only for the recorded capture dates.
3. The corpus is concentrated in Southeast Asian markets, so regional differences are not separated.

## Reproducing the checks

```bash
# Regenerate JSON from the workbook (requires openpyxl)
python site/build_data.py

# Re-draw the fixed-seed sample (Python 3)
python -c "import random, json; d=json.load(open('site/data.json', encoding='utf-8')); print([x['entry_id'] for x in random.Random(2026).sample(d, 50)])"

# Optional browser checks (Node.js, Playwright and Chrome required)
npm install --no-save playwright
node qa/test_site.js
node qa/verify_rep.js
node qa/verify_cb.js
node qa/verify_ex.js
node qa/verify_ai.js
node qa/verify_recode.js
node qa/verify_rq3.js
```

The checking method, seed and filters are also written into the report's **Method** section.

## Run the site locally

```bash
# Direct file opening (data.js fallback handles file:// restrictions)
open site/index.html

# Or serve the folder
python -m http.server 8000
# → http://localhost:8000/site/
```

The interface is trilingual (简体中文 / 繁體中文 / English); the choice is stored in `localStorage` and in the URL (`?lang=en|zh-Hans|zh-Hant`).

## Deploy to GitHub Pages

1. Create a **public** GitHub repository.
2. Upload the **contents** of this folder to the repository root (do not add an extra parent folder).
3. Open **Settings → Pages → Build and deployment** and set **Source: GitHub Actions**.
4. Run or wait for the `Deploy corpus explorer to GitHub Pages` workflow. It publishes `site/` as the site root.
5. Copy the resulting URL into the placeholder at the top of this README and submit both URLs.

Fallback without Actions: choose **Deploy from a branch → `main` / `(root)`**. The root `index.html` redirects to `site/index.html`, and the full site remains functional.

## AI use

An AI agent built the site, converted and cleaned the data, and drafted the report skeleton with live-computed figures. The category adjudications, analytical conclusions and final report wording are the author's. Every AI contribution, including three documented AI errors, is declared on the site's **AI Use Declaration** page. No data was generated or invented: every entry traces to captured menu text, and unmatched items are recorded under the C5 rule rather than fabricated.

## Licence and ethics

- Coursework written by the author. Please do not reuse the analysis as another submission.
- Menu text and screenshots remain the property of the respective brands; they appear only as short quotations for scholarly analysis.
- No personal data is included: the corpus contains only public menu text.

---

### 中文摘要

本项目是一个中英双语奶茶菜单语料浏览器：616 条平行语料，来自八个中国新茶饮品牌的海外点单小程序与网页菜单。网站包含检索、筛选、四种可交互可视化、学习报告、Codebook 与 AI 使用声明。

数据质量如实记录：网站中的 `human_checked = yes` 仅覆盖可复现的 50 条随机抽检并成功保留的条目——全库 616 条中 **45 条标为已核、571 条标为未核**。原始 Excel 保留采集期的核检标记；网站通过 `site/build_data.py` 应用更严格的提交前审计层，两者差异已在 README 中明确说明，未对原始工作簿作无声改写。
