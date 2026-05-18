'use client'

import { useEffect, useState } from 'react'
import { HedgeFundHolding } from '@/lib/types/edgar'
import { HedgeFundCard } from './HedgeFundCard'

export function HedgeFundSection() {
  const [data, setData] = useState<HedgeFundHolding[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/edgar')
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section className="space-y-5">

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-72 rounded-2xl animate-pulse" style={{ backgroundColor: '#e5e5ea' }} />
          ))}
        </div>
      ) : data.length === 0 ? (
        <div
          className="flex items-center gap-3 rounded-2xl px-5 py-4"
          style={{ backgroundColor: 'rgba(120,120,128,0.08)', border: '1px solid rgba(60,60,67,0.1)' }}
        >
          <p className="text-sm" style={{ color: '#aeaeb2' }}>
            SEC EDGAR에서 데이터를 가져오는 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {data.map((fund) => (
            <HedgeFundCard key={fund.cik} data={fund} />
          ))}
        </div>
      )}
    </section>
  )
}
