#!/usr/bin/env python3
"""
GCCI 일일 NAV 업데이트 (incremental)

매일 미국장 마감 후 실행 → 어제 NAV 기반으로 오늘 NAV 계산.
구성종목(weights)은 건드리지 않고 가격 변동만 누적.

cron 예시 (매일 22시):
  0 22 * * 1-5  cd /path/to/stockpulse && python3 scripts/update_nav_daily.py
"""

import sqlite3, os
from datetime import date, timedelta, datetime
import yfinance as yf
import pandas as pd

DB_PATH = os.path.join(os.path.dirname(__file__), '..', '.data', 'stockpulse.db')


def get_holdings():
    conn = sqlite3.connect(DB_PATH)
    rows = conn.execute('SELECT ticker, weight FROM index_a_holdings').fetchall()
    conn.close()
    return {t: w for t, w in rows}


def get_last_nav():
    conn = sqlite3.connect(DB_PATH)
    row = conn.execute(
        'SELECT date, nav, benchmark_nav FROM index_a_nav ORDER BY date DESC LIMIT 1'
    ).fetchone()
    conn.close()
    return row


def insert_nav(d, nav, bm):
    conn = sqlite3.connect(DB_PATH)
    conn.execute(
        'INSERT OR REPLACE INTO index_a_nav (date, nav, benchmark_nav) VALUES (?, ?, ?)',
        (d, float(nav), float(bm))
    )
    conn.commit()
    conn.close()


def main():
    holdings = get_holdings()
    if not holdings:
        print('❌ holdings 없음. scripts/build_index_a.py 먼저 실행')
        return 1

    last = get_last_nav()
    if not last:
        print('❌ 이전 NAV 없음. scripts/build_index_a.py로 초기 백필 필요')
        return 1

    last_date_str, last_nav, last_bm = last
    last_date = datetime.strptime(last_date_str, '%Y-%m-%d').date()
    today = date.today()

    if last_date >= today:
        print(f'✅ 이미 최신 ({last_date})')
        return 0

    print(f'이전 NAV: {last_date} → 오늘: {today}')
    print(f'구성종목: {list(holdings.keys())}')

    # 가격 가져오기 (마지막 날부터 오늘까지)
    tickers = list(holdings.keys()) + ['SPY']
    df = yf.download(
        tickers,
        start=last_date.strftime('%Y-%m-%d'),
        end=(today + timedelta(days=1)).strftime('%Y-%m-%d'),
        auto_adjust=True, progress=False,
    )['Close']

    if isinstance(df, pd.Series):
        df = df.to_frame()
    df = df.dropna(how='all').sort_index()

    if len(df) < 2:
        print(f'⚠️ 가격 데이터 부족 ({len(df)} 거래일). 휴장일일 수 있음')
        return 0

    # 일별 수익률 계산
    ret = df.pct_change().fillna(0)

    nav = last_nav
    bm = last_bm
    inserted = 0
    for idx, day_ret in ret.iterrows():
        d = idx.date()
        if d <= last_date:
            continue  # 앵커 일자는 스킵

        # 포트폴리오 일일 수익률 (보유 비중 가중)
        valid = [t for t in holdings if t in day_ret.index and not pd.isna(day_ret[t])]
        if not valid:
            continue
        w_sum = sum(holdings[t] for t in valid)
        port_ret = sum(float(day_ret[t]) * (holdings[t] / w_sum) for t in valid)
        bm_ret = float(day_ret['SPY']) if 'SPY' in day_ret.index and not pd.isna(day_ret['SPY']) else 0

        nav *= (1 + port_ret)
        bm  *= (1 + bm_ret)

        insert_nav(d.strftime('%Y-%m-%d'), nav, bm)
        sign_p = '+' if port_ret >= 0 else ''
        sign_b = '+' if bm_ret >= 0 else ''
        print(f'  {d}: GCCI {nav:.2f} ({sign_p}{port_ret*100:.2f}%)  SPY {bm:.2f} ({sign_b}{bm_ret*100:.2f}%)')
        inserted += 1

    print(f'\n✅ {inserted}일 추가 완료')
    return 0


if __name__ == '__main__':
    import sys
    sys.exit(main())
