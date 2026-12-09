"""
Same back-test as stockz bench/forecast_backtest.py (same data window, same Prophet settings, same
seed), but keeps every scored day instead of only the scores: for each cutoff, the forecast
(yhat and its 95% interval), the real close and the naive baseline. Also checks parity: the
per-cutoff MAPE recomputed here against bench/results/forecast-backtest.json.

usage: python stockz_series.py <forecast-backtest.json> <out.json> [--end 2026-12-03] [TICKER ...]
"""
import argparse
import json
import logging
from datetime import date, timedelta

import numpy as np
import pandas as pd
import yfinance as yf
from prophet import Prophet
from prophet.diagnostics import cross_validation

logging.getLogger("prophet").setLevel(logging.ERROR)
logging.getLogger("cmdstanpy").setLevel(logging.ERROR)

parser = argparse.ArgumentParser()
parser.add_argument("saved")
parser.add_argument("out")
parser.add_argument("tickers", nargs="*", default=["AAPL", "MSFT", "GOOGL", "AMZN", "TSLA"])
parser.add_argument("--end", default="2026-12-03")
args = parser.parse_args()

end = pd.Timestamp(date.fromisoformat(args.end) + timedelta(days=1))
start = end - pd.DateOffset(years=3)
np.random.seed(0)
saved = {t["ticker"]: t for t in json.load(open(args.saved, encoding="utf-8"))["tickers"]}


def closes(ticker):
    data = yf.download(ticker, start=start.strftime("%Y-%m-%d"), end=end.strftime("%Y-%m-%d"), progress=False)
    if isinstance(data.columns, pd.MultiIndex):
        data.columns = data.columns.get_level_values(0)
    df = data.reset_index()[["Date", "Close"]]
    df.columns = ["ds", "y"]
    if df["ds"].dt.tz is not None:
        df["ds"] = df["ds"].dt.tz_localize(None)
    return df


out = {"data_end": args.end, "run": date.today().isoformat(), "tickers": []}
for ticker in args.tickers:
    df = closes(ticker)
    model = Prophet(daily_seasonality=False, weekly_seasonality=True, yearly_seasonality=True, interval_width=0.95)
    model.fit(df)
    cv = cross_validation(model, initial="730 days", period="30 days", horizon="30 days", disable_tqdm=True)
    last_close = df.set_index("ds")["y"]
    cv["naive"] = cv["cutoff"].map(lambda c: last_close.loc[:c].iloc[-1])

    parity = []
    for c, g in cv.groupby("cutoff"):
        mine = float(((g["y"] - g["yhat"]).abs() / g["y"].abs()).mean() * 100)
        theirs = next((p["prophet_mape"] for p in saved[ticker]["per_cutoff"] if p["cutoff"] == f"{c:%Y-%m-%d}"), None)
        parity.append({"cutoff": f"{c:%Y-%m-%d}", "prophet_mape": round(mine, 2), "saved": theirs})
    worst = max(abs(p["prophet_mape"] - p["saved"]) for p in parity if p["saved"] is not None)
    print(f"{ticker}: {cv['cutoff'].nunique()} cutoffs, {len(cv)} points, largest gap to the saved MAPE {worst:.3f} pt", flush=True)

    out["tickers"].append({
        "ticker": ticker,
        "closes": [[f"{d:%Y-%m-%d}", round(float(y), 4)] for d, y in zip(df["ds"], df["y"])],
        "cv": [
            [f"{r.cutoff:%Y-%m-%d}", f"{r.ds:%Y-%m-%d}", round(float(r.y), 4), round(float(r.yhat), 4),
             round(float(r.yhat_lower), 4), round(float(r.yhat_upper), 4), round(float(r.naive), 4)]
            for r in cv.itertuples()
        ],
        "cv_columns": ["cutoff", "ds", "y", "yhat", "yhat_lower", "yhat_upper", "naive"],
        "parity": parity,
    })

json.dump(out, open(args.out, "w", encoding="utf-8"), indent=1)
print("wrote", args.out)
