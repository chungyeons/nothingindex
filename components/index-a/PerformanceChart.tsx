'use client'

import { useMemo, useState } from 'react'

interface NavPoint { date: string; nav: number; benchmarkNav: number }

export function PerformanceChart({ data }: { data: NavPoint[] }) {
  const [hover, setHover] = useState<number | null>(null)

  const { width, height, padding } = { width: 800, height: 320, padding: { l: 50, r: 70, t: 16, b: 32 } }

  const { xs, ysIdx, ysBm, yMin, yMax } = useMemo(() => {
    if (data.length === 0) return { xs: [], ysIdx: [], ysBm: [], yMin: 100, yMax: 100 }
    const allY = data.flatMap((d) => [d.nav, d.benchmarkNav])
    const yMin = Math.min(...allY) - 1
    const yMax = Math.max(...allY) + 1
    const xs = data.map((_, i) => padding.l + (i / Math.max(data.length - 1, 1)) * (width - padding.l - padding.r))
    const yScale = (v: number) => padding.t + (1 - (v - yMin) / (yMax - yMin)) * (height - padding.t - padding.b)
    return {
      xs,
      ysIdx: data.map((d) => yScale(d.nav)),
      ysBm:  data.map((d) => yScale(d.benchmarkNav)),
      yMin, yMax,
    }
  }, [data])

  if (data.length === 0) return null

  const pathIdx = xs.map((x, i) => `${i === 0 ? 'M' : 'L'} ${x} ${ysIdx[i]}`).join(' ')
  const pathBm  = xs.map((x, i) => `${i === 0 ? 'M' : 'L'} ${x} ${ysBm[i]}`).join(' ')
  const last = data[data.length - 1]
  const idxReturn = ((last.nav - 100) / 100) * 100
  const bmReturn  = ((last.benchmarkNav - 100) / 100) * 100
  const alpha = idxReturn - bmReturn

  // Y-axis ticks
  const tickCount = 5
  const ticks = Array.from({ length: tickCount }, (_, i) => {
    const v = yMin + (i / (tickCount - 1)) * (yMax - yMin)
    const y = padding.t + (1 - (v - yMin) / (yMax - yMin)) * (height - padding.t - padding.b)
    return { v, y }
  })

  // X-axis ticks (5 evenly spaced)
  const xTickCount = 5
  const xTicks = Array.from({ length: xTickCount }, (_, i) => {
    const idx = Math.round((i / (xTickCount - 1)) * (data.length - 1))
    return { idx, x: xs[idx], date: data[idx].date }
  })

  function onMouseMove(e: React.MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const svgX = ((e.clientX - rect.left) / rect.width) * width
    const idx = Math.round(((svgX - padding.l) / (width - padding.l - padding.r)) * (data.length - 1))
    if (idx >= 0 && idx < data.length) setHover(idx)
  }

  return (
    <div className="w-full">
      {/* Summary */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-4">
        <div className="space-y-1">
          <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-widest" style={{ color: '#aeaeb2' }}>
            3개월 누적 수익률
          </p>
          <p className="text-3xl sm:text-4xl font-black tabular-nums" style={{ color: idxReturn >= 0 ? '#1a8a35' : '#d70015' }}>
            {idxReturn >= 0 ? '+' : ''}{idxReturn.toFixed(2)}%
          </p>
        </div>
        <div className="sm:text-right space-y-0.5">
          <p className="text-xs" style={{ color: '#aeaeb2' }}>vs S&P 500 (SPY) {bmReturn >= 0 ? '+' : ''}{bmReturn.toFixed(2)}%</p>
          <p className="text-sm font-bold tabular-nums" style={{ color: alpha >= 0 ? '#007aff' : '#ff9500' }}>
            Alpha {alpha >= 0 ? '+' : ''}{alpha.toFixed(2)}%p
          </p>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        style={{ height: 'auto' }}
        onMouseMove={onMouseMove}
        onMouseLeave={() => setHover(null)}
      >
        {/* y grid */}
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={padding.l} x2={width - padding.r} y1={t.y} y2={t.y} stroke="rgba(60,60,67,0.1)" strokeDasharray="3 3" />
            <text x={padding.l - 8} y={t.y + 4} fontSize="10" fill="#aeaeb2" textAnchor="end">{t.v.toFixed(0)}</text>
          </g>
        ))}

        {/* x ticks */}
        {xTicks.map((t, i) => (
          <text key={i} x={t.x} y={height - 12} fontSize="10" fill="#aeaeb2" textAnchor="middle">
            {t.date.slice(5)}
          </text>
        ))}

        {/* benchmark */}
        <path d={pathBm}  fill="none" stroke="#ff9500" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.8" />
        {/* index */}
        <path d={pathIdx} fill="none" stroke="#007aff" strokeWidth="2.2" />

        {/* hover */}
        {hover !== null && (
          <g>
            <line x1={xs[hover]} x2={xs[hover]} y1={padding.t} y2={height - padding.b}
                  stroke="rgba(0,0,0,0.15)" strokeWidth="1" />
            <circle cx={xs[hover]} cy={ysIdx[hover]} r="4" fill="#007aff" stroke="#fff" strokeWidth="2" />
            <circle cx={xs[hover]} cy={ysBm[hover]}  r="4" fill="#ff9500" stroke="#fff" strokeWidth="2" />
          </g>
        )}

        {/* last value labels */}
        <text x={xs[xs.length - 1] + 6} y={ysIdx[ysIdx.length - 1] + 4}
              fontSize="11" fontWeight="700" fill="#007aff">
          {idxReturn >= 0 ? '+' : ''}{idxReturn.toFixed(1)}%
        </text>
        <text x={xs[xs.length - 1] + 6} y={ysBm[ysBm.length - 1] + 4}
              fontSize="11" fontWeight="700" fill="#ff9500">
          {bmReturn >= 0 ? '+' : ''}{bmReturn.toFixed(1)}%
        </text>
      </svg>

      {/* tooltip box */}
      {hover !== null && (
        <div className="mt-2 flex gap-4 text-xs" style={{ color: '#6e6e73' }}>
          <span><strong style={{ color: '#1d1d1f' }}>{data[hover].date}</strong></span>
          <span>지수 <strong style={{ color: '#007aff' }}>{data[hover].nav.toFixed(2)}</strong></span>
          <span>SPY <strong style={{ color: '#ff9500' }}>{data[hover].benchmarkNav.toFixed(2)}</strong></span>
        </div>
      )}

      <div className="flex items-center gap-4 mt-3 text-xs" style={{ color: '#6e6e73' }}>
        <span className="flex items-center gap-1.5">
          <span style={{ width: 14, height: 2, backgroundColor: '#007aff', display: 'inline-block' }} />
          GCCI
        </span>
        <span className="flex items-center gap-1.5">
          <span style={{ width: 14, height: 2, backgroundColor: '#ff9500', display: 'inline-block', borderTop: '2px dashed #ff9500' }} />
          S&P 500 (SPY)
        </span>
      </div>
    </div>
  )
}
