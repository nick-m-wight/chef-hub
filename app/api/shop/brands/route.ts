import { NextResponse } from 'next/server'
import { getActiveBrands } from '@/lib/data/shop'

export async function GET() {
  try {
    const brands = await getActiveBrands()
    return NextResponse.json({ brands })
  } catch {
    return NextResponse.json({ error: 'Failed to load brands' }, { status: 500 })
  }
}
