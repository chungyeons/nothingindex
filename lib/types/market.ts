export type Severity = 'HIGH' | 'MED' | 'LOW'
export type StockSource = 'SP500' | 'SOCIAL'

export interface OptionsSignal {
  id: string
  ticker: string
  strike: number
  expiry: string
  type: 'CALL' | 'PUT'
  volume: number
  openInterest: number
  premium: number
  severity: Severity
  description: string
  timestamp: string
}

export interface InsiderTransaction {
  id: string
  ticker: string
  name: string
  title: string
  transactionType: 'BUY' | 'SELL'
  shares: number
  value: number
  price: number
  date: string
  severity: Severity
}

export interface SmartMoneySignal {
  ticker: string
  company: string
  source: StockSource
  overallSeverity: Severity
  signals: string[]
  optionsFlow: OptionsSignal[]
  insiderTrades: InsiderTransaction[]
  priceChange: number
}
