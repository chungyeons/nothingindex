import { TickerSocial } from '@/lib/types/social'
import { TickerMeta } from './tickers'

const USER_AGENT = 'stockpulse/1.0'

interface RawPost {
  title: string
  selftext: string
  score: number
  num_comments: number
  subreddit: string
}

// 서브레딧별 인기 포스트를 한 번에 가져옴 (종목별 개별 검색 X)
async function fetchHotPosts(subreddit: string, limit = 100): Promise<RawPost[]> {
  const url = `https://www.reddit.com/r/${subreddit}/hot.json?limit=${limit}`
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 300 },
    })
    if (!res.ok) return []
    const json = await res.json()
    return (json.data?.children ?? []).map((c: { data: RawPost }) => ({
      title: c.data.title ?? '',
      selftext: c.data.selftext ?? '',
      score: c.data.score ?? 0,
      num_comments: c.data.num_comments ?? 0,
      subreddit,
    }))
  } catch {
    return []
  }
}

function mentionsTicker(text: string, ticker: string): boolean {
  const upper = text.toUpperCase()
  return upper.includes(`$${ticker}`) || new RegExp(`\\b${ticker}\\b`).test(upper)
}

function scoreSentiment(posts: RawPost[]): number {
  if (posts.length === 0) return 50
  const positive = /bull|buy|calls|moon|🚀|long|gain|profit|beat|surge|pump|rally|up\b/i
  const negative = /bear|sell|puts|crash|short|loss|miss|dump|drop|down\b|bankrupt|warn/i
  let score = 0
  let total = 0
  for (const p of posts) {
    const text = p.title + ' ' + p.selftext
    const pos = positive.test(text) ? 1 : 0
    const neg = negative.test(text) ? -1 : 0
    const weight = Math.log10(Math.max(p.score, 1) + 1)
    score += (pos + neg) * weight
    total += weight
  }
  const normalized = total > 0 ? score / total : 0
  return Math.min(100, Math.max(0, Math.round(50 + normalized * 40)))
}

// 서브레딧 가중치
const SOURCES = [
  { sub: 'wallstreetbets', weight: 3 },
  { sub: 'stocks',         weight: 2 },
  { sub: 'investing',      weight: 1 },
  { sub: 'options',        weight: 2 },
]

export async function fetchAllSocialData(tickers: TickerMeta[]): Promise<TickerSocial[]> {
  // 서브레딧별 hot posts를 병렬로 한 번에 가져옴 (4번 요청으로 전체 처리)
  const allSubredditPosts = await Promise.all(
    SOURCES.map(({ sub }) => fetchHotPosts(sub, 100))
  )

  // 종목별 멘션 카운트 + 감성 분석
  return tickers.map((meta) => {
    let weightedMentions = 0
    const matchedPosts: RawPost[] = []

    allSubredditPosts.forEach((posts, i) => {
      const matched = posts.filter((p) =>
        mentionsTicker(p.title, meta.ticker) || mentionsTicker(p.selftext, meta.ticker)
      )
      weightedMentions += matched.length * SOURCES[i].weight
      matchedPosts.push(...matched)
    })

    const sentimentScore = scoreSentiment(matchedPosts)
    const trend = sentimentScore >= 60 ? 'UP' : sentimentScore <= 40 ? 'DOWN' : 'NEUTRAL'

    const topPosts = [...matchedPosts]
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((p) => ({
        title: p.title,
        upvotes: p.score,
        comments: p.num_comments,
      }))

    return {
      ticker: meta.ticker,
      company: meta.company,
      source: meta.source,
      redditMentions: weightedMentions,
      twitterMentions: 0,
      youtubeMentions: 0,
      totalMentions: weightedMentions,
      sentimentScore,
      trend,
      priceChange: meta.priceChange ?? 0,
      topPosts,
    }
  })
}
