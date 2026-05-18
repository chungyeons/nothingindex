import { HedgeFundHolding, HedgeFundPosition } from './types/edgar'
import { getDb } from './db'

const HEADERS = {
  'User-Agent': 'StockPulse nyeongssu@gmail.com',
  Accept: 'application/json, text/html, application/xml, text/xml, */*',
}

const FUNDS = [
  { name: 'Citadel',            manager: 'Ken Griffin',        cik: '1423053' },
  { name: 'Millennium Mgmt',    manager: 'Israel Englander',   cik: '1273087' },
  { name: 'Bridgewater',        manager: 'Ray Dalio',          cik: '1350694' },
  { name: 'Point72',            manager: 'Steve Cohen',        cik: '1603466' },
  { name: 'Duquesne Family',    manager: 'Stan Druckenmiller', cik: '1536411' },
  { name: 'Pershing Square',    manager: 'Bill Ackman',        cik: '1336528' },
  { name: 'Third Point',        manager: 'Dan Loeb',           cik: '1040273' },
  { name: 'Tiger Global',       manager: 'Chase Coleman',      cik: '1167483' },
  { name: 'Viking Global',      manager: 'Andreas Halvorsen',  cik: '1103804' },
]

// CUSIP → ticker (top S&P500 + popular names)
const CUSIP: Record<string, string> = {
  '037833100': 'AAPL',  '594918104': 'MSFT',  '023135106': 'AMZN',
  '67066G104': 'NVDA',  '02079K305': 'GOOGL', '02079K107': 'GOOG',
  '30303M102': 'META',  '88160R101': 'TSLA',  '532457108': 'LLY',
  '92826C839': 'V',     '46625H100': 'JPM',   '30231G102': 'XOM',
  '91324P102': 'UNH',   '57636Q104': 'MA',    '11135F101': 'AVGO',
  '478160104': 'JNJ',   '742718109': 'PG',    '22160K105': 'COST',
  '437076102': 'HD',    '191216100': 'KO',    '060505104': 'BAC',
  '931142103': 'WMT',   '68389X105': 'ORCL',  '166764100': 'CVX',
  '00287Y109': 'ABBV',  '589331107': 'MRK',   '007903107': 'AMD',
  '64110L106': 'NFLX',  '79466L302': 'CRM',   '38141G104': 'GS',
  '025816109': 'AXP',   '617446448': 'MS',    '254687106': 'DIS',
  '580135101': 'MCD',   '00724F101': 'ADBE',  '882184108': 'TXN',
  '747525103': 'QCOM',  '461202183': 'INTU',  'G1151C101': 'ACN',
  '084670702': 'BRK.B', '69608A108': 'PLTR',  '17275R102': 'CITI',
  '12504L109': 'BX',    '46090E103': 'QQQ',   '78378X107': 'S&P',
  '78462F103': 'SPY',
  // iShares Trust ETFs
  '464287655': 'IWM',   // Russell 2000
  '464287200': 'EFA',   // MSCI EAFE
  '464287226': 'IWF',   // Russell 1000 Growth
  '464287234': 'IWD',   // Russell 1000 Value
  '464287614': 'IJH',   // Core S&P Mid-Cap
  '464287622': 'IJR',   // Core S&P Small-Cap
  '464287812': 'IYR',   // US Real Estate
  '464288281': 'HYG',   // iBoxx High Yield
  '464287513': 'IWB',   // Russell 1000
  '464287481': 'IVV',   // Core S&P 500
  '464286400': 'EEM',   // iShares MSCI Emerging Markets
  // Invesco / SPDR ETFs
  '46432F842': 'QQQ',   // Invesco QQQ
  '46137V357': 'QQQ',   // Invesco Exchange-Traded Fund Trust (QQQ share class)
  '78463V107': 'GLD',   // SPDR Gold Trust
  '922908769': 'GLD',   // SPDR Gold (alt CUSIP)
  '81369Y605': 'XLP',   // Consumer Staples Select Sector SPDR
  '78468R630': 'XLF',   // Financial Select SPDR
  '78468R622': 'XLE',   // Energy Select SPDR
  '78468R614': 'XLK',   // Technology Select SPDR
  '78468R887': 'XLV',   // Health Care Select SPDR
  '78468R663': 'XLI',   // Industrial Select SPDR
  // Individual stocks
  '009158106': 'APD',   // Air Products & Chemicals
  '01626W101': 'ALIT',  // Alight Inc
  '03769M106': 'APO',   // Apollo Global Management
  '040413205': 'ANET',  // Arista Networks
  'N07059210': 'ASML',  // ASML Holding
  '10806X102': 'BBIO',  // BridgeBio Pharma
  '10922N103': 'BHF',   // Brighthouse Financial
  '20854L108': 'CEIX',  // CONSOL Energy
  'G25457105': 'CRDO',  // Credo Technology Group
  'G25508105': 'CRH',   // CRH plc
  '22266T109': 'CPNG',  // Coupang
  '34959J108': 'FTV',   // Fortive Corp
  '36828A101': 'GEV',   // GE Vernova
  '392709101': 'GRBK',  // Green Brick Partners
  '457669307': 'INSM',  // Insmed Inc
  '50155Q100': 'KD',    // Kyndryl Holdings
  '512807306': 'LRCX',  // Lam Research
  'G5509L101': 'LIVN',  // LivaNova
  '655844108': 'NSC',   // Norfolk Southern
  '632307104': 'NTRA',  // Natera Inc
  '69331C108': 'PCG',   // PG&E Corp
  '693475105': 'PNC',   // PNC Financial Services
  '808513105': 'SCHW',  // Charles Schwab
  '81141R100': 'SE',    // Sea Limited
  '88023U101': 'SNBR',  // Sleep Number (Somnigroup)
  '874039100': 'TSM',   // Taiwan Semiconductor
  '874054109': 'TTWO',  // Take-Two Interactive
  '878742204': 'TECK',  // Teck Resources
  '879433829': 'TDS',   // Telephone & Data Systems
  '88033G407': 'THC',   // Tenet Healthcare
  '88337F105': 'ODP',   // ODP Corp
  '881624209': 'TEVA',  // Teva Pharmaceutical
  '907818108': 'UNP',   // Union Pacific
  '980745103': 'WWD',   // Woodward Inc
  '615369105': 'MCO',   // Moody's
  '674599105': 'OXY',   // Occidental
  'H1467J104': 'CB',    // Chubb
  '500754106': 'KHC',   // Kraft Heinz
  '11271J107': 'BN',    // Brookfield Corp
  '90353T100': 'UBER',  // Uber
  '76131D103': 'QSR',   // Restaurant Brands
  '44267T102': 'HHH',   // Howard Hughes
  '43300A203': 'HLT',   // Hilton
  '812215200': 'SEG',   // Seaport
  '63888U108': 'NTRA',  // Natera
  '81727Y100': 'INSM',  // Insmed
  'P22717104': 'BWXT',  // BWX Technologies
  '74251V102': 'PCVX',  // Vaxcyte
  // Real money additional
  '285512109': 'EA',    // Electronic Arts
  '549498202': 'LCID',  // Lucid Group
  '62548M209': 'CLRV',  // Claritev (formerly MultiPlan)
  '02008G110': 'ALUR',  // Allurion Technologies
  '36168Q104': 'GFL',   // GFL Environmental
  '464288513': 'IEFA',  // iShares Core MSCI EAFE
  '14040H105': 'COF',   // Capital One Financial
  'G29183103': 'ETN',   // Eaton Corp
  '773903109': 'ROK',   // Rockwell Automation
  '14448C104': 'CARR',  // Carrier Global
  '778296103': 'ROST',  // Ross Stores
  '09290D101': 'BLK',   // BlackRock Inc
  '45104G104': 'IBN',   // ICICI Bank ADR
  '883556102': 'TMO',   // Thermo Fisher Scientific
  '25434V401': 'DFAC',  // Dimensional US Core Equity 2 ETF
  '69344A834': 'PSMB',  // PGIM Short Duration Multi-Sector Bond ETF
}

