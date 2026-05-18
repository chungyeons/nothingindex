#!/usr/bin/env python3
"""DB의 holdings 이름을 ticker 기준 표준 이름으로 일괄 변경"""

import sqlite3, json, os

DB_PATH = os.path.join(os.path.dirname(__file__), '..', '.data', 'stockpulse.db')

# Ticker → 표준 이름
CANONICAL_NAMES = {
    # Mega-cap stocks
    'AAPL':  'Apple Inc.',
    'MSFT':  'Microsoft Corp.',
    'AMZN':  'Amazon.com Inc.',
    'NVDA':  'NVIDIA Corp.',
    'GOOGL': 'Alphabet Inc. (Class A)',
    'GOOG':  'Alphabet Inc. (Class C)',
    'META':  'Meta Platforms Inc.',
    'TSLA':  'Tesla Inc.',
    'AVGO':  'Broadcom Inc.',
    'TSM':   'Taiwan Semiconductor Mfg.',
    'BRK.B': 'Berkshire Hathaway Inc.',
    # Financials
    'V':     'Visa Inc.',
    'MA':    'Mastercard Inc.',
    'JPM':   'JPMorgan Chase & Co.',
    'BAC':   'Bank of America Corp.',
    'GS':    'Goldman Sachs Group Inc.',
    'MS':    'Morgan Stanley',
    'AXP':   'American Express Co.',
    'BLK':   'BlackRock Inc.',
    'BX':    'Blackstone Inc.',
    'SCHW':  'Charles Schwab Corp.',
    'COF':   'Capital One Financial Corp.',
    'PNC':   'PNC Financial Services Group',
    'CB':    'Chubb Limited',
    'MCO':   "Moody's Corp.",
    'APO':   'Apollo Global Management Inc.',
    'BN':    'Brookfield Corp.',
    'IBN':   'ICICI Bank Limited',
    # Healthcare / Pharma
    'LLY':   'Eli Lilly and Company',
    'JNJ':   'Johnson & Johnson',
    'UNH':   'UnitedHealth Group Inc.',
    'ABBV':  'AbbVie Inc.',
    'MRK':   'Merck & Co. Inc.',
    'TMO':   'Thermo Fisher Scientific Inc.',
    'THC':   'Tenet Healthcare Corp.',
    'NTRA':  'Natera Inc.',
    'INSM':  'Insmed Inc.',
    'BBIO':  'BridgeBio Pharma Inc.',
    'BHF':   'Brighthouse Financial Inc.',
    'TEVA':  'Teva Pharmaceutical Industries',
    'LIVN':  'LivaNova plc',
    # Tech / Software
    'ORCL':  'Oracle Corp.',
    'CRM':   'Salesforce Inc.',
    'ADBE':  'Adobe Inc.',
    'INTU':  'Intuit Inc.',
    'AMD':   'Advanced Micro Devices Inc.',
    'TXN':   'Texas Instruments Inc.',
    'QCOM':  'Qualcomm Inc.',
    'ASML':  'ASML Holding N.V.',
    'ANET':  'Arista Networks Inc.',
    'LRCX':  'Lam Research Corp.',
    'CRDO':  'Credo Technology Group',
    'ACN':   'Accenture plc',
    'PLTR':  'Palantir Technologies Inc.',
    'CPNG':  'Coupang Inc.',
    'SE':    'Sea Limited',
    'NFLX':  'Netflix Inc.',
    'TTWO':  'Take-Two Interactive Software',
    'EA':    'Electronic Arts Inc.',
    'UBER':  'Uber Technologies Inc.',
    'LCID':  'Lucid Group Inc.',
    'KD':    'Kyndryl Holdings Inc.',
    'CLRV':  'Claritev Corp.',
    'ALIT':  'Alight Inc.',
    'ALUR':  'Allurion Technologies Inc.',
    # Consumer
    'COST':  'Costco Wholesale Corp.',
    'HD':    'Home Depot Inc.',
    'WMT':   'Walmart Inc.',
    'PG':    'Procter & Gamble Co.',
    'KO':    'Coca-Cola Company',
    'MCD':   "McDonald's Corp.",
    'DIS':   'Walt Disney Co.',
    'KHC':   'Kraft Heinz Co.',
    'QSR':   'Restaurant Brands International',
    'HLT':   'Hilton Worldwide Holdings Inc.',
    'ROST':  'Ross Stores Inc.',
    'SNBR':  'Sleep Number Corp.',
    'ODP':   'ODP Corp.',
    'HHH':   'Howard Hughes Holdings Inc.',
    'SEG':   'Seaport Entertainment Group',
    # Energy / Materials
    'XOM':   'Exxon Mobil Corp.',
    'CVX':   'Chevron Corp.',
    'OXY':   'Occidental Petroleum Corp.',
    'CEIX':  'CONSOL Energy Inc.',
    'TECK':  'Teck Resources Limited',
    'APD':   'Air Products and Chemicals Inc.',
    'CRH':   'CRH plc',
    # Industrials / Utilities
    'GEV':   'GE Vernova Inc.',
    'CARR':  'Carrier Global Corp.',
    'ETN':   'Eaton Corp. plc',
    'ROK':   'Rockwell Automation Inc.',
    'FTV':   'Fortive Corp.',
    'UNP':   'Union Pacific Corp.',
    'NSC':   'Norfolk Southern Corp.',
    'BWXT':  'BWX Technologies Inc.',
    'WWD':   'Woodward Inc.',
    'GFL':   'GFL Environmental Inc.',
    'PCG':   'PG&E Corp.',
    'GRBK':  'Green Brick Partners Inc.',
    'TDS':   'Telephone and Data Systems Inc.',
    # ETFs
    'SPY':   'SPDR S&P 500 ETF Trust',
    'QQQ':   'Invesco QQQ Trust',
    'IWM':   'iShares Russell 2000 ETF',
    'IWF':   'iShares Russell 1000 Growth ETF',
    'IWD':   'iShares Russell 1000 Value ETF',
    'IWB':   'iShares Russell 1000 ETF',
    'IVV':   'iShares Core S&P 500 ETF',
    'IJH':   'iShares Core S&P Mid-Cap ETF',
    'IJR':   'iShares Core S&P Small-Cap ETF',
    'IYR':   'iShares U.S. Real Estate ETF',
    'EFA':   'iShares MSCI EAFE ETF',
    'EEM':   'iShares MSCI Emerging Markets ETF',
    'IEFA':  'iShares Core MSCI EAFE ETF',
    'HYG':   'iShares iBoxx High Yield Bond ETF',
    'GLD':   'SPDR Gold Trust',
    'XLF':   'Financial Select Sector SPDR',
    'XLE':   'Energy Select Sector SPDR',
    'XLK':   'Technology Select Sector SPDR',
    'XLV':   'Health Care Select Sector SPDR',
    'XLI':   'Industrial Select Sector SPDR',
    'XLP':   'Consumer Staples Select Sector SPDR',
    'DFAC':  'Dimensional US Core Equity 2 ETF',
    'PSMB':  'PGIM Short Duration Multi-Sector Bond ETF',
}


def main():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    total_updated = 0
    not_found = set()

    for table, id_col in [('edgar_snapshots', 'cik'), ('real_money_snapshots', 'cik')]:
        cur.execute(f'SELECT {id_col}, positions FROM {table}')
        rows = cur.fetchall()
        for cik, pos_json in rows:
            positions = json.loads(pos_json)
            changed = 0
            for p in positions:
                t = p.get('ticker')
                if not t:
                    continue
                canonical = CANONICAL_NAMES.get(t)
                if canonical and p.get('name') != canonical:
                    p['name'] = canonical
                    changed += 1
                elif not canonical:
                    not_found.add((t, p.get('name', '?')))
            if changed:
                cur.execute(f'UPDATE {table} SET positions=? WHERE {id_col}=?',
                            (json.dumps(positions, ensure_ascii=False), cik))
                total_updated += changed

    conn.commit()
    conn.close()

    print(f'✅ {total_updated}개 이름 표준화 완료')
    if not_found:
        print(f'\n⚠️ 사전에 없는 ticker ({len(not_found)}개):')
        for t, n in sorted(not_found):
            print(f'  {t:<8} ({n})')


if __name__ == '__main__':
    main()
