import { NextResponse } from 'next/server'
import { MOCK_SMART_MONEY } from '@/lib/mock/smart-money'

export const dynamic = 'force-static'

export async function GET() {
  return NextResponse.json(MOCK_SMART_MONEY)
}
