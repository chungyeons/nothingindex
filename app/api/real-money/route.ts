import { getRealMoneyHoldings } from '@/lib/real-money'

export const dynamic = 'force-static'

export async function GET() {
  const data = await getRealMoneyHoldings()
  return Response.json(data)
}
