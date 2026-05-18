import { getDb } from '@/lib/db'

export const dynamic = 'force-static'

export async function GET() {
  const db = getDb()

  // ticker → 보유 기관명 목록
  const tickerMap: Record<string, string[]> = {}

  const hedgeRows = db.prepare('SELECT fund, positions FROM edgar_snapshots').all() as any[]
  for (const row of hedgeRows) {
    const positions = JSON.parse(row.positions)
    for (const p of positions) {
      if (p.ticker) {
        if (!tickerMap[p.ticker]) tickerMap[p.ticker] = []
        tickerMap[p.ticker].push(row.fund)
      }
    }
  }

  const realRows = db.prepare('SELECT name, positions FROM real_money_snapshots').all() as any[]
  for (const row of realRows) {
    const positions = JSON.parse(row.positions)
    for (const p of positions) {
      if (p.ticker) {
        if (!tickerMap[p.ticker]) tickerMap[p.ticker] = []
        tickerMap[p.ticker].push(row.name)
      }
    }
  }

  return Response.json(tickerMap)
}
