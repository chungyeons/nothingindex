import { ArrowUpRight } from 'lucide-react'

interface BrandBannerProps {
  brand: 'mirae' | 'kb'
}

const CONFIG = {
  mirae: {
    bg:        'linear-gradient(135deg, #003D7A 0%, #0052A4 55%, #FF6600 100%)',
    fg:        '#ffffff',
    markBg:    '#ffffff',
    markFg:    '#003D7A',
    name:      '미래에셋자산운용',
    nameEn:    'MIRAE ASSET',
    tag:       '글로벌 ETF · 펀드 · 연금 · 해외주식',
    cta:       '바로가기',
    href:      'https://investments.miraeasset.com',
  },
  kb: {
    bg:        'linear-gradient(90deg, #FFB200 0%, #FFCC00 100%)',
    fg:        '#1a1a1a',
    markBg:    '#1a1a1a',
    markFg:    '#FFB200',
    name:      'KB증권',
    nameEn:    'KB SECURITIES',
    tag:       'M-able · 마음에 듭니다, 마이 데이터 투자',
    cta:       '계좌 개설',
    href:      'https://www.kbsec.com',
  },
} as const

export function BrandBanner({ brand }: BrandBannerProps) {
  const c = CONFIG[brand]

  return (
    <div className="px-3 sm:px-5 py-4 sm:py-6">
      <a
        href={c.href}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="relative block max-w-5xl mx-auto rounded-lg overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
        style={{
          background: c.bg,
          color: c.fg,
          boxShadow: '0 4px 16px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.06)',
        }}
        aria-label={`광고: ${c.name}`}
      >
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 sm:py-5">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            {/* 브랜드 마크 */}
            <div
              className="flex items-center justify-center rounded-md shrink-0 font-black"
              style={{
                width: 40, height: 40,
                backgroundColor: c.markBg,
                color: c.markFg,
                fontSize: brand === 'kb' ? 16 : 18,
                letterSpacing: brand === 'kb' ? '-0.04em' : 0,
              }}
            >
              {brand === 'kb' ? 'KB' : 'M'}
            </div>

            <div className="min-w-0 leading-tight">
              <p className="text-[9px] sm:text-[10px] font-bold tracking-[0.18em] uppercase opacity-80" style={{ color: c.fg }}>
                {c.nameEn}
              </p>
              <p className="text-base sm:text-lg font-black tracking-tight mt-0.5" style={{ color: c.fg, letterSpacing: '-0.015em' }}>
                {c.name}
              </p>
              <p className="text-[11px] sm:text-xs font-medium mt-0.5 truncate" style={{ color: c.fg, opacity: 0.9 }}>
                {c.tag}
              </p>
            </div>
          </div>

          <div
            className="flex items-center gap-1 shrink-0 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold whitespace-nowrap"
            style={{
              backgroundColor: brand === 'kb' ? '#1a1a1a' : 'rgba(255,255,255,0.18)',
              color: brand === 'kb' ? '#FFCC00' : c.fg,
              backdropFilter: 'blur(8px)',
            }}
          >
            <span className="hidden sm:inline">{c.cta}</span>
            <ArrowUpRight size={13} strokeWidth={2.8} />
          </div>
        </div>

        {/* AD label */}
        <span
          className="absolute top-2 right-2 text-[9px] font-bold tracking-[0.12em] px-1.5 py-0.5 rounded"
          style={{
            backgroundColor: 'rgba(0,0,0,0.22)',
            color: c.fg,
          }}
        >
          AD
        </span>
      </a>
    </div>
  )
}