// Company name fragments → ticker (fallback)
const NAME_MAP: [string, string][] = [
  ['APPLE', 'AAPL'], ['MICROSOFT', 'MSFT'], ['AMAZON', 'AMZN'],
  ['NVIDIA', 'NVDA'], ['ALPHABET', 'GOOGL'], ['META PLATFORMS', 'META'],
  ['TESLA', 'TSLA'], ['ELI LILLY', 'LLY'], ['JPMORGAN', 'JPM'],
  ['EXXON', 'XOM'], ['UNITEDHEALTH', 'UNH'], ['MASTERCARD', 'MA'],
  ['BROADCOM', 'AVGO'], ['JOHNSON & JOHNSON', 'JNJ'], ['PROCTER', 'PG'],
  ['COSTCO', 'COST'], ['HOME DEPOT', 'HD'], ['COCA-COLA', 'KO'],
  ['COCA COLA', 'KO'], ['BANK OF AMERICA', 'BAC'], ['WALMART', 'WMT'],
  ['ORACLE', 'ORCL'], ['CHEVRON', 'CVX'], ['ABBVIE', 'ABBV'],
  ['MERCK', 'MRK'], ['ADVANCED MICRO', 'AMD'], ['NETFLIX', 'NFLX'],
  ['SALESFORCE', 'CRM'], ['GOLDMAN SACHS', 'GS'], ['AMERICAN EXPRESS', 'AXP'],
  ['MORGAN STANLEY', 'MS'], ['WALT DISNEY', 'DIS'], ['MCDONALDS', 'MCD'],
  ['ADOBE', 'ADBE'], ['TEXAS INSTRUMENTS', 'TXN'], ['QUALCOMM', 'QCOM'],
  ['INTUIT', 'INTU'], ['ACCENTURE', 'ACN'], ['PALANTIR', 'PLTR'],
  ['BERKSHIRE', 'BRK.B'], ['BLACKSTONE', 'BX'], ['VISA INC', 'V'],
  ['SPDR S&P 500', 'SPY'], ['INVESCO QQQ', 'QQQ'], ['SPDR GOLD', 'GLD'],
  ['GREEN BRICK', 'GRBK'], ['CONSOL ENERGY', 'CEIX'], ['BRIGHTHOUSE', 'BHF'],
  ['PG&E', 'PCG'], ['TAIWAN SEMI', 'TSM'], ['PNC FINANCIAL', 'PNC'],
  ['BLACKROCK', 'BLK'], ['THERMO FISHER', 'TMO'], ['CAPITAL ONE', 'COF'],
  ['EATON CORP', 'ETN'], ['ROCKWELL AUTO', 'ROK'], ['CARRIER GLOBAL', 'CARR'],
  ['ROSS STORES', 'ROST'], ['GFL ENVIRON', 'GFL'], ['ICICI BANK', 'IBN'],
  ['ELECTRONIC ARTS', 'EA'], ['LUCID GROUP', 'LCID'], ['ALLURION', 'ALUR'],
  ['CLARITEV', 'CLRV'],
]

