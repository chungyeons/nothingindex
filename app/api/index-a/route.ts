import { getDb } from '@/lib/db'

export const dynamic = 'force-static'

export async function GET() {
  const db = getDb()

  const holdings = (db.prepare(
    'SELECT ticker, weight, holder_count, avg_weight, holders, updated_at FROM index_a_holdings ORDER BY weight DESC'
  ).all() as any[]).map((r) => ({
    ticker: r.ticker,
    weight: r.weight,
    holderCount: r.holder_count,
    avgWeight: r.avg_weight,
    holders: JSON.parse(r.holders),
    updatedAt: r.updated_at,
  }))

  const navRows = db.prepare(
    'SELECT date, nav, benchmark_nav FROM index_a_nav ORDER BY date ASC'
  ).all() as any[]

  const nav = navRows.map((r) => ({
    date: r.date,
    nav: r.nav,
    benchmarkNav: r.benchmark_nav,
  }))

  return Response.json({ holdings, nav })
}
