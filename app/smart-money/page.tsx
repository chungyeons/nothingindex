import { InvestorTable } from '@/components/smart-money/InvestorTable'
import { HedgeFundSection } from '@/components/smart-money/HedgeFundSection'

export default function SmartMoneyPage() {
  return (
    <div className="space-y-12">
      {/* Page Header */}
      <div className="space-y-1.5">
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight" style={{ color: '#1d1d1f', letterSpacing: '-0.03em' }}>
          헤지펀드
        </h1>
        <p className="text-sm font-semibold" style={{ color: '#007aff' }}>
          Hedge Fund 13F Holdings
        </p>
        <p className="text-xs sm:text-sm pt-1" style={{ color: '#6e6e73' }}>
          그리핀 · 애크먼 · 드러켄밀러 · 콜먼 — SEC 13F 공시 기준 실제 보유 종목
        </p>
      </div>

      <HedgeFundSection />

      <div style={{ borderTop: '1px solid rgba(60,60,67,0.1)', paddingTop: 40 }}>
        <InvestorTable />
      </div>
    </div>
  )
}