function ticker(cusip: string, name: string): string | null {
  if (CUSIP[cusip]) return CUSIP[cusip]
  const up = name.toUpperCase()
  for (const [frag, t] of NAME_MAP) if (up.includes(frag)) return t
  return null
}

function decodeXmlEntities(s: string): string {
  return s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&apos;/g, "'").replace(/&quot;/g, '"')
}

function parseXml(xml: string): HedgeFundPosition[] {
  const out: HedgeFundPosition[] = []
  const blockRe = /<(?:\w+:)?infoTable>([\s\S]*?)<\/(?:\w+:)?infoTable>/gi
  let m: RegExpExecArray | null
  while ((m = blockRe.exec(xml))) {
    const b = m[1]
    const name  = decodeXmlEntities(b.match(/<(?:\w+:)?nameOfIssuer>(.*?)<\/(?:\w+:)?nameOfIssuer>/i)?.[1]?.trim() ?? '')
    const cusip = b.match(/<(?:\w+:)?cusip>(.*?)<\/(?:\w+:)?cusip>/i)?.[1]?.trim() ?? ''
    const val   = parseInt(b.match(/<(?:\w+:)?value>(.*?)<\/(?:\w+:)?value>/i)?.[1] ?? '0', 10)
    const shs   = parseInt(b.match(/<(?:\w+:)?sshPrnamt>(.*?)<\/(?:\w+:)?sshPrnamt>/i)?.[1] ?? '0', 10)
    if (!name || val === 0) continue
    out.push({ name, ticker: ticker(cusip, name), cusip, value: val, shares: shs })
  }
  // Detect if values are in thousands or dollars
  // SEC spec: report in thousands, but some filers (e.g., Berkshire) report in dollars
  // Heuristic: if max value > 1,000,000 → dollars; else multiply by 1000
  const maxVal = out.reduce((m, p) => Math.max(m, p.value), 0)
  if (maxVal <= 1_000_000) {
    for (const p of out) p.value *= 1000
  }

  // Aggregate duplicate CUSIPs (multiple sub-managers per issuer)
  const map = new Map<string, HedgeFundPosition>()
  for (const p of out) {
    const key = p.cusip || p.name
    const existing = map.get(key)
    if (existing) {
      existing.value  += p.value
      existing.shares += p.shares
    } else {
      map.set(key, { ...p })
    }
  }
  return [...map.values()].sort((a, b) => b.value - a.value)
}

async function fetchWithTimeout(url: string, opts: RequestInit, ms = 15000): Promise<Response> {
  const ctrl = new AbortController()
  const id = setTimeout(() => ctrl.abort(), ms)
  try {
    return await fetch(url, { ...opts, signal: ctrl.signal })
  } finally {
    clearTimeout(id)
  }
}

export type FundEntry = { name: string; manager: string; cik: string }

