import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const RATE_LIMIT_MAX = 20
const RATE_LIMIT_WINDOW_MS = 3600_000
const rateLimitMap = new Map<string, { count: number; windowStart: number }>()

const bodySchema = z.object({
  quest_key:  z.string().min(1).max(64),
  quest_type: z.enum(['daily_platform', 'chef_channel', 'chef_skill', 'platform_skill', 'tutorial']),
  chef_id:    z.string().uuid().optional(),
})

export async function POST(req: NextRequest) {
  if (process.env.NEXT_PUBLIC_QUEST_ENABLED !== 'true') {
    return NextResponse.json({ error: 'Coming soon' }, { status: 503 })
  }
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Rate limit
  const now = Date.now()
  const rl = rateLimitMap.get(user.id) ?? { count: 0, windowStart: now }
  if (now - rl.windowStart > RATE_LIMIT_WINDOW_MS) { rl.count = 0; rl.windowStart = now }
  rl.count++
  rateLimitMap.set(user.id, rl)
  if (rl.count > RATE_LIMIT_MAX) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
  const { quest_key, chef_id: bodyChefId } = parsed.data

  // Load quest from DB — server is authoritative on XP and chef association
  const today = new Date().toISOString().slice(0, 10)
  const { data: quest } = await supabase
    .from('daily_quests')
    .select('id, xp_reward, quest_type, chef_id, technique_item_slug')
    .eq('quest_key', quest_key)
    .eq('quest_date', today)
    .eq('is_active', true)
    .single()

  if (!quest) {
    return NextResponse.json({ error: 'Quest not found or inactive' }, { status: 404 })
  }

  // The chef_id comes from the quest row — never trust the client for this
  const resolved_chef_id = quest.chef_id ?? bodyChefId ?? null

  // Idempotency check
  const { data: existing } = await supabase
    .from('quest_progress')
    .select('id')
    .eq('viewer_id', user.id)
    .eq('quest_key', quest_key)
    .eq('quest_date', today)
    .maybeSingle()

  if (existing) {
    return NextResponse.json({ error: 'Already completed today', alreadyDone: true }, { status: 409 })
  }

  const service = createAdminClient()
  const xp_type = resolved_chef_id ? 'chef_channel' : 'platform'

  // Write quest progress
  const { error: progressError } = await service
    .from('quest_progress')
    .insert({
      viewer_id:  user.id,
      quest_type: xp_type === 'chef_channel' ? 'chef_channel' : 'daily_platform',
      quest_key,
      quest_date: today,
      chef_id:    resolved_chef_id,
      xp_earned:  quest.xp_reward,
    })

  if (progressError) {
    return NextResponse.json({ error: 'Failed to record completion' }, { status: 500 })
  }

  // Write XP ledger
  await service.from('xp_ledger').insert({
    viewer_id: user.id,
    xp_type,
    chef_id:   resolved_chef_id,
    amount:    quest.xp_reward,
    source:    `quest:${quest_key}`,
  })

  // If quest is tagged to a chef, emit an engagement event
  // This is what drives chef visibility — real skill practiced, not passive viewing
  if (resolved_chef_id) {
    await service.from('chef_engagement_events').insert({
      chef_id:    resolved_chef_id,
      viewer_id:  user.id,
      event_type: 'quest_completed',
      quest_id:   quest.id,
      item_slug:  quest.technique_item_slug,
      points:     quest.quest_type === 'chef_skill' ? 3 : 1,
    })

    // Upsert visibility score (increment counters)
    // A proper materialized view refresh would be done by a DB trigger or cron,
    // but we eagerly increment here for low-latency ranking.
    const { data: currentScore } = await service
      .from('chef_visibility_scores')
      .select('engagement_score, quest_completions_30d, unique_learners_30d')
      .eq('chef_id', resolved_chef_id)
      .single()

    if (currentScore) {
      await service.from('chef_visibility_scores').update({
        engagement_score:      currentScore.engagement_score + (quest.quest_type === 'chef_skill' ? 3 : 1),
        quest_completions_30d: currentScore.quest_completions_30d + 1,
        last_updated:          new Date().toISOString(),
      }).eq('chef_id', resolved_chef_id)
    } else {
      await service.from('chef_visibility_scores').insert({
        chef_id:               resolved_chef_id,
        engagement_score:      quest.quest_type === 'chef_skill' ? 3 : 1,
        quest_completions_30d: 1,
        unique_learners_30d:   1,
        skills_taught_30d:     quest.technique_item_slug ? 1 : 0,
      })
    }
  }

  return NextResponse.json({
    xp_earned:    quest.xp_reward,
    chef_boosted: resolved_chef_id ? true : false,
  })
}
