import { createClient } from '@/lib/supabase/server'
import { cache } from 'react'

export type ContentItemType = 'video' | 'recipe' | 'class' | 'merch'
export type ContentStatus = 'live' | 'published' | 'scheduled' | 'draft'

export interface ContentItem {
  id: string
  type: ContentItemType
  title: string
  status: ContentStatus
  thumbnail_url: string | null
  mux_playback_id: string | null
  price_cents: number | null
  view_count: number | null
  created_at: string
  cuisine: string | null
  scheduled_at: string | null
  tier: string | null
  product_type: string | null
  duration_seconds: number | null
  access: string | null
  performance_score: number
}

function calcPerformanceScore(status: ContentStatus, view_count: number | null, price_cents: number | null): number {
  const statusBonus = { live: 1000, published: 10, scheduled: 5, draft: 0 }[status]
  const views = (view_count ?? 0) * 2
  const paidBonus = price_cents && price_cents > 0 ? 3 : 0
  return statusBonus + views + paidBonus
}

export interface StudioStats {
  totalVideos: number
  totalViews: number
  recipesPublished: number
  contentRevenueCents: number
  totalKitOrders: number
  kitRoyaltiesCents: number
  totalClasses: number
  totalMerch: number
  followerCount: number
}

function videoStatus(v: { is_live: boolean; published_at: string | null }): ContentStatus {
  if (v.is_live) return 'live'
  if (v.published_at) return 'published'
  return 'draft'
}

function classStatus(c: { published_at: string | null; scheduled_at: string | null }): ContentStatus {
  if (!c.published_at) return 'draft'
  if (c.scheduled_at && new Date(c.scheduled_at) > new Date()) return 'scheduled'
  return 'published'
}

export const getStudioStats = cache(async (chefId: string): Promise<StudioStats> => {
  const supabase = await createClient()

  const [videosRes, recipesRes, kitRes, classesRes, merchRes, chefRes] = await Promise.all([
    supabase.from('videos').select('id, view_count').eq('chef_id', chefId),
    supabase.from('recipes').select('id').eq('chef_id', chefId).not('published_at', 'is', null),
    supabase.from('kit_orders').select('id').eq('chef_id', chefId),
    supabase.from('classes').select('id').eq('chef_id', chefId),
    supabase.from('merch').select('id').eq('chef_id', chefId),
    supabase.from('chefs').select('follower_count').eq('id', chefId).single(),
  ])

  const videos = videosRes.data ?? []
  const totalVideos = videos.length
  const totalViews = videos.reduce((sum, v) => sum + (v.view_count ?? 0), 0)
  const recipesPublished = recipesRes.data?.length ?? 0
  const totalKitOrders = kitRes.data?.length ?? 0
  const totalClasses = classesRes.data?.length ?? 0
  const totalMerch = merchRes.data?.length ?? 0
  const followerCount = chefRes.data?.follower_count ?? 0

  let contentRevenueCents = 0
  if (videos.length > 0) {
    const videoIds = videos.map((v) => v.id)
    const { data: unlocks } = await supabase
      .from('content_unlocks')
      .select('amount_cents')
      .in('video_id', videoIds)
    contentRevenueCents = (unlocks ?? []).reduce((sum, u) => sum + u.amount_cents, 0)
  }

  return {
    totalVideos, totalViews, recipesPublished, contentRevenueCents,
    totalKitOrders, kitRoyaltiesCents: totalKitOrders * 90,
    totalClasses, totalMerch, followerCount,
  }
})

