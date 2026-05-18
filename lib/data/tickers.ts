export interface TickerMeta {
  ticker: string
  company: string
  source: 'SP500' | 'SOCIAL'
  priceChange?: number // 실제 API 연결 전 임시값
}

export const SP500_TICKERS: TickerMeta[] = [
  { ticker: 'AAPL',  company: 'Apple Inc.',              source: 'SP500' },
  { ticker: 'NVDA',  company: 'NVIDIA Corporation',      source: 'SP500' },
  { ticker: 'MSFT',  company: 'Microsoft Corp.',         source: 'SP500' },
  { ticker: 'AMZN',  company: 'Amazon.com Inc.',         source: 'SP500' },
  { ticker: 'GOOGL', company: 'Alphabet Inc.',           source: 'SP500' },
  { ticker: 'META',  company: 'Meta Platforms',          source: 'SP500' },
  { ticker: 'TSLA',  company: 'Tesla Inc.',              source: 'SP500' },
  { ticker: 'LLY',   company: 'Eli Lilly and Co.',       source: 'SP500' },
  { ticker: 'AVGO',  company: 'Broadcom Inc.',           source: 'SP500' },
  { ticker: 'JPM',   company: 'JPMorgan Chase',          source: 'SP500' },
  { ticker: 'V',     company: 'Visa Inc.',               source: 'SP500' },
  { ticker: 'XOM',   company: 'ExxonMobil Corp.',        source: 'SP500' },
  { ticker: 'UNH',   company: 'UnitedHealth Group',      source: 'SP500' },
  { ticker: 'COST',  company: 'Costco Wholesale',        source: 'SP500' },
  { ticker: 'MA',    company: 'Mastercard Inc.',         source: 'SP500' },
  { ticker: 'HD',    company: 'Home Depot Inc.',         source: 'SP500' },
  { ticker: 'PG',    company: 'Procter & Gamble',        source: 'SP500' },
  { ticker: 'JNJ',   company: 'Johnson & Johnson',       source: 'SP500' },
  { ticker: 'ABBV',  company: 'AbbVie Inc.',             source: 'SP500' },
  { ticker: 'NFLX',  company: 'Netflix Inc.',            source: 'SP500' },
  { ticker: 'BAC',   company: 'Bank of America',         source: 'SP500' },
  { ticker: 'CRM',   company: 'Salesforce Inc.',         source: 'SP500' },
  { ticker: 'WMT',   company: 'Walmart Inc.',            source: 'SP500' },
  { ticker: 'CVX',   company: 'Chevron Corp.',           source: 'SP500' },
  { ticker: 'KO',    company: 'Coca-Cola Co.',           source: 'SP500' },
  { ticker: 'MRK',   company: 'Merck & Co.',             source: 'SP500' },
  { ticker: 'AMD',   company: 'Advanced Micro Devices',  source: 'SP500' },
  { ticker: 'ACN',   company: 'Accenture plc',           source: 'SP500' },
  { ticker: 'ORCL',  company: 'Oracle Corp.',            source: 'SP500' },
  { ticker: 'PEP',   company: 'PepsiCo Inc.',            source: 'SP500' },
  { ticker: 'CSCO',  company: 'Cisco Systems',           source: 'SP500' },
  { ticker: 'ABT',   company: 'Abbott Laboratories',     source: 'SP500' },
  { ticker: 'DIS',   company: 'Walt Disney Co.',         source: 'SP500' },
  { ticker: 'MCD',   company: "McDonald's Corp.",        source: 'SP500' },
  { ticker: 'ADBE',  company: 'Adobe Inc.',              source: 'SP500' },
  { ticker: 'GE',    company: 'GE Aerospace',            source: 'SP500' },
  { ticker: 'CAT',   company: 'Caterpillar Inc.',        source: 'SP500' },
  { ticker: 'GS',    company: 'Goldman Sachs',           source: 'SP500' },
  { ticker: 'AXP',   company: 'American Express',        source: 'SP500' },
  { ticker: 'TXN',   company: 'Texas Instruments',       source: 'SP500' },
  { ticker: 'QCOM',  company: 'Qualcomm Inc.',           source: 'SP500' },
  { ticker: 'INTU',  company: 'Intuit Inc.',             source: 'SP500' },
  { ticker: 'MS',    company: 'Morgan Stanley',          source: 'SP500' },
  { ticker: 'RTX',   company: 'RTX Corporation',         source: 'SP500' },
  { ticker: 'LIN',   company: 'Linde plc',               source: 'SP500' },
  { ticker: 'TMO',   company: 'Thermo Fisher Scientific',source: 'SP500' },
  { ticker: 'WMT',   company: 'Walmart Inc.',            source: 'SP500' },
  { ticker: 'SPGI',  company: 'S&P Global',              source: 'SP500' },
  { ticker: 'BLK',   company: 'BlackRock Inc.',          source: 'SP500' },
  { ticker: 'ISRG',  company: 'Intuitive Surgical',      source: 'SP500' },
]

export const SOCIAL_TICKERS: TickerMeta[] = [
  { ticker: 'GME',   company: 'GameStop Corp.',          source: 'SOCIAL' },
  { ticker: 'AMC',   company: 'AMC Entertainment',       source: 'SOCIAL' },
  { ticker: 'PLTR',  company: 'Palantir Technologies',   source: 'SOCIAL' },
  { ticker: 'MSTR',  company: 'MicroStrategy Inc.',      source: 'SOCIAL' },
  { ticker: 'COIN',  company: 'Coinbase Global',         source: 'SOCIAL' },
  { ticker: 'RIVN',  company: 'Rivian Automotive',       source: 'SOCIAL' },
  { ticker: 'HOOD',  company: 'Robinhood Markets',       source: 'SOCIAL' },
  { ticker: 'MARA',  company: 'MARA Holdings',           source: 'SOCIAL' },
  { ticker: 'NIO',   company: 'NIO Inc.',                source: 'SOCIAL' },
  { ticker: 'SOFI',  company: 'SoFi Technologies',       source: 'SOCIAL' },
]

// WMT 중복 제거
const seen = new Set<string>()
export const ALL_TICKERS: TickerMeta[] = [...SP500_TICKERS, ...SOCIAL_TICKERS].filter((t) => {
  if (seen.has(t.ticker)) return false
  seen.add(t.ticker)
  return true
})
