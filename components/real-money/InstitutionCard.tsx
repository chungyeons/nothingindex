import { RealMoneyHolding } from '@/lib/types/edgar'

const TYPE_STYLE: Record<string, { bg: string; text: string }> = {
  '연기금':    { bg: 'rgba(0,122,255,0.08)',   text: '#007aff' },
  '국부펀드':  { bg: 'rgba(52,199,89,0.1)',    text: '#1a8a35' },
  '보험·운용사':{ bg: 'rgba(255,149,0,0.1)',   text: '#c93400' },
}

export function InstitutionCard({ data }: { data: RealMoneyHolding }) {
  const { name, type, country, filingDate, totalValue, positions } = data
  const fmtDate = new Date(filingDate).toLocaleDateString('ko-KR', { year: 'numeric', month: 'short' })
  const style = TYPE_STYLE[type] ?? { bg: '#f2f2f7', text: '#6e6e73' }

  return (
    <div
      className="rounded-2xl flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5"
      style={{
        backgroundColor: '#ffffff',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.04)',
        border: '1px solid rgba(60,60,67,0.1)',
      }}
    >
      <div style={{ height: 3, backgroundColor: style.text, opacity: 0.7 }} />

      <div className="p-5 flex flex-col gap-3.5">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1.5">
            <p className="text-sm font-bold tracking-tight" style={{ color: '#1d1d1f' }}>{name}</p>
            <div className="flex items-center gap-2">
              <span
                className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ backgroundColor: style.bg, color: style.text }}
              >
                {type}
              </span>
              <span className="text-xs" style={{ color: '#aeaeb2' }}>{country}</span>
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="text-sm font-black tabular-nums" style={{ color: style.text }}>
              ${(totalValue / 1_000_000_000).toFixed(1)}B
            </p>
            <p className="text-xs" style={{ color: '#aeaeb2' }}>{fmtDate} 기준</p>
          </div>
        </div>

        {/* Holdings */}
        <div className="space-y-1.5">
          {positions.map((p, i) => {
            const pct = totalValue > 0 ? (p.value / totalValue) * 100 : 0
            return (
            <div
              key={p.cusip || i}
              className="flex items-center justify-between rounded-xl px-3 py-2"
              style={{ backgroundColor: '#f5f5f7' }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-xs font-bold w-4 shrink-0 tabular-nums text-right" style={{ color: '#c7c7cc' }}>
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <span className="text-xs font-bold" style={{ color: '#1d1d1f' }}>
                    {p.ticker ?? p.name.split(' ').slice(0, 2).join(' ')}
                  </span>
                  {p.ticker && (
                    <span className="ml-1.5 text-xs truncate" style={{ color: '#aeaeb2' }}>
                      {p.name.split(' ').slice(0, 3).join(' ')}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 ml-2">
                <span className="text-xs tabular-nums" style={{ color: '#aeaeb2' }}>
                  {pct.toFixed(1)}%
                </span>
                <span className="text-xs font-semibold tabular-nums" style={{ color: '#1a8a35' }}>
                  {p.value >= 1_000_000_000
                    ? `$${(p.value / 1_000_000_000).toFixed(1)}B`
                    : `$${(p.value / 1_000_000).toFixed(0)}M`}
                </span>
              </div>
            </div>
            )
          })}
        </div>

        <p className="text-xs" style={{ color: '#c7c7cc', borderTop: '1px solid rgba(60,60,67,0.08)', paddingTop: 10 }}>
          SEC EDGAR 13F-HR · 분기별 업데이트
        </p>
      </div>
    </div>
  )
}
