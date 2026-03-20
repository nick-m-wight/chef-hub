export const dynamic = 'force-dynamic'

import { Suspense } from 'react'
import { getFeaturedMerch, getFreshDrops, getActivePartnerListings, getActiveBrands } from '@/lib/data/shop'
import { ShopClient } from './shop-client'

export const metadata = { title: 'Shop — ChefHub' }

export default async function ShopPage() {
  const [featured, fresh, partners, brands] = await Promise.all([
    getFeaturedMerch(),
    getFreshDrops(),
    getActivePartnerListings(),
    getActiveBrands(),
  ])

  return (
    <Suspense>
      <ShopClient
        featured={featured}
        fresh={fresh}
        partners={partners}
        brands={brands}
      />
    </Suspense>
  )
}
