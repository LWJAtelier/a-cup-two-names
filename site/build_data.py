# -*- coding: utf-8 -*-
"""Regenerate site/data.json + site/data.js from the cleaned corpus Excel.
Usage: python build_data.py [path-to-xlsx]
Default source: ../03_语料库数据_1125.xlsx (relative to this script).
"""
import openpyxl, json, os, sys, collections

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "03_语料库数据_1125.xlsx")

# ---- documented adjudication overrides -------------------------------------
# The Excel stays the raw record of what was observed on the menus. Any category
# change the researcher makes AFTER coding is declared here, so data.json remains
# fully reproducible and every change is auditable. Mirrored in the site's
# Codebook revision log (v0.3, 2026-11-26).
RECODES = {
    **{i: ("C5", "C1") for i in range(52, 62)},   # CHAGEE cup-size / ice / sugar UI labels
    236: ("C4", "C1"),                            # 杨枝甘露 -> Mango Sago, descriptive composition
}
RECODE_REASON = {
    (52, 61): "final adjudication 2026-11-26: EN UI label maps the CN option by direct/regular "
              "correspondence (大杯→Large, 少冰→Less Ice), so no absence and no restructured system",
}

# Entries whose original note argued the opposite call: the old rationale is replaced
# rather than appended, so the note stays readable and inside the 240-char limit.
NOTE_OVERRIDES = {
    236: "shot N19; S$7.45 / cart S$8.45; tags 5-Layer Bliss, Low Caffeine; 介绍/金奖茶/饮用建议/杯型备注 @N19; "
         "Size(fruit tea); 杨枝甘露以主要成分直述 → Mango Sago, 2026-11-29 改判 C1（原判 C4：视为行业通用名；"
         "同 ChaPanda #290/#296/#297 判例）",
}

wb = openpyxl.load_workbook(SRC, data_only=True)
ws = wb[wb.sheetnames[0]]
rows = list(ws.values)
header = [str(h) for h in rows[0]]
data = []
for r in rows[1:]:
    if not any(v not in (None, "") for v in r):
        continue
    d = dict(zip(header, r))
    d["entry_id"] = int(d["entry_id"])
    er = d.get("expansion_ratio")
    d["expansion_ratio"] = round(float(er), 1) if er not in (None, "") else None
    for k in header:
        if k != "expansion_ratio" and d[k] is None:
            d[k] = ""
    data.append(d)

# ---- apply adjudication overrides (fail loudly if the source drifted) ------
byid = {d["entry_id"]: d for d in data}
for eid, (frm, to) in RECODES.items():
    d = byid.get(eid)
    assert d is not None, ("recode target missing from source", eid)
    assert d["category"] == frm, ("recode source mismatch", eid, "found", d["category"], "expected", frm)
    d["category"] = to
    d["notes"] = str(d["notes"]).replace("provisional " + frm, "provisional " + frm + " -> " + to)
    for (lo, hi), reason in RECODE_REASON.items():
        if lo <= eid <= hi and reason not in str(d["notes"]):
            d["notes"] = (str(d["notes"]).rstrip("; ") + "; " + reason)[:240]

for eid, txt in NOTE_OVERRIDES.items():
    assert eid in byid, ("note override target missing", eid)
    byid[eid]["notes"] = txt[:240]

# ---- human_checked is scoped to the researcher's own verification ----------
# The workbook carries "yes" for every row as it stood at collection time, but
# that flag came out of the assisted pipeline. For submission the field is
# narrowed to the fifty entries drawn for the reproducible spot check of
# 2026-12-01 (seed 2026). Every other row is recorded as "no". Five of the
# fifty were confirmed defective and their source text could not be recovered,
# so they are not claimed as verified either.
# Mirrored in the Codebook revision log (2026-12-08 and 2026-12-09 notes) and
# the report Method.
SPOT_CHECK = [
    3, 12, 26, 79, 83, 92, 93, 101, 106, 114, 122, 145, 216, 229, 246, 258,
    295, 300, 317, 322, 328, 349, 357, 366, 373, 378, 386, 407, 409, 431,
    433, 452, 461, 469, 473, 503, 511, 515, 525, 526, 551, 561, 568, 570,
    571, 587, 592, 600, 601, 616,
]
SPOT_CHECK_DEFECTIVE = {
    587: "2026-12-01 spot check: EN cut at the 300-char cap, source unrecoverable",
    592: "2026-12-01 spot check: EN cut at the 300-char cap, source unrecoverable",
    600: "2026-12-01 spot check: EN cut at the 300-char cap, source unrecoverable",
    601: "2026-12-01 spot check: EN cut at the 300-char cap, source unrecoverable",
    616: "2026-12-01 spot check: EN adds a clause absent from CN, source unrecoverable",
}
_drawn = set(SPOT_CHECK)
assert len(SPOT_CHECK) == 50, len(SPOT_CHECK)
assert set(SPOT_CHECK_DEFECTIVE) <= _drawn
for eid in SPOT_CHECK:
    assert eid in byid, ("spot-check target missing from source", eid)
for d in data:
    eid = d["entry_id"]
    d["human_checked"] = "yes" if (eid in _drawn and eid not in SPOT_CHECK_DEFECTIVE) else "no"
for eid, why in SPOT_CHECK_DEFECTIVE.items():
    d = byid[eid]
    if why not in str(d["notes"]):
        d["notes"] = (str(d["notes"]).rstrip("; ") + "; " + why)[:240]

# ---- integrity checks (fail loudly, never ship broken data) ----------------
ids = [d["entry_id"] for d in data]
assert len(ids) == len(set(ids)), "duplicate entry_id"
assert ids == list(range(1, len(data) + 1)), "entry_id not contiguous from 1"
for d in data:
    assert d["unit"] in ("term", "sentence"), d["entry_id"]
    assert d["category"] in ("C1", "C2", "C3", "C4", "C5"), d["entry_id"]
    assert str(d["source_text"]).strip() and str(d["target_text"]).strip(), d["entry_id"]
    if d["unit"] == "term":
        assert d["expansion_ratio"] is None, d["entry_id"]
assert all(d["human_checked"] in ("yes", "no") for d in data)
assert not any("provisional C5" in str(d["notes"]) and d["category"] == "C5" and "-> C1" not in str(d["notes"]) for d in data), "unresolved provisional C5"

with open(os.path.join(HERE, "data.json"), "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=1)
with open(os.path.join(HERE, "data.js"), "w", encoding="utf-8") as f:
    f.write("window.DATA_INLINE=")
    json.dump(data, f, ensure_ascii=False)
    f.write(";")

print("source:", os.path.basename(SRC), "| sheet:", ws.title)
print("recodes applied:", len(RECODES))
print("entries:", len(data))
for col in ("unit", "unit_type", "brand", "category", "human_checked"):
    print(col, dict(collections.Counter(str(d[col]) for d in data)))
print("ratio filled:", sum(1 for d in data if d["expansion_ratio"] is not None))
print("OK -> data.json + data.js")