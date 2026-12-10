/* 一盏双名 · A Cup, Two Names — static corpus explorer (data version 2026-11-26 · C5 final adjudication)
   Tech: vanilla JS + ECharts. Single state object -> URL -> all views subscribe.
   UI languages: English / 简体中文 / 繁體中文.
   Charts: S1 sankey (flows) · S2 brand stacked bars · S3 CN-EN network · S4 ratio hist/box.
   Every chart click filters the grid; every filter/search redraws all charts. */
"use strict";

/* ---------- i18n ---------- */
const CATS = {
  C1:["Descriptive match","直述对应","直述對應"],
  C2:["Transliteration","音译／转写","音譯／轉寫"],
  C3:["Transcreation","创译命名","創譯命名"],
  C4:["Identical / global word","同名全球化","同名全球化"],
  C5:["Absence / overhaul","市场缺席／改造","市場缺席／改造"]
};
const LANG_IDX = ()=> LANG==="en"?0 : LANG==="zh-Hans"?1 : 2;
const HANT_FIX={"截断":"截斷","堆叠":"堆疊","属性":"屬性"};
const fixHant=s=>typeof s==="string"&&s?s.replace(/截断|堆叠|属性/g,m=>HANT_FIX[m]):s;
function L(en,hans,hant){ return LANG==="en"?en : LANG==="zh-Hans"?hans : fixHant(hant); }

const STR = {
en:{
 app_title:"A Cup, Two Names · Corpus Explorer",
 nav_home:"🏠 Home", nav_explorer:"🔎 Explorer", nav_report:"📄 Report", nav_codebook:"📘 Codebook", nav_ai:"🤖 AI Use",
 ph_search:"Search Chinese / English / notes…",
 opt_brand:"All brands", opt_unit:"All units", opt_ut:"All types", opt_cat:"All categories", opt_hc:"Checked: any",
 opt_hc_yes:"Human-checked: yes", opt_hc_no:"Human-checked: no",
 count:"Showing {n} of {N} entries",
 check_ok:"✓ Chart↔table counts match", check_bad:"⚠ Count mismatch — see console",
 sel:"Selected #{id}", clear:"Clear filters", copyurl:"Copy view URL", copied:"URL copied ✓", csv:"Export CSV",
 back_charts:"↑ Charts",
 chip_search:"search", chip_brand:"brand", chip_unit:"unit", chip_type:"type", chip_cat:"category", chip_qc:"QC", chip_ratio:"ratio",
 t_sankey:"🫧 S1 · Naming strategy flows",
 c_sankey:"RQ1 — which strategies (C1–C5) do entry types / brands flow into? Click a node or band to filter every view.",
 sk_flow:"unit type → category", sk_brand:"brand → category",
 t_bar:"🧋 S2 · Brand strategy profiles",
 c_bar:"RQ1/RQ3 — each brand's mix of naming strategies. Click a segment to filter by brand + category; click a brand name to filter by brand.",
 bar_pct:"share %", bar_count:"counts",
 t_network:"🧶 S3 · CN ↔ EN name-pair network",
 c_network:"RQ3 — which CN names share one EN rendering (an emerging norm), and which diverge? Drag to pin, scroll to zoom, click a name to search it. In sentence view the links are auto-extracted noun pairs.",
 t_ratio:"🍯 S4 · Explicitation ratio (sentences)",
 c_ratio:"RQ2 — expansion_ratio = EN words ÷ CN characters. Histogram: click a bar to filter that range (click again to release). Boxplot: compare brands; click a box to filter, an outlier dot to select. Terms carry no ratio.",
 ratio_hist:"histogram", ratio_box:"by brand (box)",
 ratio_empty:"No sentence ratios under the current view / filters — term units carry no expansion_ratio.",
 chart_empty:"No entries match the current filters.",
 tip_entries:"entries", tip_weight:"pair weight", tip_ratio:"expansion_ratio", tip_share:"share",
 tip_mean:"mean", tip_median:"median", tip_n:"n", tip_box:"min / Q1 / med / Q3 / max",
 t_grid:"Data grid",
 gridnote:"Click a row to select · click a header to sort · click a name to search it",
 h_id:"ID", h_unit:"Unit", h_ut:"Type", h_brand:"Brand", h_src:"中文 source_text", h_tgt:"EN target_text",
 h_cat:"Cat.", h_ratio:"Ratio", h_srcsite:"Source", h_hc:"QC", h_notes:"Notes",
 hc_yes:"checked", hc_no:"unchecked",
 split_tip:"split segment (2026-11-24 cleaning)",
 l_netn:"Top N", l_netw:"Min weight", netqph:"filter names", netreset:"Reset layout",
 view_label:"View", view_all:"All units", view_terms:"Terms", view_sentences:"Sentence pairs",
 t_sentences:"💬 Sentence pairs", s_hint:"Click a pair to select · click a highlighted noun to search it",
 s_linked:"🔗 Linked nouns", s_nolink:"(no matched nouns)", s_empty:"No sentence pairs match the current filters.",
 home_h1:"A Cup, Two Names",
 home_h1_sub:"一盏双名",
 home_sub:"A bilingual corpus of eight new-style tea brands' overseas menus — course project, Translation Technology in the Age of AI (2026R1).",
 stat_entries:"corpus entries", stat_brands:"brands", stat_terms:"term units", stat_sents:"sentence pairs", stat_c5:"absence/overhaul (C5)",
 go_explorer:"Open Explorer", go_explorer_d:"Search, filter, four linked charts and the full data grid.",
 go_report:"Read the Report", go_report_d:"Eight-section draft; numbers computed live from the corpus.",
 go_codebook:"Codebook", go_codebook_d:"Five coding categories C1–C5 with decision rules.",
 go_ai:"AI Use Declaration", go_ai_d:"What AI did, what humans verified, what is still pending.",
 home_note:"Snapshot window {min} → {max} · data version 2026-11-26 · C5 final adjudication · reproducible QC sample checked: {checked}/{N} entries.",
 foot:"Course project · self-collected bilingual menu corpus · pure static site (HTML+CSS+ECharts) · trilingual UI · GitHub-Pages ready.",
 e404:"This page does not exist in the archive.", e404back:"Back to home",
},"zh-Hans":{
 app_title:"一盏双名 · 语料浏览器",
 nav_home:"🏠 首页", nav_explorer:"🔎 浏览器", nav_report:"📄 研究报告", nav_codebook:"📘 编码手册", nav_ai:"🤖 AI 使用声明",
 ph_search:"搜索中文／英文／备注…",
 opt_brand:"全部品牌", opt_unit:"全部单位", opt_ut:"全部类型", opt_cat:"全部类别", opt_hc:"人工核对：不限",
 opt_hc_yes:"人工核对：yes", opt_hc_no:"人工核对：no",
 count:"显示 {n} / {N} 条",
 check_ok:"✓ 图表与表格计数一致", check_bad:"⚠ 计数不一致，见控制台",
 sel:"已选中 #{id}", clear:"清除筛选", copyurl:"复制当前视图网址", copied:"已复制 ✓", csv:"导出 CSV",
 back_charts:"↑ 图表",
 chip_search:"搜索", chip_brand:"品牌", chip_unit:"单位", chip_type:"类型", chip_cat:"类别", chip_qc:"核对", chip_ratio:"比率",
 t_sankey:"🫧 图一 · 命名策略流向",
 c_sankey:"RQ1——各类型条目／各品牌分别流入哪些策略（C1–C5）？点击节点或连结带，即同步筛选全部视图与表格。",
 sk_flow:"条目类型 → 类别", sk_brand:"品牌 → 类别",
 t_bar:"🧋 图二 · 品牌策略画像",
 c_bar:"RQ1/RQ3——每个品牌的命名策略构成。点击色块＝按「品牌＋类别」筛选；点击左侧品牌名＝按品牌筛选。",
 bar_pct:"占比 %", bar_count:"条数",
 t_network:"🧶 图三 · 中英名称配对网络",
 c_network:"RQ3——哪些中文名共用同一个英文名（正在形成的规范），哪些各自为政？节点可拖动钉住、滚轮缩放；点击名称即全局检索。句段视图下显示自动提取的名词对应。",
 t_ratio:"🍯 图四 · 显化比率（句段层）",
 c_ratio:"RQ2——expansion_ratio＝英文词数÷中文字数。直方图：点击柱子筛选该区间（再点一次取消）；箱线图：比较品牌分布，点击箱体筛选品牌、点击离群点选中条目。术语层无比率。",
 ratio_hist:"分布直方图", ratio_box:"品牌箱线图",
 ratio_empty:"当前视图／筛选下没有句段比率数据——术语层不记录 expansion_ratio。",
 chart_empty:"没有符合当前筛选的条目。",
 tip_entries:"条", tip_weight:"配对权重", tip_ratio:"显化比率", tip_share:"占比",
 tip_mean:"均值", tip_median:"中位数", tip_n:"样本数", tip_box:"最小 / Q1 / 中位 / Q3 / 最大",
 t_grid:"数据网格",
 gridnote:"点击行选中 · 点击表头排序 · 点击名称即检索",
 h_id:"编号", h_unit:"单位", h_ut:"类型", h_brand:"品牌", h_src:"中文 source_text", h_tgt:"英文 target_text",
 h_cat:"类别", h_ratio:"比率", h_srcsite:"出处", h_hc:"核对", h_notes:"备注",
 hc_yes:"已核对", hc_no:"未核对",
 split_tip:"拆分段（2026-11-24 清洗）",
 l_netn:"节点前 N", l_netw:"最小边权", netqph:"名称过滤", netreset:"重排布局",
 view_label:"视图", view_all:"全部单位", view_terms:"术语层", view_sentences:"句段对",
 t_sentences:"💬 句段对", s_hint:"点击句对选中 · 点击高亮名词即检索",
 s_linked:"🔗 名词对应", s_nolink:"（无匹配名词）", s_empty:"没有符合当前筛选的句段对。",
 home_h1:"一盏双名",
 home_h1_sub:"A Cup, Two Names",
 home_sub:"八个品牌的奶茶双语命名语料库——「AI 时代的翻译技术」课程期末专题。",
 stat_entries:"语料条目", stat_brands:"品牌", stat_terms:"术语条", stat_sents:"句段对", stat_c5:"缺席／改造（C5）",
 go_explorer:"进入浏览器", go_explorer_d:"搜索、筛选、四张联动图表与完整数据网格。",
 go_report:"阅读报告", go_report_d:"八节草稿；全部数字由语料即时计算。",
 go_codebook:"编码手册", go_codebook_d:"五个编码类别 C1–C5 与判定规则。",
 go_ai:"AI 使用声明", go_ai_d:"AI 做了什么、人工核对了什么、哪些仍待完成。",
 home_note:"语料快照期间 {min} → {max} · 数据版本 2026-11-26（C5 终审改判） · 可复现抽检核对 {checked}/{N} 条。",
 foot:"课程专题 · 自建双语菜单语料 · 纯静态网站（HTML+CSS+ECharts）· 三语界面 · 可直接部署 GitHub Pages。",
 e404:"找不到这个页面。", e404back:"返回首页",
},"zh-Hant":{
 app_title:"一盞雙名 · 語料瀏覽器",
 nav_home:"🏠 首頁", nav_explorer:"🔎 瀏覽器", nav_report:"📄 研究報告", nav_codebook:"📘 編碼手冊", nav_ai:"🤖 AI 使用聲明",
 ph_search:"搜尋中文／英文／備註…",
 opt_brand:"全部品牌", opt_unit:"全部單位", opt_ut:"全部類型", opt_cat:"全部類別", opt_hc:"人工核對：不限",
 opt_hc_yes:"人工核對：yes", opt_hc_no:"人工核對：no",
 count:"顯示 {n} / {N} 條",
 check_ok:"✓ 圖表與表格計數一致", check_bad:"⚠ 計數不一致，見控制台",
 sel:"已選中 #{id}", clear:"清除篩選", copyurl:"複製當前視圖網址", copied:"已複製 ✓", csv:"匯出 CSV",
 back_charts:"↑ 圖表",
 chip_search:"搜尋", chip_brand:"品牌", chip_unit:"單位", chip_type:"類型", chip_cat:"類別", chip_qc:"核對", chip_ratio:"比率",
 t_sankey:"🫧 圖一 · 命名策略流向",
 c_sankey:"RQ1——各類型條目／各品牌分別流入哪些策略（C1–C5）？點擊節點或連結帶，即同步篩選全部視圖與表格。",
 sk_flow:"條目類型 → 類別", sk_brand:"品牌 → 類別",
 t_bar:"🧋 圖二 · 品牌策略畫像",
 c_bar:"RQ1/RQ3——每個品牌的命名策略構成。點擊色塊＝按「品牌＋類別」篩選；點擊左側品牌名＝按品牌篩選。",
 bar_pct:"佔比 %", bar_count:"條數",
 t_network:"🧶 圖三 · 中英名稱配對網絡",
 c_network:"RQ3——哪些中文名共用同一個英文名（正在形成的規範），哪些各自為政？節點可拖動釘住、滾輪縮放；點擊名稱即全域檢索。句段視圖下顯示自動提取的名詞對應。",
 t_ratio:"🍯 圖四 · 顯化比率（句段層）",
 c_ratio:"RQ2——expansion_ratio＝英文詞數÷中文字數。直方圖：點擊柱狀篩選該區間（再點一次取消）；箱線圖：比較品牌分布，點擊箱體篩選品牌、點擊離群點選取條目。術語層無比率。",
 ratio_hist:"分布直方圖", ratio_box:"品牌箱線圖",
 ratio_empty:"當前視圖／篩選下沒有句段比率數據——術語層不記錄 expansion_ratio。",
 chart_empty:"沒有符合當前篩選的條目。",
 tip_entries:"條", tip_weight:"配對權重", tip_ratio:"顯化比率", tip_share:"佔比",
 tip_mean:"均值", tip_median:"中位數", tip_n:"樣本數", tip_box:"最小 / Q1 / 中位 / Q3 / 最大",
 t_grid:"資料網格",
 gridnote:"點擊資料列選取・點擊表頭排序・點擊名稱即檢索",
 h_id:"編號", h_unit:"單位", h_ut:"類型", h_brand:"品牌", h_src:"中文 source_text", h_tgt:"英文 target_text",
 h_cat:"類別", h_ratio:"比率", h_srcsite:"出處", h_hc:"核對", h_notes:"備註",
 hc_yes:"已核對", hc_no:"未核對",
 split_tip:"拆分段（2026-11-24 清洗）",
 l_netn:"節點前 N", l_netw:"最小邊權", netqph:"名稱過濾", netreset:"重排布局",
 view_label:"檢視", view_all:"全部單位", view_terms:"術語層", view_sentences:"句段對",
 t_sentences:"💬 句段對", s_hint:"點擊句對選取・點擊高亮名詞即檢索",
 s_linked:"🔗 名詞對應", s_nolink:"（無匹配名詞）", s_empty:"沒有符合當前篩選的句段對。",
 home_h1:"一盞雙名",
 home_h1_sub:"A Cup, Two Names",
 home_sub:"八個品牌的奶茶雙語命名語料庫——「AI 時代的翻譯技術」課程期末專題。",
 stat_entries:"語料條目", stat_brands:"品牌", stat_terms:"術語條", stat_sents:"句段對", stat_c5:"缺席／改造（C5）",
 go_explorer:"進入瀏覽器", go_explorer_d:"搜尋、篩選、四張聯動圖表與完整資料網格。",
 go_report:"閱讀報告", go_report_d:"八節草稿；全部數字由語料即時計算。",
 go_codebook:"編碼手冊", go_codebook_d:"五個編碼類別 C1–C5 與判定規則。",
 go_ai:"AI 使用聲明", go_ai_d:"AI 做了什麼、人工核對了什麼、哪些仍待完成。",
 home_note:"語料快照期間 {min} → {max} · 資料版本 2026-11-26（C5 終審改判） · 可複現抽檢核對 {checked}/{N} 條。",
 foot:"課程專題・自建雙語菜單語料・純靜態網站（HTML+CSS+ECharts）・三語介面・可直接部署 GitHub Pages。",
 e404:"找不到這個頁面。", e404back:"返回首頁",
}};

let LANG = "en";
function t(k,v){ let s=(STR[LANG]&&STR[LANG][k])||STR.en[k]||k; if(v) for(const p in v) s=s.replaceAll("{"+p+"}",v[p]); return s; }
function catLabel(c){ return c+" · "+(CATS[c]?CATS[c][LANG_IDX()]:c); }

/* ---------- global state (single state object; URL is its serialisation) ---------- */
const state = {
  route:"home",
  filters:{ brand:"", unit:"", unit_type:"", category:"", human_checked:"", ratio:"" },
  search:"", selected:null,
  net:{ topN:40, minW:1, q:"" },
  sort:{ key:"entry_id", dir:1 },
  view:"all",
};
let DATA = [];
const FILTER_KEYS = ["brand","unit","unit_type","category","human_checked","ratio"];

