import type { Metadata } from 'next'
import './globals.css'
import { Header } from '@/components/layout/Header'
import { BrandBanner } from '@/components/layout/BrandBanner'

export const metadata: Metadata = {
  title: 'NOTHING INDEX — GCCI · 헤지펀드 · 리얼머니',
  description: '기관·헤지펀드·국부펀드의 13F 공시를 한눈에. 고래를 따라가세요.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9405591846390917"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen" style={{ backgroundColor: '#f5f5f7', color: '#1d1d1f' }}>
        <BrandBanner brand="mirae" />
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-5 py-6 sm:py-8">{children}</main>
        <BrandBanner brand="kb" />
        <footer
          className="py-8 text-center text-xs space-y-1.5"
          style={{
            borderTop: '1px solid rgba(60,60,67,0.12)',
            color: '#aeaeb2',
          }}
        >
          <p>NOTHING INDEX · 투자 참고용 정보, 투자 권유 아님</p>
          <p>
            문의사항:{' '}
            <a
              href="mailto:revopsunit@gmail.com"
              className="hover:underline"
              style={{ color: '#6e6e73' }}
            >
              revopsunit@gmail.com
            </a>
          </p>
        </footer>
      </body>
    </html>
  )
}
