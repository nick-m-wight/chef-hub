export const dynamic = 'force-dynamic'

import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getCurrentUser } from '@/lib/auth/utils'
import { createAdminClient } from '@/lib/supabase/server'
import { TrendingDown, Users } from 'lucide-react'
import { TodaySummary } from './today-summary'

export const metadata = { title: 'Transform — ChefHub' }

export default async function TransformPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/sign-in')

  const supabase = createAdminClient()

  const [{ data: profile }, communityRes] = await Promise.all([
    supabase
      .from('user_health_profiles')
      .select('current_weight_lbs, goal_weight_lbs, is_challenge_participant')
      .eq('viewer_id', user.id)
      .single(),
    fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/transform/community`, { cache: 'no-store' })
      .then((r) => r.json())
      .catch(() => ({ participants: 0, totalLbsLost: 0 })),
  ])

  if (!profile) redirect('/transform/setup')

  const lbsToGo =
    profile.goal_weight_lbs && profile.current_weight_lbs > profile.goal_weight_lbs
      ? Math.round((profile.current_weight_lbs - profile.goal_weight_lbs) * 10) / 10
      : null

  return (
    <div className="min-h-screen pt-6 pb-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-serif font-bold text-ice">Transform</h1>
          <p className="text-mid text-sm mt-1">Your personal weight loss tracker</p>
        </div>

        {/* Today's points — client component, always fetches fresh */}
        <TodaySummary />

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-panel border border-raised rounded-2xl p-4 text-center">
            <TrendingDown className="w-5 h-5 text-green mx-auto mb-2" />
            <p className="text-lg font-serif font-bold text-ice">
              {lbsToGo !== null ? `${lbsToGo} lbs` : '—'}
            </p>
            <p className="text-xs text-muted">to goal</p>
          </div>
          <div className="bg-panel border border-raised rounded-2xl p-4 text-center">
            <Users className="w-5 h-5 text-signal mx-auto mb-2" />
            <p className="text-lg font-serif font-bold text-ice">{communityRes.participants}</p>
            <p className="text-xs text-muted">in challenge</p>
          </div>
        </div>

        {/* Community total */}
        <div className="bg-panel border border-raised rounded-2xl p-6 mb-6">
          <p className="text-xs font-mono text-muted uppercase tracking-wider mb-3">Community total</p>
          <div className="flex items-baseline gap-2">
            <p className="text-4xl font-serif font-bold text-green">
              {communityRes.totalLbsLost.toLocaleString()}
            </p>
            <p className="text-mid">lbs lost together</p>
          </div>
          {!profile.is_challenge_participant && (
            <p className="text-xs text-muted mt-3">
              <Link href="/transform/setup" className="text-signal hover:underline">
                Join the challenge
              </Link>{' '}
              to add your progress to this total.
            </p>
          )}
        </div>

        <div className="mt-8 text-center">
          <Link href="/transform/setup" className="text-xs text-muted hover:text-mid transition-colors">
            Update profile / points budget
          </Link>
        </div>
      </div>
    </div>
  )
}