export const getStudioContent = cache(async (chefId: string): Promise<ContentItem[]> => {
  const supabase = await createClient()

  const [videosRes, recipesRes, classesRes, merchRes] = await Promise.all([
    supabase
      .from('videos')
      .select('id, title, thumbnail_url, mux_playback_id, price_cents, view_count, is_live, published_at, created_at, cuisine, tier, duration_seconds')
      .eq('chef_id', chefId)
      .order('created_at', { ascending: false }),
    supabase
      .from('recipes')
      .select('id, title, price_cents, published_at, created_at, cuisine, access, image_url')
      .eq('chef_id', chefId)
      .order('created_at', { ascending: false }),
    supabase
      .from('classes')
      .select('id, title, cover_url, published_at, scheduled_at, created_at')
      .eq('chef_id', chefId)
      .order('created_at', { ascending: false }),
    supabase
      .from('merch')
      .select('id, title, price_cents, published_at, created_at, product_type, image_urls')
      .eq('chef_id', chefId)
      .order('created_at', { ascending: false }),
  ])

  const videoItems: ContentItem[] = (videosRes.data ?? []).map((v) => {
    const status = videoStatus(v)
    return {
      id: v.id, type: 'video', title: v.title, status,
      thumbnail_url: v.thumbnail_url, mux_playback_id: v.mux_playback_id ?? null, price_cents: v.price_cents,
      view_count: v.view_count, created_at: v.created_at, cuisine: v.cuisine,
      scheduled_at: null, tier: v.tier, product_type: null,
      duration_seconds: v.duration_seconds, access: null,
      performance_score: calcPerformanceScore(status, v.view_count, v.price_cents),
    }
  })

  const recipeItems: ContentItem[] = (recipesRes.data ?? []).map((r) => {
    const status: ContentStatus = r.published_at ? 'published' : 'draft'
    return {
      id: r.id, type: 'recipe', title: r.title, status,
      thumbnail_url: r.image_url ?? null, mux_playback_id: null, price_cents: r.price_cents, view_count: null,
      created_at: r.created_at, cuisine: r.cuisine, scheduled_at: null,
      tier: null, product_type: null, duration_seconds: null, access: r.access,
      performance_score: calcPerformanceScore(status, null, r.price_cents),
    }
  })

  const classItems: ContentItem[] = (classesRes.data ?? []).map((c) => {
    const status = classStatus(c)
    return {
      id: c.id, type: 'class', title: c.title, status,
      thumbnail_url: c.cover_url ?? null, mux_playback_id: null, price_cents: null, view_count: null,
      created_at: c.created_at, cuisine: null, scheduled_at: c.scheduled_at,
      tier: null, product_type: null, duration_seconds: null, access: null,
      performance_score: calcPerformanceScore(status, null, null),
    }
  })

  const merchItems: ContentItem[] = (merchRes.data ?? []).map((m) => {
    const status: ContentStatus = m.published_at ? 'published' : 'draft'
    return {
      id: m.id, type: 'merch', title: m.title, status,
      thumbnail_url: (m.image_urls ?? [])[0] ?? null, mux_playback_id: null, price_cents: m.price_cents,
      view_count: null, created_at: m.created_at, cuisine: null,
      scheduled_at: null, tier: null, product_type: m.product_type,
      duration_seconds: null, access: null,
      performance_score: calcPerformanceScore(status, null, m.price_cents),
    }
  })

  return [...videoItems, ...recipeItems, ...classItems, ...merchItems].sort(
    (a, b) => b.performance_score - a.performance_score
  )
})

export const getScheduledContent = cache(async (chefId: string) => {
  const supabase = await createClient()
  const now = new Date().toISOString()

  const [videosRes, classesRes] = await Promise.all([
    supabase
      .from('videos')
      .select('id, title, thumbnail_url, published_at, duration_seconds')
      .eq('chef_id', chefId)
      .eq('is_live', false)
      .not('published_at', 'is', null)
      .gte('published_at', now)
      .order('published_at', { ascending: true }),
    supabase
      .from('classes')
      .select('id, title, type, skill_level, scheduled_at, duration_mins, max_students')
      .eq('chef_id', chefId)
      .not('scheduled_at', 'is', null)
      .gte('scheduled_at', now)
      .order('scheduled_at', { ascending: true }),
  ])

  return {
    scheduledVideos: videosRes.data ?? [],
    scheduledClasses: classesRes.data ?? [],
  }
})

export const getChefVideosForLinking = cache(async (chefId: string) => {
  const supabase = await createClient()
  const { data } = await supabase
    .from('videos')
    .select('id, title')
    .eq('chef_id', chefId)
    .not('published_at', 'is', null)
    .order('created_at', { ascending: false })
    .limit(50)
  return data ?? []
})
