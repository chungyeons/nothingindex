import { TickerSocial } from '@/lib/types/social'

// Social-driven stocks: high organic mention volume from Reddit/X/YouTube
export const SOCIAL_TRENDING: TickerSocial[] = [
  {
    ticker: 'GME', company: 'GameStop', source: 'SOCIAL',
    redditMentions: 8420, twitterMentions: 12300, youtubeMentions: 340,
    totalMentions: 21060, sentimentScore: 82, trend: 'UP', priceChange: 18.45,
    topPosts: [
      { title: 'GME 다시 날아오른다 🚀 공매도 잔고 역대 최고', upvotes: 14200, comments: 2300 },
      { title: 'MOASS is coming. 이번엔 진짜다', upvotes: 9800, comments: 1800 },
      { title: '오늘 콜옵션 4.5만 계약 돌파 확인', upvotes: 7600, comments: 1100 },
    ],
  },
  {
    ticker: 'MSTR', company: 'MicroStrategy', source: 'SOCIAL',
    redditMentions: 5100, twitterMentions: 9400, youtubeMentions: 420,
    totalMentions: 14920, sentimentScore: 78, trend: 'UP', priceChange: 9.14,
    topPosts: [
      { title: 'Saylor 또 BTC 매입 — 누적 22만 개 돌파', upvotes: 10200, comments: 1600 },
      { title: 'MSTR 레버리지 ETF 거래량 신기록', upvotes: 7400, comments: 980 },
    ],
  },
  {
    ticker: 'TSLA', company: 'Tesla', source: 'SOCIAL',
    redditMentions: 5800, twitterMentions: 15200, youtubeMentions: 920,
    totalMentions: 21920, sentimentScore: 34, trend: 'DOWN', priceChange: -3.21,
    topPosts: [
      { title: 'Musk 또 2억 달러 매도 — 도망치는 거 아님?', upvotes: 9800, comments: 3200 },
      { title: 'EV 수요 둔화 심각 — TSLA 실적 미스 예상', upvotes: 7100, comments: 2100 },
      { title: 'BYD에 시장점유율 계속 뺏기는 중', upvotes: 5400, comments: 1600 },
    ],
  },
  {
    ticker: 'AMC', company: 'AMC Entertainment', source: 'SOCIAL',
    redditMentions: 4200, twitterMentions: 5600, youtubeMentions: 180,
    totalMentions: 9980, sentimentScore: 68, trend: 'UP', priceChange: 7.23,
    topPosts: [
      { title: 'AMC 숏 스퀴즈 조건 또 형성 중', upvotes: 6700, comments: 1400 },
      { title: '여름 블록버스터 시즌 + 공매도 잔고 40%', upvotes: 4900, comments: 980 },
    ],
  },
  {
    ticker: 'PLTR', company: 'Palantir', source: 'SOCIAL',
    redditMentions: 3800, twitterMentions: 4200, youtubeMentions: 210,
    totalMentions: 8210, sentimentScore: 71, trend: 'UP', priceChange: 2.89,
    topPosts: [
      { title: '정부 AI 계약 대박 — PLTR 계속 간다', upvotes: 5400, comments: 720 },
      { title: 'PLTR 실적 어닝 서프라이즈 예상', upvotes: 3800, comments: 540 },
    ],
  },
  {
    ticker: 'COIN', company: 'Coinbase', source: 'SOCIAL',
    redditMentions: 3200, twitterMentions: 6800, youtubeMentions: 290,
    totalMentions: 10290, sentimentScore: 66, trend: 'UP', priceChange: 6.32,
    topPosts: [
      { title: 'BTC 신고가에 COIN 수익 폭발 예상', upvotes: 5900, comments: 840 },
      { title: 'SEC 규제 완화 — 크립토 섹터 전반 훈풍', upvotes: 4200, comments: 610 },
    ],
  },
  {
    ticker: 'RIVN', company: 'Rivian', source: 'SOCIAL',
    redditMentions: 2600, twitterMentions: 3100, youtubeMentions: 140,
    totalMentions: 5840, sentimentScore: 42, trend: 'DOWN', priceChange: -4.82,
    topPosts: [
      { title: 'RIVN 생산 목표 또 하향 — 신뢰도 문제', upvotes: 3200, comments: 780 },
      { title: 'Amazon 주문 취소 루머 — 사실 확인 필요', upvotes: 2400, comments: 560 },
    ],
  },
  {
    ticker: 'HOOD', company: 'Robinhood', source: 'SOCIAL',
    redditMentions: 1900, twitterMentions: 2400, youtubeMentions: 95,
    totalMentions: 4395, sentimentScore: 55, trend: 'UP', priceChange: 2.11,
    topPosts: [
      { title: '로빈후드 크립토 거래 급증 — MAU 신기록', upvotes: 2800, comments: 420 },
    ],
  },
  {
    ticker: 'MARA', company: 'MARA Holdings', source: 'SOCIAL',
    redditMentions: 2100, twitterMentions: 2800, youtubeMentions: 110,
    totalMentions: 5010, sentimentScore: 72, trend: 'UP', priceChange: 4.23,
    topPosts: [
      { title: '비트코인 채굴 수익성 급등 — MARA 수혜', upvotes: 3100, comments: 490 },
    ],
  },
  {
    ticker: 'NIO', company: 'NIO Inc.', source: 'SOCIAL',
    redditMentions: 1600, twitterMentions: 2200, youtubeMentions: 85,
    totalMentions: 3885, sentimentScore: 38, trend: 'DOWN', priceChange: -2.87,
    topPosts: [
      { title: 'NIO 중국 내수 부진 + 가격 경쟁 심화', upvotes: 2100, comments: 350 },
    ],
  },
  {
    ticker: 'SOFI', company: 'SoFi Technologies', source: 'SOCIAL',
    redditMentions: 1400, twitterMentions: 1800, youtubeMentions: 70,
    totalMentions: 3270, sentimentScore: 58, trend: 'NEUTRAL', priceChange: 1.34,
    topPosts: [
      { title: 'SOFI 학자금 대출 재개 — 실적 개선 기대', upvotes: 1900, comments: 310 },
    ],
  },
]

