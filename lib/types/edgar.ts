export interface HedgeFundPosition {
  name: string
  ticker: string | null
  cusip: string
  value: number   // USD
  shares: number
}

export interface RealMoneyHolding {
  cik: string
  name: string
  type: string    // '연기금' | '국부펀드' | '보험·운용사'
  country: string
  filingDate: string
  totalValue: number
  positions: HedgeFundPosition[]
}

export interface HedgeFundHolding {
  fund: string
  manager: string
  cik: string
  filingDate: string
  totalValue: number
  positions: HedgeFundPosition[]
}
