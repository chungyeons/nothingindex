'use client'

import { useEffect, useState } from 'react'
import { PerformanceChart } from '@/components/index-a/PerformanceChart'

interface Holding {
  ticker: string
  weight: number
  holderCount: number
  avgWeight: number
  holders: string[]
  updatedAt: number
}
interface NavPoint { date: string; nav: number; benchmarkNav: number }
interface IndexData { holdings: Holding[]; nav: NavPoint[] }

export default function CompositeIndexPage() {
  const [data, setData] = useState<IndexData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/index-a')
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false))
  }, [])

  const lastUpdated = data?.holdings[0]
    ? new Date(data.holdings[0].updatedAt * 1000).toLocaleDateString('ko-KR')
    : null

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="space-y-1.5">
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight" style={{ color: '#1d1d1f', letterSpacing: '-0.03em' }}>
          GCCI
        </h1>
        <p className="text-sm font-semibold" style={{ color: '#007aff' }}>
          Gurus Consensus Composite Index
        </p>
        <p className="text-xs sm:text-sm pt-1" style={{ color: '#6e6e73' }}>
          16개 기관(헤지펀드 9 · 리얼머니 7)의 13F 공시를 집계해 6곳 이상이 공통 보유한 종목으로 구성. 보유 기관 수에 비례 가중.
        </p>
      </div>

      {/* Performance card */}
      <section
        className="rounded-2xl p-6"
        style={{
          backgroundColor: '#ffffff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.04)',
          border: '1px solid rgba(60,60,67,0.1)',
        }}
      >
        {loading || !data ? (
          <div className="h-96 rounded-xl animate-pulse" style={{ backgroundColor: '#f2f2f7' }} />
        ) : (
          <PerformanceChart data={data.nav} />
        )}
      </section>

      {/* Holdings table */}
      <section className="space-y-3">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight" style={{ color: '#1d1d1f' }}>
              구성종목
            </h2>
            {lastUpdated && (
              <p className="text-xs mt-1" style={{ color: '#aeaeb2' }}>업데이트: {lastUpdated}</p>
            )}
          </div>
        </div>

        <div
          className="rounded-2xl overflow-hidden"
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid rgba(60,60,67,0.1)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          }}
        >
          <div
            className="grid grid-cols-[2rem_1fr_5rem] md:grid-cols-[2rem_1fr_1fr_1fr_2fr] gap-x-2 md:gap-x-4 text-[10px] sm:text-xs font-semibold uppercase tracking-wider px-3 sm:px-5 py-3"
            style={{
              backgroundColor: '#f5f5f7',
              borderBottom: '1px solid rgba(60,60,67,0.08)',
              color: '#aeaeb2',
            }}
          >
            <span>#</span>
            <span>티커</span>
            <span className="text-right md:text-left">비중</span>
            <span className="hidden md:inline">보유 기관</span>
            <span className="hidden md:inline">보유처</span>
          </div>

          {loading || !data
            ? Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="h-14 animate-pulse" style={{ backgroundColor: '#f9f9fb', borderBottom: '1px solid rgba(60,60,67,0.06)' }} />
              ))
            : data.holdings.map((h, i) => {
                const topHolders = h.holders.slice(0, 3).join(' · ')
                const extra = h.holders.length - 3
                return (
                  <div
                    key={h.ticker}
                    className="grid grid-cols-[2rem_1fr_5rem] md:grid-cols-[2rem_1fr_1fr_1fr_2fr] gap-x-2 md:gap-x-4 items-center px-3 sm:px-5 py-3 sm:py-3.5"
                    style={{
                      borderBottom: i < data.holdings.length - 1 ? '1px solid rgba(60,60,67,0.06)' : 'none',
                    }}
                  >
                    <span className="text-xs font-bold tabular-nums" style={{ color: '#c7c7cc' }}>{i + 1}</span>
                    <div className="min-w-0">
                      <span className="text-sm font-bold" style={{ color: '#1d1d1f' }}>{h.ticker}</span>
                      <p className="text-[10px] mt-0.5 md:hidden truncate" style={{ color: '#aeaeb2' }}>
                        {h.holderCount}곳 · 평균 {(h.avgWeight * 100).toFixed(1)}%
                      </p>
                    </div>
                    <span className="text-sm font-semibold tabular-nums text-right md:text-left" style={{ color: '#007aff' }}>
                      {(h.weight * 100).toFixed(2)}%
                    </span>
                    <span className="hidden md:inline text-sm tabular-nums" style={{ color: '#1d1d1f' }}>
                      {h.holderCount}곳
                      <span className="ml-1 text-xs" style={{ color: '#aeaeb2' }}>
                        (평균 {(h.avgWeight * 100).toFixed(1)}%)
                      </span>
                    </span>
                    <span className="hidden md:inline text-xs truncate" style={{ color: '#6e6e73' }} title={h.holders.join(', ')}>
                      {topHolders}{extra > 0 ? ` 외 ${extra}곳` : ''}
                    </span>
                  </div>
                )
              })}
        </div>
      </section>

      {/* Methodology */}
      <section className="pt-4" style={{ borderTop: '1px solid rgba(60,60,67,0.1)' }}>
        <a
          href="/gcci-methodology.pdf"
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-1.5 pt-4 text-xs font-semibold transition-colors duration-150 hover:opacity-70"
          style={{ color: '#007aff' }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          GCCI 방법론 문서 (PDF)
        </a>
      </section>
    </div>
  )
}
