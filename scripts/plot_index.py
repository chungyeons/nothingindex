#!/usr/bin/env python3
"""NOTHING INDEX — A vs C vs S&P500 누적 수익률 차트"""

import sqlite3, json, os
from collections import defaultdict
from datetime import date, timedelta

import yfinance as yf
import pandas as pd
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.ticker as mticker
from matplotlib.lines import Line2D

DB_PATH = os.path.join(os.path.dirname(__file__), '..', '.data', 'stockpulse.db')
OUT_PATH = os.path.join(os.path.dirname(__file__), '..', 'INDEX_CHART.png')

TICKER_ALIAS = {'GOOG': 'GOOGL', 'BRK.A': 'BRK.B'}
def normalize(t): return TICKER_ALIAS.get(t, t)

EXCLUDE = {
    'SPY','IWM','EFA','EEM','QQQ','GLD','IVV','IWF','IWD','IJH','IJR',
    'IYR','HYG','IWB','XLF','XLE','XLK','XLV','XLI','XLP','IEFA',
    'DFAC','PSMB','BND','TLT','SHV','AGG','VTI','VOO','VEA','VWO',
}

# ── 데이터 로드 ───────────────────────────────────────────────────────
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

def aggregate(funds):
    count = defaultdict(int)
    conv  = defaultdict(float)
    avg_w = defaultdict(list)
    for f in funds:
        tv = f['total_value']
        if tv <= 0: continue
        seen_in_fund = set()
        for p in f['positions']:
            raw = p.get('ticker')
            if not raw or raw in EXCLUDE: continue
            t = normalize(raw)
            w = p.get('value', 0) / tv
            if t not in seen_in_fund:
                count[t] += 1
                seen_in_fund.add(t)
            conv[t]  += w
            avg_w[t].append(w)
    return count, conv, {t: sum(ws)/len(ws) for t, ws in avg_w.items()}

def build_index_a(count, conv, n=10):
    tickers = sorted(count, key=lambda t: (-count[t], -conv[t]))[:n]
    s = sum(count[t] for t in tickers)
    return {t: count[t]/s for t in tickers}

def build_index_c(count, conv, avg_w, n=10):
    pool = [t for t in count if count[t] >= 3 and avg_w.get(t,0) >= 0.02]
    if len(pool) < n:
        pool = [t for t in count if count[t] >= 2 and avg_w.get(t,0) >= 0.015]
    pool = sorted(pool, key=lambda t: -conv[t])[:n]
    s = sum(conv[t] for t in pool)
    return {t: conv[t]/s for t in pool}

# ── 가격 데이터 ──────────────────────────────────────────────────────
def fetch_prices(tickers, start, end):
    df = yf.download(tickers, start=start, end=end,
                     auto_adjust=True, progress=False)['Close']
    if isinstance(df, pd.Series):
        df = df.to_frame(tickers[0])
    return df.dropna(how='all')

# ── 포트폴리오 누적 수익률 ────────────────────────────────────────────
def portfolio_cumret(prices, weights):
    valid = [t for t in weights if t in prices.columns]
    if not valid:
        return None
    w_sum = sum(weights[t] for t in valid)
    w = {t: weights[t]/w_sum for t in valid}

    # 일별 수익률 → 가중 합산 → 누적
    ret = prices[valid].pct_change().fillna(0)
    port_ret = sum(ret[t] * w[t] for t in valid)
    cumret = (1 + port_ret).cumprod() - 1
    return cumret

# ── 차트 ─────────────────────────────────────────────────────────────
def plot(a_cum, c_cum, spy_cum, start, end):
    fig, ax = plt.subplots(figsize=(12, 6))
    fig.patch.set_facecolor('#0f0f0f')
    ax.set_facecolor('#0f0f0f')

    # 그리드
    ax.yaxis.set_major_formatter(mticker.PercentFormatter(1.0, decimals=0))
    ax.grid(axis='y', color='#2a2a2a', linewidth=0.8, linestyle='--')
    ax.grid(axis='x', color='#2a2a2a', linewidth=0.5, linestyle=':')
    ax.axhline(0, color='#444', linewidth=0.8)

    # 선
    ax.plot(a_cum.index, a_cum.values,  color='#007aff', linewidth=2.2, label='A. Consensus Index')
    ax.plot(c_cum.index, c_cum.values,  color='#34c759', linewidth=2.2, label='C. Hybrid Index',   linestyle='--')
    ax.plot(spy_cum.index, spy_cum.values, color='#ff9500', linewidth=1.6, label='S&P 500 (SPY)',  linestyle=':')

    # 최종값 레이블
    for series, color, offset in [
        (a_cum,   '#007aff',  0.005),
        (c_cum,   '#34c759', -0.012),
        (spy_cum, '#ff9500',  0.005),
    ]:
        last_x = series.index[-1]
        last_y = series.iloc[-1]
        sign = '+' if last_y >= 0 else ''
        ax.annotate(f'{sign}{last_y*100:.2f}%',
                    xy=(last_x, last_y),
                    xytext=(8, 0), textcoords='offset points',
                    color=color, fontsize=10, fontweight='bold',
                    va='center')

    # 음영 — A와 SPY 사이 alpha
    ax.fill_between(a_cum.index, a_cum.values, spy_cum.reindex(a_cum.index).values,
                    where=(a_cum.values > spy_cum.reindex(a_cum.index).values),
                    alpha=0.08, color='#007aff', label='_nolegend_')
    ax.fill_between(a_cum.index, a_cum.values, spy_cum.reindex(a_cum.index).values,
                    where=(a_cum.values < spy_cum.reindex(a_cum.index).values),
                    alpha=0.08, color='#ff3b30', label='_nolegend_')

    # 타이틀
    ax.set_title('NOTHING INDEX  |  Smart Money Composite (A, C) vs S&P 500',
                 color='#ffffff', fontsize=14, fontweight='bold', pad=16)
    ax.set_xlabel(f'{start}  →  {end}', color='#888', fontsize=10)
    ax.tick_params(colors='#888', labelsize=9)
    for spine in ax.spines.values():
        spine.set_color('#333')

    # 범례
    legend = ax.legend(facecolor='#1c1c1e', edgecolor='#333',
                       labelcolor='white', fontsize=10, loc='upper left')

    plt.tight_layout()
    plt.savefig(OUT_PATH, dpi=160, bbox_inches='tight', facecolor='#0f0f0f')
    plt.close()
    print(f'✅ 차트 저장: {OUT_PATH}')

# ── Main ─────────────────────────────────────────────────────────────
def main():
    end   = date.today().strftime('%Y-%m-%d')
    start = (date.today() - timedelta(days=91)).strftime('%Y-%m-%d')

    funds = load_funds()
    count, conv, avg_w = aggregate(funds)

    w_a = build_index_a(count, conv)
    w_c = build_index_c(count, conv, avg_w)

    all_tickers = list(set(list(w_a.keys()) + list(w_c.keys()) + ['SPY']))
    print(f'가격 데이터 수집: {sorted(all_tickers)}')

    prices = fetch_prices(all_tickers, start, end)
    print(f'  → {len(prices)} 거래일')

    a_cum   = portfolio_cumret(prices, w_a)
    c_cum   = portfolio_cumret(prices, w_c)
    spy_cum = portfolio_cumret(prices, {'SPY': 1.0})

    plot(a_cum, c_cum, spy_cum, start, end)

if __name__ == '__main__':
    main()
