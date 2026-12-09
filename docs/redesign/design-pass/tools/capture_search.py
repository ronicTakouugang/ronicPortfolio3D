"""Capture the raw records ShopWise's five scrapers return for some queries, before any ranking.

usage: python capture_search.py <server_dir> <out_dir> <query> [<query> ...]
Writes <out_dir>/<slug>.json: {"query", "captured_at", "per_source": {name: {"n", "seconds", "error"}}, "records": [...]}
"""
import json
import re
import sys
import time
import unicodedata
from concurrent.futures import ThreadPoolExecutor, wait
from datetime import datetime, timezone
from pathlib import Path

server_dir, out_dir, *queries = sys.argv[1:]
sys.path.insert(0, server_dir)

from scrapers.amazon_scraper import scrape_amazon  # noqa: E402
from scrapers.auchan_scraper import scrape_auchan  # noqa: E402
from scrapers.glotelho_scraper import scrape_glotelho  # noqa: E402
from scrapers.leclerc_scraper import scrape_leclerc  # noqa: E402
from scrapers.materielnet_scraper import scrape_materielnet  # noqa: E402

SCRAPERS = {
    "Amazon": scrape_amazon,
    "Glotelho": scrape_glotelho,
    "Materiel.net": scrape_materielnet,
    "Leclerc": scrape_leclerc,
    "Auchan": scrape_auchan,
}
TIMEOUT = 45


def slug(q):
    q = unicodedata.normalize("NFD", q).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", q.lower()).strip("-")


def timed(fn, q):
    t = time.perf_counter()
    try:
        return fn(q) or [], time.perf_counter() - t, None
    except Exception as e:  # keep going, record the error
        return [], time.perf_counter() - t, repr(e)


Path(out_dir).mkdir(parents=True, exist_ok=True)
for q in queries:
    ex = ThreadPoolExecutor(max_workers=5)
    futs = {ex.submit(timed, fn, q): name for name, fn in SCRAPERS.items()}
    done, not_done = wait(futs, timeout=TIMEOUT)
    per_source, records = {}, []
    for f, name in futs.items():
        if f in done:
            recs, secs, err = f.result()
            per_source[name] = {"n": len(recs), "seconds": round(secs, 1), "error": err}
            for r in recs:
                r = dict(r)
                r.setdefault("source", name)
                records.append(r)
        else:
            per_source[name] = {"n": 0, "seconds": None, "error": f"no answer in {TIMEOUT}s"}
    ex.shutdown(wait=False, cancel_futures=True)
    out = {
        "query": q,
        "captured_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "per_source": per_source,
        "records": records,
    }
    path = Path(out_dir) / f"{slug(q)}.json"
    path.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(q, "->", len(records), "records", json.dumps(per_source, ensure_ascii=False))
