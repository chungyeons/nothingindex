import { TrendingDown } from 'lucide-react'

export default function ValueIndexPage() {
  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="space-y-1.5">
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight" style={{ color: '#1d1d1f', letterSpacing: '-0.03em' }}>
          Buy the Deep Dip
        </h1>
        <p className="text-sm font-semibold" style={{ color: '#ff9500' }}>
          Contrarian Value Index
        </p>
        <p className="text-xs sm:text-sm pt-1" style={{ color: '#6e6e73' }}>
          큰 하락 구간에 진입하는 역발상 인덱스. (준비 중)
        </p>
      </div>

      {/* Placeholder card */}
      <section
        className="rounded-2xl p-10 flex flex-col items-center justify-center gap-3 text-center"
        style={{
          backgroundColor: '#ffffff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.04)',
          border: '1px solid rgba(60,60,67,0.1)',
          minHeight: 320,
        }}
      >
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center"
          style={{ backgroundColor: 'rgba(255,149,0,0.1)' }}
        >
          <TrendingDown size={22} style={{ color: '#ff9500' }} />
        </div>
        <div className="space-y-1">
          <p className="text-base font-bold" style={{ color: '#1d1d1f' }}>곧 공개됩니다</p>
          <p className="text-xs max-w-md" style={{ color: '#6e6e73' }}>
            펀더멘털 지표(P/E · P/B · FCF Yield) 와 모멘텀 역행 시그널을 결합한 가치 인덱스를 설계 중입니다.
          </p>
        </div>
      </section>
    </div>
  )
}
