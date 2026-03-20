import { NextRequest, NextResponse } from 'next/server'
import { getFeaturedMerch, getFreshDrops, getActivePartnerListings } from '@/lib/data/shop'

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const section = searchParams.get('section') // 'featured' | 'fresh' | 'partners' | null (all)

  try {
    if (section === 'featured') {
      const items = await getFeaturedMerch()
      return NextResponse.json({ items })
    }

    if (section === 'fresh') {
      const items = await getFreshDrops()
      return NextResponse.json({ items })
    }

    if (section === 'partners') {
      const items = await getActivePartnerListings()
      return NextResponse.json({ items })
    }

    // Default: return all sections for the community shop page load
    const [featured, fresh, partners] = await Promise.all([
      getFeaturedMerch(),
      getFreshDrops(),
      getActivePartnerListings(),
    ])

    return NextResponse.json({ featured, fresh, partners })
  } catch {
    return NextResponse.json({ error: 'Failed to load shop' }, { status: 500 })
  }
}
