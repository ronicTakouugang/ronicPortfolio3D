"""
Data for the design-pass mockups, written as one JS file (window.DATA = {...}) so the mockups open
from the file system. Every value comes from a project's own data:

- toit:   the rebuild of Toit & Trajet's documented scenario (toit_rebuild.py -> toit-48.json) and the
          commune outlines of its bronze layer (geo.api.gouv.fr snapshot of 2 October 2026);
- stockz: the AMZN back-test re-run with the bench script's settings (stockz_series.py), whose
          per-window errors match bench/results/forecast-backtest.json exactly;
- shop:   ShopWise searches captured on 4 December 2026 (search-capture/*.json);
- milan:  the site's own src/data/milan.js (zones flagged per day).

usage: python prep_design_data.py <work dir> <toit-et-trajet repo> <out.js>

The work dir holds the inputs the other tools write (see README.md, "Regenerate"):
  toit-48.json             toit_rebuild.py
  stockz-series.json       stockz_series.py
  forecast-backtest.json   the Stockz repo's bench/results/forecast-backtest.json
  search-capture/*.json    capture_search.py ("casque" and "souris")
"""
import json
import math
import re
import sys
from pathlib import Path

import shapely
from shapely.geometry import shape, Polygon, MultiPolygon
from shapely.ops import unary_union

S, TOIT, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
REPO = Path(__file__).resolve().parents[4]  # tools -> design-pass -> redesign -> docs -> repo

# ---------------------------------------------------------------- Toit & Trajet
geo = json.load(open(f"{TOIT}/data/bronze/communes/communes_idf_20261002T155543Z.geojson", encoding="utf-8"))
res = json.load(open(f"{S}/toit-48.json", encoding="utf-8"))
by_code = {r["code_insee"]: r for r in res["communes"]}

LAT0 = 48.70
KX = math.cos(math.radians(LAT0))
feats = [f for f in geo["features"] if f["properties"]["code"] != "75056"]  # Paris is drawn as its 20 arrondissements
geoms = [shape(f["geometry"]) for f in feats]
minx = min(g.bounds[0] for g in geoms); maxx = max(g.bounds[2] for g in geoms)
miny = min(g.bounds[1] for g in geoms); maxy = max(g.bounds[3] for g in geoms)
W = 1000.0
scale = W / ((maxx - minx) * KX)
H = round((maxy - miny) * scale, 1)


def proj(g):
    return shapely.transform(g, lambda c: [[(x - minx) * KX * scale, (maxy - y) * scale] for x, y in c])


projected = [proj(g) for g in geoms]
simplified = shapely.coverage_simplify(projected, tolerance=1.6)


def path(g):
    polys = [g] if isinstance(g, Polygon) else list(g.geoms) if isinstance(g, MultiPolygon) else []
    out = []
    for p in polys:
        for ring in [p.exterior, *p.interiors]:
            pts = [(round(x, 1), round(y, 1)) for x, y in ring.coords[:-1]]
            if len(pts) < 3:
                continue
            s = f"M{pts[0][0]:g} {pts[0][1]:g}"
            px, py = pts[0]
            for x, y in pts[1:]:
                s += f"l{round(x - px, 1):g} {round(y - py, 1):g}"
                px, py = x, y
            out.append(s + "z")
    return "".join(out)


communes = []
inside60 = []
for f, g, gp in zip(feats, simplified, projected):
    code = f["properties"]["code"]
    r = by_code.get(code)
    pt = gp.representative_point()
    item = {"c": code, "n": f["properties"]["nom"], "d": path(g), "x": round(pt.x, 1), "y": round(pt.y, 1)}
    if r:
        item.update({
            "dep": r["departement"], "loyer": r["loyer"], "energie": round(r["energie_mensuel"]), "en": r["energie_disponible"],
            "reste": round(r["reste_a_vivre"]),
            "t": None if r["temps_pondere"] is None else round(r["temps_pondere"], 1),
            "ok": r["tenable"], "in": bool(r["tenable"] and r["temps_pondere"] is not None and r["temps_pondere"] <= 60),
        })
        if r["temps_pondere"] is not None and r["temps_pondere"] <= 60:
            inside60.append(gp)
    communes.append(item)

zone60 = unary_union(inside60).buffer(0.6).buffer(-0.6).simplify(0.9)
idf = unary_union(projected).buffer(0.6).buffer(-0.6).simplify(0.9)
n_in = sum(1 for c in communes if c.get("in"))
assert n_in == 48, n_in
toit = {
    "w": W, "h": H, "communes": communes, "zone60": path(zone60), "idf": path(idf),
    "scenario": {k: res[k] for k in ("profil", "salaire_net", "logement", "etiquettes", "poles")},
    "counts": {"communes": sum(1 for c in communes if "reste" in c), "tenables": sum(1 for c in communes if c.get("ok")),
               "within60": len(inside60), "both": n_in},
    "poles": {"La Defense": [48.891676, 2.241092], "Universite Paris 8": [48.9558, 2.3597]},
}
for name, (lat, lon) in list(toit["poles"].items()):
    toit["poles"][name] = [round((lon - minx) * KX * scale, 1), round((maxy - lat) * scale, 1)]

