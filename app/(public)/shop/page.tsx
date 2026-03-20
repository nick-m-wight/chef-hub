export const dynamic = 'force-dynamic'

import { Suspense } from 'react'
import { getFeaturedMerch, getFreshDrops, getActivePartnerListings, getActiveBrands } from '@/lib/data/shop'
import { getCurrentUser } from '@/lib/auth/utils'
import { ShopClient } from './shop-client'

export const metadata = { title: 'Shop — ChefHub' }

export default async function ShopPage() {
  const [featured, fresh, partners, brands, user] = await Promise.all([
    getFeaturedMerch(),
    getFreshDrops(),
    getActivePartnerListings(),
    getActiveBrands(),
    getCurrentUser(),
  ])

  return (
    <Suspense>
      <ShopClient
        featured={featured}
        fresh={fresh}
        partners={partners}
        brands={brands}
        isAuthed={!!user}
      />
    </Suspense>
  )
}
