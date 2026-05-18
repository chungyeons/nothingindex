#!/usr/bin/env python3
"""NOTHING INDEX-A — 구성종목 저장 + 3개월 일별 NAV 백필"""

import sqlite3, json, os, time
from collections import defaultdict
from datetime import date, timedelta

import yfinance as yf
import pandas as pd

DB_PATH = os.path.join(os.path.dirname(__file__), '..', '.data', 'stockpulse.db')

TICKER_ALIAS = {'GOOG': 'GOOGL', 'BRK.A': 'BRK.B'}
def normalize(t): return TICKER_ALIAS.get(t, t)

EXCLUDE = {
    'SPY','IWM','EFA','EEM','QQQ','GLD','IVV','IWF','IWD','IJH','IJR',
    'IYR','HYG','IWB','XLF','XLE','XLK','XLV','XLI','XLP','IEFA',
    'DFAC','PSMB','BND','TLT','SHV','AGG','VTI','VOO','VEA','VWO',
}

def load_funds():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    funds = []
    cur.execute('SELECT fund, total_value, positions FROM edgar_snapshots')
    for name, tv, pos in cur.fetchall():
        funds.append(dict(name=name, total_value=tv, positions=json.loads(pos)))
    cur.execute('SELECT name, total_value, positions FROM real_money_snapshots')
    for name, tv, pos in cur.fetchall():
        funds.append(dict(name=name, total_value=tv, positions=json.loads(pos)))
    conn.close()
    seen = {}
    for f in funds:
        if f['name'] not in seen:
            seen[f['name']] = f
    return list(seen.values())

def build_a():
    funds = load_funds()
    count    = defaultdict(int)
    conv     = defaultdict(float)
    avg_w    = defaultdict(list)
    holders  = defaultdict(list)
    total_usd= defaultdict(float)

    for f in funds:
        tv = f['total_value']
        if tv <= 0: continue
        seen = set()
        for p in f['positions']:
            raw = p.get('ticker')
            if not raw or raw in EXCLUDE: continue
            t = normalize(raw)
            v = p.get('value', 0)
            w = v / tv
            if t not in seen:
                count[t] += 1
                holders[t].append(f['name'])
                seen.add(t)
            conv[t] += w
            avg_w[t].append(w)
            total_usd[t] += v

    MIN_HOLDERS = 6
    avg_map = {t: sum(ws)/len(ws) for t, ws in avg_w.items()}
    tickers = [t for t in count if count[t] >= MIN_HOLDERS]
    tickers = sorted(tickers, key=lambda t: (-count[t], -total_usd[t]))
    s = sum(count[t] for t in tickers)
    weights = {t: count[t]/s for t in tickers}
    return [
        dict(ticker=t, weight=weights[t], holder_count=count[t],
             avg_weight=avg_map.get(t, 0), holders=holders[t])
        for t in tickers
    ]

def save_holdings(holdings):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute('DELETE FROM index_a_holdings')
    now = int(time.time())
    for h in holdings:
        cur.execute("""
            INSERT INTO index_a_holdings
            (ticker, weight, holder_count, avg_weight, holders, updated_at)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (h['ticker'], h['weight'], h['holder_count'],
              h['avg_weight'], json.dumps(h['holders'], ensure_ascii=False), now))
    conn.commit()
    conn.close()
    print(f"  ✅ index_a_holdings: {len(holdings)}개")

def backfill_nav(holdings, start_date, end_date):
    """3개월 일별 NAV — base = 100"""
    tickers = [h['ticker'] for h in holdings]
    weights = {h['ticker']: h['weight'] for h in holdings}
    print(f"  가격 데이터 수집: {tickers}")
    df = yf.download(tickers + ['SPY'], start=start_date, end=end_date,
                     auto_adjust=True, progress=False)['Close']
    if isinstance(df, pd.Series):
        df = df.to_frame()
    df = df.dropna(how='all')
    print(f"  → {len(df)} 거래일")

    # 일별 수익률
    ret = df.pct_change().fillna(0)
    # 인덱스 일별 수익률 (가중)
    valid = [t for t in tickers if t in ret.columns]
    w_sum = sum(weights[t] for t in valid)
    port_ret = sum(ret[t] * (weights[t] / w_sum) for t in valid)
    # SPY 일별 수익률
    spy_ret = ret['SPY']

    # NAV (start = 100)
    nav     = (1 + port_ret).cumprod() * 100
    spy_nav = (1 + spy_ret).cumprod() * 100

    # base를 정확히 100으로 (첫날)
    nav.iloc[0]     = 100.0
    spy_nav.iloc[0] = 100.0

    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute('DELETE FROM index_a_nav')
    for d, v, s in zip(df.index, nav, spy_nav):
        cur.execute("""
            INSERT INTO index_a_nav (date, nav, benchmark_nav) VALUES (?, ?, ?)
        """, (d.strftime('%Y-%m-%d'), float(v), float(s)))
    conn.commit()
    conn.close()
    print(f"  ✅ index_a_nav: {len(df)}개 데이터 (NAV {nav.iloc[-1]:.2f} / SPY {spy_nav.iloc[-1]:.2f})")

def main():
    end = date.today()
    start = end - timedelta(days=91)
    print(f"기간: {start} → {end}")
    print("Index-A 구성중...")
    holdings = build_a()
    for h in holdings:
        print(f"    {h['ticker']:<6} 비중 {h['weight']*100:5.2f}%  {h['holder_count']}곳")
    save_holdings(holdings)
    backfill_nav(holdings, start.strftime('%Y-%m-%d'), end.strftime('%Y-%m-%d'))
    print("완료")

if __name__ == '__main__':
    main()
