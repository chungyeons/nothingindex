const INVESTORS = [
  { rank: 1,  name: 'Ken Griffin',           fund: 'Citadel',               strategy: '멀티스트래티지', stars: 2,  filing: true  },
  { rank: 2,  name: 'Israel Englander',       fund: 'Millennium Management', strategy: '멀티스트래티지', stars: 2,  filing: true  },
  { rank: 3,  name: 'Ray Dalio',              fund: 'Bridgewater Associates',strategy: '글로벌 매크로',  stars: 2,  filing: true  },
  { rank: 4,  name: 'Steve Cohen',            fund: 'Point72',               strategy: '멀티스트래티지', stars: 3,  filing: true  },
  { rank: 5,  name: 'Stanley Druckenmiller',  fund: 'Duquesne Family Office',strategy: '글로벌 매크로',  stars: 5,  filing: true  },
  { rank: 6,  name: 'David Tepper',           fund: 'Appaloosa Management',  strategy: '매크로 + 가치',  stars: 4,  filing: false },
  { rank: 7,  name: 'Bill Ackman',            fund: 'Pershing Square',       strategy: '행동주의 가치',  stars: 5,  filing: true  },
  { rank: 8,  name: 'Seth Klarman',           fund: 'Baupost Group',         strategy: '가치투자',       stars: 5,  filing: false },
  { rank: 9,  name: 'David Einhorn',          fund: 'Greenlight Capital',    strategy: '가치 + 숏',      stars: 4,  filing: true  },
  { rank: 10, name: 'Dan Loeb',               fund: 'Third Point',           strategy: '행동주의 가치',  stars: 4,  filing: true  },
]

function Stars({ count }: { count: number }) {
  return (
    <span className="tabular-nums" style={{ color: '#ff9500', letterSpacing: 1 }}>
      {'★'.repeat(count)}
      <span style={{ color: '#e5e5ea' }}>{'★'.repeat(5 - count)}</span>
    </span>
  )
}

export function InvestorTable() {
  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#ff9500' }}>
          월가 파워 랭킹
        </p>
        <h2 className="text-2xl font-bold tracking-tight" style={{ color: '#1d1d1f', letterSpacing: '-0.02em' }}>
          전설적 투자자 13F 추적 가치
        </h2>
        <p className="text-sm" style={{ color: '#6e6e73' }}>
          별이 많을수록 13F 공시가 실전 알파로 직결되는 투자자
        </p>
      </div>

      <div
        className="rounded-2xl overflow-hidden"
        style={{
          backgroundColor: '#ffffff',
          border: '1px solid rgba(60,60,67,0.1)',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        }}
      >
        {/* Header */}
        <div
          className="grid grid-cols-[1.75rem_1fr_auto] md:grid-cols-[2rem_1fr_1fr_1fr_auto] gap-x-2 md:gap-x-4 text-[10px] sm:text-xs font-semibold uppercase tracking-wider px-3 sm:px-5 py-3"
          style={{
            backgroundColor: '#f5f5f7',
            borderBottom: '1px solid rgba(60,60,67,0.08)',
            color: '#aeaeb2',
          }}
        >
          <span>#</span>
          <span>투자자</span>
          <span className="hidden md:inline">펀드</span>
          <span className="hidden md:inline">전략</span>
          <span className="text-right md:text-left">추적 가치</span>
        </div>

        {/* Rows */}
        {INVESTORS.map((inv, i) => (
          <div
            key={inv.rank}
            className="grid grid-cols-[1.75rem_1fr_auto] md:grid-cols-[2rem_1fr_1fr_1fr_auto] gap-x-2 md:gap-x-4 items-center px-3 sm:px-5 py-3 sm:py-3.5 transition-colors duration-150 hover:bg-[#f9f9fb]"
            style={{
              borderBottom: i < INVESTORS.length - 1 ? '1px solid rgba(60,60,67,0.06)' : 'none',
              opacity: inv.filing ? 1 : 0.45,
            }}
          >
            <span className="text-xs font-bold tabular-nums" style={{ color: '#c7c7cc' }}>
              {inv.rank}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-sm font-semibold" style={{ color: '#1d1d1f' }}>
                  {inv.name}
                </span>
                {!inv.filing && (
                  <span
                    className="px-1.5 py-0.5 rounded"
                    style={{ backgroundColor: 'rgba(120,120,128,0.12)', color: '#aeaeb2', fontSize: 10 }}
                  >
                    비공개
                  </span>
                )}
              </div>
              <p className="text-[11px] mt-0.5 md:hidden truncate" style={{ color: '#aeaeb2' }}>
                {inv.fund} · {inv.strategy}
              </p>
            </div>
            <span className="hidden md:inline text-xs" style={{ color: '#6e6e73' }}>
              {inv.fund}
            </span>
            <span
              className="hidden md:inline text-xs px-2 py-0.5 rounded-full w-fit"
              style={{ backgroundColor: '#f2f2f7', color: '#6e6e73' }}
            >
              {inv.strategy}
            </span>
            <Stars count={inv.stars} />
          </div>
        ))}
      </div>
    </section>
  )
}
