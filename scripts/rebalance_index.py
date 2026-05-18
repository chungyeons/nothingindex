#!/usr/bin/env python3
"""
GCCI 분기 리밸런스 — 구성종목 재산출

분기말 + 45일이 지난 후 실행 (예: 6/1, 9/1, 12/1, 3/1).
- 사전: Next.js dev 서버에서 /api/edgar, /api/real-money 호출해 DB의
  edgar_snapshots, real_money_snapshots 테이블을 최신 13F로 갱신해 둘 것
- 본 스크립트는 그 DB를 읽어 index_a_holdings만 재산출.
- NAV는 건드리지 않음 → 다음 update_nav_daily 실행 시 새 가중치 적용

리밸런스 날짜 가이드:
  Q1 (3/31 마감) → 6/1 이후
  Q2 (6/30 마감) → 9/1 이후
  Q3 (9/30 마감) → 12/1 이후
  Q4 (12/31 마감) → 3/1 이후
"""

import sqlite3, json, os, time
from collections import defaultdict
from datetime import date

DB_PATH = os.path.join(os.path.dirname(__file__), '..', '.data', 'stockpulse.db')

TICKER_ALIAS = {'GOOG': 'GOOGL', 'BRK.A': 'BRK.B'}
def normalize(t): return TICKER_ALIAS.get(t, t)

EXCLUDE = {
    'SPY','IWM','EFA','EEM','QQQ','GLD','IVV','IWF','IWD','IJH','IJR',
    'IYR','HYG','IWB','XLF','XLE','XLK','XLV','XLI','XLP','IEFA',
    'DFAC','PSMB','BND','TLT','SHV','AGG','VTI','VOO','VEA','VWO',
}

MIN_HOLDERS = 6


def load_funds():
    conn = sqlite3.connect(DB_PATH)
    funds = []
    for fund, tv, pos in conn.execute('SELECT fund, total_value, positions FROM edgar_snapshots'):
        funds.append((fund, tv, json.loads(pos)))
    for name, tv, pos in conn.execute('SELECT name, total_value, positions FROM real_money_snapshots'):
        funds.append((name, tv, json.loads(pos)))
    conn.close()
    # 동일 이름 dedupe (Berkshire 등)
    seen = {}
    for f in funds:
        if f[0] not in seen:
            seen[f[0]] = f
    return list(seen.values())


def build_holdings(funds):
    count, conv_score, total_usd, avg_w_list, holders = (
        defaultdict(int), defaultdict(float), defaultdict(float),
        defaultdict(list), defaultdict(list),
    )

    for name, tv, positions in funds:
        if tv <= 0: continue
        seen = set()
        for p in positions:
            raw = p.get('ticker')
            if not raw or raw in EXCLUDE: continue
            t = normalize(raw)
            v = p.get('value', 0)
            w = v / tv
            if t not in seen:
                count[t] += 1
                holders[t].append(name)
                seen.add(t)
            conv_score[t]  += w
            total_usd[t]   += v
            avg_w_list[t].append(w)

    avg_w = {t: sum(ws)/len(ws) for t, ws in avg_w_list.items()}
    qualified = [t for t in count if count[t] >= MIN_HOLDERS]
    qualified.sort(key=lambda t: (-count[t], -total_usd[t]))
    s = sum(count[t] for t in qualified)
    return [
        dict(ticker=t, weight=count[t]/s, holder_count=count[t],
             avg_weight=avg_w.get(t, 0), holders=holders[t])
        for t in qualified
    ]


def save_holdings(holdings):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute('DELETE FROM index_a_holdings')
    now = int(time.time())
    for h in holdings:
        cur.execute("""
            INSERT INTO index_a_holdings (ticker, weight, holder_count, avg_weight, holders, updated_at)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (h['ticker'], h['weight'], h['holder_count'],
              h['avg_weight'], json.dumps(h['holders'], ensure_ascii=False), now))
    conn.commit()
    conn.close()


def main():
    print(f'[{date.today()}] GCCI 리밸런스 시작')

    funds = load_funds()
    print(f'  Universe: {len(funds)}개 기관')
    if len(funds) < 10:
        print('  ⚠️ Universe < 10. edgar_snapshots / real_money_snapshots 새로고침 필요')

    holdings = build_holdings(funds)
    print(f'\n새 구성종목 ({len(holdings)}개):')
    for h in holdings:
        print(f'  {h["ticker"]:<8} 비중 {h["weight"]*100:5.2f}%  {h["holder_count"]}곳')

    save_holdings(holdings)
    print(f'\n✅ index_a_holdings 갱신 완료')
    print(f'   → NAV는 다음 update_nav_daily 실행 시 새 가중치로 계산됨')


if __name__ == '__main__':
    main()
