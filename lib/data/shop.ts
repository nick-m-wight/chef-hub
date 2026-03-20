import { createClient } from '@/lib/supabase/server'

export interface ShopMerchItem {
  id: string
  source: 'chef'
  title: string
  price_cents: number
  image_url: string | null
  external_url: string | null
  fulfillment: 'printful' | 'external'
  tag_label: string | null
  is_featured: boolean
  sales_count: number
  published_at: string
  chef: {
    id: string
    display_name: string | null
    slug: string
    avatar_url: string | null
  }
}

export interface ShopPartnerItem {
  id: string
  source: 'partner'
  title: string
  price_cents: number
  image_url: string | null
  product_url: string
  brand: string
  brand_slug: string
  category: string
  tag_label: string | null
  is_featured: boolean
}

export type ShopItem = ShopMerchItem | ShopPartnerItem

/** One auto-selected bestseller per chef (is_featured = true) */
export async function getFeaturedMerch(): Promise<ShopMerchItem[]> {
  const supabase = await createClient()

  const { data } = await supabase
    .from('merch')
    .select(`
      id, title, price_cents, image_urls, external_url, fulfillment,
      tag_label, is_featured, sales_count, published_at,
      chef:chefs!merch_chef_id_fkey(
        id, slug,
        profile:profiles!chefs_id_fkey(display_name, avatar_url)
      )
    `)
    .eq('is_featured', true)
    .not('published_at', 'is', null)
    .order('sales_count', { ascending: false })

  if (!data) return []

  return data.map((row) => {
    const chef = row.chef as unknown as {
      id: string
      slug: string
      profile: { display_name: string | null; avatar_url: string | null } | null
    }
    return {
      id: row.id,
      source: 'chef' as const,
      title: row.title,
      price_cents: row.price_cents,
      image_url: row.image_urls?.[0] ?? null,
      external_url: row.external_url,
      fulfillment: row.fulfillment,
      tag_label: row.tag_label,
      is_featured: row.is_featured,
      sales_count: row.sales_count,
      published_at: row.published_at!,
      chef: {
        id: chef.id,
        display_name: chef.profile?.display_name ?? null,
        slug: chef.slug,
        avatar_url: chef.profile?.avatar_url ?? null,
      },
    }
  })
}

/** Products published in the last 14 days — the "Fresh Drops" strip */
export async function getFreshDrops(limit = 8): Promise<ShopMerchItem[]> {
  const supabase = await createClient()

  const cutoff = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()

  const { data } = await supabase
    .from('merch')
    .select(`
      id, title, price_cents, image_urls, external_url, fulfillment,
      tag_label, is_featured, sales_count, published_at,
      chef:chefs!merch_chef_id_fkey(
        id, slug,
        profile:profiles!chefs_id_fkey(display_name, avatar_url)
      )
    `)
    .not('published_at', 'is', null)
    .gte('published_at', cutoff)
    .order('published_at', { ascending: false })
    .limit(limit)

  if (!data) return []

  return data.map((row) => {
    const chef = row.chef as unknown as {
      id: string
      slug: string
      profile: { display_name: string | null; avatar_url: string | null } | null
    }
    return {
      id: row.id,
      source: 'chef' as const,
      title: row.title,
      price_cents: row.price_cents,
      image_url: row.image_urls?.[0] ?? null,
      external_url: row.external_url,
      fulfillment: row.fulfillment,
      tag_label: row.tag_label,
      is_featured: row.is_featured,
      sales_count: row.sales_count,
      published_at: row.published_at!,
      chef: {
        id: chef.id,
        display_name: chef.profile?.display_name ?? null,
        slug: chef.slug,
        avatar_url: chef.profile?.avatar_url ?? null,
      },
    }
  })
}

/** All active partner listings */
export async function getActivePartnerListings(): Promise<ShopPartnerItem[]> {
  const supabase = await createClient()

  const { data } = await supabase
    .from('partner_listings')
    .select('id, title, price_cents, image_url, product_url, brand, brand_slug, category, tag_label, is_featured')
    .eq('status', 'active')
    .order('is_featured', { ascending: false })
    .order('click_count', { ascending: false })

  if (!data) return []

  return data.map((row) => ({
    id: row.id,
    source: 'partner' as const,
    title: row.title,
    price_cents: row.price_cents,
    image_url: row.image_url,
    product_url: row.product_url,
    brand: row.brand,
    brand_slug: row.brand_slug,
    category: row.category,
    tag_label: row.tag_label,
    is_featured: row.is_featured,
  }))
}

/** All published merch for a single chef (their shop page) */
export async function getChefShopMerch(chefId: string, chefMeta: {
  id: string
  display_name: string | null
  slug: string
  avatar_url: string | null
}): Promise<ShopMerchItem[]> {
  const supabase = await createClient()

  const { data } = await supabase
    .from('merch')
    .select('id, title, price_cents, image_urls, external_url, fulfillment, tag_label, is_featured, sales_count, published_at')
    .eq('chef_id', chefId)
    .not('published_at', 'is', null)
    .order('is_featured', { ascending: false })
    .order('sales_count', { ascending: false })

  if (!data) return []

  return data.map((row) => ({
    id: row.id,
    source: 'chef' as const,
    title: row.title,
    price_cents: row.price_cents,
    image_url: row.image_urls?.[0] ?? null,
    external_url: row.external_url,
    fulfillment: row.fulfillment,
    tag_label: row.tag_label,
    is_featured: row.is_featured,
    sales_count: row.sales_count,
    published_at: row.published_at!,
    chef: chefMeta,
  }))
}

/** Active brand list for the filter bar */
export async function getActiveBrands(): Promise<{ brand: string; brand_slug: string }[]> {
  const supabase = await createClient()

  const { data } = await supabase
    .from('partner_listings')
    .select('brand, brand_slug')
    .eq('status', 'active')
    .order('brand')

  if (!data) return []

  // Deduplicate
  const seen = new Set<string>()
  return data.filter((row) => {
    if (seen.has(row.brand_slug)) return false
    seen.add(row.brand_slug)
    return true
  })
}
