'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Layers, TrendingDown, TrendingUp } from 'lucide-react'

const nav = [
  {
    key: 'consensus',
    label: 'Gurus Consensus',
    short: '컨센서스',
    icon: Layers,
    paths: ['/', '/smart-money', '/real-money'],
    defaultPath: '/',
    children: [
      { href: '/',   label: '지수' },
      { href: '/smart-money', label: '헤지펀드' },
      { href: '/real-money',  label: '리얼머니' },
    ],
  },
  {
    key: 'value',
    label: 'Buy the Deep Dip',
    short: '저가매수',
    icon: TrendingDown,
    paths: ['/value'],
    defaultPath: '/value',
    children: [],
  },
  {
    key: 'signal',
    label: '시그널',
    short: '시그널',
    icon: TrendingUp,
    paths: ['/signals'],
    defaultPath: '/signals',
    children: null,
  },
] as const

function matchPath(pathname: string, p: string) {
  return p === '/' ? pathname === '/' : pathname.startsWith(p)
}

export function Header() {
  const pathname = usePathname()
  const activeMain = nav.find((n) => n.paths.some((p) => matchPath(pathname, p))) ?? nav[0]
  const subTabs = activeMain.children ?? []

  return (
    <header
      className="sticky top-0 z-50"
      style={{
        backgroundColor: 'rgba(255,255,255,0.78)',
        backdropFilter: 'saturate(180%) blur(20px)',
        WebkitBackdropFilter: 'saturate(180%) blur(20px)',
        borderBottom: '1px solid rgba(60,60,67,0.12)',
        boxShadow: '0 1px 0 rgba(60,60,67,0.08)',
      }}
    >
      {/* Top row: logo + main tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-5 h-14 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2 select-none shrink-0">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-black text-white"
            style={{ background: 'linear-gradient(135deg, #007aff, #34c759)' }}
          >
            N
          </div>
          <span className="font-semibold text-xs sm:text-sm tracking-tight whitespace-nowrap" style={{ color: '#1d1d1f' }}>
            NOTHING INDEX
          </span>
        </Link>

        <nav
          className="flex items-center gap-0.5 sm:gap-1 p-0.5 sm:p-1 rounded-xl"
          style={{ backgroundColor: 'rgba(120,120,128,0.12)' }}
        >
          {nav.map(({ key, label, short, icon: Icon, defaultPath }) => {
            const active = activeMain.key === key
            return (
              <Link
                key={key}
                href={defaultPath}
                className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-all duration-200 whitespace-nowrap"
                style={
                  active
                    ? {
                        backgroundColor: '#ffffff',
                        color: '#1d1d1f',
                        boxShadow: '0 1px 4px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.08)',
                      }
                    : { color: '#6e6e73' }
                }
              >
                <Icon size={12} strokeWidth={active ? 2.2 : 1.8} />
                <span className="hidden lg:inline">{label}</span>
                <span className="lg:hidden">{short}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Sub-tabs row */}
      {subTabs.length > 0 && (
        <div
          className="max-w-7xl mx-auto px-4 sm:px-5 py-2 sm:py-2.5 flex items-center gap-1 overflow-x-auto"
          style={{ borderTop: '1px solid rgba(60,60,67,0.06)' }}
        >
          {subTabs.map((s) => {
            const active = matchPath(pathname, s.href)
            return (
              <Link
                key={s.href}
                href={s.href}
                className="px-3 py-1 rounded-full text-xs font-semibold transition-all duration-200"
                style={
                  active
                    ? { backgroundColor: '#1d1d1f', color: '#ffffff' }
                    : { color: '#8e8e93', backgroundColor: 'transparent' }
                }
              >
                {s.label}
              </Link>
            )
          })}
        </div>
      )}
    </header>
  )
}