function parseHash(){
  let h = location.hash.replace(/^#\/?/,"");
  let [route, qs] = h.split("?"); route = route || "home";
  const P = new URLSearchParams(qs||"");
  const allow = ["home","explorer","report","codebook","ai","404"];
  state.route = allow.includes(route) ? route : "404";
  const lg = P.get("lang");
  if (lg==="zh-Hans"||lg==="zh-Hant"||lg==="en") LANG=lg;
  else if (lg==="zh") LANG="zh-Hant";               /* legacy links */
  state.search = P.get("search")||"";
  for (const f of FILTER_KEYS) state.filters[f] = P.get(f)||"";
  if (state.filters.ratio && !/^\d+(\.\d+)?-\d+(\.\d+)?$/.test(state.filters.ratio)) state.filters.ratio="";
  const sel = P.get("selected"); state.selected = sel!==null && sel!=="" ? +sel : null;
  const vw = P.get("view"); state.view = ["all","terms","sentences"].includes(vw) ? vw : "all";
  if (P.get("netN")) state.net.topN = Math.max(10, Math.min(120, +P.get("netN")||40));
  if (P.get("netW")) state.net.minW = Math.max(1, Math.min(9, +P.get("netW")||1));
  state.net.q = P.get("netQ")||"";
  try{ localStorage.setItem("mtc_lang", LANG); }catch(e){}
}
function writeHash(push){
  const P = new URLSearchParams();
  if (LANG!=="en") P.set("lang",LANG);
  if (state.search) P.set("search",state.search);
  for (const f of FILTER_KEYS) if (state.filters[f]) P.set(f,state.filters[f]);
  if (state.selected!=null) P.set("selected",state.selected);
  if (state.route==="explorer"){
    if (state.net.topN!==40) P.set("netN",state.net.topN);
    if (state.net.minW!==1) P.set("netW",state.net.minW);
    if (state.net.q) P.set("netQ",state.net.q);
    if (state.view!=="all") P.set("view",state.view);
  }
  const qs = P.toString();
  const target = "#/"+state.route + (qs?"?"+qs:"");
  if (location.hash!==target){
    if (push) location.hash = target;
    else { try{ history.replaceState(null,"",target); }catch(e){ location.replace(target); } }
  }
}

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
function esc(s){ return String(s??"").replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
function uniqSorted(k){ return [...new Set(DATA.map(d=>d[k]).filter(v=>v!==null&&v!==""))].sort(); }
function snapshotRange(){
  const ds = DATA.map(d=>String(d.source||"").match(/census (\d{4}-\d{2}-\d{2})/)).filter(Boolean).map(m=>m[1]).sort();
  return ds.length ? {min:ds[0], max:ds[ds.length-1]} : {min:"—",max:"—"};
}
function defer(fn){ setTimeout(fn,0); }
function searchFor(name){ state.search=String(name); state.route="explorer"; go(true); }
function scrollToGrid(){ const el=$(".gridcard"); if(el) el.scrollIntoView({behavior:"smooth",block:"start"}); }
function scrollToCharts(){ const el=$(".grid2"); if(el) el.scrollIntoView({behavior:"smooth",block:"start"}); }
/* ---------- expansion-ratio bins (fixed from full corpus, stable across filters) ---------- */
let RATIO_BINS = [];
function computeBins(){
  const rs = DATA.filter(d=>d.expansion_ratio!=null).map(d=>d.expansion_ratio);
  const mx = rs.length ? Math.max(...rs) : 1;
  const n = Math.max(1, Math.ceil((mx+1e-9)/0.1));
  RATIO_BINS = Array.from({length:n},(_,i)=>({a:+(i*0.1).toFixed(1), b:+((i+1)*0.1).toFixed(1)}));
}
function binOf(r){
  for (let i=0;i<RATIO_BINS.length;i++){
    const {a,b}=RATIO_BINS[i];
    if (r>=a && (r<b || (i===RATIO_BINS.length-1 && r<=b+1e-9))) return i;
  }
  return -1;
}
function ratioPass(r){
  const key = state.filters.ratio; if (!key) return true;
  const [a,b] = key.split("-").map(Number);
  const i = RATIO_BINS.findIndex(x=>x.a===a && x.b===b);
  if (i<0) return true;
  return r>=a && (r<b || (i===RATIO_BINS.length-1 && r<=b+1e-9));
}
function filtered(){
  const q = state.search.trim().toLowerCase();
  const f = state.filters;
  return DATA.filter(d=>{
    if (f.brand && d.brand!==f.brand) return false;
    if (f.unit && d.unit!==f.unit) return false;
    if (f.unit_type && d.unit_type!==f.unit_type) return false;
    if (f.category && d.category!==f.category) return false;
    if (f.human_checked && String(d.human_checked||"").toLowerCase()!==f.human_checked) return false;
    if (f.ratio && (d.expansion_ratio==null || !ratioPass(d.expansion_ratio))) return false;
    if (q){
      const hay = [d.entry_id,d.unit,d.unit_type,d.brand,d.source_text,d.target_text,d.category,d.expansion_ratio,d.source,d.human_checked,d.notes].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/* ---- sentence-pair noun-correspondence extraction (two-sided exact match, honest derivation) ---- */
const KW_CACHE = new Map();
let TERM_INDEX = [];
function buildTermIndex(){
  TERM_INDEX = DATA.filter(d=>d.unit==="term" &&
    !/flavor descriptor|風味|风味/i.test(d.notes||"") &&
    !String(d.source_text||"").startsWith("—") &&
    !String(d.target_text||"").startsWith("—"));
  KW_CACHE.clear();
}
function enBoundary(needle){
  return new RegExp(`(?<![a-zA-Z])${needle.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(?![a-zA-Z])`,'i');
}
function linkedTerms(d){
  if (KW_CACHE.has(d.entry_id)) return KW_CACHE.get(d.entry_id);
  const src = String(d.source_text||"");
  const tgt = String(d.target_text||"").toLowerCase();
  const out = [];
  for (const t0 of TERM_INDEX){
    const cn = String(t0.source_text||"").trim();
    const en = String(t0.target_text||"").trim().toLowerCase();
    if ([...cn].length < 2 || en.length < 3) continue;
    if (!src.includes(cn)) continue;
    if (!enBoundary(en).test(tgt)) continue;
    out.push(t0);
  }
  const seen = new Set();
  const res = out.filter(x=>{ const k=x.source_text+"\u0001"+x.target_text; if (seen.has(k)) return false; seen.add(k); return true; });
  const rank = {tea_base:0,topping:1,customize:2,drink:3};
  res.sort((a,b)=>(rank[a.unit_type]??9)-(rank[b.unit_type]??9) || a.entry_id-b.entry_id);
  KW_CACHE.set(d.entry_id, res);
  return res;
}
function extractedPairs(F){
  const m = new Map();
  for (const d of F) for (const x of linkedTerms(d)){ const k=x.source_text+"\u0001"+x.target_text; m.set(k,(m.get(k)||0)+1); }
  return m;
}
function highlight(text, terms, side){
  let out = esc(text);
  const items = terms.map(x=>{ const disp = side==="cn"?String(x.source_text||""):String(x.target_text||""); return {disp:esc(disp), cn:esc(x.source_text), id:x.entry_id}; })
    .filter(x=>x.disp && (side==="cn" ? [...x.disp].length>=2 : x.disp.length>=3));
  items.sort((a,b)=>b.disp.length-a.disp.length);
  const uniq=[]; const seenN=new Set();
  for (const it of items){ if(seenN.has(it.disp)) continue; seenN.add(it.disp); uniq.push(it); }
  const tokens=[];
  for (const it of uniq){
    const re=new RegExp(it.disp.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g');
    out=out.replace(re, ()=>{ tokens.push(it); return `\u0000${tokens.length-1}\u0000`; });
  }
  for (let i=0;i<tokens.length;i++){
    const it=tokens[i];
    out=out.replace(`\u0000${i}\u0000`, `<mark class="kw" data-id="${it.id}" data-q="${it.cn}">${it.disp}</mark>`);
  }
  return out;
}
function applyView(F){
  if (state.view==="terms") return F.filter(d=>d.unit==="term");
  if (state.view==="sentences") return F.filter(d=>d.unit==="sentence");
  return F;
}
const isSplit = d => /拆分/.test(d.notes||"");
function renderSentences(F){
  hidePop();
  const rows = [...F].sort((a,b)=>a.entry_id-b.entry_id);
  const wrap = $("#sentencelist");
  wrap.classList.remove("hidden");
  $("#grid").closest(".tablewrap").classList.add("hidden");
  $("#t-grid").textContent = t("t_sentences");
  $("#gridnote").textContent = t("s_hint");
  let h = "";
  for (const d of rows){
    const ks = linkedTerms(d);
    const cn = highlight(d.source_text, ks, "cn");
    const en = highlight(d.target_text, ks, "en");
    const chips = ks.map(k=>`<button class="kwchip" data-q="${esc(k.source_text)}" title="${esc(k.source_text)} ⇄ ${esc(k.target_text)}">${esc(k.source_text)} ⇄ ${esc(k.target_text)}</button>`).join("");
    h += `<div class="s-card${state.selected===d.entry_id?" sel":""}" data-id="${d.entry_id}">
      <div class="s-meta">
        <span class="s-id">#${d.entry_id}</span>
        <span class="s-brand">${esc(d.brand)}</span>
        <span class="badge utbadge" title="${esc(t("h_ut"))}">${esc(d.unit_type)}</span>
        ${isSplit(d)?`<span class="splitbadge" title="${esc(t("split_tip"))}">✂</span>`:""}
        <span class="badge cat${esc(d.category)}">${esc(d.category)}</span>
        ${d.expansion_ratio==null?"":`<span class="s-ratio">⇄ ${d.expansion_ratio}</span>`}
        <span class="badge ${d.human_checked==="yes"?"hcy":"hcb"}">${d.human_checked==="yes"?esc(t("hc_yes")):esc(t("hc_no"))}</span>
      </div>
      <div class="s-pair">
        <p class="s-side s-cn"><span class="s-tag">中</span>${cn}</p>
        <p class="s-side s-en"><span class="s-tag">EN</span>${en}</p>
      </div>
      <div class="s-links"><span class="s-links-label">${esc(t("s_linked"))}</span>${chips || `<span class="s-none">${esc(t("s_nolink"))}</span>`}</div>
      <button class="infobtn cardinfo" data-id="${d.entry_id}" title="${esc(t("h_srcsite"))}" aria-label="${esc(t("h_srcsite"))}">🔍 ${esc(t("h_srcsite"))}</button>
    </div>`;
  }
  wrap.innerHTML = h || `<p class="sub">${esc(t("s_empty"))}</p>`;
}

/* ---------- toolbar ---------- */
function buildSelect(el, opts, cur, allLabel){
  el.innerHTML = "";
  const o0 = document.createElement("option"); o0.value=""; o0.textContent=allLabel; el.appendChild(o0);
  for (const [v,label] of opts){ const o=document.createElement("option"); o.value=v; o.textContent=label; el.appendChild(o); }
  el.value = cur||"";
}
function renderToolbar(){
  $("#q").placeholder = t("ph_search");
  buildSelect($("#f-brand"), uniqSorted("brand").map(b=>[b,b]), state.filters.brand, t("opt_brand"));
  buildSelect($("#f-unit"), ["term","sentence"].map(u=>[u,u]), state.filters.unit, t("opt_unit"));
  buildSelect($("#f-unit_type"), uniqSorted("unit_type").map(u=>[u,u]), state.filters.unit_type, t("opt_ut"));
  buildSelect($("#f-category"), Object.keys(CATS).map(c=>[c,catLabel(c)]), state.filters.category, t("opt_cat"));
  buildSelect($("#f-human_checked"), [["yes",t("opt_hc_yes")],["no",t("opt_hc_no")]], state.filters.human_checked, t("opt_hc"));
  $("#q").value = state.search;
  $("#clearbtn").textContent = t("clear");
  $("#copyurl").textContent = t("copyurl");
  $("#csvbtn").textContent = t("csv");
  $("#seglabel").textContent = t("view_label");
  $("#backcharts").textContent = t("back_charts");
  $$(".seg-btn").forEach(b=>{ b.textContent = t("view_"+b.dataset.view); b.classList.toggle("active", state.view===b.dataset.view); });
  $$("#langseg button").forEach(b=>b.classList.toggle("active", b.dataset.lang===LANG));
  const box = $("#activechips"); box.innerHTML = "";
  const add=(k,v,l)=>{ const s=document.createElement("span"); s.className="xchip";
    s.innerHTML = esc(l)+": <b>"+esc(v)+"</b> <button title='remove'>×</button>";
    s.querySelector("button").onclick=()=>{ if(k==="search") state.search=""; else state.filters[k]=""; go(true); };
    box.appendChild(s); };
  if (state.search) add("search", state.search, t("chip_search"));
  const chipKey = {brand:"chip_brand",unit:"chip_unit",unit_type:"chip_type",category:"chip_cat",human_checked:"chip_qc",ratio:"chip_ratio"};
  for (const f of FILTER_KEYS)
    if (state.filters[f]) add(f, f==="ratio"?state.filters.ratio.replace("-","–"):state.filters[f], t(chipKey[f]));
}
/* ---------- data grid ---------- */
const COLS = [
  ["entry_id","h_id",d=>d.entry_id],
  ["unit","h_unit",d=>d.unit],
  ["unit_type","h_ut",d=>esc(d.unit_type)+(isSplit(d)?` <span class="splitbadge" title="${esc(t("split_tip"))}">✂</span>`:"")],
  ["brand","h_brand",d=>d.brand],
  ["source_text","h_src",d=>`<button class="namebtn clip" data-name="${esc(d.source_text)}" title="${esc(d.source_text)}">${esc(d.source_text)}</button>`],
  ["target_text","h_tgt",d=>`<button class="namebtn clip" data-name="${esc(d.target_text)}" title="${esc(d.target_text)}">${esc(d.target_text)}</button>`],
  ["category","h_cat",d=>`<span class="badge cat${esc(d.category)}">${esc(d.category)}</span>`],
  ["expansion_ratio","h_ratio",d=>d.expansion_ratio==null?"":d.expansion_ratio],
  ["human_checked","h_hc",d=>`<span class="badge ${d.human_checked==="yes"?"hcy":"hcb"}">${d.human_checked==="yes"?esc(t("hc_yes")):esc(t("hc_no"))}</span>`],
  ["notes","h_notes",d=>`<span class="noteinfo"><button class="infobtn" data-id="${d.entry_id}" title="${esc(t("h_srcsite"))}" aria-label="${esc(t("h_srcsite"))}">🔍</button><span class="clip multi" title="${esc(d.notes)}">${esc(d.notes)}</span></span>`],
];
const MID_COLS = new Set(["entry_id","category","expansion_ratio","human_checked","unit","unit_type"]);
function renderGrid(F){
  hidePop();
  const tb = state.sort, key = tb.key, dir = tb.dir;
  const col = COLS.find(c=>c[0]===key);
  const rows = [...F].sort((a,b)=>{
    let va=key==="entry_id"?a.entry_id:String(col[2](a)).replace(/<[^>]+>/g,"");
    let vb=key==="entry_id"?b.entry_id:String(col[2](b)).replace(/<[^>]+>/g,"");
    if (key==="expansion_ratio"){ va=a.expansion_ratio==null?-1:a.expansion_ratio; vb=b.expansion_ratio==null?-1:b.expansion_ratio; }
    if (va<vb) return -dir; if (va>vb) return dir; return a.entry_id-b.entry_id;
  });
  let h = "<thead><tr>";
  for (const [k,l] of COLS) h += `<th data-k="${k}">${esc(t(l))}${tb.key===k?` <span class="arr">${dir>0?"▲":"▼"}</span>`:""}</th>`;
  h += "</tr></thead><tbody>";
  for (const d of rows){
    h += `<tr data-id="${d.entry_id}" class="${state.selected===d.entry_id?"sel":""}">`;
    for (const [k,,fn] of COLS) h += `<td class="${MID_COLS.has(k)?"mid":""}">${fn(d)}</td>`;
    h += "</tr>";
  }
  h += "</tbody>";
  const tbl = $("#grid"); tbl.innerHTML = h;
  $("#t-grid").textContent = t("t_grid");
  $("#gridnote").textContent = t("gridnote");
  $("#grid").closest(".tablewrap").classList.remove("hidden");
  $("#sentencelist").classList.add("hidden");
  tbl.querySelectorAll("th").forEach(th=>th.onclick=()=>{ const k=th.dataset.k;
    if (state.sort.key===k) state.sort.dir*=-1; else { state.sort.key=k; state.sort.dir=1; }
    renderGrid(applyView(filtered())); });
  tbl.querySelectorAll("button.namebtn").forEach(b=>b.onclick=e=>{ e.stopPropagation(); searchFor(b.dataset.name); });
  tbl.querySelectorAll("button.infobtn").forEach(b=>b.onclick=e=>{ e.stopPropagation(); const d=DATA.find(x=>x.entry_id===+b.dataset.id); if(d) showPop(b,d); });
  tbl.querySelectorAll("tr[data-id]").forEach(tr=>tr.onclick=()=>{ state.selected=+tr.dataset.id; go(false); });
}

/* ---------- CSV export (current view + filters) ---------- */
function exportCSV(){
  const cols = ["entry_id","unit","unit_type","brand","source_text","target_text","category","expansion_ratio","source","human_checked","notes"];
  const q = v => `"${String(v??"").replace(/"/g,'""')}"`;
  const lines = [cols.join(",")].concat(applyView(filtered()).map(d=>cols.map(c=>q(d[c])).join(",")));
  const blob = new Blob(["\ufeff"+lines.join("\r\n")], {type:"text/csv;charset=utf-8"});
  const a = document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="corpus_view.csv"; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 2000);
}

/* ---------- self-check ---------- */
let lastCheck = true;
function assertCount(label, a, b){
  const ok = a===b; lastCheck = lastCheck && ok;
  console.assert(ok, `[self-check] ${label}: chart=${a} vs table=${b}`);
}
function stampCheck(){
  const el = $("#checkchip");
  el.textContent = lastCheck ? t("check_ok") : t("check_bad");
  el.className = "chip " + (lastCheck?"ok":"bad");
}

/* ---------- counters / selection chips ---------- */
function renderMeta(F){
  $("#countchip").textContent = t("count",{n:F.length,N:DATA.length});
  const sc = $("#selchip");
  if (state.selected!=null){
    const d = DATA.find(x=>x.entry_id===state.selected);
    sc.classList.remove("hidden");
    sc.innerHTML = esc(t("sel",{id:state.selected})) + (d?" · "+esc(String(d.source_text||"").slice(0,24)):"") + ' <button title="clear">×</button>';
    sc.querySelector("button").onclick=()=>{ state.selected=null; go(false); };
  } else sc.classList.add("hidden");
}

/* ---------- main render ---------- */
function renderExplorer(){
  lastCheck = true;
  const F = applyView(filtered());
  renderToolbar(); renderMeta(F); renderCharts(F);
  if (state.view==="sentences") renderSentences(F); else renderGrid(F);
  stampCheck();
}
function go(push){ writeHash(push); renderApp(); }
function renderApp(){
  document.documentElement.lang = LANG==="en"?"en":LANG;
  document.title = t("app_title");
  $("#app-title").textContent = t("app_title");
  $$("#mainnav a").forEach(a=>{ a.textContent = t("nav_"+a.dataset.route); a.classList.toggle("active", a.dataset.route===state.route); });
  $$("#langseg button").forEach(b=>b.classList.toggle("active", b.dataset.lang===LANG));
  $$(".page").forEach(p=>p.classList.remove("visible"));
  const pg = $("#page-"+state.route); (pg||$("#page-404")).classList.add("visible");
  if (state.route==="home") renderHome();
  if (state.route==="explorer") renderExplorer();
  if (state.route==="report") renderReport();
  if (state.route==="codebook") renderCodebook();
  if (state.route==="ai") renderAI();
  if (state.route==="404"){ $("#e404msg").textContent=t("e404"); $("#e404back").textContent=t("e404back"); }
  $("#footertxt").textContent = t("foot");
  window.scrollTo(0,0);
}

/* ---------- provenance popover (plan A: source hidden from the grid, one click away) ---------- */
let srcPop = null;
function hidePop(){ if (srcPop) srcPop.classList.add("hidden"); }
function ensurePop(){
  if (srcPop) return srcPop;
  srcPop = document.createElement("div");
  srcPop.className = "srcpop hidden";
  srcPop.setAttribute("role","dialog");
  srcPop.innerHTML = '<button class="srcpop-x" aria-label="close">\u00d7</button><div class="srcpop-body"></div>';
  document.body.appendChild(srcPop);
  srcPop.querySelector(".srcpop-x").onclick = hidePop;
  document.addEventListener("click", e=>{
    if (srcPop.classList.contains("hidden")) return;
    if (e.target.closest(".srcpop") || e.target.closest(".infobtn")) return;
    hidePop();
  });
  document.addEventListener("keydown", e=>{ if (e.key === "Escape") hidePop(); });
  window.addEventListener("resize", hidePop);
  return srcPop;
}
function showPop(btn, d){
  const p = ensurePop();
  const rows = [
    [t("h_srcsite"), d.source],
    [t("h_notes"), d.notes],
    [t("h_hc"), d.human_checked === "yes" ? t("hc_yes") : t("hc_no")]
  ].filter(r => r[1]);
  p.querySelector(".srcpop-body").innerHTML =
    `<div class="srcpop-h"><b>#${d.entry_id}</b> \u00b7 ${esc(d.brand)} \u00b7 <span class="badge cat${esc(d.category)}">${esc(d.category)}</span></div>` +
    rows.map(([k,v]) => `<div class="srcpop-row"><span class="srcpop-k">${esc(k)}</span><span class="srcpop-v">${esc(v)}</span></div>`).join("");
  p.classList.remove("hidden");
  const r = btn.getBoundingClientRect(), pr = p.getBoundingClientRect();
  let left = Math.min(Math.max(8, r.left - 200), window.innerWidth - pr.width - 8);
  let top = r.bottom + 8;
  if (top + pr.height > window.innerHeight - 8) top = Math.max(8, r.top - pr.height - 8);
  p.style.left = left + "px";
  p.style.top = top + "px";
}

/* ---------- wiring ---------- */
function wire(){
  $$("#langseg button").forEach(b=>b.onclick=()=>{ LANG=b.dataset.lang; writeHash(true); renderApp(); });
  window.addEventListener("hashchange", ()=>{ parseHash(); renderApp(); });
  let deb=null;
  $("#q").addEventListener("input", e=>{ clearTimeout(deb); deb=setTimeout(()=>{ state.search=e.target.value; go(false); },220); });
  for (const [id,f] of [["#f-brand","brand"],["#f-unit","unit"],["#f-unit_type","unit_type"],["#f-category","category"],["#f-human_checked","human_checked"]])
    $(id).addEventListener("change", e=>{ state.filters[f]=e.target.value; go(false); });
  $("#clearbtn").onclick = ()=>{ state.search=""; for(const k in state.filters) state.filters[k]=""; state.selected=null; go(true); };
  $("#copyurl").onclick = async ()=>{ try{ await navigator.clipboard.writeText(location.href); $("#copyurl").textContent=t("copied"); setTimeout(()=>$("#copyurl").textContent=t("copyurl"),1200);}catch(e){ prompt("URL:",location.href);} };
  $("#csvbtn").onclick = exportCSV;
  $("#backcharts").onclick = scrollToCharts;
  $("#netn").addEventListener("input", e=>{ state.net.topN=+e.target.value; drawNetwork(applyView(filtered())); writeHash(false); });
  $("#netw").addEventListener("change", e=>{ state.net.minW=Math.max(1,+e.target.value||1); drawNetwork(applyView(filtered())); writeHash(false); });
  let nd=null; $("#netq").addEventListener("input", e=>{ clearTimeout(nd); nd=setTimeout(()=>{ state.net.q=e.target.value; drawNetwork(applyView(filtered())); writeHash(false); },220); });
  $("#netreset").onclick = ()=>{ posCache={}; drawNetwork(applyView(filtered())); };
  $("#network").addEventListener("dblclick", ()=>{ posCache={}; drawNetwork(applyView(filtered())); });
  $$(".seg-btn").forEach(b=>b.onclick=()=>{ state.view=b.dataset.view; go(false); });
  $("#sentencelist").addEventListener("click", e=>{
    const inf = e.target.closest(".infobtn");
    if (inf){ e.stopPropagation(); const d=DATA.find(x=>x.entry_id===+inf.dataset.id); if(d) showPop(inf,d); return; }
    const kw = e.target.closest(".kw,.kwchip");
    if (kw){ e.stopPropagation(); searchFor(kw.dataset.q); return; }
    const card = e.target.closest(".s-card");
    if (card){ state.selected=+card.dataset.id; go(false); }
  });
  window.addEventListener("resize", ()=>{ for(const k in charts) charts[k] && charts[k].resize(); });
}
/* ================= charts (all click-linked to the grid) ================= */
const CATCOLOR = { C1:"#E0B05A", C2:"#7FA8C9", C3:"#E8A87C", C4:"#B7A0CF", C5:"#E58A9A" };
const BRANDPAL = ["#E0B05A","#E8A87C","#7FA8C9","#B7A0CF","#E58A9A","#F0C987","#C97BA0","#A8C0D8"];
let BRAND_COLOR = {};
const charts = {};
let skMode = "flow";      // flow: unit_type→category | brand: brand→category
let barMode = "pct";      // pct | count
let ratioMode = "hist";   // hist | box
let posCache = {};
function ensureChart(name){
  if (!charts[name]) charts[name] = echarts.init(document.getElementById(name));
  return charts[name];
}
function ensureToggle(h3id, opts, cur, onchange){
  const h3 = document.getElementById(h3id);
  let sel = h3.querySelector("select.charttoggle");
  if (!sel){
    sel = document.createElement("select"); sel.className = "charttoggle";
    sel.onchange = ()=>onchange(sel.value);
    h3.appendChild(sel);
  }
  sel.innerHTML = opts.map(([v,l])=>`<option value="${v}">${esc(l)}</option>`).join("");
  sel.value = cur;
}
function emptyTitle(){ return {text:t("chart_empty"),left:"center",top:"middle",textStyle:{color:"#B89C82",fontSize:13,fontWeight:400}}; }
function pairCount(F){
  const m = new Map();
  for (const d of F) if (d.unit==="term"){
    const k = d.source_text+"\u0001"+d.target_text;
    m.set(k,(m.get(k)||0)+1);
  }
  return m;
}

/* ---- S1 Sankey: unit_type/brand → category ---- */
function drawSankey(F){
  const c = ensureChart("sankey");
  if (!F.length){ c.setOption({title:emptyTitle(),series:[]},true); c.off("click"); assertCount("sankey",0,0); return; }
  const dim = skMode==="flow" ? "unit_type" : "brand";
  const agg = new Map();
  for (const d of F){ const k=d[dim]+"\u0001"+d.category; agg.set(k,(agg.get(k)||0)+1); }
  const lefts=[...new Set(F.map(d=>d[dim]))].sort();
  const cats=[...new Set(F.map(d=>d.category))].sort();
  const nodes = lefts.map(n=>({name:n,itemStyle:{color: dim==="brand" ? (BRAND_COLOR[n]||"#B08968") : "#B08968"}}))
    .concat(cats.map(n=>({name:n,itemStyle:{color:CATCOLOR[n]||"#999"}})));
  const links = [...agg].map(([k,v])=>{ const [a,b]=k.split("\u0001"); return {source:a,target:b,value:v}; });
  c.setOption({
    tooltip:{trigger:"item", formatter:p=>p.dataType==="edge"
      ? `${esc(p.data.source)} → ${esc(p.data.target)}: <b>${p.data.value}</b> ${t("tip_entries")}`
      : `${esc(p.name)}: <b>${p.value}</b> ${t("tip_entries")}`},
    series:[{ type:"sankey", left:8,right:70,top:8,bottom:8, nodeWidth:14, nodeGap:10,
      emphasis:{focus:"adjacency"}, lineStyle:{color:"gradient",opacity:.45,curveness:.5},
      label:{fontSize:11,color:"#4A3428"},
      data:nodes, links }]
  }, true);
  c.off("click"); c.on("click", p=>{
    let a=null,b=null;
    if (p.dataType==="edge"){ a=p.data.source; b=p.data.target; }
    else if (p.dataType==="node"){ if (cats.includes(p.name)) b=p.name; else a=p.name; } else return;
    defer(()=>{ try{c.dispatchAction({type:"hideTip"});}catch(e){} if(a) state.filters[dim]=a; if(b) state.filters.category=b; go(false); scrollToGrid(); });
  });
  assertCount("sankey", links.reduce((s,l)=>s+l.value,0), F.length);
}

/* ---- S2 Brand × category stacked bars (100% share or raw counts) ---- */
function drawBar(F){
  const c = ensureChart("brandbar");
  if (!F.length){ c.setOption({title:emptyTitle(),xAxis:{show:false},yAxis:{show:false},series:[]},true); c.off("click"); assertCount("brandbar",0,0); return; }
  const totals = new Map();
  for (const d of F) totals.set(d.brand,(totals.get(d.brand)||0)+1);
  const brands = [...totals.keys()].sort((a,b)=>totals.get(b)-totals.get(a) || a.localeCompare(b));
  const cats = Object.keys(CATS);
  const cnt = {};
  for (const cat of cats){ cnt[cat]={}; for (const b of brands) cnt[cat][b]=0; }
  for (const d of F) if (cnt[d.category]) cnt[d.category][d.brand]++;
  let countSum = 0;
  const series = cats.map(cat=>({
    name:cat, type:"bar", stack:"total", barMaxWidth:26,
    itemStyle:{color:CATCOLOR[cat]}, emphasis:{focus:"series"},
    label:{show:true, position:"inside", fontSize:10, color:"#4A3428", fontWeight:700,
      formatter:p=> barMode==="pct" ? (p.data.pct>=8?p.data.pct+"%":"") : (p.data.n>=4?p.data.n:"")},
    data: brands.map(b=>{
      const n = cnt[cat][b]; countSum += n;
      const pctv = totals.get(b) ? +(100*n/totals.get(b)).toFixed(1) : 0;
      return { value: barMode==="pct"?pctv:n, n, pct:pctv, brand:b, cat };
    })
  }));
  c.setOption({
    grid:{left:96,right:26,top:30,bottom:26},
    legend:{top:0, textStyle:{fontSize:11,color:"#4A3428"}, selectedMode:false, itemWidth:14, itemHeight:10, data:cats},
    tooltip:{trigger:"item", formatter:p=>{
      const d=p.data; return `<b>${esc(d.brand)}</b> · ${esc(catLabel(d.cat))}<br><b>${d.n}</b> ${t("tip_entries")} · ${d.pct}%`;}},
    xAxis:{type:"value", max: barMode==="pct"?100:null,
      axisLabel:{formatter: barMode==="pct"?"{value}%":"{value}", color:"#8A6F5C"},
      splitLine:{lineStyle:{color:"#F3E6D3"}}},
    yAxis:{type:"category", data:brands, inverse:true, triggerEvent:true,
      axisLabel:{color:"#4A3428",fontWeight:700,fontSize:11}, axisLine:{lineStyle:{color:"#D8C3AC"}}, axisTick:{show:false}},
    series
  }, true);
  c.off("click"); c.on("click", p=>{
    defer(()=>{ try{c.dispatchAction({type:"hideTip"});}catch(e){}
      if (p.componentType==="yAxis" && p.value){ state.filters.brand=p.value; }
      else if (p.data && p.data.cat){ state.filters.brand=p.data.brand; state.filters.category=p.data.cat; }
      else return;
      go(false); scrollToGrid(); });
  });
  assertCount("brandbar", countSum, F.length);
}
/* ---- S3 CN↔EN network (terms: shared renderings; sentences: extracted noun pairs) ---- */
function drawNetwork(F){
  const c = ensureChart("network");
  const pairs = state.view==="sentences" ? extractedPairs(F) : pairCount(F);
  const q = state.net.q.trim().toLowerCase();
  let edges = [...pairs].filter(([k,w])=>{
    if (w < state.net.minW) return false;
    if (q && !k.toLowerCase().includes(q)) return false;
    return true;
  }).sort((a,b)=>b[1]-a[1]).slice(0, state.net.topN);
  const nodes = new Map();
  for (const [k,w] of edges){
    const [s,tg]=k.split("\u0001");
    const kn="zh:"+s, ke="en:"+tg;
    for (const [kk,lab,cat] of [[kn,s,0],[ke,tg,1]])
      if (!nodes.has(kk)) nodes.set(kk,{name:kk,value:w,cat}); else nodes.get(kk).value=Math.max(nodes.get(kk).value,w);
  }
  const deg = new Map();
  for (const [k] of edges){ const [s,tg]=k.split("\u0001"); deg.set("zh:"+s,(deg.get("zh:"+s)||0)+1); deg.set("en:"+tg,(deg.get("en:"+tg)||0)+1); }
  const nd = [...nodes].map(([kk,o])=>{
    const label = kk.slice(3);
    const dgr = deg.get(kk)||1;
    const cached = posCache[kk];
    return { id:kk, name: label.length>12 ? label.slice(0,11)+"…" : label, category:o.cat,
      symbolSize: 8+Math.min(22,dgr*3+o.value*1.5),
      label:{show:dgr>=2 || o.value>=2},
      full:label,
      x: cached?cached[0]:undefined, y: cached?cached[1]:undefined,
      fixed: false };
  });
  const ld = edges.map(([k,w])=>{ const [s,tg]=k.split("\u0001"); return {source:"zh:"+s,target:"en:"+tg,value:w,lineStyle:{width:Math.min(5,.8+w)}}; });
  c.setOption({
    tooltip:{ formatter:p=> p.dataType==="edge"
      ? `${esc(p.data.source.slice(3))} ↔ ${esc(p.data.target.slice(3))}<br>${t("tip_weight")}: <b>${p.data.value}</b>`
      : `${esc(p.data.full||p.name)}<br>${p.data.category===0?"CN":"EN"}`},
    animationDuration:400,
    legend:{data:[{name:"CN"},{name:"EN"}], right:6,top:2, itemWidth:14, textStyle:{fontSize:11}},
    series:[{ type:"graph", layout:"force", roam:true, draggable:true, zoom:.95,
      categories:[{name:"CN",itemStyle:{color:"#E8A87C"}},{name:"EN",itemStyle:{color:"#7FA8C9"}}],
      force:{repulsion:130, edgeLength:[45,130], gravity:.06, friction:.18},
      label:{position:"right",fontSize:10,color:"#4A3428"},
      lineStyle:{color:"source",opacity:.5,curveness:.08},
      emphasis:{focus:"adjacency",lineStyle:{width:5}},
      data:nd, links:ld }]
  }, true);
  c.off("click"); c.on("click", p=>{
    const nm = p.dataType==="node" ? (p.data.full||p.name) : (p.dataType==="edge" ? p.data.source.slice(3) : null);
    if (!nm) return;
    defer(()=>{ try{c.dispatchAction({type:"hideTip"});}catch(e){} searchFor(nm); }); });
  c.off("dragend"); c.on("dragend", p=>{ try{ if(p.dataType==="node"){ const lay=c.getModel().getSeriesByIndex(0).getData().getItemLayout(p.dataIndex); if(lay){ posCache[p.data.id||("zh:"+p.name)]=[lay[0],lay[1]]; } } }catch(e){} });
  assertCount("network", edges.length, Math.min(state.net.topN, edges.length));
}

/* ---- S4 expansion_ratio: histogram (bin→range filter) / brand boxplot ---- */
function quantile(sorted,p){ const idx=(sorted.length-1)*p, lo=Math.floor(idx), hi=Math.ceil(idx); return sorted[lo]+(sorted[hi]-sorted[lo])*(idx-lo); }
function drawRatio(F){
  const c = ensureChart("ratiochart");
  const rows = F.filter(d=>d.expansion_ratio!=null);
  c.off("click");
  if (!rows.length){
    c.setOption({title:{text:t("ratio_empty"),left:"center",top:"middle",textStyle:{color:"#B89C82",fontSize:13,fontWeight:400,width:300,overflow:"break"}},xAxis:{show:false},yAxis:{show:false},series:[]},true);
    assertCount("ratio",0,0);
    return;
  }
  if (ratioMode==="hist") drawHist(c,rows); else drawBox(c,rows);
}
function drawHist(c,rows){
  const counts = RATIO_BINS.map(()=>0);
  for (const d of rows){ const i=binOf(d.expansion_ratio); if(i>=0) counts[i]++; }
  const mean = rows.reduce((s,d)=>s+d.expansion_ratio,0)/rows.length;
  const sorted = rows.map(d=>d.expansion_ratio).sort((a,b)=>a-b);
  const med = quantile(sorted,.5);
  const active = state.filters.ratio;
  const data = RATIO_BINS.map((b,i)=>({value:counts[i], a:b.a, b:b.b,
    itemStyle:{color: active===`${b.a}-${b.b}` ? "#B07A4F" : "#E0B05A", borderRadius:[4,4,0,0]}}));
  c.setOption({
    title:{text:`${t("tip_n")}=${rows.length} · ${t("tip_mean")} ${mean.toFixed(2)} · ${t("tip_median")} ${med.toFixed(2)}`,
      right:8, top:2, textStyle:{fontSize:11,color:"#8A6F5C",fontWeight:400}},
    grid:{left:46,right:18,top:34,bottom:42},
    tooltip:{trigger:"item", formatter:p=>`${p.data.a}–${p.data.b}<br><b>${p.data.value}</b> ${t("tip_entries")} · ${(100*p.data.value/rows.length).toFixed(1)}% ${t("tip_share")}`},
    xAxis:{type:"category", data:RATIO_BINS.map(b=>`${b.a}–${b.b}`),
      axisLabel:{color:"#8A6F5C",fontSize:10,interval:0,rotate:RATIO_BINS.length>10?40:0}, axisLine:{lineStyle:{color:"#D8C3AC"}}, axisTick:{show:false}},
    yAxis:{type:"value", name:t("tip_entries"), nameTextStyle:{color:"#8A6F5C"}, axisLabel:{color:"#8A6F5C"}, splitLine:{lineStyle:{color:"#F3E6D3"}}},
    series:[{type:"bar", data, barCategoryGap:"18%", emphasis:{itemStyle:{color:"#E8A87C"}}}]
  },true);
  c.on("click", p=>{
    if (p.data && p.data.a!==undefined){
      const key=`${p.data.a}-${p.data.b}`;
      defer(()=>{ try{c.dispatchAction({type:"hideTip"});}catch(e){}
        state.filters.ratio = state.filters.ratio===key ? "" : key; go(false); scrollToGrid(); });
    }
  });
  assertCount("ratio-hist", counts.reduce((a,b)=>a+b,0), rows.length);
}
function drawBox(c,rows){
  const byBrand = new Map();
  for (const d of rows){ if(!byBrand.has(d.brand)) byBrand.set(d.brand,[]); byBrand.get(d.brand).push(d); }
  const brands = [...byBrand.keys()].sort((a,b)=>byBrand.get(b).length-byBrand.get(a).length || a.localeCompare(b));
  const boxData=[], meta=[], outliers=[];
  for (const b of brands){
    const ds = byBrand.get(b);
    const vals = ds.map(d=>d.expansion_ratio).sort((x,y)=>x-y);
    const q1=quantile(vals,.25), med=quantile(vals,.5), q3=quantile(vals,.75);
    const iqr=q3-q1, loF=q1-1.5*iqr, hiF=q3+1.5*iqr;
    const inliers = vals.filter(v=>v>=loF&&v<=hiF);
    const lo=Math.min(...inliers), hi=Math.max(...inliers);
    boxData.push([+lo.toFixed(2),+q1.toFixed(2),+med.toFixed(2),+q3.toFixed(2),+hi.toFixed(2)]);
    meta.push({brand:b, n:ds.length, mean:vals.reduce((s,v)=>s+v,0)/vals.length});
    for (const d of ds) if (d.expansion_ratio<loF || d.expansion_ratio>hiF) outliers.push({value:[d.expansion_ratio,b], id:d.entry_id});
  }
  c.setOption({
    grid:{left:96,right:26,top:30,bottom:36},
    tooltip:{trigger:"item", formatter:p=>{
      if (p.seriesType==="boxplot"){ const m=meta[p.dataIndex], v=boxData[p.dataIndex];
        return `<b>${esc(m.brand)}</b> · ${t("tip_n")}=${m.n}<br>${t("tip_box")}: ${v.join(" / ")}<br>${t("tip_mean")} ${m.mean.toFixed(2)}`; }
      const o=p.data; return `#${o.id} · ${esc(o.value[1])}<br>${t("tip_ratio")}: <b>${o.value[0]}</b>`; }},
    xAxis:{type:"value", name:"expansion_ratio", nameLocation:"middle", nameGap:24,
      axisLabel:{color:"#8A6F5C"}, splitLine:{lineStyle:{color:"#F3E6D3"}}},
    yAxis:{type:"category", data:brands, inverse:true, triggerEvent:true,
      axisLabel:{color:"#4A3428",fontWeight:700,fontSize:11}, axisLine:{lineStyle:{color:"#D8C3AC"}}, axisTick:{show:false}},
    series:[
      {name:"box", type:"boxplot", data:boxData, boxWidth:[8,24],
        itemStyle:{color:"#DFECF7",borderColor:"#5E87AB",borderWidth:1.5},
        emphasis:{itemStyle:{borderColor:"#B07A4F",borderWidth:2.5}}},
      {name:"outliers", type:"scatter", data:outliers, symbolSize:6, itemStyle:{color:"#E58A9A",opacity:.85}}
    ]
  },true);
  c.on("click", p=>{
    defer(()=>{ try{c.dispatchAction({type:"hideTip"});}catch(e){}
      if (p.componentType==="yAxis" && p.value){ state.filters.brand=p.value; go(false); scrollToGrid(); }
      else if (p.seriesType==="boxplot"){ const m=meta[p.dataIndex]; if(m){ state.filters.brand=m.brand; go(false); scrollToGrid(); } }
      else if (p.data && p.data.id){ state.selected=p.data.id; go(false); scrollToGrid(); } });
  });
  assertCount("ratio-box", meta.reduce((s,m)=>s+m.n,0), rows.length);
}

function renderCharts(F){
  ensureToggle("t-sankey", [["flow",t("sk_flow")],["brand",t("sk_brand")]], skMode, v=>{ skMode=v; drawSankey(applyView(filtered())); });
  ensureToggle("t-bar", [["pct",t("bar_pct")],["count",t("bar_count")]], barMode, v=>{ barMode=v; drawBar(applyView(filtered())); });
  ensureToggle("t-ratio", [["hist",t("ratio_hist")],["box",t("ratio_box")]], ratioMode, v=>{ ratioMode=v; drawRatio(applyView(filtered())); });
  for (const k of ["sankey","bar","network","ratio"]){
    const h3 = $("#t-"+k);
    if (!h3.querySelector(".chtitle")){ const sp=document.createElement("span"); sp.className="chtitle"; h3.insertBefore(sp,h3.firstChild); }
    h3.querySelector(".chtitle").textContent = t("t_"+k);
    $("#c-"+k).textContent = t("c_"+k);
  }
  drawSankey(F); drawBar(F); drawNetwork(F); drawRatio(F);
  $("#l-netn").textContent=t("l_netn"); $("#l-netw").textContent=t("l_netw");
  $("#netq").placeholder=t("netqph"); $("#netreset").textContent=t("netreset");
  $("#netn").value=state.net.topN; $("#netw").value=state.net.minW; $("#netq").value=state.net.q;
  for (const k in charts) charts[k].resize();
}
/* ================= prose pages ================= */
function pct(a,b){ return b? (100*a/b).toFixed(1)+"%" : "—"; }
function autoStats(){
  const s={ N:DATA.length, brands:uniqSorted("brand").length,
    term:DATA.filter(d=>d.unit==="term").length, sent:DATA.filter(d=>d.unit==="sentence").length,
    c5:DATA.filter(d=>d.category==="C5").length,
    c5brands:[...new Set(DATA.filter(d=>d.category==="C5").map(d=>d.brand))].length,
    absent:DATA.filter(d=>/^\s*[—-]/.test(String(d.target_text))).length,
    checked:DATA.filter(d=>d.human_checked==="yes").length,
    s2:DATA.filter(d=>d.unit_type==="s2").length };
  s.cat={}; for(const k of Object.keys(CATS)) s.cat[k]=DATA.filter(d=>d.category===k).length;
  const r = DATA.filter(d=>d.expansion_ratio!=null).map(d=>d.expansion_ratio).sort((a,b)=>a-b);
  s.rn=r.length; s.rmean=r.length?(r.reduce((a,b)=>a+b,0)/r.length):null;
  s.rsmed=r.length?quantile(r,.5):null; s.rmin=r.length?r[0]:null; s.rmax=r.length?r[r.length-1]:null;
  const T=DATA.filter(d=>d.unit==="term"); const mm=new Map();
  for(const d of T){ let o=mm.get(d.source_text); if(!o){o={en:new Set(),ci:new Set(),br:new Set()}; mm.set(d.source_text,o);} o.en.add(d.target_text); o.ci.add(String(d.target_text).trim().toLowerCase()); o.br.add(d.brand); }
  const all=[...mm.values()]; const cross=all.filter(o=>o.br.size>=2);
  s.nm={ concepts:all.length, single:all.filter(o=>o.br.size===1).length,
         singlePct: all.length?+(100*all.filter(o=>o.br.size===1).length/all.length).toFixed(1):0,
         cross:cross.length, cons:cross.filter(o=>o.en.size===1).length,
         div:cross.filter(o=>o.en.size>1).length,
         ortho:cross.filter(o=>o.en.size>1&&o.ci.size===1).length,
         multiCons:cross.filter(o=>o.en.size===1&&o.br.size>=3).length };
  const tr=DATA.filter(d=>/截断/.test(d.notes||""));
  const low=DATA.filter(d=>d.expansion_ratio!=null&&d.expansion_ratio<=0.4);
  s.trunc=tr.length; s.low=low.length; s.truncLow=low.filter(d=>/截断/.test(d.notes||"")).length; s.truncSent=tr.filter(d=>d.unit==="sentence").length;
  return s;
}
function renderHome(){
  const s=autoStats(), R=snapshotRange();
  $("#page-home").innerHTML = `
  <div class="hero">
    <div class="hero-stickers" aria-hidden="true">
      <span class="sticker">🧋</span><span class="sticker">🍓</span><span class="sticker">🫧</span><span class="sticker">🍑</span><span class="sticker">✨</span>
    </div>
    <h1>${esc(t("home_h1"))}</h1>
    <p class="hero-en">${esc(t("home_h1_sub"))}</p>
    <p class="sub">${esc(t("home_sub"))}</p>
    <svg class="wave" viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 C10 0, 20 0, 30 6 S50 12, 60 6 S80 0, 90 6 S110 12, 120 6" fill="none" stroke="#E8C9A8" stroke-width="3" stroke-linecap="round"/></svg>
  </div>
  <div class="statcards">
    <div class="stat"><span class="stat-emoji">🧋</span><b>${s.N}</b><span class="stat-label">${esc(t("stat_entries"))}</span></div>
    <div class="stat"><span class="stat-emoji">🏷️</span><b>${s.brands}</b><span class="stat-label">${esc(t("stat_brands"))}</span></div>
    <div class="stat"><span class="stat-emoji">🍡</span><b>${s.term}</b><span class="stat-label">${esc(t("stat_terms"))}</span></div>
    <div class="stat"><span class="stat-emoji">💬</span><b>${s.sent}</b><span class="stat-label">${esc(t("stat_sents"))}</span></div>
    <div class="stat"><span class="stat-emoji">🙈</span><b>${s.c5}</b><span class="stat-label">${esc(t("stat_c5"))}</span></div>
  </div>
  <div class="entrycards">
    <a href="#/explorer"><span class="big">🔎 ${esc(t("go_explorer"))}</span><p>${esc(t("go_explorer_d"))}</p><span class="go-arrow">→</span></a>
    <a href="#/report"><span class="big">📄 ${esc(t("go_report"))}</span><p>${esc(t("go_report_d"))}</p><span class="go-arrow">→</span></a>
    <a href="#/codebook"><span class="big">📘 ${esc(t("go_codebook"))}</span><p>${esc(t("go_codebook_d"))}</p><span class="go-arrow">→</span></a>
    <a href="#/ai"><span class="big">🤖 ${esc(t("go_ai"))}</span><p>${esc(t("go_ai_d"))}</p><span class="go-arrow">→</span></a>
  </div>
  <p class="sub home-note">${esc(t("home_note",{min:R.min,max:R.max,checked:s.checked,N:s.N}))}</p>`;
}
function brandCatTable(){
  const brands=uniqSorted("brand");
  let h=`<table><tr><th>${L("Brand","品牌","品牌")}</th>`+Object.keys(CATS).map(c=>`<th>${c}</th>`).join("")+`<th>Σ</th></tr>`;
  for(const b of brands){
    const rows=DATA.filter(d=>d.brand===b);
    h+=`<tr><td><a class="namebtn" href="#/explorer?brand=${encodeURIComponent(b)}">${esc(b)}</a></td>`+
      Object.keys(CATS).map(c=>`<td>${rows.filter(d=>d.category===c).length}</td>`).join("")+`<td><b>${rows.length}</b></td></tr>`;
  }
  return h+"</table>";
}
function draft(txt){ return `<span class="draft">${esc(L("[DRAFT — figures computed live; conclusions pending author confirmation]","【草稿 · 数字自动计算，结论待研究者确认】","【草稿 · 數字自動計算，結論待研究者確認】"))} ${txt}</span>`; }
function renderReport(){
  const s=autoStats(), R=snapshotRange();
  const byB=b=>DATA.filter(d=>d.brand===b), byU=u=>DATA.filter(d=>d.unit_type===u);
  const pctOf=(rows,c)=>pct(rows.filter(d=>d.category===c).length, rows.length);
  const ratioRows=DATA.filter(d=>typeof d.expansion_ratio==="number");
  const gt1=ratioRows.filter(d=>d.expansion_ratio>1).length;
  const normBrand=b=>String(b).replace(/[‘’ʼ`´]/g,"'");
const rmeanB=b=>{const k=normBrand(b);const v=ratioRows.filter(d=>normBrand(d.brand)===k).map(d=>d.expansion_ratio);return v.length?(v.reduce((a,x)=>a+x,0)/v.length).toFixed(2):"—";};
  const c3terms=DATA.filter(d=>d.category==="C3"&&d.unit==="term").length;
  const c3drinks=DATA.filter(d=>d.category==="C3"&&d.unit_type==="drink").length;
  const ut = k=>DATA.filter(d=>d.unit_type===k).length;
  const H = [
    L("1 · Origin: why this topic","一 · 初衷：为什么选这个题","一 · 初衷：為什麼選這個題"),
    L("2 · Background: what led to it","二 · 背景：怎么走到这个题","二 · 背景：怎麼走到這個題"),
    L("3 · Gap: what is missing","三 · 缺口：现有资料缺什么","三 · 缺口：現有資料缺什麼"),
    L("4 · Research questions","四 · 研究问题","四 · 研究問題"),
    L("5 · Method: corpus, collection, coding, QC","五 · 方法：语料、采集、编码与质控","五 · 方法：語料、採集、編碼與質控"),
    L("6 · Analysis (RQ1–RQ3)","六 · 分析（RQ1–RQ3）","六 · 分析（RQ1–RQ3）"),
    L("7 · Conclusion: what was achieved","七 · 结论：做成了什么","七 · 結論：做成了什麼"),
    L("8 · Reflection & limitations","八 · 反思与限制","八 · 反思與限制")];
  $("#page-report").innerHTML = `
  <h1>${esc(L("Learning Report","学习报告","學習報告"))}</h1>
  <p class="sub">${esc(L("All statistics are computed live from data.json (data version 2026-11-29 · v0.4 adjudication: #236 → C1).","所有统计数字由 data.json 即时计算（数据版本 2026-11-29（v0.4：#236 改判 C1））。","所有統計數字由 data.json 即時計算（資料版本 2026-11-29（v0.4：#236 改判 C1））。"))}</p>
  <h2>${H[0]}</h2>
  <p>${L(`This project studies how Chinese new-style tea brands translate their menus between Chinese and English as they expand overseas. New-style tea is growing fast outside mainland China and is well received by foreign consumers, so every overseas menu is a live, public site of translation decision-making. The aim is twofold: to understand the naming and explicitation strategies these brands actually use, and to turn that understanding into a reusable reference that future new-style tea brands can borrow from when they go overseas.`,
        `本专题研究中国新茶饮品牌出海时中英文菜单的翻译策略。国内新茶饮出海势头强劲，且深受外国消费者欢迎，每一份海外菜单因此都是一个公开、真实的翻译决策现场。目的有二：一是弄清这些品牌实际使用的命名与显化策略；二是把这种理解沉淀为可复用的借鉴，供后续其他新茶饮品牌出海时参考。`,
        `本專題研究中國新茶飲品牌出海時中英文菜單的翻譯策略。國內新茶飲出海勢頭強勁，且深受外國消費者歡迎，每一份海外菜單因此都是一個公開、真實的翻譯決策現場。目的有二：一是弄清這些品牌實際使用的命名與顯化策略；二是把這種理解沉澱為可複用的借鑑，供後續其他新茶飲品牌出海時参考。`)}</p>
  <h2>${H[1]}</h2>
  <p>${L(`Two things led here. First, the menus themselves: browsing overseas ordering apps, the same Chinese product appears under strikingly different English names across brands, while the same English word (Sago, Boba) recurs as if it were already standard. Second, the course framing: translation-strategy concepts — transliteration, transcreation, explicitation, norms — give a vocabulary for turning those impressions into testable categories. Menus are short, public and screenshot-able, which makes them an ideal first corpus: easy to collect, easy to check, and rich in visible strategy.`,
        `两条线索把研究引到这里。其一是菜单本身：翻看海外点单 App，同一个中文产品在不同品牌下有截然不同的英文名，而同一个英文词（Sago、Boba）又反复出现，仿佛已成标准。其二是课程框架：音译、创译、显化、规范等翻译策略概念，为把这些印象转化为可检验的类别提供了词汇。菜单短小、公开、可截图，是理想的入门语料：易采集、易核对、策略可见。`,
        `兩條線索把研究引到這裡。其一是菜單本身：翻看海外點單 App，同一個中文產品在不同品牌下有截然不同的英文名，而同一個英文詞（Sago、Boba）又反覆出現，仿佛已成標準。其二是課程框架：音譯、創譯、顯化、規範等翻譯策略概念，為把這些印象轉化為可檢驗的類別提供了詞彙。菜單短小、公開、可截圖，是理想的入門語料：易採集、易核對、策略可見。`)}</p>
  <h2>${H[2]}</h2>
  <p>${L(`What already exists is brand-specific: each company publishes only its own menu, so there is no comparable, cross-brand bilingual record of how the same concept is rendered elsewhere. Translation-strategy research concentrates on literary, legal and audiovisual text; commercial menu naming — short, repetitive, highly conventionalised — is under-studied. And because no shared term base exists, practitioners entering a new market must guess whether a rendering is established or idiosyncratic. This project fills that gap with a single aligned, provenance-tracked corpus plus an interactive explorer, and tests empirically (RQ3) whether any cross-brand norm has in fact formed.`,
        `现有资料都是品牌各自的：每家公司只发布自己的菜单，因此不存在可横向比较的、记录同一概念在他处如何翻译的双语语料。翻译策略研究集中于文学、法律与影视文本；商业菜单命名——短小、重复、高度程式化——研究不足。又因缺乏共享术语库，进入新市场的从业者只能猜测某个译法是通行还是个别。本专题以单一对齐、可溯源的语料库加交互浏览器填补这一缺口，并以 RQ3 实证检验跨品牌规范是否真的已经形成。`,
        `現有資料都是品牌各自的：每家公司只發布自己的菜單，因此不存在可橫向比較的、記錄同一概念在他處如何翻譯的雙語語料。翻譯策略研究集中於文學、法律與影視文本；商業菜單命名——短小、重複、高度程式化——研究不足。又因缺乏共享術語庫，進入新市場的從業者只能猜測某個譯法是通行還是個別。本專題以單一對齊、可溯源的語料庫加交互瀏覽器填補這一缺口，並以 RQ3 實證檢驗跨品牌規範是否真的已經形成。`)}</p>
  <h2>${H[3]}</h2>
  <p>${L(`This project builds a self-collected bilingual corpus of ${s.N} entries (${s.term} terms + ${s.sent} sentence units) to examine how Chinese new-style tea brands name their overseas menus. RQ1: which naming strategies (descriptive / transliteration / transcreation / identical / absence-overhaul) do brands use, and do patterns differ by brand and unit type? RQ2: where does explicitation on the English side concentrate? RQ3: has a stable cross-brand rendering norm emerged, or is the field still pre-norm?`,
        `本专题自建 ${s.N} 条中英平行语料（术语层 ${s.term} 条＋句段层 ${s.sent} 条），考察中国新茶饮品牌出海菜单的命名策略。三个研究问题：RQ1 品牌使用哪些命名策略（直述／音译／创译／同名／缺席改造），在品牌与条目类型间是否存在系统差异；RQ2 英文菜单相对中文的「显化」集中在哪些条目；RQ3 跨品牌是否已形成稳定的译名规范，还是仍处于前规范状态。`,
        `本專題自建 ${s.N} 條中英平行語料（術語層 ${s.term} 條＋句段層 ${s.sent} 條），考察中國新茶飲品牌出海菜單的命名策略。三個研究問題：RQ1 品牌使用哪些命名策略（直述／音譯／創譯／同名／缺席改造），在品牌與條目類型間是否存在系統差異；RQ2 英文菜單相對中文的「顯化」集中在哪些條目；RQ3 跨品牌是否已形成穩定的譯名規範，還是仍處於前規範狀態。`)}</p>
  <h2>${H[4]}</h2>
  <p>${L(`Mixed-unit design: a term layer (drink / topping / customize / tea_base) plus a sentence layer (s1 product descriptions; s2 marks continuation segments created when 8 over-long descriptions were split into 16 aligned segments on 2026-11-24 — a cleaning operation, not a new collection type). ${s.brands} brands; snapshot window ${R.min} → ${R.max}; census-style sampling with dual-side provenance recorded in the source column. Entry IDs were renumbered 1–${s.N}; the old→new mapping is kept in the Excel ID-mapping sheet.`,
        `混合单位设计：术语层（drink／topping／customize／tea_base）＋句段层（s1 产品介绍句；s2 为 2026-11-24 清洗时把 8 条超长介绍拆成 16 个对齐段所产生的续段标记，属清洗操作、非新增采集类型）。品牌池 ${s.brands} 家；快照期间 ${R.min} → ${R.max}；普查式采样，双侧出处全部记录于 source 栏。entry_id 已重编为 1–${s.N} 连续编号，旧→新对照见 Excel 的 ID映射表。`,
        `混合單位設計：術語層（drink／topping／customize／tea_base）＋句段層（s1 產品介紹句；s2 為 2026-11-24 清洗時把 8 條超長介紹拆成 16 個對齊段所產生的續段標記，屬清洗操作、非新增採集類型）。品牌池 ${s.brands} 家；快照期間 ${R.min} → ${R.max}；普查式採樣，雙側出處全部記錄於 source 欄。entry_id 已重編為 1–${s.N} 連續編號，舊→新對照見 Excel 的 ID映射表。`)}</p>
  <p>${brandCatTable()}</p>
  <p>${L(`Three channels: (1) paste-extraction from app/mini-program menus (AI extracts CN|EN|URL|snapshot, human re-checks); (2) rate-limited crawling of static overseas menu pages; (3) public bilingual campaign pages for the sentence layer. Current composition: drink ${ut("drink")}, customize ${ut("customize")}, topping ${ut("topping")}, tea_base ${ut("tea_base")}, s1 ${ut("s1")}, s2 ${ut("s2")}.`,
        `三条途径：① 粘贴提取（小程序／App 菜单截图与整页文字，AI 抽取「中文｜英文｜URL｜快照日」后人工复核）；② AI 爬虫（结构规整的海外官网，限速 ≥3 秒／次）；③ 公开双语发布页（句段层专用）。目前实际收录类型：drink ${ut("drink")}、customize ${ut("customize")}、topping ${ut("topping")}、tea_base ${ut("tea_base")}、s1 ${ut("s1")}、s2 ${ut("s2")}。`,
        `三條途徑：① 粘貼提取（小程式／App 菜單截圖與整頁文字，AI 抽取「中文｜英文｜URL｜快照日」後人工複核）；② AI 爬蟲（結構規整的海外官網，限速 ≥3 秒／次）；③ 公開雙語發布頁（句段層專用）。目前實際收錄類型：drink ${ut("drink")}、customize ${ut("customize")}、topping ${ut("topping")}、tea_base ${ut("tea_base")}、s1 ${ut("s1")}、s2 ${ut("s2")}。`)}</p>
  <p>${L(`Five mutually exclusive categories: C1 ${s.cat.C1} (${pct(s.cat.C1,s.N)}), C2 ${s.cat.C2} (${pct(s.cat.C2,s.N)}), C3 ${s.cat.C3} (${pct(s.cat.C3,s.N)}), C4 ${s.cat.C4} (${pct(s.cat.C4,s.N)}), C5 ${s.cat.C5} (${pct(s.cat.C5,s.N)}). Full rules on the <a href="#/codebook">Codebook</a> page.`,
        `五个互斥类别：C1 直述对应 ${s.cat.C1} 条（${pct(s.cat.C1,s.N)}）、C2 音译 ${s.cat.C2} 条（${pct(s.cat.C2,s.N)}）、C3 创译 ${s.cat.C3} 条（${pct(s.cat.C3,s.N)}）、C4 同名全球化 ${s.cat.C4} 条（${pct(s.cat.C4,s.N)}）、C5 缺席／改造 ${s.cat.C5} 条（${pct(s.cat.C5,s.N)}）。完整规则见 <a href="#/codebook">Codebook</a>。`,
        `五個互斥類別：C1 直述對應 ${s.cat.C1} 條（${pct(s.cat.C1,s.N)}）、C2 音譯 ${s.cat.C2} 條（${pct(s.cat.C2,s.N)}）、C3 創譯 ${s.cat.C3} 條（${pct(s.cat.C3,s.N)}）、C4 同名全球化 ${s.cat.C4} 條（${pct(s.cat.C4,s.N)}）、C5 缺席／改造 ${s.cat.C5} 條（${pct(s.cat.C5,s.N)}）。完整規則見 <a href="#/codebook">Codebook</a>。`)}</p>
  <p>${L(`QC: manual verification stands at ${s.checked}/${s.N} entries, and the scope is deliberate: only the reproducible fifty-entry spot check described below is marked checked, its five confirmed-defective rows are held at no, and every other entry is recorded as not checked. Cleaning rounds are documented in the Excel workbook (cleaning-notes sheet + ID-mapping sheet); the 2026-11-24 round split 8 over-long descriptions into 16 aligned segments (each ≤3 sentences / ≤300 characters, ratios recomputed per segment). Absence claims are snapshot-bound: menus change, so C5 is valid only for the recorded capture dates. Truncation is disclosed: ${s.trunc} entries carry an English side truncated at 300 characters (noted as 截断), of which ${s.truncSent} are sentence units; ${s.truncLow} of the ${s.low} entries with ratio ≤0.4 are truncation artifacts, so low-ratio compression is reported as qualified, not as a brand preference.`,
        `质控：人工核对覆盖 ${s.checked}/${s.N} 条，范围是刻意限定的：只有下文所述可复现的 50 条抽检标为已核，其中 5 条确认缺陷的样本保持 no，其余条目一律记为未核。历次清洗记录于 Excel 工作簿（清洗说明表＋ID映射表）；2026-11-24 一轮把 8 条超长介绍拆为 16 个对齐段（每段 ≤3 句／≤300 字符，比率按段重算）。缺席判定受快照约束：菜单会变动，C5 仅对所记录的采集日有效。截断已披露：${s.trunc} 条的英文侧按 300 字符截断采集（notes 记「截断」），其中句段 ${s.truncSent} 条；比率 ≤0.4 的 ${s.low} 条中有 ${s.truncLow} 条属截断产物，故低比率的「压缩」仅作限定性报告，不作为品牌偏好结论。`,
        `質控：人工核對覆蓋 ${s.checked}/${s.N} 條，範圍是刻意限定的：只有下文所述可複現的 50 條抽檢標為已核，其中 5 條確認缺陷的樣本保持 no，其餘條目一律記為未核。歷次清洗記錄於 Excel 工作簿（清洗說明表＋ID映射表）；2026-11-24 一輪把 8 條超長介紹拆為 16 個對齊段（每段 ≤3 句／≤300 字符，比率按段重算）。缺席判定受快照約束：菜單會變動，C5 僅對所記錄的採集日有效。截断已披露：${s.trunc} 條的英文側按 300 字符截断採集（notes 記「截断」），其中句段 ${s.truncSent} 條；比率 ≤0.4 的 ${s.low} 條中有 ${s.truncLow} 條屬截断產物，故低比率的「壓縮」僅作限定性報告，不作為品牌偏好結論。`)}</p>

  <p>${L(`Spot check. So that the quality claim can be reproduced, fifty entries were drawn on 1 December 2026 from the final 616 by simple random sampling without replacement under a fixed seed of 2026 (Python 3, <code>random.Random(2026).sample()</code>). The draw covers all eight brands and all five categories (C1 37, C2 2, C3 6, C4 4, C5 1) and all four unit types (drink 19, s1 17, topping 12, customize 2). Each row was checked against the 359-image screenshot archive taken during collection. Twenty-eight rows were re-verified line by line against that archive and all matched. Seventeen could not be compared with an independent source and are reported as such: one whose English was transcribed by the researcher from the mini-program interface rather than captured on screen, five collected from Web/H5 pages with no stable link, four whose Chinese appears in a screenshot but whose English does not, and seven Charlie's Tea rows for which no screenshot archive exists. Those seventeen were read in full and nothing further was found, so they remain marked checked. Five further rows in the same sample were confirmed defective — four English sides cut at the 300-character cap and one carrying an explanatory note with no Chinese counterpart. Because the missing source text cannot be reconstructed, those five are left as they stand, disclosed as known issues rather than silently rewritten, and flagged <code>human_checked = no</code>, so that the corpus never claims a verification that did not hold. The badges therefore read ${s.checked}/${s.N}: twenty-eight rows confirmed line by line and seventeen reviewed without an independent source, against 571 entries recorded as not checked. A further limitation: the source field records the collection channel, target market and screenshot ID (e.g. S1, M12) but not a per-entry URL, since most listings sit inside brand mini-programs without stable links, so provenance rests on the screenshot archive.`,
        `抽检。为使质控声明可复现，2026 年 12 月 1 日从最终 616 条中以固定随机种子 2026 做简单随机不放回抽样，抽取 50 条（Python 3，<code>random.Random(2026).sample()</code>）。样本覆盖全部八个品牌与五个类别（C1 37、C2 2、C3 6、C4 4、C5 1），也覆盖四种条目类型（drink 19、s1 17、topping 12、customize 2）。逐条对照采集期留存的 359 张截图档案核对：28 条逐句核对，全部一致；17 条无法取得独立来源比对，如实计入——其中 1 条的英文系研究者依小程序界面人工转录、未留下截图，5 条仅自 Web/H5 页面采集且无可回访的稳定链接，4 条中文见诸截图而英文从未出现在画面中，7 条为 Charlie's Tea 条目、本无截图档案；这 17 条已通读，未再发现问题，故仍记为已核。同一批样本中另确认 5 处英文侧缺陷：4 条卡在 300 字符上限被截断，1 条多出中文源文没有的说明句。因缺失的原文无法重建，这 5 条保持原样，作为已知问题如实披露，不作无声改写，并记为 <code>human_checked = no</code>，避免语料宣称一次并未成立的核对。QC 栏因此显示 ${s.checked}/${s.N}：28 条逐句对上，17 条无独立来源但通读未见问题；其余 571 条一律记为未核。另一项限制：source 栏记录的是采集渠道、目标市场与截图编号（如 S1、M12），而非逐条 URL——多数条目位于品牌小程序内，本无稳定链接，故溯源依赖截图档案。`,
        `抽檢。為使質控聲明可複現，2026 年 12 月 1 日從最終 616 條中以固定隨機種子 2026 做簡單隨機不放回抽樣，抽取 50 條（Python 3，<code>random.Random(2026).sample()</code>）。樣本覆蓋全部八個品牌與五個類別（C1 37、C2 2、C3 6、C4 4、C5 1），也覆蓋四種條目類型（drink 19、s1 17、topping 12、customize 2）。逐條對照採集期留存的 359 張截圖檔案核對：28 條逐句複核，全部一致；17 條無法取得獨立來源比對，如實計入——其中 1 條的英文係研究者依小程式介面人工轉錄、未留下截圖，5 條僅自 Web/H5 頁面採集且無可回訪的穩定連結，4 條中文見諸截圖而英文從未出現在畫面中，7 條為 Charlie's Tea 條目、本無截圖檔案；這 17 條已通讀，未再發現問題，故仍記為已核。同一批樣本中另確認 5 處英文側缺陷：4 條卡在 300 字元上限被截斷，1 條多出中文源文沒有的說明句。因缺失的原文無法重建，這 5 條保持原樣，作為已知問題如實披露，不作無聲改寫，並記為 <code>human_checked = no</code>，避免語料宣稱一次並未成立的核對。QC 欄因此顯示 ${s.checked}/${s.N}：28 條逐句對上，17 條無獨立來源但通讀未見問題；其餘 571 條一律記為未核。另一項限制：source 欄記錄的是採集渠道、目標市場與截圖編號（如 S1、M12），而非逐條 URL——多數條目位於品牌小程式內，本無穩定連結，故溯源依賴截圖檔案。`)}</p>
  <h2>${H[5]}</h2>
  <h3>${L("RQ1 · Naming strategies","RQ1 · 命名策略","RQ1 · 命名策略")}</h3>
  <p>${L(`The corpus is dominated by C1 descriptive matches (${pct(s.cat.C1,s.N)}), with C3 transcreation at ${pct(s.cat.C3,s.N)}; per-brand and per-unit differences are explored in <a href="#/explorer">Explorer charts S1 (flows) and S2 (brand profiles)</a>.`,
        `全库以 C1 直述为主（${pct(s.cat.C1,s.N)}），C3 创译占 ${pct(s.cat.C3,s.N)}；品牌差异与条目类型差异见 <a href="#/explorer">浏览器图一（流向）／图二（品牌画像）</a>。`,
        `全庫以 C1 直述為主（${pct(s.cat.C1,s.N)}），C3 創譯佔 ${pct(s.cat.C3,s.N)}；品牌差異與條目類型差異見 <a href="#/explorer">瀏覽器圖一（流向）／圖二（品牌畫像）</a>。`)}</p>
  <p>${L(`Verdict: descriptive correspondence is the shared floor, not a brand signature. Strategy follows the kind of item being named and the voice a brand wants, not the price it charges: all ${byU("customize").length} customisation options are C1; toppings lean on borrowings English already owns (C4 ${pctOf(byU("topping"),"C4")} — 西米→Sago, 珍珠→Boba); and almost all transcreation sits in drink names (${c3drinks} of ${c3terms} C3 terms). At brand level — the denominator being every entry a brand contributes, terms and sentence units together — ChaPanda (C1 ${pctOf(byB("ChaPanda"),"C1")}) and Charlie's Tea (C1 ${pctOf(byB("Charlie's Tea"),"C1")}) are near-purely descriptive; CHAGEE gives roughly a third of its entries to transliteration (C2 ${pctOf(byB("CHAGEE"),"C2")}) and transcreation (C3 ${pctOf(byB("CHAGEE"),"C3")}); and MIXUE — a mass-market, value-positioned brand — carries the highest transcreation share (${pctOf(byB("MIXUE"),"C3")}). That last figure is the counterexample: premium positioning does not predict exoticising, and the intuition that high-end brands prefer transliteration or transcreation does not survive the data.`,
        `判断：直述对应是共同底座，而不是某一类品牌的专属签名。策略跟着「这是什么东西」和「品牌想说什么话」走，而不是跟着价位走：${byU("customize").length} 条定制选项全部为 C1；配料层倚重英语既有的借词（C4 占 ${pctOf(byU("topping"),"C4")}，如西米→Sago、珍珠→Boba）；创译几乎全部落在饮品名上（${c3terms} 条 C3 术语中有 ${c3drinks} 条）。品牌层面（分母为该品牌贡献的全部条目，术语与句段一并计入），ChaPanda（C1 ${pctOf(byB("ChaPanda"),"C1")}）与 Charlie's Tea（C1 ${pctOf(byB("Charlie's Tea"),"C1")}）近乎纯直述；CHAGEE 把约三成条目分给音译（C2 ${pctOf(byB("CHAGEE"),"C2")}）与创译（C3 ${pctOf(byB("CHAGEE"),"C3")}）；而定位大众市场、并非高端品牌的 MIXUE 创译占比最高（${pctOf(byB("MIXUE"),"C3")}）。最后一个数字正是反例：高端定位预测不了「陌生化」，「高端品牌更倾向音译／创译」的直觉经不起数据检验。`,
        `判斷：直述對應是共同底座，而不是某一類品牌的專屬簽名。策略跟著「這是什麼東西」和「品牌想說什麼話」走，而不是跟著價位走：${byU("customize").length} 條定制選項全部為 C1；配料層倚重英語既有的借詞（C4 佔 ${pctOf(byU("topping"),"C4")}，如西米→Sago、珍珠→Boba）；創譯幾乎全部落在飲品名上（${c3terms} 條 C3 術語中有 ${c3drinks} 條）。品牌層面（分母為該品牌貢獻的全部條目，術語與句段一併計入），ChaPanda（C1 ${pctOf(byB("ChaPanda"),"C1")}）與 Charlie's Tea（C1 ${pctOf(byB("Charlie's Tea"),"C1")}）近乎純直述；CHAGEE 把約三成條目分給音譯（C2 ${pctOf(byB("CHAGEE"),"C2")}）與創譯（C3 ${pctOf(byB("CHAGEE"),"C3")}）；而定位大眾市場、並非高端品牌的 MIXUE 創譯佔比最高（${pctOf(byB("MIXUE"),"C3")}）。最後一個數字正是反例：高端定位預測不了「陌生化」，「高端品牌更傾向音譯／創譯」的直覺經不起數據檢驗。`)}</p>
  <h3>${L("RQ2 · Explicitation","RQ2 · 显化","RQ2 · 顯化")}</h3>
  <p>${L(`${s.rn} sentence units carry an expansion_ratio (EN words ÷ CN characters): mean ${s.rmean.toFixed(2)}, median ${s.rsmed.toFixed(2)}, range ${s.rmin}–${s.rmax}. Distribution and per-brand boxplots: <a href="#/explorer?view=sentences">Explorer chart S4</a>.`,
        `${s.rn} 条句段记录了 expansion_ratio（英文词数÷中文字数）：均值 ${s.rmean.toFixed(2)}，中位数 ${s.rsmed.toFixed(2)}，区间 ${s.rmin}–${s.rmax}。分布与品牌箱线图见 <a href="#/explorer?view=sentences">浏览器图四</a>。`,
        `${s.rn} 條句段記錄了 expansion_ratio（英文詞數÷中文字數）：均值 ${s.rmean.toFixed(2)}，中位數 ${s.rsmed.toFixed(2)}，區間 ${s.rmin}–${s.rmax}。分布與品牌箱線圖見 <a href="#/explorer?view=sentences">瀏覽器圖四</a>。`)}</p>
    <p>${L(`Verdict: explicitation here is real but selective — the English side adds information, not length. Across the ${s.rn} sentence pairs English words per Chinese character average ${s.rmean.toFixed(2)} (median ${s.rsmed.toFixed(2)}), and only ${gt1} pairs rise above 1.0 — a crude proxy, since words and characters are not commensurable, but enough to show that expansion is not blanket padding. What the English adds is the structure the Chinese leaves to the reader. It supplies the hypernym: 芋圆珠珠…白玉珠珠…白芋混珠 becomes "A mixed topping featuring…", where the Chinese never says 配料. It rebuilds topic–comment as subject–predicate: 椰奶冻椰香浓郁，细腻嫩滑 becomes "this coconut milk jelly offers a refreshing and mellow taste experience". It adds function that is absent from the source: 郁郁幽兰同款碧根果碎仁顶料 gains "It adds a fragrant, roasted depth and pleasant bite to creamy toppings". And it adds cohesive and evaluative framing — "The blend delivers…", "It carries…" — that gives short Chinese clauses a logical shape. Compression runs the other way where four-character praise is stacked (醇厚饱满、顺滑圆润), which English typically collapses into one or two adjectives. Brand style then sets the ceiling: brands whose English reads as native copy expand most (Charlie’s Tea ${rmeanB("Charlie's Tea")}, MOLLYTEA ${rmeanB("MOLLYTEA")}), while CHAGEE’s English reads as tightly condensed translation (${rmeanB("CHAGEE")}). Explicitation, then, is a local choice made where the target reader would otherwise have to infer — not a global property of translated menu language.`,
        `判断：本库的显化真实存在，但高度选择性——它加的是信息，而不是篇幅。${s.rn} 组句段对中，英文字词数÷中文字数平均 ${s.rmean.toFixed(2)}（中位数 ${s.rsmed.toFixed(2)}），仅 ${gt1} 组超过 1.0；这个比值只是粗略代理（词与字本就不可通约），但足以说明英文并非靠「铺陈变长」来实现显化。英文真正补的是中文留给读者自己去推的结构：补出上位概念（芋圆珠珠…白玉珠珠…白芋混珠→"A mixed topping featuring…"，中文全句未出现「配料」二字）；把话题—评述改写成主谓句（椰奶冻椰香浓郁，细腻嫩滑→"this coconut milk jelly offers a refreshing and mellow taste experience"）；补出原文没有的用途（郁郁幽兰同款碧根果碎仁顶料→"It adds a fragrant, roasted depth and pleasant bite to creamy toppings"）；以及补出连接与评价框架（"The blend delivers…"、"It carries…"），让短小的中文小句获得逻辑形状。反方向的压缩出现在四字格堆叠处（醇厚饱满、顺滑圆润），英文通常合并成一两个形容词。品牌文风决定了显化的上限：英文接近原生文案的品牌扩写最多（Charlie’s Tea ${rmeanB("Charlie's Tea")}、MOLLYTEA ${rmeanB("MOLLYTEA")}），而 CHAGEE 的英文读起来是高度压缩的译文（${rmeanB("CHAGEE")}）。因此，显化是译者在「读者可能推不出来」的具体位置做出的局部选择，而不是翻译文本的整体属性。`,
        `判斷：本庫的顯化真實存在，但高度選擇性——它加的是資訊，而不是篇幅。${s.rn} 組句段對中，英文字詞數÷中文字數平均 ${s.rmean.toFixed(2)}（中位數 ${s.rsmed.toFixed(2)}），僅 ${gt1} 組超過 1.0；這個比值只是粗略代理（詞與字本就不可通約），但足以說明英文並非靠「鋪陳變長」來實現顯化。英文真正補的是中文留給讀者自己去推的結構：補出上位概念（芋圓珠珠…白玉珠珠…白芋混珠→"A mixed topping featuring…"，中文全句未出現「配料」二字）；把話題—評述改寫成主謂句（椰奶凍椰香濃鬱，細膩嫩滑→"this coconut milk jelly offers a refreshing and mellow taste experience"）；補出原文沒有的用途（鬱鬱幽蘭同款碧根果碎仁頂料→"It adds a fragrant, roasted depth and pleasant bite to creamy toppings"）；以及補出連接與評價框架（"The blend delivers…"、"It carries…"），讓短小的中文小句獲得邏輯形狀。反方向的壓縮出現在四字格堆叠處（醇厚飽滿、順滑圓潤），英文通常合併成一兩個形容詞。品牌文風決定了顯化的上限：英文接近原生文案的品牌擴寫最多（Charlie’s Tea ${rmeanB("Charlie's Tea")}、MOLLYTEA ${rmeanB("MOLLYTEA")}），而 CHAGEE 的英文讀起來是高度壓縮的譯文（${rmeanB("CHAGEE")}）。因此，顯化是譯者在「讀者可能推不出來」的具體位置做出的局部選擇，而不是翻譯文本的整體屬性。`)}</p>
  <h3>${L("RQ3 · Cross-brand rendering norms","RQ3 · 跨品牌译名规范","RQ3 · 跨品牌譯名規範")}</h3>
  <p>${L(`Norm formation is weak — the field is pre-norm. Of ${s.nm.concepts} distinct Chinese concepts in the term layer, ${s.nm.single} (${s.nm.singlePct}%) occur in only one brand, so there is almost no shared vocabulary on which a norm could settle. Even where brands overlap (${s.nm.cross} concepts appear in two or more brands), disagreement dominates: ${s.nm.div} diverge against only ${s.nm.cons} exact matches, and just ${s.nm.multiCons} concept (西米 → Sago) reaches three-or-more-brand agreement — and it is an already-borrowed international term (C4), suggesting norms enter by borrowing rather than by negotiation. Semantic agreement also stops short of standardisation: ${s.nm.ortho} divergent pairs differ only in capitalisation (Less Ice / Less ice, Black Tea / Black tea), i.e. consensus in meaning without consensus in orthography. The name-pair network (S3) shows the same picture: mostly brand-private nodes, few shared hubs. Concept-level overhaul/absence (C5) stays rare (${s.c5} entries), so the live variation is in how things are named, not in which concepts survive. Cross-brand counts: <a href="#/explorer?view=terms">term layer in Explorer</a>.`,
        `规范尚未形成——这是一个前规范场域。术语层 ${s.nm.concepts} 个去重中文概念中，${s.nm.single} 个（${s.nm.singlePct}%）只出现在单一品牌，几乎不存在可供规范沉淀的共用词表。即便品牌间确有重叠（${s.nm.cross} 个概念出现在两个及以上品牌），分歧仍占主导：${s.nm.div} 个有分歧，仅 ${s.nm.cons} 个完全一致；达到三家及以上一致的只有 ${s.nm.multiCons} 个（西米 → Sago），而它本就是已借入英语的国际通用词（C4）——说明规范更可能经由借用进入，而非经由协商产生。语义一致也未走到正字规范：${s.nm.ortho} 组分歧仅差大小写（Less Ice / Less ice、Black Tea / Black tea），即「语义已共识、拼写未统一」。中英名称配对网络（图三）呈现同样图景：节点多为品牌私有，共享枢纽极少。概念层面的改造／缺席（C5）依然稀少（${s.c5} 条），说明真正的变异发生在命名方式，而非哪些概念被保留。跨品牌计数见 <a href="#/explorer?view=terms">浏览器术语层</a>。`,
        `規範尚未形成——這是一個前規範場域。術語層 ${s.nm.concepts} 個去重中文概念中，${s.nm.single} 個（${s.nm.singlePct}%）只出現在單一品牌，幾乎不存在可供規範沉澱的共用詞表。即便品牌間確有重疊（${s.nm.cross} 個概念出現在兩個及以上品牌），分歧仍占主導：${s.nm.div} 個有分歧，僅 ${s.nm.cons} 個完全一致；達到三家及以上一致的只有 ${s.nm.multiCons} 個（西米 → Sago），而它本就是已借入英語的國際通用詞（C4）——說明規範更可能經由借用進入，而非經由協商產生。語義一致也未走到正字規範：${s.nm.ortho} 組分歧僅差大小寫（Less Ice / Less ice、Black Tea / Black tea），即「語義已共識、拼寫未統一」。中英名稱配對網絡（圖三）呈現同樣圖景：節點多為品牌私有，共享樞紐極少。概念層面的改造／缺席（C5）依然稀少（${s.c5} 條），說明真正的變異發生在命名方式，而非哪些概念被保留。跨品牌計數見 <a href="#/explorer?view=terms">瀏覽器術語層</a>。`)}</p>
  <p>${L(`Read through Even-Zohar''s account of norms, this is the shape of an early stage rather than a failure. Norms are not decreed; they crystallise when the participants in a system repeatedly choose among options until those choices become a shared repertoire. A repertoire presupposes circulation, and circulation is exactly what the counts do not show: with ${s.nm.singlePct}% of concepts confined to a single brand, there is almost no repeated encounter from which a norm could settle. The one stable layer is the borrowed one — sago, boba and the like — where English already possessed the word and a brand had only to adopt it; in Even-Zohar''s terms, importing from an adjacent repertoire is the ordinary route by which an emerging repertoire is stocked. Everything else is brand-internal coinage that has not yet been tested against a market. On this reading the corpus is not evidence that Chinese tea brands translate badly, but that the export menu is still a pre-norm field: vocabulary is being proposed, not yet negotiated.`,
        `用 Even-Zohar 的规范观来读，这是早期阶段的形态，而不是失败。规范不是被颁布的；它是在系统内的参与者反复于若干选项中做出选择、这些选择逐渐沉淀为共享库存时才结晶出来的。共享库存以流通为前提，而本库的数字恰恰显示流通不足：${s.nm.singlePct}% 的概念只出现在单一品牌，几乎没有可供规范沉淀的反复相遇。唯一稳定的一层是借用层——西米、珍珠之类，英语本已有词，品牌只需取用；按 Even-Zohar 的说法，从邻近库存输入正是新兴库存得以充实的一般路径。其余多为品牌自造、尚未经市场检验的新词。照此解读，本语料并不能证明中国茶饮品牌译得差，而是说明出海菜单仍处前规范场域：词汇在被提出，尚未被协商。`,
        `用 Even-Zohar 的規範觀來讀，這是早期階段的形態，而不是失敗。規範不是被頒布的；它是在系統內的參與者反覆於若干選項中做出選擇、這些選擇逐漸沉澱為共享庫存時才結晶出來的。共享庫存以流通為前提，而本庫的數字恰恰顯示流通不足：${s.nm.singlePct}% 的概念只出現在單一品牌，幾乎沒有可供規範沉澱的反覆相遇。唯一穩定的一層是借用層——西米、珍珠之類，英語本已有詞，品牌只需取用；按 Even-Zohar 的說法，從鄰近庫存輸入正是新興庫存得以充實的一般路徑。其餘多為品牌自造、尚未經市場檢驗的新詞。照此解讀，本語料並不能證明中國茶飲品牌譯得差，而是說明出海菜單仍處前規範場域：詞彙在被提出，尚未被協商。`)}</p>
  <h2>${H[6]}</h2>
  <p>${L(`Three findings stand out. (1) Naming is overwhelmingly descriptive: C1 accounts for ${pct(s.cat.C1,s.N)} of entries, with transcreation (C3, ${pct(s.cat.C3,s.N)}) the main alternative; brands differ sharply — ChaPanda and Charlie’s Tea stay near-purely descriptive while CHAGEE leans on transliteration and transcreation, and MIXUE pairs low price with unusually high transcreation. (2) Explicitation is modest and uneven: sentence-level expansion ratios average ${s.rmean.toFixed(2)} (median ${s.rsmed.toFixed(2)}), so English descriptions are typically not expanded per Chinese character; CHAGEE is the most condensed and Charlie’s Tea / MOLLYTEA the most expansive. (3) No cross-brand norm has formed: ${s.nm.singlePct}% of concepts occur in only one brand and only one concept reaches three-brand agreement, so the field is pre-norm — which is exactly why a reusable, comparable term base has practical value. Beyond the findings, the deliverable itself is reusable: a ${s.N}-entry aligned corpus, a published codebook with worked examples, and an explorer whose every view is shareable by URL.`,
        `三点结论最为突出。（1）命名以直述为主：C1 占 ${pct(s.cat.C1,s.N)}，创译（C3，${pct(s.cat.C3,s.N)}）为主要替代；品牌差异显著——ChaPanda 与 Charlie’s Tea 几乎纯直述，CHAGEE 偏重音译与创译，MIXUE 则以低价搭配异常高的创译比例。（2）显化程度有限且不均：句段显化比率均值 ${s.rmean.toFixed(2)}（中位数 ${s.rsmed.toFixed(2)}），即英文介绍相对中文字符通常并不扩张；CHAGEE 最精简，Charlie’s Tea 与 MOLLYTEA 最扩张。（3）跨品牌规范尚未形成：${s.nm.singlePct}% 的概念只出现在单一品牌，仅 1 个概念达到三家一致，故该领域处于前规范状态——这正是一个可复用、可比较术语库具有实践价值的原因。除结论外，交付物本身即可复用：${s.N} 条对齐语料、带实例的公开编码手册、以及每个视图皆可凭网址分享的浏览器。`,
        `三點結論最為突出。（1）命名以直述為主：C1 佔 ${pct(s.cat.C1,s.N)}，創譯（C3，${pct(s.cat.C3,s.N)}）為主要替代；品牌差異顯著——ChaPanda 與 Charlie’s Tea 幾乎純直述，CHAGEE 偏重音譯與創譯，MIXUE 則以低價搭配異常高的創譯比例。（2）顯化程度有限且不均：句段顯化比率均值 ${s.rmean.toFixed(2)}（中位數 ${s.rsmed.toFixed(2)}），即英文介紹相對中文字符通常不擴張；CHAGEE 最精簡，Charlie’s Tea 與 MOLLYTEA 最擴張。（3）跨品牌規範尚未形成：${s.nm.singlePct}% 的概念只出現在單一品牌，僅 1 個概念達到三家一致，故該領域處於前規範狀態——這正是一個可複用、可比較術語庫具有實踐價值的原因。除結論外，交付物本身即可複用：${s.N} 條對齊語料、帶實例的公開編碼手冊、以及每個視圖皆可憑網址分享的瀏覽器。`)}</p>
  <h2>${H[7]}</h2>
  <p>${L(`Two limitations bound the claims. First, the sample is small — ${s.N} entries in total — so brand-level percentages should be read as indicative, not definitive. Second, the brands’ overseas targets differ: this corpus concentrates on Southeast Asian markets, so regional variation (for example Singapore versus Malaysia labelling practice) is not separated out. What was difficult was adjudication, not collection: deciding whether a name is transliteration or transcreation, and later re-adjudicating ten provisional C5 entries to C1 (revision log v0.3), changed the shape of the findings more than any extra data would have. What I would do differently: fix the category rules and the truncation policy before collecting at scale, and record inter-annotator agreement on a held-out sample. On AI: it was reliable for extraction, cleaning, chart-building and drafting structure, and unreliable for judgement — it proposed plausible-but-wrong category calls and initially missed that truncated English text was depressing the explicitation ratio; both were caught only by cross-checking charts against the table and reading the notes. That is why the site carries a live chart-vs-table self-check.`,
        `两点限制约束了结论的强度。其一，样本较小——共 ${s.N} 条——因此品牌层面的百分比应作指示性而非定论性解读。其二，各品牌海外目标市场不同：本语料集中于东南亚市场，故地区差异（如新加坡与马来西亚的标签规范）未被分离。难的不在采集而在判定：一个名字算音译还是创译、以及后来把十条暂定 C5 改判为 C1（修订日志 v0.3），对结论形状的改变大于任何追加数据。若重来：会在大规模采集前先固定类别规则与截断政策，并对留样做标注者一致性检验。关于 AI：它在抽取、清洗、建图与起草结构上可靠，在判断上不可靠——它曾给出看似合理实则错误的类别判定，且最初未发现英文截断会压低显化比率；两者都是靠「图表对表」与读备注才抓住的。这正是网站内建图表-表格实时自检的原因。`,
        `兩點限制約束了結論的強度。其一，樣本較小——共 ${s.N} 條——因此品牌層面的百分比應作指示性而非定論性解讀。其二，各品牌海外目標市場不同：本語料集中於東南亞市場，故地區差異（如新加坡與馬來西亞的標簽規範）未被分離。難的不在採集而在判定：一個名字算音譯還是創譯、以及後來把十條暫定 C5 改判為 C1（修訂日誌 v0.3），對結論形狀的改變大於任何追加數據。若重來：會在大規模採集前先固定類別規則與截断政策，並對留樣做標註者一致性檢驗。關於 AI：它在抽取、清洗、建圖與起草結構上可靠，在判斷上不可靠——它曾經出看似合理實則錯誤的類別判定，且最初未發現英文截断會壓低顯化比率；兩者都是靠「圖表對表」與讀備註才抓住的。這正是網站內建圖表-表格實時自檢的原因。`)}</p>`;
}
const EXAMPLES = {
 C1:[[190,"every content word maps (蜜桃→Peach, 圣代→Sundae)","每个实义词都对应（蜜桃→Peach、圣代→Sundae）","每個實義詞都對應（蜜桃→Peach、聖代→Sundae）"],
     [11,"poetic CN with zero literal overlap → C3, not C1","中文为诗意名、字面零重叠 → 属 C3 非 C1","中文為詩意名、字面零重疊 → 屬 C3 非 C1"],
     [100,"ingredients map but “Boom” flirts with C3; kept C1 as all ingredients remain named","原料均对应但 Boom 偏向 C3；因原料仍全部点名而保留 C1","原料均對應但 Boom 偏向 C3；因原料仍全部點名而保留 C1"]],
 C2:[[38,"tea name romanised (Da Hong Pao); remainder is a generic head","茶名罗马化（Da Hong Pao），其余为通用中心词","茶名羅馬化（Da Hong Pao），其餘為通用中心詞"],
     [7,"only 乌龙 romanised; head 花田→Peach is semantic → C3, not C2","仅「乌龙」罗马化，中心词「花田→Peach」为语义 → 属 C3 非 C2","僅「烏龍」羅馬化，中心詞「花田→Peach」為語義 → 屬 C3 非 C2"],
     [1,"青沫 dropped, 观音 romanised — transliteration/transcreation boundary (notes: boundary C2/C3)","「青沫」被舍、「观音」罗马化——音译与创译边界（notes 记 boundary C2/C3）","「青沫」被捨、「觀音」羅馬化——音譯與創譯邊界（notes 記 boundary C2/C3）"]],
 C3:[[11,"CN imagery abandoned; EN re-created around the tea cultivar","舍弃中文意象，英文围绕茶品种重造","捨棄中文意象，英文圍繞茶品種重造"],
     [190,"reads punchy but every content word maps → C1, not C3","读来响亮但每个实义词都对应 → 属 C1 非 C3","讀來響亮但每個實義詞都對應 → 屬 C1 非 C3"],
     [28,"花田→Peach is ingredient-led semantic, 坞 dropped — between C1 and C3","「花田→Peach」为按原料的语义改写、「坞」被舍——介于 C1 与 C3 之间","「花田→Peach」為按原料的語義改寫、「塢」被捨——介於 C1 與 C3 之間"]],
 C4:[[122,"established borrowed industry term; same form on both menus","已借入的行业通用词，两侧词形相同","已借入的行業通用詞，兩側詞形相同"],
     [213,"short EN term but not an identical/borrowed form; descriptive → C1, not C4","英文虽短但非同名/借词，属描述 → 属 C1 非 C4","英文雖短但非同名/借詞，屬描述 → 屬 C1 非 C4"],
     [23,"Lapsang Souchong is an established borrowing, yet CN is a tea name — borrowed vs transliteration boundary","Lapsang Souchong 已是英语借词，但中文为茶名——借词与音译边界","Lapsang Souchong 已是英語借詞，但中文為茶名——借詞與音譯邊界"]],
 C5:[[114,"芝芝 (cheese foam) recast as “Cloud … Latte” — restructured, not matched","「芝芝」奶盖概念被改写为 Cloud … Latte——重构而非对应","「芝芝」奶蓋概念被改寫為 Cloud … Latte——重構而非對應"],
     [52,"looks like a system overhaul but is direct correspondence → C1 (v0.3 recode)","看似体系改制实为直接对应 → 属 C1（见 v0.3 改判）","看似體系改制實為直接對應 → 屬 C1（見 v0.3 改判）"],
     [161,"inherits C5 from #114 — the “sentence inherits product code” rule at the boundary","继承 #114 的 C5——体现「句段跟随产品类别」规则","繼承 #114 的 C5——體現「句段跟隨產品類別」規則"]],
};
function renderCodebook(){
  const defs = {
    C1:[`The EN name translates the CN ingredients/method directly. Rule: every content word maps onto the CN side; no free rewriting beyond added explanation.`,
        `英文名以语义直译／描述方式对应中文名的原料或做法。判定：英文每个实义词都能在中文里找到对应成分；不含新增解释之外的自由改写。`,
        `英文名以語義直譯／描述方式對應中文名的原料或做法。判定：英文每個實義詞都能在中文裡找到對應成分；不含新增解釋之外的自由改寫。`],
    C2:[`The EN name is mostly pinyin/syllabic transcription. Rule: ≥half of syllabic components are transcriptions and not established English borrowings.`,
        `英文名主体为汉语拼音／音节转写，非英语既成词。判定：≥半数音节成分为转写且非英语借词。`,
        `英文名主體為漢語拼音／音節轉寫，非英語既成詞。判定：≥半數音節成分為轉寫且非英語借詞。`],
    C3:[`The EN name is (re)created for English readers, semantically detached from the CN literal. Rule: works standalone; <50% literal correspondence.`,
        `英文名不依赖中文原名字面，为英语读者另行创作。判定：遮去中文名后英文名单独成立，且与字面对应成分 <50%。`,
        `英文名不依賴中文原名字面，為英語讀者另行創作。判定：遮去中文名後英文名單獨成立，且與字面對應成分 <50%。`],
    C4:[`Both sides use the same form (brand coinings or English-borrowed industry words, e.g. boba). Rule: case-insensitive string identity, or an international industry term.`,
        `中英两侧共用同一词形（品牌自造词／已借入英语的行业词，如 boba）。判定：忽略大小写字符串一致，或直接采用国际通用行业词。`,
        `中英兩側共用同一詞形（品牌自造詞／已借入英語的行業詞，如 boba）。判定：忽略大小寫字串一致，或直接採用國際通用行業詞。`],
    C5:[`Entry absent from the EN menu, or the concept is deleted/merged/restructured (real case in this corpus: the 芝芝 cheese-foam concept recast as Cloud Matcha Latte). Absent items record “— (not on overseas menu @date)” in target_text; never blank, never invented.`,
        `中文有、英文菜单查无此条，或概念体系被删除／合并／重构（本库实例：芝芝奶盖概念被改写为 Cloud Matcha Latte）。缺席条目的 target_text 记「—（not on overseas menu @快照日）」，绝不留空、绝不编造。`,
        `中文有、英文菜單查無此條，或概念體系被刪除／合併／重構（本庫實例：芝芝奶蓋概念被改寫為 Cloud Matcha Latte）。缺席條目的 target_text 記「—（not on overseas menu @快照日）」，絕不留空、絕不編造。`],
  };
  const THEORY = {
    C1:["Newmark: semantic translation / formal correspondence","Newmark 语义翻译；形式对应","Newmark 語義翻譯；形式對應"],
    C2:["Newmark: proper-name transliteration; Venuti: foreignization","Newmark 专名音译；Venuti 异化","Newmark 專名音譯；Venuti 異化"],
    C3:["Transcreation (O'Hara / McCormick); domestication","创译（O'Hara／McCormick）；归化","創譯（O'Hara／McCormick）；歸化"],
    C4:["Borrowing & expected universals (Chesterman)","借词与期待普遍性（Chesterman）","借詞與期待普遍性（Chesterman）"],
    C5:["Even-Zohar: norm theory; cultural filtering","Even-Zohar 规范论；文化过滤","Even-Zohar 規範論；文化過濾"],
  };
  const rows = Object.entries(CATS).map(([c,names])=>
    `<tr><td><span class="badge cat${c}">${c}</span></td><td><b>${esc(names[LANG_IDX()])}</b></td><td>${esc(defs[c][LANG_IDX()])}</td><td>${esc((THEORY[c]||[""])[LANG_IDX()])}</td></tr>`).join("");
  $("#page-codebook").innerHTML = `
  <h1>${esc(L("Codebook","编码手册 Codebook","編碼手冊 Codebook"))}</h1>
  <p class="sub">${esc(L("Status v0.4 · five mutually exclusive categories · every rule change is logged below.","状态 v0.4 · 五类互斥判定 · 每次规则修改记入下方修订日志。","狀態 v0.4 · 五類互斥判定 · 每次規則修改記入下方修訂日誌。"))}</p>
  <table><tr><th>#</th><th>${L("Name","名称","名稱")}</th><th>${L("Definition & decision rule","定义与判定规则","定義與判定規則")}</th><th>${L("Theory source","理论来源","理論來源")}</th></tr>${rows}</table>
  <h2>${L("Additional dimensions","附加标注维度","附加標註維度")}</h2>
  <ul>
    <li><b>expansion_ratio</b> — ${L("EN word count ÷ CN character count (1 decimal); sentence units only, terms stay blank.","英文词数÷中文字数（一位小数）；仅句段必填，术语留空。","英文詞數÷中文字數（一位小數）；僅句段必填，術語留空。")}</li>
    <li><b>unit_type</b> — ${L("term layer: drink / topping / customize / tea_base; sentence layer: s1 (product description) and s2 (continuation segments from the 2026-11-24 split of 8 over-long descriptions into 16 aligned segments — a cleaning marker, not a new collection type).","术语层 drink／topping／customize／tea_base；句段层 s1（产品介绍句）与 s2（2026-11-24 把 8 条超长介绍拆为 16 个对齐段产生的续段标记，属清洗操作、非新增采集类型）。","術語層 drink／topping／customize／tea_base；句段層 s1（產品介紹句）與 s2（2026-11-24 把 8 條超長介紹拆為 16 個對齊段產生的續段標記，屬清洗操作、非新增採集類型）。")}</li>
    <li>${L("v0.4 precedent: Mango Sago names the product's main ingredients, so the whole English name is descriptive → C1; a single loanword does not make a descriptive name C4 (the topping 西米→Sago, #122, stays C4 because that whole term is the borrowed form).","v0.4 判例：Mango Sago 是拿主要成分直述产品，整个英文名属描述 → C1；单点借词不足以把描述性名称抬成 C4（配料层「西米→Sago」#122 整个词就是借入形式，仍判 C4）。","v0.4 判例：Mango Sago 是拿主要成分直述產品，整個英文名屬描述 → C1；單點借詞不足以把描述性名稱抬成 C4（配料層「西米→Sago」#122 整個詞就是借入形式，仍判 C4）。")}</li>
    <li>${L("Borrowing test: “boba” is naturalised English → C4, not C2.","借词检验：“boba” 已是英语自然借词 → 归 C4 而非 C2。","借詞檢驗：“boba” 已是英語自然借詞 → 歸 C4 而非 C2。")}</li>
  </ul>
  <h2>${L("Worked examples: positive / negative / boundary","实例：正例／反例／边界案例","實例：正例／反例／邊界案例")}</h2>
  <p class="sub">${L("All examples are entries from this corpus; IDs are stable and cited in the revision log (2026-11-27).","以下实例均取自本库条目；编号稳定，并记入修订日志（2026-11-27）。","以下實例均取自本庫條目；編號穩定，並記入修訂日誌（2026-11-27）。")}</p>
  ${Object.entries(EXAMPLES).map(([c,arr])=>`
    <h3><span class="badge cat${c}">${c}</span> ${esc(CATS[c][LANG_IDX()])}</h3>
    <table><tr><th>${L("Positive","正例","正例")}</th><th>${L("Negative — not this category","反例（不属于本类）","反例（不屬於本類）")}</th><th>${L("Boundary case","边界案例","邊界案例")}</th></tr>
    <tr>${arr.map(([id,en,hs,ht])=>{const e=DATA.find(x=>x.entry_id===id)||{};
      return `<td><b>#${id}</b> ${esc(e.source_text||"")} → ${esc(e.target_text||"")}<br><small>${esc([en,hs,ht][LANG_IDX()])}</small></td>`;}).join("")}</tr></table>`).join("")}
  <h2>${L("Revision log","修订日志","修訂日誌")}</h2>
  <table><tr><th>${L("Ver.","版本","版本")}</th><th>${L("Date","日期","日期")}</th><th>${L("Change","改动","改動")}</th><th>${L("Trigger","触发原因","觸發原因")}</th></tr>
  <tr><td>v0.1</td><td>2026-11</td><td>${L("Initial five-category framework (AI draft, definitions rewritten in the researcher's own words).","初稿（五类框架；AI 起草，定义已用研究者自己的话重写）。","初稿（五類框架；AI 起草，定義已用研究者自己的話重寫）。")}</td><td>—</td></tr>
  <tr><td>v0.2</td><td>2026-11-21</td><td>${L("Rules confirmed: ① sentence units must have content on both sides (13 one-sided rows removed and archived); ② product-description sentences inherit the product's category; ③ every recode is logged in notes as “recode C?->C? @date”.","规则确认：① 句段须双侧有内容，单侧缺失者不入正式语料（13 条已剔除并留档）；② 产品介绍句的类别跟随所属产品（code inherited）；③ 改判一律在 notes 记 recode C?->C? @日期。","規則確認：① 句段須雙側有內容，單側缺失者不入正式語料（13 條已剔除並留檔）；② 產品介紹句的類別跟隨所屬產品（code inherited）；③ 改判一律在 notes 記 recode C?->C? @日期。")}</td><td>${L("Third cleaning review (see Excel cleaning-notes sheet).","第三轮清洗复核（见 Excel 清洗说明表）。","第三輪清洗複核（見 Excel 清洗說明表）。")}</td></tr>
  <tr><td>v0.3</td><td>2026-11-26</td><td>${L("Final adjudication of the provisional C5 set: the 10 CHAGEE cup-size / ice / sugar UI labels (#52–#61) are recoded C5→C1, because each English label maps its Chinese option by direct correspondence (大杯→Large, 少冰→Less Ice) — neither absence nor system restructuring applies. C5 falls from 12 to 2 entries. The recode is applied as a documented override in build_data.py, so the Excel stays the untouched raw record.","暂定 C5 终审：CHAGEE 10 条杯型／冰度／糖度界面词（#52–#61）改判 C1，理由是英文与中文为直接常规对应（大杯→Large、少冰→Less Ice），既非缺席也非体系改制。C5 由 12 条降为 2 条。改判以 build_data.py 中的显式审记层落实，Excel 保持原始记录不变。","暫定 C5 終審：CHAGEE 10 條杯型／冰度／糖度介面詞（#52–#61）改判 C1，理由是英文與中文為直接常規對應（大杯→Large、少冰→Less Ice），既非缺席亦非體系改制。C5 由 12 條降為 2 條。改判以 build_data.py 中的顯式審記層落實，Excel 保持原始記錄不變。")}</td><td>${L("Researcher decision after re-checking the C5 evidence base.","研究者复核 C5 证据量后作出。","研究者複核 C5 證據量後作出。")}</td></tr>
  <tr><td>v0.4</td><td>2026-11-29</td><td>${L("#236 杨枝甘露 → Mango Sago recoded C4→C1. The English name states the product's main ingredients (mango, sago) rather than borrowing an existing English name, so it is descriptive correspondence; ChaPanda's 杨枝甘露 entries (#290/#296/#297) were already C1 on the same logic. C4: 23→22, C1: 482→483. Applied as a documented override in build_data.py; the Excel stays the untouched raw record.","#236 杨枝甘露 → Mango Sago 由 C4 改判 C1：英文名以主要成分（芒果、西米）直述产品，并非借入既有英文名，属描述性对应；ChaPanda 的三条杨枝甘露（#290／#296／#297）早已按同一逻辑判 C1。C4 由 23 降至 22，C1 由 482 升至 483。改判在 build_data.py 中以审记层落实，Excel 保持原始记录不变。","#236 楊枝甘露 → Mango Sago 由 C4 改判 C1：英文名以主要成分（芒果、西米）直述產品，並非借入既有英文名，屬描述性對應；ChaPanda 的三條楊枝甘露（#290／#296／#297）早已按同一邏輯判 C1。C4 由 23 降至 22，C1 由 482 升至 483。改判在 build_data.py 中以審記層落實，Excel 保持原始記錄不變。")}</td><td>${L("Researcher decision on the pending #236 item.","研究者就 #236 遗留项作出决定。","研究者就 #236 遺留項作出決定。")}</td></tr>
  <tr><td>${L("note","备注","備註")}</td><td>2026-12-08</td><td>${L("Spot check (seed 2026, n = 50) confirmed five defective English sides in Charlie's Tea sentence rows (#587/#592/#600/#601/#616). The source text could not be recovered, so the rows are re-flagged human_checked = no rather than left standing as verified. No category change.","抽检（种子 2026，n=50）确认 Charlie's Tea 句段中 5 条英文侧有缺陷（#587/#592/#600/#601/#616）。原文无法重建，故这 5 条改记 human_checked = no，不再列为已核对。类别不变。","抽檢（種子 2026，n=50）確認 Charlie's Tea 句段中 5 條英文側有缺陷（#587/#592/#600/#601/#616）。原文無法重建，故這 5 條改記 human_checked = no，不再列為已核對。類別不變。")}</td><td>—</td></tr>
  <tr><td>${L("note","备注","備註")}</td><td>2026-12-09</td><td>${L("Verification scope fixed. human_checked now records only the reproducible fifty-entry spot check (seed 2026): 45 sampled rows are yes (28 confirmed line by line against archived evidence, 17 reviewed without an independent source), the 5 sampled rows with confirmed defects remain no, and all other 566 entries are no. No category change.","核对范围定稿。human_checked 现仅记录可复现的 50 条抽检（种子 2026）：45 条样本记为 yes（28 条逐句对上留档证据，17 条无独立来源但通读未见问题），5 条确认缺陷的样本保持 no，其余 566 条一律 no。类别不变。","核對範圍定稿。human_checked 現僅記錄可復現的 50 條抽檢（種子 2026）：45 條樣本記為 yes（28 條逐句對上留檔證據，17 條無獨立來源但通讀未見問題），5 條確認缺陷的樣本保持 no，其餘 566 條一律 no。類別不變。")}</td><td>—</td></tr>
  <tr><td>${L("note","备注","備註")}</td><td>2026-11-27</td><td>${L("Worked examples populated from corpus entries (positive / negative / boundary per category): C1 #190/#11/#100; C2 #38/#7/#1; C3 #11/#190/#28; C4 #122/#213/#23; C5 #114/#52/#161. No rule change.","以库内条目填充实例（各类正例／反例／边界）：C1 #190/#11/#100；C2 #38/#7/#1；C3 #11/#190/#28；C4 #122/#213/#23；C5 #114/#52/#161。非规则改动。","以庫內條目填充實例（各類正例／反例／邊界）：C1 #190/#11/#100；C2 #38/#7/#1；C3 #11/#190/#28；C4 #122/#213/#23；C5 #114/#52/#161。非規則改動。")}</td><td>${L("Codebook six-component requirement (examples).","Codebook 六件套之实例要求。","Codebook 六件套之實例要求。")}</td></tr>
  <tr><td>${L("note","备注","備註")}</td><td>2026-11-24</td><td>${L("Corpus cleaning (not a rule change): 8 over-long descriptions split into 16 aligned segments (s1+s2); IDs renumbered 1–616; mapping kept in the ID-mapping sheet.","语料清洗（非规则改动）：8 条超长介绍拆为 16 个对齐段（s1+s2）；编号重排为 1–616；对照见 ID映射表。","語料清洗（非規則改動）：8 條超長介紹拆為 16 個對齊段（s1+s2）；編號重排為 1–616；對照見 ID映射表。")}</td><td>${L("Over-length sentence rule (≤3 sentences / ≤300 chars).","超长句规则（≤3 句／≤300 字符）。","超長句規則（≤3 句／≤300 字符）。")}</td></tr></table>`;
}
function renderAI(){
  const s=autoStats();
  $("#page-ai").innerHTML = `
  <h1>${L("AI Use Declaration","AI 使用声明","AI 使用聲明")}</h1>
  <p class="sub">${L("Course-required disclosure: which models were used, which prompts worked, and what AI got wrong.","课程要求的披露：用了哪些模型、哪些 Prompt 有效、AI 在哪里出错。","課程要求的披露：用了哪些模型、哪些 Prompt 有效、AI 在哪裡出錯。")}</p>
  <h2>${L("1 · Data collection","1 · 数据收集","1 · 數據收集")}</h2>
  <p>${L("AI assisted by extracting CN|EN|URL|snapshot rows from page text/screenshots supplied by the researcher, normalising duplicates, and proposing first-pass labels per the codebook. Every row carries its dual-side provenance in the source column; inventing names is prohibited — unmatched items are recorded as C5, never fabricated.","AI 用于：从研究者提供／粘贴的菜单页面文字中提取「中文｜英文｜URL｜快照日」配对、去重归一化、按 Codebook 给出初判标签。所有条目的双侧出处记录于 source 栏；AI 被明令禁止生成页面上不存在的名称，查无对应者按 C5 缺席规则记录。","AI 用於：從研究者提供／粘貼的菜單頁面文字中提取「中文｜英文｜URL｜快照日」配對、去重歸一化、按 Codebook 給出初判標籤。所有條目的雙側出處記錄於 source 欄；AI 被明令禁止生成頁面上不存在的名稱，查無對應者按 C5 缺席規則記錄。")}</p>
  <h2>${L("2 · Coding & quality control","2 · 标注与质控","2 · 標注與質控")}</h2>
  <p>${L(`Final category adjudication and codebook revisions are made by the researcher. Manual verification stands at ${s.checked}/${s.N} entries and covers only the reproducible fifty-entry sample (reported honestly by the grid badges); the 2026-11-24 cleaning split 8 over-long descriptions into 16 aligned segments with ratios recomputed. Check targets, error counts and corrections are written into the report Method.`,`类别终审与 Codebook 修订决策由研究者本人执行。人工核对记为 ${s.checked}/${s.N} 条，范围仅限可复现的 50 条抽检（网站 QC 徽标如实反映）；2026-11-24 清洗把 8 条超长介绍拆为 16 个对齐段并按段重算比率。抽检目标、错误数与修正写入报告 Method。`,`類別終審與 Codebook 修訂決策由研究者本人執行。人工核對記為 ${s.checked}/${s.N} 條，範圍僅限可複現的 50 條抽檢（網站 QC 徽標如實反映）；2026-11-24 清洗把 8 條超長介紹拆為 16 個對齊段並按段重算比率。抽檢目標、錯誤數與修正寫入報告 Method。`)}</p>
  <h2>${L("3 · Website development","3 · 网站开发","3 · 網站開發")}</h2>
  <p>${L("This interactive site (HTML/CSS/JS + Apache ECharts, trilingual UI, four click-linked charts) was coded with AI assistance and accepted by the researcher; chart figures are cross-checked against the filtered grid via a built-in console.assert self-check. Sentence-view noun links are an automatic two-sided exact-match derivation from the term layer — a display aid, not a coded field.","本交互网站（HTML/CSS/JS + Apache ECharts，三语界面，四张点击联动图表）由 AI 辅助编写，研究者验收功能与数字一致性；图表数字与同筛选下数据网格逐一核对（内建 console.assert 自检）。句段视图的名词对应为「术语层双侧精确匹配」的自动派生，仅作展示辅助、非编码字段。","本交互網站（HTML/CSS/JS + Apache ECharts，三語介面，四張點擊聯動圖表）由 AI 輔助編寫，研究者驗收功能與數字一致性；圖表數字與同篩選下資料網格逐一核對（內建 console.assert 自檢）。句段視圖的名詞對應為「術語層雙側精確匹配」的自動派生，僅作展示輔助、非編碼欄位。")}</p>
  <h2>${L("4 · Writing","4 · 写作","4 · 寫作")}</h2>
  <p>${L("The report skeleton was drafted by AI with live-computed figures; all analytical conclusions are authored or confirmed by the researcher before publication (unconfirmed paragraphs are marked on the report page). What follows is the actual division of labour.","报告骨架由 AI 起草、数字自动生成；所有分析结论由研究者撰写或确认后发布（报告页对未确认段落有标注）。以下是实际分工。","報告骨架由 AI 起草、數字自動生成；所有分析結論由研究者撰寫或確認後發布（報告頁對未確認段落有標註）。以下是實際分工。")}</p>
  <h2>${L("5 · Models used","5 · 使用的模型","5 · 使用的模型")}</h2>
  <p>${L("Four models were used across the project, each taking a different part of the work:","项目前后用到四个模型，各自承担不同环节：","項目前後用到四個模型，各自承擔不同環節：")}</p>
  <table><tr><th>${L("Model (version used)","模型（使用版本）","模型（使用版本）")}</th><th>${L("What it was used for","用途","用途")}</th></tr>
  <tr><td>Qwen4-Max<br><small>千问 4 Max</small></td><td>${L("Page design and front-end build: layout, milk-tea palette, chart interactivity.","页面设计与前端实现：版式、奶茶色系、图表交互。","頁面設計與前端實現：版式、奶茶色系、圖表交互。")}</td></tr>
  <tr><td>Qwen3.8-Max<br><small>千问 3.8 Max</small></td><td>${L("Revision rounds: trilingual interface, codebook layout, report structure.","改版与结构调整：三语界面、编码手册版式、报告骨架。","改版與結構調整：三語介面、編碼手冊版式、報告骨架。")}</td></tr>
  <tr><td>DeepSeek V4.1 Flash<br><small>1017</small></td><td>${L("Bulk extraction and normalisation: CN–EN pairing, de-duplication, field cleaning.","批量抽取与格式规整：中英配对、去重、字段清洗。","批量抽取與格式規整：中英配對、去重、欄位清洗。")}</td></tr>
  <tr><td>DeepSeek V4 Pro</td><td>${L("Checking and statistics: recode verification, chart-versus-table consistency, report figures.","核查与统计：改判核对、图表与表格一致性、报告数字。","核查與統計：改判核對、圖表與表格一致性、報告數字。")}</td></tr></table>
  <h2>${L("6 · Two prompts that worked","6 · 两条好用的 Prompt","6 · 兩條好用的 Prompt")}</h2>
  <div class="card"><p><b>${L("Prompt 1 — visual direction","Prompt 1 —— 视觉方向","Prompt 1 —— 視覺方向")}</b></p>
  <p style="background:#FFF9F2;border-left:3px solid #E7C9A9;padding:10px 14px;border-radius:8px;font-size:14px">${L("Refer to the information architecture of nvatlas, but make the interface fresh and cute: milk-tea palette (no green), cartoon doodle style, clean and simple, in the visual language of HEYTEA. Charts must be click-linked, and their numbers must match the table below them.","参照 nvatlas 的信息架构，但界面要清新可爱：奶茶色系（不要绿色）、卡通涂鸦风、简洁，参考喜茶的视觉语言。图表要能点击联动，数字必须和下方表格对得上。","參照 nvatlas 的資訊架構，但介面要清新可愛：奶茶色系（不要綠色）、卡通塗鴉風、簡潔，參考喜茶的視覺語言。圖表要能點擊聯動，數字必須和下方表格對得上。")}</p>
  <p class="sub">${L("Why it worked: one concrete reference, one hard constraint (no green) and one verifiable requirement (chart = table). Without the constraint the model slid back to a generic academic template; with it, the brief became something I could check.","为什么好用：给了具体参照物、一条硬约束（不要绿色）和一条可验证的要求（图表＝表格）。少了约束，输出会退回通用学术模板；有了约束，需求就变成可验收的。","為什麼好用：給了具體參照物、一條硬約束（不要綠色）和一條可驗證的要求（圖表＝表格）。少了約束，輸出會退回通用學術模板；有了約束，需求就變成可驗收的。")}</p></div>
  <div class="card"><p><b>${L("Prompt 2 — coding discipline","Prompt 2 —— 判定纪律","Prompt 2 —— 判定紀律")}</b></p>
  <p style="background:#FFF9F2;border-left:3px solid #E7C9A9;padding:10px 14px;border-radius:8px;font-size:14px">${L("Code every row against the five Codebook categories. For each row output the category, the rule it relies on, and a counterexample. Mark anything uncertain as pending review, and never invent an English name that is not on the page.","按 Codebook 五类逐条判定，每条输出：类别、依据的哪条规则、一个反例。拿不准的标「待复核」，不许自行补出页面上没有的英文名。","按 Codebook 五類逐條判定，每條輸出：類別、依據的哪條規則、一個反例。拿不準的標「待複核」，不許自行補出頁面上沒有的英文名。")}</p>
  <p class="sub">${L("Why it worked: asking for the rule plus a counterexample forces the model to justify itself, and allowing an explicit \"uncertain\" turned a confident guess into an auditable proposal.","为什么好用：要求理由加反例，等于要求模型自证；允许说「不确定」之后，一个自信的猜测就变成了可审计的提案。","為什麼好用：要求理由加反例，等於要求模型自證；允許說「不確定」之後，一個自信的猜測就變成了可審計的提案。")}</p></div>
  <h2>${L("7 · Where AI failed","7 · AI 出错的地方","7 · AI 出錯的地方")}</h2>
  <table><tr><th>${L("Failure","失败类型","失敗類型")}</th><th>${L("What it looked like","具体表现","具體表現")}</th><th>${L("How it was caught and handled","如何发现与处理","如何發現與處理")}</th></tr>
  <tr><td>${L("Extraction","抽取","抽取")}</td><td>${L("Cup size, ice and sugar sit as parallel options on a menu page, and the model merged them into one product description or shifted the CN and EN columns out of alignment.","菜单页上杯型、冰度、糖度是并列选项，模型会把它们并成一条产品介绍，或者把中英两栏错位。","菜單頁上杯型、冰度、糖度是並列選項，模型會把它們併成一條產品介紹，或者把中英兩欄錯位。")}</td><td>${L("Rows are checked against their snapshots during collection and the fifty-entry sample was re-checked before submission; an English name with no source is recorded as C5, never written in.","采集期逐条对照快照复核，提交前再对 50 条抽检复核；查无出处的英文一律记 C5，不许补写。","採集期逐條對照快照複核，提交前再對 50 條抽檢複核；查無出處的英文一律記 C5，不許補寫。")}</td></tr>
  <tr><td>${L("Category judgement","类别判定","類別判定")}</td><td>${L("Transcreation read as descriptive, or a descriptive rendering read as a borrowing: 杨枝甘露 → Mango Sago moved between C1 and C4 across rounds.","把创译读成直述，或把描述性译名读成借词：杨枝甘露 → Mango Sago 在 C1 与 C4 之间来回动摇。","把創譯讀成直述，或把描述性譯名讀成借詞：楊枝甘露 → Mango Sago 在 C1 與 C4 之間來回動搖。")}</td><td>${L("Positive / negative / boundary examples for every category, and every change written into the revision log with a date and a reason (v0.3, v0.4).","每一类都配正例／反例／边界案例，每次改动连日期与理由一并写进修订日志（v0.3、v0.4）。","每一類都配正例／反例／邊界案例，每次改動連日期與理由一併寫進修訂日誌（v0.3、v0.4）。")}</td></tr>
  <tr><td>${L("Measurement","计量","計量")}</td><td>${L("Truncated English depressed the explicitation ratio, and the model reported those low ratios as compression without flagging them.","英文侧被截断压低了显化比率，模型把偏低的比率直接当成压缩来报告，没有标注。","英文側被截斷壓低了顯化比率，模型把偏低的比率直接當成壓縮來報告，沒有標註。")}</td><td>${L("Caught by the chart-versus-table check when the histogram stopped matching the grid. Truncation is now disclosed in Method, and the explorer carries a live self-check chip.","靠图表与表格的比对发现——直方图和数据网格对不上。现在截断在 Method 中披露，浏览器页也常驻一个自检徽标。","靠圖表與表格的比對發現——直方圖和資料網格對不上。現在截斷在 Method 中披露，瀏覽器頁也常駐一個自檢徽標。")}</td></tr></table>
  <p>${L("In one line: AI produced candidates and computed figures; the researcher decided what counted as a category, what the findings meant, and signed off every number shown here.","一句话：AI 负责产出候选与计算数字，研究者负责判定类别、解释发现，并为页面上每一个数字签字。","一句話：AI 負責產出候選與計算數字，研究者負責判定類別、解釋發現，並為頁面上每一個數字簽字。")}</p>
`;
}

/* ================= boot ================= */
(async function boot(){
  try{ const r=await fetch("data.json"); if(!r.ok) throw new Error("fetch"); DATA=await r.json(); }
  catch(e){ DATA = window.DATA_INLINE || []; }
  DATA.forEach(d=>{ d.expansion_ratio = (d.expansion_ratio===null||d.expansion_ratio===undefined||d.expansion_ratio==="")?null:+d.expansion_ratio; });
  if(!DATA.length){ document.body.innerHTML="<p style='padding:40px'>data.json / DATA_INLINE missing — keep data.js next to index.html.</p>"; return; }
  try{ if(!/[?&]lang=/.test(location.hash)){ const ls=localStorage.getItem("mtc_lang"); if(ls==="zh") LANG="zh-Hant"; else if(ls==="zh-Hans"||ls==="zh-Hant"||ls==="en") LANG=ls; } }catch(e){}
  uniqSorted("brand").forEach((b,i)=>{ BRAND_COLOR[b]=BRANDPAL[i%BRANDPAL.length]; });
  buildTermIndex(); computeBins(); wire(); parseHash(); renderApp();
})();
