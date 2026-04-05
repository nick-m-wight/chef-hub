import { redirect } from 'next/navigation'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth/utils'
import { QuestWorldClient } from './quest-world-client'
import { QuestOptIn } from '@/components/quest/QuestOptIn'
import type { Profile } from '@/types/database'
import type { Equipment, Item } from '@/lib/quest/items'

export const metadata = { title: 'Quest — ChefHub' }

export default async function QuestPage() {
  if (process.env.NEXT_PUBLIC_QUEST_ENABLED !== 'true') redirect('/dashboard')

  // Use getCurrentUser so DEV_BYPASS_AUTH works the same as on every other page
  const currentUser = await getCurrentUser()
  const isDevBypass = process.env.NODE_ENV !== 'production' && process.env.DEV_BYPASS_AUTH === 'true'
  // In dev bypass there's no real Supabase session, so RLS blocks all user-scoped reads.
  // Use admin client so follows/xp/equipment are actually readable.
  const supabase = isDevBypass ? createAdminClient() : await createClient()

  const isDev = process.env.NODE_ENV === 'development'
  if (!currentUser && !isDev) redirect('/sign-in')

  // Real user id for DB queries (null for unauthenticated dev guest)
  const userId = currentUser?.id ?? null

  // Opt-in gate — use profile from getCurrentUser, fall back to DB if needed
  if (currentUser) {
    const optedIn = currentUser.profile.quest_opted_in
    if (optedIn === false) redirect('/dashboard')
    if (optedIn === null || optedIn === undefined) {
      return <QuestOptIn />
    }
  }

  const DEV_PROFILE = {
    id: 'dev-guest',
    role: 'viewer' as const,
    username: 'guest',
    display_name: 'Guest Player',
    avatar_url: null,
    bio: null,
    quest_opted_in: true as const,
    onboarding_complete: true,
    preferred_cuisines: [] as string[],
    created_at: new Date().toISOString(),
  }

  // Profile — use what getCurrentUser already loaded, no extra round-trip
  const profile: Profile = currentUser ? currentUser.profile : DEV_PROFILE

  // Today's quests (public — no auth needed)
  const today = new Date().toISOString().slice(0, 10)
  const { data: quests } = await supabase
    .from('daily_quests')
    .select('id, quest_key, title, description, xp_reward, platform_points, quest_date, is_active, quest_type, chef_id, technique_item_slug, ingredient_name, ingredient_tip, created_at')
    .eq('quest_date', today)
    .eq('is_active', true)
    .order('xp_reward', { ascending: false })

  // Resolve chef info for any quest with chef_id (chef name/avatar shown on quest card)
  const questChefIds = [...new Set((quests ?? []).map(q => q.chef_id).filter(Boolean))] as string[]
  const questChefMap: Record<string, { id: string; slug: string; display_name: string; avatar_url: string | null }> = {}
  if (questChefIds.length > 0) {
    const [{ data: chefBasic }, { data: chefProfiles }] = await Promise.all([
      supabase.from('chefs').select('id, slug').in('id', questChefIds),
      supabase.from('profiles').select('id, display_name, avatar_url').in('id', questChefIds),
    ])
    const slugMap = Object.fromEntries((chefBasic ?? []).map(c => [c.id, c.slug]))
    for (const p of chefProfiles ?? []) {
      questChefMap[p.id] = {
        id: p.id,
        slug: slugMap[p.id] ?? '',
        display_name: p.display_name ?? 'Chef',
        avatar_url: p.avatar_url,
      }
    }
  }

  // Per-user data — empty for guests
  let completedKeys = new Set<string>()
  let platformXp = 0
  const chefXpMap: Record<string, number> = {}
  let equipment: Equipment | null = null

  if (userId) {
    const [{ data: progress }, { data: xpRows }, { data: equipmentRow }, { data: allItems }] = await Promise.all([
      supabase
        .from('quest_progress')
        .select('quest_key, xp_earned')
        .eq('viewer_id', userId)
        .eq('quest_date', today),
      supabase
        .from('xp_ledger')
        .select('amount, xp_type, chef_id')
        .eq('viewer_id', userId),
      supabase
        .from('player_equipment')
        .select('knife_item_id, cookware_item_id, tool_item_id, appliance_item_id, apron_item_id, seasonal_item_id')
        .eq('viewer_id', userId)
        .single(),
      supabase
        .from('items')
        .select('id, slug, name, description, category, rarity, unlock_technique, unlock_xp_level, unlock_quest_streak, css_value, icon, sort_order'),
    ])

    completedKeys = new Set((progress ?? []).map(p => p.quest_key))
    platformXp = (xpRows ?? [])
      .filter(r => r.xp_type === 'platform')
      .reduce((sum, r) => sum + r.amount, 0)

    for (const r of xpRows ?? []) {
      if (r.xp_type === 'chef_channel' && r.chef_id) {
        chefXpMap[r.chef_id] = (chefXpMap[r.chef_id] ?? 0) + r.amount
      }
    }

    if (equipmentRow && allItems) {
      const itemMap = Object.fromEntries((allItems ?? []).map(i => [i.id, i]))
      equipment = {
        knife_item_id:      equipmentRow.knife_item_id,
        cookware_item_id:   equipmentRow.cookware_item_id,
        tool_item_id:       equipmentRow.tool_item_id,
        appliance_item_id:  equipmentRow.appliance_item_id,
        apron_item_id:      equipmentRow.apron_item_id,
        seasonal_item_id:   equipmentRow.seasonal_item_id,
        knife:     equipmentRow.knife_item_id     ? itemMap[equipmentRow.knife_item_id]     as Item : null,
        cookware:  equipmentRow.cookware_item_id  ? itemMap[equipmentRow.cookware_item_id]  as Item : null,
        tool:      equipmentRow.tool_item_id      ? itemMap[equipmentRow.tool_item_id]      as Item : null,
        appliance: equipmentRow.appliance_item_id ? itemMap[equipmentRow.appliance_item_id] as Item : null,
        apron:     equipmentRow.apron_item_id     ? itemMap[equipmentRow.apron_item_id]     as Item : null,
        seasonal:  equipmentRow.seasonal_item_id  ? itemMap[equipmentRow.seasonal_item_id]  as Item : null,
      }
    }
  }

  const level = xpToLevel(platformXp)

  // Followed + subscribed chefs (empty for guests)
  let guildChefs: {
    id: string
    slug: string
    display_name: string
    avatar_url: string | null
    tagline: string | null
    is_live: boolean
    is_followed: boolean
    is_subscribed: boolean
    channelXp: number
    channelLevel: number
    questsCompleted: number
    visibilityScore: number
  }[] = []

  if (userId) {
    // Fetch both follows and active channel subscriptions in parallel
    const [{ data: follows }, { data: subs }] = await Promise.all([
      supabase.from('follows').select('chef_id').eq('viewer_id', userId),
      supabase.from('channel_subscriptions').select('chef_id').eq('viewer_id', userId).eq('status', 'active'),
    ])

    const followedSet = new Set((follows ?? []).map(f => f.chef_id))
    const subscribedSet = new Set((subs ?? []).map(s => s.chef_id))
    const allChefIds = [...new Set([...followedSet, ...subscribedSet])]

    if (allChefIds.length > 0) {
      const [{ data: chefRows }, { data: liveVideos }, { data: engagementRows }, { data: visibilityRows }] = await Promise.all([
        supabase.from('chefs').select('id, slug, tagline').in('id', allChefIds).limit(30),
        supabase.from('videos').select('chef_id').in('chef_id', allChefIds).eq('is_live', true),
        supabase.from('chef_engagement_events')
          .select('chef_id')
          .eq('viewer_id', userId)
          .in('chef_id', allChefIds)
          .eq('event_type', 'quest_completed'),
        supabase.from('chef_visibility_scores')
          .select('chef_id, engagement_score')
          .in('chef_id', allChefIds),
      ])

      const liveChefIds = new Set((liveVideos ?? []).map(v => v.chef_id))
      const profileIds = (chefRows ?? []).map(c => c.id)
      const { data: profileRows } = profileIds.length > 0
        ? await supabase.from('profiles').select('id, display_name, avatar_url').in('id', profileIds)
        : { data: [] }

      const profileMap = Object.fromEntries((profileRows ?? []).map(p => [p.id, p]))

      const questsCompletedMap: Record<string, number> = {}
      for (const e of engagementRows ?? []) {
        questsCompletedMap[e.chef_id] = (questsCompletedMap[e.chef_id] ?? 0) + 1
      }

      const visibilityMap: Record<string, number> = {}
      for (const v of visibilityRows ?? []) {
        visibilityMap[v.chef_id] = v.engagement_score
      }

      guildChefs = (chefRows ?? []).map(c => {
        const p = profileMap[c.id]
        const xp = chefXpMap[c.id] ?? 0
        return {
          id: c.id,
          slug: c.slug,
          display_name: p?.display_name ?? 'Chef',
          avatar_url: p?.avatar_url ?? null,
          tagline: c.tagline,
          is_live: liveChefIds.has(c.id),
          is_followed: followedSet.has(c.id),
          is_subscribed: subscribedSet.has(c.id),
          channelXp: xp,
          channelLevel: xpToLevel(xp),
          questsCompleted: questsCompletedMap[c.id] ?? 0,
          visibilityScore: visibilityMap[c.id] ?? 0,
        }
      })
    }
  }

  return (
    <QuestWorldClient
      profile={profile}
      quests={quests ?? []}
      completedKeys={completedKeys}
      platformXp={platformXp}
      level={level}
      guildChefs={guildChefs}
      equipment={equipment}
      questChefMap={questChefMap}
    />
  )
}

function xpToLevel(xp: number): number {
  return Math.min(60, Math.floor(Math.sqrt(xp / 100)) + 1)
}