export async function fetchFund(fund: FundEntry): Promise<HedgeFundHolding | null> {
  try {
    const padded = fund.cik.padStart(10, '0')

    // 1. Submissions JSON
    const subRes = await fetchWithTimeout(
      `https://data.sec.gov/submissions/CIK${padded}.json`,
      { headers: HEADERS },
    )
    if (!subRes.ok) return null
    const sub = await subRes.json()

    // 2. Latest 13F-HR
    const forms: string[]      = sub.filings.recent.form
    const accs: string[]       = sub.filings.recent.accessionNumber
    const dates: string[]      = sub.filings.recent.filingDate
    const idx = forms.findIndex((f) => f === '13F-HR')
    if (idx === -1) return null

    const acc         = accs[idx]
    const filingDate  = dates[idx]
    const accFmt      = acc.replace(/-/g, '')
    const cikNum: string = sub.cik

    // 3. Filing index HTML → find info table XML filename
    const idxRes = await fetchWithTimeout(
      `https://www.sec.gov/Archives/edgar/data/${cikNum}/${accFmt}/`,
      { headers: HEADERS },
    )
    if (!idxRes.ok) return null
    const html = await idxRes.text()

    // Collect all XML hrefs; exclude primary_doc (cover page)
    const allXml = [...html.matchAll(/href="([^"]+\.xml)"/gi)]
      .map((m) => m[1])
      .filter((h) => !h.toLowerCase().includes('primary_doc'))

    // Prefer named info-table files; fall back to first candidate
    let xmlHref: string | null =
      allXml.find((h) => /infotable|informationTable|InfoTable/i.test(h)) ??
      allXml[0] ??
      null

    // Label-based fallback
    if (!xmlHref) {
      const hit =
        html.match(/INFORMATION\s+TABLE[\s\S]{0,400}?href="([^"]+\.xml)"/i) ??
        html.match(/href="([^"]+\.xml)"[\s\S]{0,400}?INFORMATION\s+TABLE/i)
      if (hit) xmlHref = hit[1]
    }

    if (!xmlHref) return null

    const xmlUrl = xmlHref.startsWith('http')
      ? xmlHref
      : xmlHref.startsWith('/')
      ? `https://www.sec.gov${xmlHref}`
      : `https://www.sec.gov/Archives/edgar/data/${cikNum}/${accFmt}/${xmlHref}`

    // 4. Fetch and parse XML
    const xmlRes = await fetchWithTimeout(
      xmlUrl,
      { headers: HEADERS },
    )
    if (!xmlRes.ok) return null
    const xml = await xmlRes.text()

    const positions  = parseXml(xml)
    const totalValue = positions.reduce((s, p) => s + p.value, 0)

    return {
      fund: fund.name,
      manager: fund.manager,
      cik: fund.cik,
      filingDate,
      totalValue,
      positions: positions.slice(0, 10),
    }
  } catch (e) {
    console.error(`[edgar] ${fund.name}:`, e)
    return null
  }
}

const STALE_AFTER_SECONDS = 6 * 60 * 60  // 6 hours

function dbGetAll(): HedgeFundHolding[] {
  const db = getDb()
  const cutoff = Math.floor(Date.now() / 1000) - STALE_AFTER_SECONDS
  const rows = db.prepare(
    'SELECT * FROM edgar_snapshots WHERE fetched_at > ? ORDER BY total_value DESC'
  ).all(cutoff) as any[]
  return rows.map((r) => ({
    fund: r.fund,
    manager: r.manager,
    cik: r.cik,
    filingDate: r.filing_date,
    totalValue: r.total_value,
    positions: JSON.parse(r.positions),
  }))
}

function dbSave(holding: HedgeFundHolding) {
  const db = getDb()
  db.prepare(`
    INSERT INTO edgar_snapshots (cik, fund, manager, filing_date, total_value, positions, fetched_at)
    VALUES (@cik, @fund, @manager, @filing_date, @total_value, @positions, @fetched_at)
    ON CONFLICT(cik) DO UPDATE SET
      fund = excluded.fund,
      manager = excluded.manager,
      filing_date = excluded.filing_date,
      total_value = excluded.total_value,
      positions = excluded.positions,
      fetched_at = excluded.fetched_at
  `).run({
    cik: holding.cik,
    fund: holding.fund,
    manager: holding.manager,
    filing_date: holding.filingDate,
    total_value: holding.totalValue,
    positions: JSON.stringify(holding.positions),
    fetched_at: Math.floor(Date.now() / 1000),
  })
}

export async function getAllHoldings(): Promise<HedgeFundHolding[]> {
  // Return from DB if fresh
  const cached = dbGetAll()
  const cachedCiks = new Set(cached.map((h) => h.cik))
  const missing = FUNDS.filter((f) => !cachedCiks.has(f.cik))

  if (missing.length === 0) return cached

  // Fetch missing funds from EDGAR and persist
  const fresh: HedgeFundHolding[] = [...cached]
  for (const fund of missing) {
    const result = await fetchFund(fund) ?? await fetchFund(fund)
    if (result) {
      dbSave(result)
      fresh.push(result)
    }
  }
  return fresh.sort((a, b) => b.totalValue - a.totalValue)
}
