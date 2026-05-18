import { getAllHoldings } from '@/lib/edgar'

export const dynamic = 'force-static'

export async function GET() {
  const data = await getAllHoldings()
  return Response.json(data)
}
