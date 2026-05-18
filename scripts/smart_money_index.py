#!/usr/bin/env python3
"""NOTHING INDEX — Smart Money Composite Index v1"""

import sqlite3, json, sys, os
from collections import defaultdict
from datetime import datetime, timedelta, date

import yfinance as yf

DB_PATH = os.path.join(os.path.dirname(__file__), '..', '.data', 'stockpulse.db')

# ── 동일 종목 다른 클래스 통합 ────────────────────────────────────────
TICKER_ALIAS = {
    'GOOG': 'GOOGL',   # Alphabet A/C → GOOGL로 통일
    'BRK.A': 'BRK.B',
}

def normalize(ticker):
    return TICKER_ALIAS.get(ticker, ticker)

# ── ETF / 현금성 제외 목록 ─────────────────────────────────────────────
EXCLUDE = {
    'SPY','IWM','EFA','EEM','QQQ','GLD','IVV','IWF','IWD','IJH','IJR',
    'IYR','HYG','IWB','XLF','XLE','XLK','XLV','XLI','XLP','IEFA','DFAC',
    'PSMB','BND','TLT','SHV','SCHO','AGG','VTI','VOO','VEA','VWO',
}

# ── 1. 데이터 로드 ────────────────────────────────────────────────────
def load_funds():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    funds = []

    cur.execute('SELECT fund, manager, total_value, filing_date, positions FROM edgar_snapshots')
    for name, manager, total_value, filing_date, pos_json in cur.fetchall():
        funds.append(dict(name=name, label=manager, total_value=total_value,
                          filing_date=filing_date, positions=json.loads(pos_json)))

    cur.execute('SELECT name, type, total_value, filing_date, positions FROM real_money_snapshots')
    for name, inst_type, total_value, filing_date, pos_json in cur.fetchall():
        funds.append(dict(name=name, label=inst_type, total_value=total_value,
                          filing_date=filing_date, positions=json.loads(pos_json)))

    conn.close()

    # Berkshire 중복 제거 — real_money 버전 유지 (총계 더 정확)
    seen = {}
    deduped = []
    for f in funds:
        key = f['name']
        if key not in seen:
            seen[key] = f
            deduped.append(f)
        else:
            # 더 최신 공시 우선
            if f['filing_date'] > seen[key]['filing_date']:
                idx = deduped.index(seen[key])
                deduped[idx] = f
                seen[key] = f
    return deduped

# ── 2. 포지션 집계 ────────────────────────────────────────────────────
def aggregate(funds):
    """티커별 집계: count, total_usd, weights"""
    count      = defaultdict(int)         # 보유 기관 수
    total_usd  = defaultdict(float)       # 전체 보유 금액
    conv_score = defaultdict(float)       # conviction score
    avg_weight = defaultdict(list)        # 각 기관별 비중 (리스트)
    holders    = defaultdict(list)        # 보유 기관명

    for fund in funds:
        tv = fund['total_value']
        if tv <= 0:
            continue
        seen_in_fund = set()
        for p in fund['positions']:
            raw = p.get('ticker')
            if not raw or raw in EXCLUDE:
                continue
            t = normalize(raw)
            v = p.get('value', 0)
            w = v / tv  # 포트폴리오 비중
            # 같은 기관에서 동일 종목(다른 클래스) 중복 카운트 방지
            if t not in seen_in_fund:
                count[t] += 1
                holders[t].append(fund['name'])
                seen_in_fund.add(t)
            total_usd[t]  += v
            conv_score[t] += w
            avg_weight[t].append(w)

    # 평균 비중
    avg_w = {t: sum(ws) / len(ws) for t, ws in avg_weight.items()}
    return count, total_usd, conv_score, avg_w, holders

# ── 3. 3가지 지수 산출 ────────────────────────────────────────────────
def build_indices(count, total_usd, conv_score, avg_w, holders, n=10):
    tickers = set(count.keys())

    # A. Consensus Index — 보유 기관 수
    consensus = sorted(tickers,
        key=lambda t: (-count[t], -total_usd[t]))[:n]
    c_sum = sum(count[t] for t in consensus)
    consensus_w = {t: count[t] / c_sum for t in consensus}

    # B. Conviction Index — 포트폴리오 비중 합
    conviction = sorted(tickers,
        key=lambda t: -conv_score[t])[:n]
    v_sum = sum(conv_score[t] for t in conviction)
    conviction_w = {t: conv_score[t] / v_sum for t in conviction}

    # C. Hybrid Index — 필터 후 conviction
    def hybrid_filter(min_count, min_avg_w):
        return [t for t in tickers
                if count[t] >= min_count and avg_w.get(t, 0) >= min_avg_w]

    hybrid_pool = hybrid_filter(3, 0.02)
    if len(hybrid_pool) < n:
        print(f"[Hybrid] 필터 완화: ≥3곳/≥2% → {len(hybrid_pool)}개. ≥2곳/≥1.5%로 재시도")
        hybrid_pool = hybrid_filter(2, 0.015)
    hybrid_pool = sorted(hybrid_pool, key=lambda t: -conv_score[t])[:n]
    h_sum = sum(conv_score[t] for t in hybrid_pool)
    hybrid_w = {t: conv_score[t] / h_sum for t in hybrid_pool}

    return (consensus, consensus_w), (conviction, conviction_w), (hybrid_pool, hybrid_w)

