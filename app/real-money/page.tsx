'use client'

import { useEffect, useState } from 'react'
import { RealMoneyHolding } from '@/lib/types/edgar'
import { InstitutionCard } from '@/components/real-money/InstitutionCard'

const TYPE_ORDER = ['연기금', '국부펀드', '보험·운용사']

export default function RealMoneyPage() {
  const [data, setData] = useState<RealMoneyHolding[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('ALL')

  useEffect(() => {
    fetch('/api/real-money')
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false))
  }, [])

  const filtered = filter === 'ALL' ? data : data.filter((d) => d.type === filter)

  const counts: Record<string, number> = {}
  for (const d of data) counts[d.type] = (counts[d.type] ?? 0) + 1

  const totalAum = data.reduce((s, d) => s + d.totalValue, 0)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-1.5">
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight" style={{ color: '#1d1d1f', letterSpacing: '-0.03em' }}>
          리얼머니
        </h1>
        <p className="text-sm font-semibold" style={{ color: '#34c759' }}>
          Pension · Sovereign Wealth · Insurance
        </p>
        <p className="text-xs sm:text-sm pt-1" style={{ color: '#6e6e73' }}>
          CalSTRS · KIC · OTPP · Temasek · PIF — SEC 13F 공시 기반 실제 운용 포지션
        </p>
      </div>

      {/* Stats */}
      {!loading && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: '기관 수',     value: `${data.length}개`,                    color: '#1d1d1f' },
            { label: '연기금',      value: `${counts['연기금'] ?? 0}곳`,          color: '#007aff' },
            { label: '총 운용 규모', value: `$${(totalAum / 1e12).toFixed(1)}T`, color: '#34c759' },
          ].map(({ label, value, color }) => (
            <div
              key={label}
              className="rounded-2xl px-4 py-3 text-center"
              style={{ backgroundColor: '#ffffff', border: '1px solid rgba(60,60,67,0.1)', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
            >
              <p className="text-2xl font-black tabular-nums" style={{ color }}>{value}</p>
              <p className="text-xs mt-0.5" style={{ color: '#aeaeb2' }}>{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filter */}
      <div className="flex items-center gap-1 p-1 rounded-xl w-fit" style={{ backgroundColor: 'rgba(120,120,128,0.1)' }}>
        {['ALL', ...TYPE_ORDER].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200"
            style={
              filter === f
                ? { backgroundColor: '#ffffff', color: '#1d1d1f', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid rgba(60,60,67,0.15)' }
                : { color: '#aeaeb2', border: '1px solid transparent' }
            }
          >
            {f === 'ALL' ? '전체' : f}
            {f !== 'ALL' && !loading && counts[f] ? (
              <span className="ml-1" style={{ opacity: 0.55 }}>{counts[f]}</span>
            ) : null}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-72 rounded-2xl animate-pulse" style={{ backgroundColor: '#e5e5ea' }} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((inst) => (
            <InstitutionCard key={inst.cik} data={inst} />
          ))}
        </div>
      )}
    </div>
  )
}
