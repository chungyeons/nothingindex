import { RealMoneyHolding } from './types/edgar'
import { fetchFund } from './edgar'
import { getDb } from './db'

const INSTITUTIONS = [
  { cik: '1067983', name: 'Berkshire Hathaway',  type: '보험·운용사', country: '🇺🇸 미국'   },
  { cik: '1137774', name: 'Prudential Financial', type: '보험·운용사', country: '🇺🇸 미국'   },
  { cik: '1767640', name: 'PIF',                  type: '국부펀드',    country: '🇸🇦 사우디'  },
  { cik: '1441689', name: 'KIC',                  type: '국부펀드',    country: '🇰🇷 한국'    },
  { cik: '1021944', name: 'Temasek',              type: '국부펀드',    country: '🇸🇬 싱가포르' },
  { cik: '0937567', name: 'OTPP',                 type: '연기금',      country: '🇨🇦 캐나다'  },
  { cik: '1081019', name: 'CalSTRS',              type: '연기금',      country: '🇺🇸 미국'   },
]

const STALE_AFTER_SECONDS = 6 * 60 * 60

function dbGetAll(): RealMoneyHolding[] {
  const db = getDb()
  const cutoff = Math.floor(Date.now() / 1000) - STALE_AFTER_SECONDS
  const rows = db.prepare(
    'SELECT * FROM real_money_snapshots WHERE fetched_at > ? ORDER BY total_value DESC'
  ).all(cutoff) as any[]
  return rows.map((r) => ({
    cik: r.cik,
    name: r.name,
    type: r.type,
    country: r.country,
    filingDate: r.filing_date,
    totalValue: r.total_value,
    positions: JSON.parse(r.positions),
  }))
}

function dbSave(h: RealMoneyHolding) {
  const db = getDb()
  db.prepare(`
    INSERT INTO real_money_snapshots (cik, name, type, country, filing_date, total_value, positions, fetched_at)
    VALUES (@cik, @name, @type, @country, @filing_date, @total_value, @positions, @fetched_at)
    ON CONFLICT(cik) DO UPDATE SET
      name = excluded.name, type = excluded.type, country = excluded.country,
      filing_date = excluded.filing_date, total_value = excluded.total_value,
      positions = excluded.positions, fetched_at = excluded.fetched_at
  `).run({
    cik: h.cik, name: h.name, type: h.type, country: h.country,
    filing_date: h.filingDate, total_value: h.totalValue,
    positions: JSON.stringify(h.positions),
    fetched_at: Math.floor(Date.now() / 1000),
  })
}

export async function getRealMoneyHoldings(): Promise<RealMoneyHolding[]> {
  const cached = dbGetAll()
  const cachedCiks = new Set(cached.map((h) => h.cik))
  const missing = INSTITUTIONS.filter((i) => !cachedCiks.has(i.cik))

  if (missing.length === 0) return cached

  const fresh: RealMoneyHolding[] = [...cached]
  for (const inst of missing) {
    const result = await fetchFund({ name: inst.name, manager: inst.type, cik: inst.cik })
      ?? await fetchFund({ name: inst.name, manager: inst.type, cik: inst.cik })

    if (result) {
      const holding: RealMoneyHolding = {
        cik: inst.cik,
        name: inst.name,
        type: inst.type,
        country: inst.country,
        filingDate: result.filingDate,
        totalValue: result.totalValue,
        positions: result.positions,
      }
      dbSave(holding)
      fresh.push(holding)
    }
  }

  return fresh.sort((a, b) => b.totalValue - a.totalValue)
}
