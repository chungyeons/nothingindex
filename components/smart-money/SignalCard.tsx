import { SmartMoneySignal } from '@/lib/types/market'
import { SeverityBadge } from './SeverityBadge'
import { Building2 } from 'lucide-react'

const severityTopBar: Record<string, string> = {
  HIGH: '#ff3b30',
  MED:  '#ff9500',
  LOW:  'transparent',
}

export function SignalCard({ data, institutions }: { data: SmartMoneySignal; institutions?: string[] }) {
  const { ticker, company, source, overallSeverity, signals, optionsFlow, insiderTrades } = data

  return (
    <div
      className="rounded-2xl flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5"
      style={{
        backgroundColor: '#ffffff',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.04)',
        border: '1px solid rgba(60,60,67,0.1)',
      }}
    >
      <div style={{ height: 3, backgroundColor: severityTopBar[overallSeverity] }} />

      <div className="p-5 flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-lg font-bold tracking-tight" style={{ color: '#1d1d1f' }}>
                {ticker}
              </span>
              <SeverityBadge severity={overallSeverity} />
              <span
                className="text-xs font-semibold px-2 py-0.5 rounded-full"
                style={
                  source === 'SP500'
                    ? { backgroundColor: 'rgba(0,122,255,0.08)', color: '#007aff' }
                    : { backgroundColor: 'rgba(255,149,0,0.1)', color: '#c93400' }
                }
              >
                {source === 'SP500' ? 'S&P500' : '🔥 소셜'}
              </span>
              {institutions && institutions.length > 0 && (
                <span
                  className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: 'rgba(0,122,255,0.08)', color: '#007aff' }}
                  title={institutions.join(', ')}
                >
                  <Building2 size={10} />
                  {institutions.length}곳 보유
                </span>
              )}
            </div>
            <span className="text-xs" style={{ color: '#aeaeb2' }}>{company}</span>
          </div>

        </div>

        {/* Signal Tags */}
        <div className="flex flex-wrap gap-1.5">
          {signals.map((s) => (
            <span
              key={s}
              className="text-xs px-2.5 py-1 rounded-full"
              style={{ backgroundColor: '#f2f2f7', color: '#6e6e73' }}
            >
              {s}
            </span>
          ))}
        </div>

        {/* Options Flow */}
        {optionsFlow.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#aeaeb2' }}>
              옵션 플로우
            </p>
            {optionsFlow.map((o) => (
              <div
                key={o.id}
                className="flex items-center justify-between rounded-xl px-3 py-2.5"
                style={{ backgroundColor: '#f5f5f7' }}
              >
                <div className="flex items-center gap-2.5 text-xs">
                  <span className="font-bold" style={{ color: o.type === 'CALL' ? '#1a8a35' : '#d70015' }}>
                    {o.type}
                  </span>
                  <span style={{ color: '#aeaeb2' }}>${o.strike} · {o.expiry.slice(5)}</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs">
                  <span style={{ color: '#6e6e73' }}>{o.volume.toLocaleString()} vol</span>
                  <span className="font-semibold" style={{ color: '#1d1d1f' }}>
                    ${(o.premium / 1_000_000).toFixed(1)}M
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Insider Trades */}
        {insiderTrades.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#aeaeb2' }}>
              내부자 거래
            </p>
            {insiderTrades.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between rounded-xl px-3 py-2.5"
                style={{ backgroundColor: '#f5f5f7' }}
              >
                <div className="text-xs">
                  <span style={{ color: '#1d1d1f' }}>{t.name}</span>
                  <span className="ml-1.5" style={{ color: '#aeaeb2' }}>{t.title}</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold" style={{ color: t.transactionType === 'BUY' ? '#1a8a35' : '#d70015' }}>
                    {t.transactionType}
                  </span>
                  <span className="font-semibold" style={{ color: '#1d1d1f' }}>
                    ${(t.value / 1_000_000).toFixed(1)}M
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {optionsFlow[0] && (
          <p
            className="text-xs leading-relaxed"
            style={{ borderTop: '1px solid rgba(60,60,67,0.1)', color: '#aeaeb2', paddingTop: 12 }}
          >
            {optionsFlow[0].description}
          </p>
        )}
      </div>
    </div>
  )
}
