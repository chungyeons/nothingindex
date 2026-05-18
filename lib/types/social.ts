export type StockSource = 'SP500' | 'SOCIAL'

export interface RedditPost {
  title: string
  upvotes: number
  comments: number
}

export interface TickerSocial {
  ticker: string
  company: string
  source: StockSource
  redditMentions: number
  twitterMentions: number
  youtubeMentions: number
  totalMentions: number
  sentimentScore: number
  trend: 'UP' | 'DOWN' | 'NEUTRAL'
  topPosts: RedditPost[]
  priceChange: number
}
