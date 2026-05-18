import { TickerSocial } from '@/lib/types/social'

const trendColor = { UP: '#1a8a35', DOWN: '#d70015', NEUTRAL: '#aeaeb2' }
const trendArrow = { UP: '↑', DOWN: '↓', NEUTRAL: '—' }

function SentimentBar({ score }: { score: number }) {
  const color = score >= 65 ? '#34c759' : score >= 45 ? '#ff9500' : '#ff3b30'
  return (
    <div className="w-full rounded-full overflow-hidden" style={{ height: 3, backgroundColor: '#e5e5ea' }}>
      <div
        className="h-full rounded-full"
        style={{ width: `${score}%`, backgroundColor: color, transition: 'width 0.6s cubic-bezier(0.4,0,0.2,1)' }}
      />
    </div>
  )
}

export function MentionCard({ data, rank }: { data: TickerSocial; rank: number }) {
  const { ticker, company, source, totalMentions, redditMentions, twitterMentions, sentimentScore, trend, priceChange, topPosts } = data
  const priceUp = priceChange >= 0

  return (
    <div
      className="rounded-2xl p-5 flex flex-col gap-4 transition-all duration-200 hover:-translate-y-0.5"
      style={{
        backgroundColor: '#ffffff',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.04)',
        border: '1px solid rgba(60,60,67,0.1)',
      }}
    >
      {/* Rank + Ticker */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="text-3xl font-black tabular-nums leading-none" style={{ color: 'rgba(60,60,67,0.12)' }}>
            {rank}
          </span>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-base" style={{ color: '#1d1d1f' }}>{ticker}</span>
              <span className="text-xs font-semibold" style={{ color: trendColor[trend] }}>
                {trendArrow[trend]}
              </span>
              <span
                className="text-xs font-semibold px-1.5 py-0.5 rounded-full"
                style={
                  source === 'SP500'
                    ? { backgroundColor: 'rgba(0,122,255,0.08)', color: '#007aff' }
                    : { backgroundColor: 'rgba(255,149,0,0.1)', color: '#c93400' }
                }
              >
                {source === 'SP500' ? 'S&P500' : '🔥 소셜'}
              </span>
            </div>
            <span className="text-xs" style={{ color: '#aeaeb2' }}>{company}</span>
          </div>
        </div>
        <div className="text-right">
          <p className="font-bold text-lg tabular-nums" style={{ color: '#1d1d1f' }}>
            {totalMentions >= 1000 ? `${(totalMentions / 1000).toFixed(1)}k` : totalMentions.toLocaleString()}
          </p>
          <p className="text-xs" style={{ color: '#aeaeb2' }}>mentions</p>
        </div>
      </div>

      {/* Source Breakdown */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: 'Reddit', value: redditMentions, color: '#c93400' },
          { label: 'X (Twitter)', value: twitterMentions, color: '#007aff' },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-xl px-3 py-2.5" style={{ backgroundColor: '#f5f5f7' }}>
            <p className="text-xs mb-1" style={{ color: '#aeaeb2' }}>{label}</p>
            <p className="text-sm font-semibold tabular-nums" style={{ color }}>
              {value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      {/* Sentiment */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-xs" style={{ color: '#aeaeb2' }}>감성 점수</span>
          <span
            className="text-xs font-semibold tabular-nums"
            style={{ color: sentimentScore >= 65 ? '#1a8a35' : sentimentScore >= 45 ? '#c93400' : '#d70015' }}
          >
            {sentimentScore}
          </span>
        </div>
        <SentimentBar score={sentimentScore} />
      </div>

      {/* Price Change */}
      <div className="flex items-center justify-between rounded-xl px-3 py-2" style={{ backgroundColor: '#f5f5f7' }}>
        <span className="text-xs" style={{ color: '#aeaeb2' }}>주가 변동</span>
        <span className="text-sm font-semibold tabular-nums" style={{ color: priceUp ? '#1a8a35' : '#d70015' }}>
          {priceUp ? '+' : ''}{priceChange.toFixed(2)}%
        </span>
      </div>

      {/* Top Posts */}
      {topPosts.length > 0 && (
        <div className="space-y-2 pt-3" style={{ borderTop: '1px solid rgba(60,60,67,0.1)' }}>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#aeaeb2' }}>
            인기 포스트
          </p>
          {topPosts.slice(0, 2).map((post, i) => (
            <div key={i} className="flex items-start justify-between gap-3">
              <p className="text-xs leading-relaxed line-clamp-1 flex-1" style={{ color: '#6e6e73' }}>
                {post.title}
              </p>
              <span className="text-xs shrink-0 tabular-nums" style={{ color: '#aeaeb2' }}>
                ↑{(post.upvotes / 1000).toFixed(1)}k
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
