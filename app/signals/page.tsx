import { TrendingUp } from 'lucide-react'

export default function SignalsPage() {
  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="space-y-1.5">
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight" style={{ color: '#1d1d1f', letterSpacing: '-0.03em' }}>
          시그널
        </h1>
        <p className="text-sm font-semibold" style={{ color: '#ff9500' }}>
          Real-time Market Signals
        </p>
        <p className="text-xs sm:text-sm pt-1" style={{ color: '#6e6e73' }}>
          새로운 시그널 시스템을 준비하고 있습니다.
        </p>
      </div>

      {/* Placeholder */}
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
          <TrendingUp size={22} style={{ color: '#ff9500' }} />
        </div>
        <div className="space-y-1">
          <p className="text-base font-bold" style={{ color: '#1d1d1f' }}>곧 공개됩니다</p>
          <p className="text-xs max-w-md" style={{ color: '#6e6e73' }}>
            새로운 시그널 시스템을 준비하고 있습니다.
          </p>
        </div>
      </section>
    </div>
  )
}