# ---------------------------------------------------------------- Stockz (AMZN)
ser = json.load(open(f"{S}/stockz-series.json", encoding="utf-8"))
saved = json.load(open(f"{S}/forecast-backtest.json", encoding="utf-8"))
amzn = next(t for t in ser["tickers"] if t["ticker"] == "AMZN")
amzn_saved = next(t for t in saved["tickers"] if t["ticker"] == "AMZN")
first_cut = min(r[0] for r in amzn["cv"])
windows = []
for p in amzn_saved["per_cutoff"]:
    rows = [r for r in amzn["cv"] if r[0] == p["cutoff"]]
    windows.append({"cutoff": p["cutoff"], "prophet": p["prophet_mape"], "naive": p["naive_mape"],
                    "days": [[r[1], r[2], round(r[3], 2), round(r[4], 2), round(r[5], 2)] for r in rows],
                    "last": rows[0][6]})
stockz = {
    "ticker": "AMZN", "data_end": ser["data_end"],
    "closes": [[d, round(y, 2)] for d, y in amzn["closes"] if d >= "2025-11-01"],
    "windows": windows,
    "mean": {"prophet": amzn_saved["prophet_mape_1_30"], "naive": amzn_saved["naive_mape_1_30"],
             "coverage": amzn_saved["coverage_95"]},
    "all": {"wins": sum(1 for t in saved["tickers"] for p in t["per_cutoff"] if p["prophet_mape"] < p["naive_mape"]),
            "windows": sum(len(t["per_cutoff"]) for t in saved["tickers"])},
}

# ---------------------------------------------------------------- ShopWise
def price(s):
    """Same reading as ShopWise's extract_price: N/A or no digit -> no price."""
    if not s or s == "N/A" or not re.search(r"\d", s):
        return None
    t = re.sub(r"[^\d,.]", "", s.replace("\u00a0", "").replace(" ", ""))
    if "," in t and "." in t:
        t = t.replace(",", "") if t.rfind(".") > t.rfind(",") else t.replace(".", "").replace(",", ".")
    elif "," in t:
        t = t.replace(",", ".") if re.search(r",\d{1,2}$", t) else t.replace(",", "")
    return float(t)


def shop_search(name, product_re):
    cap = json.load(open(f"{S}/search-capture/{name}.json", encoding="utf-8"))
    rows = []
    for r in cap["records"]:
        src = "Leclerc" if r["source"] == "E.Leclerc" else r["source"]
        title = (r.get("description") or "").replace("\ufffd", "")
        rows.append({"s": src, "p": price(r.get("price")), "t": title[:90],
                     "hit": bool(re.search(product_re, title, re.I))})
    per = {("Leclerc" if k == "E.Leclerc" else k): v for k, v in cap["per_source"].items()}
    return {"query": cap["query"], "captured": cap["captured_at"], "per_source": per, "rows": rows}


shop = {
    "casque": shop_search("casque", r"\bWH[- ]?CH520\b"),
    "souris": shop_search("souris", r"\bM171\b"),
    "retailers": ["Amazon", "Auchan", "Leclerc", "Materiel.net", "Glotelho"],
}

# ---------------------------------------------------------------- Job market: the repo's own numbers
job = {
    "total": 8679,
    "sources": [["APEC", 2467, 283, "summary, ~283 characters"], ["Adzuna", 4813, 500, "summary, ~500 characters"],
                ["France Travail", 1399, 5000, "full text, up to 5,000 characters"]],
    "salary_share": 47, "education_share": 14, "skills": 45,
}

# ---------------------------------------------------------------- Milan: the site's own data
milan_src = open(REPO / "src/data/milan.js", encoding="utf-8").read()
dates = json.loads(re.search(r"export const dates = (\[.*?\])", milan_src, re.S).group(1).replace("'", '"'))
counts = json.loads(re.search(r"export const counts = (\[.*?\])", milan_src, re.S).group(1))
milan = {"dates": dates, "counts": counts}

data = {"toit": toit, "stockz": stockz, "shop": shop, "job": job, "milan": milan}
js = "// Generated by prep_design_data.py from the projects' own data. See README.md.\nwindow.DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
open(OUT, "w", encoding="utf-8").write(js)
print(f"wrote {OUT}: {len(js) / 1024:.0f} KB; toit {len(json.dumps(toit)) / 1024:.0f} KB, {toit['counts']}, map {W:g} x {H:g}")
print("stockz windows", [(w["cutoff"], w["prophet"], w["naive"], len(w["days"])) for w in windows][:3], stockz["all"])
for k in ("casque", "souris"):
    hits = [(r["s"], r["p"], r["t"][:50]) for r in shop[k]["rows"] if r["hit"]]
    print(k, len(shop[k]["rows"]), hits)