// S&P500 top 50 stocks with social mention data
export const SP500_SOCIAL: TickerSocial[] = [
  {
    ticker: 'NVDA', company: 'NVIDIA', source: 'SP500',
    redditMentions: 6100, twitterMentions: 9800, youtubeMentions: 580,
    totalMentions: 16480, sentimentScore: 76, trend: 'UP', priceChange: 4.82,
    topPosts: [
      { title: 'NVDA Blackwell 생산량 두 배 증가 확인', upvotes: 11300, comments: 980 },
      { title: 'Jensen Huang 5천만 달러 자사주 매입', upvotes: 8400, comments: 720 },
      { title: 'AI 수요 꺾일 기미 없다 — NVDA 1200 간다', upvotes: 6200, comments: 540 },
    ],
  },
  {
    ticker: 'META', company: 'Meta Platforms', source: 'SP500',
    redditMentions: 3400, twitterMentions: 7200, youtubeMentions: 380,
    totalMentions: 10980, sentimentScore: 69, trend: 'UP', priceChange: 2.67,
    topPosts: [
      { title: 'Meta AI 어시스턴트 사용자 10억 돌파', upvotes: 7800, comments: 860 },
      { title: 'Threads 성장세 X 위협 — 광고 매출 폭발 예상', upvotes: 5200, comments: 640 },
    ],
  },
  {
    ticker: 'AAPL', company: 'Apple', source: 'SP500',
    redditMentions: 2900, twitterMentions: 7800, youtubeMentions: 420,
    totalMentions: 11120, sentimentScore: 55, trend: 'NEUTRAL', priceChange: 1.14,
    topPosts: [
      { title: 'AAPL AI 기능 드디어 제대로 나오나', upvotes: 4200, comments: 680 },
      { title: '워렌 버핏 AAPL 추가 매도 — 신호인가?', upvotes: 3600, comments: 920 },
    ],
  },
  {
    ticker: 'MSFT', company: 'Microsoft', source: 'SP500',
    redditMentions: 1800, twitterMentions: 6200, youtubeMentions: 310,
    totalMentions: 8310, sentimentScore: 62, trend: 'NEUTRAL', priceChange: 0.72,
    topPosts: [
      { title: 'Copilot 매출 기대 이상 — MSFT 안정적', upvotes: 3100, comments: 420 },
    ],
  },
  {
    ticker: 'AMZN', company: 'Amazon', source: 'SP500',
    redditMentions: 2100, twitterMentions: 5400, youtubeMentions: 290,
    totalMentions: 7790, sentimentScore: 63, trend: 'UP', priceChange: 1.89,
    topPosts: [
      { title: 'AWS 점유율 다시 확대 — AI 클라우드 수요 폭발', upvotes: 4800, comments: 560 },
    ],
  },
  {
    ticker: 'AMD', company: 'Advanced Micro Devices', source: 'SP500',
    redditMentions: 2800, twitterMentions: 4600, youtubeMentions: 240,
    totalMentions: 7640, sentimentScore: 67, trend: 'UP', priceChange: 3.17,
    topPosts: [
      { title: 'AMD MI300X 수요 확인 — NVDA 독점 균열 시작?', upvotes: 5600, comments: 780 },
    ],
  },
  {
    ticker: 'GOOGL', company: 'Alphabet', source: 'SP500',
    redditMentions: 2200, twitterMentions: 5800, youtubeMentions: 340,
    totalMentions: 8340, sentimentScore: 58, trend: 'NEUTRAL', priceChange: 0.94,
    topPosts: [
      { title: 'Gemini 2.0 성능 기대 이상 — AI 경쟁 재점화', upvotes: 4100, comments: 520 },
    ],
  },
  {
    ticker: 'NFLX', company: 'Netflix', source: 'SP500',
    redditMentions: 1600, twitterMentions: 4200, youtubeMentions: 280,
    totalMentions: 6080, sentimentScore: 61, trend: 'UP', priceChange: 1.43,
    topPosts: [
      { title: '광고 티어 구독자 40% 증가 — 수익 모델 전환 성공', upvotes: 3700, comments: 480 },
    ],
  },
  {
    ticker: 'AVGO', company: 'Broadcom', source: 'SP500',
    redditMentions: 980, twitterMentions: 2100, youtubeMentions: 95,
    totalMentions: 3175, sentimentScore: 64, trend: 'UP', priceChange: 0.58,
    topPosts: [
      { title: 'AVGO AI 칩 수요 NVDA 대안으로 급부상', upvotes: 2400, comments: 310 },
    ],
  },
  {
    ticker: 'TSLA', company: 'Tesla', source: 'SP500',
    redditMentions: 5800, twitterMentions: 15200, youtubeMentions: 920,
    totalMentions: 21920, sentimentScore: 34, trend: 'DOWN', priceChange: -3.21,
    topPosts: [
      { title: 'Musk 2억 달러 매도 충격', upvotes: 9800, comments: 3200 },
    ],
  },
  { ticker: 'LLY', company: 'Eli Lilly', source: 'SP500', redditMentions: 820, twitterMentions: 1900, youtubeMentions: 110, totalMentions: 2830, sentimentScore: 70, trend: 'UP', priceChange: 0.31, topPosts: [{ title: '비만치료제 수요 폭발 — LLY 실적 가이던스 상향', upvotes: 2100, comments: 280 }] },
  { ticker: 'JPM', company: 'JPMorgan Chase', source: 'SP500', redditMentions: 760, twitterMentions: 1800, youtubeMentions: 85, totalMentions: 2645, sentimentScore: 56, trend: 'NEUTRAL', priceChange: -0.22, topPosts: [{ title: 'JPM 순이자마진 압박 — 하반기 실적 우려', upvotes: 1600, comments: 240 }] },
  { ticker: 'V', company: 'Visa', source: 'SP500', redditMentions: 540, twitterMentions: 1200, youtubeMentions: 60, totalMentions: 1800, sentimentScore: 63, trend: 'NEUTRAL', priceChange: 0.14, topPosts: [] },
  { ticker: 'UNH', company: 'UnitedHealth', source: 'SP500', redditMentions: 680, twitterMentions: 1500, youtubeMentions: 70, totalMentions: 2250, sentimentScore: 44, trend: 'DOWN', priceChange: -0.43, topPosts: [{ title: 'UNH 의료비 청구 사기 소송 리스크 부각', upvotes: 1800, comments: 320 }] },
  { ticker: 'XOM', company: 'ExxonMobil', source: 'SP500', redditMentions: 620, twitterMentions: 1300, youtubeMentions: 55, totalMentions: 1975, sentimentScore: 48, trend: 'DOWN', priceChange: -0.67, topPosts: [] },
  { ticker: 'COST', company: 'Costco', source: 'SP500', redditMentions: 1100, twitterMentions: 2200, youtubeMentions: 130, totalMentions: 3430, sentimentScore: 72, trend: 'UP', priceChange: 0.88, topPosts: [{ title: 'Costco 회원 갱신율 93% 신기록', upvotes: 2800, comments: 410 }] },
  { ticker: 'MA', company: 'Mastercard', source: 'SP500', redditMentions: 440, twitterMentions: 980, youtubeMentions: 45, totalMentions: 1465, sentimentScore: 61, trend: 'NEUTRAL', priceChange: 0.21, topPosts: [] },
  { ticker: 'HD', company: 'Home Depot', source: 'SP500', redditMentions: 580, twitterMentions: 1100, youtubeMentions: 50, totalMentions: 1730, sentimentScore: 52, trend: 'NEUTRAL', priceChange: -0.18, topPosts: [] },
  { ticker: 'WMT', company: 'Walmart', source: 'SP500', redditMentions: 870, twitterMentions: 1900, youtubeMentions: 100, totalMentions: 2870, sentimentScore: 65, trend: 'UP', priceChange: 0.33, topPosts: [{ title: 'Walmart+ 구독자 급증 — Amazon Prime 위협', upvotes: 2100, comments: 350 }] },
  { ticker: 'BAC', company: 'Bank of America', source: 'SP500', redditMentions: 590, twitterMentions: 1400, youtubeMentions: 65, totalMentions: 2055, sentimentScore: 50, trend: 'DOWN', priceChange: -0.55, topPosts: [] },
  { ticker: 'ABBV', company: 'AbbVie', source: 'SP500', redditMentions: 410, twitterMentions: 920, youtubeMentions: 40, totalMentions: 1370, sentimentScore: 59, trend: 'UP', priceChange: 0.47, topPosts: [] },
  { ticker: 'CRM', company: 'Salesforce', source: 'SP500', redditMentions: 650, twitterMentions: 1600, youtubeMentions: 80, totalMentions: 2330, sentimentScore: 60, trend: 'UP', priceChange: 0.62, topPosts: [] },
  { ticker: 'NFLX', company: 'Netflix', source: 'SP500', redditMentions: 1600, twitterMentions: 4200, youtubeMentions: 280, totalMentions: 6080, sentimentScore: 61, trend: 'UP', priceChange: 1.43, topPosts: [] },
  { ticker: 'ORCL', company: 'Oracle', source: 'SP500', redditMentions: 520, twitterMentions: 1100, youtubeMentions: 55, totalMentions: 1675, sentimentScore: 62, trend: 'UP', priceChange: 0.91, topPosts: [] },
  { ticker: 'CVX', company: 'Chevron', source: 'SP500', redditMentions: 480, twitterMentions: 1050, youtubeMentions: 45, totalMentions: 1575, sentimentScore: 46, trend: 'DOWN', priceChange: -0.79, topPosts: [] },
  { ticker: 'KO', company: 'Coca-Cola', source: 'SP500', redditMentions: 560, twitterMentions: 1300, youtubeMentions: 60, totalMentions: 1920, sentimentScore: 60, trend: 'NEUTRAL', priceChange: 0.11, topPosts: [] },
  { ticker: 'MRK', company: 'Merck', source: 'SP500', redditMentions: 390, twitterMentions: 870, youtubeMentions: 38, totalMentions: 1298, sentimentScore: 55, trend: 'NEUTRAL', priceChange: -0.26, topPosts: [] },
  { ticker: 'PG', company: 'Procter & Gamble', source: 'SP500', redditMentions: 340, twitterMentions: 780, youtubeMentions: 35, totalMentions: 1155, sentimentScore: 58, trend: 'NEUTRAL', priceChange: 0.09, topPosts: [] },
  { ticker: 'JNJ', company: 'Johnson & Johnson', source: 'SP500', redditMentions: 460, twitterMentions: 1020, youtubeMentions: 50, totalMentions: 1530, sentimentScore: 52, trend: 'DOWN', priceChange: -0.34, topPosts: [] },
  { ticker: 'ACN', company: 'Accenture', source: 'SP500', redditMentions: 290, twitterMentions: 640, youtubeMentions: 28, totalMentions: 958, sentimentScore: 61, trend: 'NEUTRAL', priceChange: 0.44, topPosts: [] },
  { ticker: 'LIN', company: 'Linde', source: 'SP500', redditMentions: 210, twitterMentions: 480, youtubeMentions: 22, totalMentions: 712, sentimentScore: 60, trend: 'NEUTRAL', priceChange: 0.17, topPosts: [] },
  { ticker: 'TMO', company: 'Thermo Fisher', source: 'SP500', redditMentions: 250, twitterMentions: 560, youtubeMentions: 25, totalMentions: 835, sentimentScore: 57, trend: 'DOWN', priceChange: -0.38, topPosts: [] },
  { ticker: 'PEP', company: 'PepsiCo', source: 'SP500', redditMentions: 380, twitterMentions: 850, youtubeMentions: 40, totalMentions: 1270, sentimentScore: 56, trend: 'NEUTRAL', priceChange: 0.05, topPosts: [] },
  { ticker: 'CSCO', company: 'Cisco Systems', source: 'SP500', redditMentions: 310, twitterMentions: 700, youtubeMentions: 32, totalMentions: 1042, sentimentScore: 55, trend: 'NEUTRAL', priceChange: -0.12, topPosts: [] },
  { ticker: 'ABT', company: 'Abbott Labs', source: 'SP500', redditMentions: 280, twitterMentions: 630, youtubeMentions: 28, totalMentions: 938, sentimentScore: 59, trend: 'UP', priceChange: 0.29, topPosts: [] },
  { ticker: 'DIS', company: 'Walt Disney', source: 'SP500', redditMentions: 1200, twitterMentions: 3400, youtubeMentions: 200, totalMentions: 4800, sentimentScore: 48, trend: 'DOWN', priceChange: -0.71, topPosts: [{ title: 'Disney+ 구독자 감소 추세 — 스트리밍 전략 재검토 필요', upvotes: 2600, comments: 490 }] },
  { ticker: 'MCD', company: "McDonald's", source: 'SP500', redditMentions: 720, twitterMentions: 1800, youtubeMentions: 90, totalMentions: 2610, sentimentScore: 61, trend: 'NEUTRAL', priceChange: 0.19, topPosts: [] },
  { ticker: 'ADBE', company: 'Adobe', source: 'SP500', redditMentions: 680, twitterMentions: 1500, youtubeMentions: 75, totalMentions: 2255, sentimentScore: 60, trend: 'UP', priceChange: 0.83, topPosts: [] },
  { ticker: 'GE', company: 'GE Aerospace', source: 'SP500', redditMentions: 490, twitterMentions: 1100, youtubeMentions: 50, totalMentions: 1640, sentimentScore: 63, trend: 'UP', priceChange: 0.37, topPosts: [] },
  { ticker: 'CAT', company: 'Caterpillar', source: 'SP500', redditMentions: 350, twitterMentions: 780, youtubeMentions: 36, totalMentions: 1166, sentimentScore: 57, trend: 'DOWN', priceChange: -0.44, topPosts: [] },
  { ticker: 'GS', company: 'Goldman Sachs', source: 'SP500', redditMentions: 780, twitterMentions: 2100, youtubeMentions: 110, totalMentions: 2990, sentimentScore: 54, trend: 'UP', priceChange: 0.56, topPosts: [] },
  { ticker: 'AXP', company: 'American Express', source: 'SP500', redditMentions: 320, twitterMentions: 720, youtubeMentions: 32, totalMentions: 1072, sentimentScore: 60, trend: 'NEUTRAL', priceChange: 0.23, topPosts: [] },
  { ticker: 'TXN', company: 'Texas Instruments', source: 'SP500', redditMentions: 290, twitterMentions: 650, youtubeMentions: 30, totalMentions: 970, sentimentScore: 52, trend: 'DOWN', priceChange: -0.61, topPosts: [] },
  { ticker: 'QCOM', company: 'Qualcomm', source: 'SP500', redditMentions: 720, twitterMentions: 1600, youtubeMentions: 80, totalMentions: 2400, sentimentScore: 64, trend: 'UP', priceChange: 1.04, topPosts: [] },
  { ticker: 'INTU', company: 'Intuit', source: 'SP500', redditMentions: 260, twitterMentions: 580, youtubeMentions: 26, totalMentions: 866, sentimentScore: 60, trend: 'NEUTRAL', priceChange: 0.48, topPosts: [] },
  { ticker: 'MS', company: 'Morgan Stanley', source: 'SP500', redditMentions: 430, twitterMentions: 960, youtubeMentions: 44, totalMentions: 1434, sentimentScore: 55, trend: 'NEUTRAL', priceChange: 0.14, topPosts: [] },
  { ticker: 'RTX', company: 'RTX Corp.', source: 'SP500', redditMentions: 380, twitterMentions: 850, youtubeMentions: 40, totalMentions: 1270, sentimentScore: 62, trend: 'UP', priceChange: 0.66, topPosts: [] },
]

// Deduplicate TSLA (exists in both) by source priority
const sp500Tickers = new Set(SP500_SOCIAL.map((s) => s.ticker))

export const MOCK_SOCIAL: TickerSocial[] = [
  ...SOCIAL_TRENDING.filter((s) => !sp500Tickers.has(s.ticker)),
  ...SP500_SOCIAL,
].sort((a, b) => b.totalMentions - a.totalMentions)