# ── 4. 가격 데이터 & 백테스트 ─────────────────────────────────────────
def get_close(ticker, start_date, end_date):
    df = yf.download(ticker, start=start_date, end=end_date,
                     auto_adjust=True, progress=False)
    if df.empty or len(df) < 2:
        return None
    # yfinance v0.2+ returns multi-level columns for single ticker
    close = df['Close']
    if hasattr(close, 'columns'):  # DataFrame → squeeze to Series
        close = close.squeeze()
    return float(close.iloc[-1]) / float(close.iloc[0]) - 1

def backtest(tickers, weights, start_date, end_date):
    returns = {}
    failed  = []
    for t in tickers:
        try:
            r = get_close(t, start_date, end_date)
            if r is None:
                failed.append(t)
            else:
                returns[t] = r
        except Exception:
            failed.append(t)

    if not returns:
        return None, failed, {}

    valid = list(returns.keys())
    w_sum = sum(weights[t] for t in valid)
    port_return = sum(returns[t] * weights[t] / w_sum for t in valid)
    return port_return, failed, returns

# ── 5. 벤치마크 (S&P500) ─────────────────────────────────────────────
def benchmark_return(start_date, end_date):
    r = get_close('SPY', start_date, end_date)
    return r

# ── 6. 리포트 생성 ────────────────────────────────────────────────────
def make_report(funds, count, total_usd, conv_score, avg_w, holders,
                A, B, C, bt_start, bt_end, spy_r):
    aw, bw, cw = A[1], B[1], C[1]
    at, bt_c, ct = A[0], B[0], C[0]

    # backtest
    a_ret, a_fail, a_rets = backtest(at, aw, bt_start, bt_end)
    b_ret, b_fail, b_rets = backtest(bt_c, bw, bt_start, bt_end)
    c_ret, c_fail, c_rets = backtest(ct, cw, bt_start, bt_end)

    def fmt_r(r):
        if r is None: return 'N/A'
        sign = '+' if r >= 0 else ''
        return f'{sign}{r*100:.2f}%'

    def ticker_row(t, w, rets, idx_holders):
        r = rets.get(t)
        r_str = fmt_r(r) if r is not None else '—'
        color = '🟢' if r and r > 0 else ('🔴' if r and r < 0 else '⚪')
        h = ', '.join(idx_holders[t][:3])
        extra = len(idx_holders[t]) - 3
        holder_str = h + (f' 외 {extra}곳' if extra > 0 else '')
        return (f'| {t:<8} | {w*100:>6.2f}% | {count[t]:>4}곳 '
                f'| {avg_w.get(t,0)*100:>5.2f}% | {color} {r_str:>8} '
                f'| {holder_str} |')

    lines = []
    now = datetime.now().strftime('%Y-%m-%d')
    lines += [
        '# NOTHING INDEX — Smart Money Composite Index',
        f'> 생성일: {now}  |  백테스트: {bt_start} → {bt_end}  |  Universe: {len(funds)}개 기관',
        '',
        '---',
        '',
        f'## 벤치마크 (S&P500 SPY): {fmt_r(spy_r)}',
        '',
        '---',
        '',
    ]

    for label, tickers, weights, rets, port_r, fails in [
        ('A. Consensus Index',  at,  aw,  a_rets, a_ret, a_fail),
        ('B. Conviction Index', bt_c, bw, b_rets, b_ret, b_fail),
        ('C. Hybrid Index',     ct,  cw,  c_rets, c_ret, c_fail),
    ]:
        alpha = (port_r - spy_r) if (port_r is not None and spy_r is not None) else None
        lines += [
            f'## {label}',
            f'**3개월 수익률: {fmt_r(port_r)}**  |  Alpha vs SPY: {fmt_r(alpha)}',
            '',
            '| 티커 | 비중 | 보유기관수 | 평균비중 | 수익률 | 보유 기관 |',
            '|------|------|-----------|---------|-------|----------|',
        ]
        for t in tickers:
            lines.append(ticker_row(t, weights[t], rets, holders))
        if fails:
            lines.append(f'> ⚠️ 가격 데이터 없음: {", ".join(fails)}')
        lines.append('')

    # 공통 보유 분석
    all_sets = [set(at), set(bt_c), set(ct)]
    triple = all_sets[0] & all_sets[1] & all_sets[2]
    double = (all_sets[0] & all_sets[1]) | (all_sets[1] & all_sets[2]) | (all_sets[0] & all_sets[2])
    double -= triple

    lines += [
        '---',
        '',
        '## 공통 보유 종목 (3개 지수 교집합)',
        '',
        '### 3개 지수 모두 포함',
        ', '.join(sorted(triple)) if triple else '없음',
        '',
        '### 2개 지수 포함',
        ', '.join(sorted(double)) if double else '없음',
        '',
    ]

    return '\n'.join(lines)

# ── 7. 구성종목 MD ───────────────────────────────────────────────────
def make_composition_md(funds, count, conv_score, avg_w, holders, A, B, C):
    at, aw = A
    bt, bw = B
    ct, cw = C
    now = datetime.now().strftime('%Y-%m-%d')

    lines = [
        '# NOTHING INDEX — 구성종목',
        f'> 기준일: {now}  |  Universe: {len(funds)}개 기관  |  GOOG/GOOGL 통합',
        '',
        '---',
        '',
    ]

    for label, tickers, weights in [
        ('A. Consensus Index  (보유 기관 수 기준)', at, aw),
        ('B. Conviction Index  (포트폴리오 비중 합 기준)', bt, bw),
        ('C. Hybrid Index  (≥3곳 & 평균비중≥2% 필터 후 Conviction 정렬)', ct, cw),
    ]:
        lines += [f'## {label}', '']
        lines += ['| 순위 | 티커 | 지수비중 | 보유기관수 | 평균포트비중 | 보유 기관 (상위3) |',
                  '|------|------|---------|-----------|------------|----------------|']
        for i, t in enumerate(tickers, 1):
            h = ', '.join(holders[t][:3])
            extra = len(holders[t]) - 3
            hstr = h + (f' 외 {extra}' if extra > 0 else '')
            lines.append(
                f'| {i} | **{t}** | {weights[t]*100:.2f}% '
                f'| {count[t]}곳 | {avg_w.get(t,0)*100:.2f}% | {hstr} |'
            )
        lines.append('')

    # 교집합
    all_sets = [set(at), set(bt), set(ct)]
    triple = all_sets[0] & all_sets[1] & all_sets[2]
    double = ((all_sets[0]&all_sets[1]) | (all_sets[1]&all_sets[2]) | (all_sets[0]&all_sets[2])) - triple

    lines += [
        '---', '',
        '## 교집합',
        '',
        f'**3개 지수 공통:** {", ".join(f"**{t}**" for t in sorted(triple)) or "없음"}',
        '',
        f'**2개 지수 공통:** {", ".join(sorted(double)) or "없음"}',
        '',
    ]

    return '\n'.join(lines)

# ── Main ─────────────────────────────────────────────────────────────
def main():
    print('DB 로드 중...')
    funds = load_funds()
    print(f'  → {len(funds)}개 기관 로드')

    count, total_usd, conv_score, avg_w, holders = aggregate(funds)
    print(f'  → {len(count)}개 고유 티커 (ETF 제외)')

    A, B, C = build_indices(count, total_usd, conv_score, avg_w, holders)
    print(f'  → A: {len(A[0])}개 / B: {len(B[0])}개 / C: {len(C[0])}개')

    # 백테스트 기간: 3개월
    end   = date.today()
    start = end - timedelta(days=91)
    bt_start = start.strftime('%Y-%m-%d')
    bt_end   = end.strftime('%Y-%m-%d')
    print(f'백테스트 기간: {bt_start} → {bt_end}')

    print('가격 데이터 수집 중...')
    spy_r = benchmark_return(bt_start, bt_end)

    report = make_report(funds, count, total_usd, conv_score, avg_w, holders,
                         A, B, C, bt_start, bt_end, spy_r)

    root = os.path.join(os.path.dirname(__file__), '..')

    # 전체 백테스트 리포트
    with open(os.path.join(root, 'SMART_MONEY_INDEX.md'), 'w', encoding='utf-8') as f:
        f.write(report)

    # 구성종목 MD
    comp = make_composition_md(funds, count, conv_score, avg_w, holders, A, B, C)
    comp_path = os.path.join(root, 'INDEX_COMPOSITION.md')
    with open(comp_path, 'w', encoding='utf-8') as f:
        f.write(comp)

    print(f'✅ 구성종목: {comp_path}')
    print(f'✅ 백테스트: {os.path.join(root, "SMART_MONEY_INDEX.md")}')

if __name__ == '__main__':
    main()
