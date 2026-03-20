export const dynamic = 'force-dynamic'

import { requireChef } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import { DollarSign, TrendingUp, Users, ShoppingBag, Heart, CalendarCheck } from 'lucide-react'

export const metadata = { title: 'Earnings — ChefHub' }

function fmt(cents: number) {
  return `$${(cents / 100).toFixed(2)}`
}

export default async function EarningsPage() {
  const user = await requireChef()
  const supabase = await createClient()
  const chefId = user.chef!.id

  const [
    { data: tips },
    { data: unlocks },
    { data: channelSubs },
    { data: bookings },
    { data: merch },
  ] = await Promise.all([
    supabase
      .from('tips')
      .select('amount_cents, created_at, message')
      .eq('chef_id', chefId)
      .order('created_at', { ascending: false }),
    supabase
      .from('content_unlocks')
      .select('amount_cents, created_at, video_id')
      .in(
        'video_id',
        await supabase
          .from('videos')
          .select('id')
          .eq('chef_id', chefId)
          .then((r) => (r.data ?? []).map((v) => v.id))
      )
      .order('created_at', { ascending: false }),
    supabase
      .from('channel_subscriptions')
      .select('price_cents, status, current_period_end')
      .eq('chef_id', chefId),
    supabase
      .from('bookings')
      .select('total_cents, status, booking_date')
      .eq('chef_id', chefId)
      .in('status', ['confirmed', 'completed'])
      .order('booking_date', { ascending: false }),
    supabase
      .from('merch')
      .select('title, price_cents, sales_count, fulfillment')
      .eq('chef_id', chefId)
      .not('published_at', 'is', null)
      .gt('sales_count', 0)
      .order('sales_count', { ascending: false }),
  ])

  // Revenue calculations using CLAUDE.md splits
  const tipEarnings = (tips ?? []).reduce((s, t) => s + Math.floor(t.amount_cents * 0.88), 0)
  const unlockEarnings = (unlocks ?? []).reduce((s, u) => s + Math.floor(u.amount_cents * 0.70), 0)
  const activeSubs = (channelSubs ?? []).filter((s) => s.status === 'active')
  const subMonthlyRecurring = activeSubs.reduce((s, c) => s + Math.floor(c.price_cents * 0.70), 0)
  const bookingEarnings = (bookings ?? []).reduce((s, b) => s + Math.floor(b.total_cents * 0.82), 0)
  const merchEarnings = (merch ?? []).reduce(
    (s, m) => s + Math.floor(m.price_cents * m.sales_count * 0.85), 0
  )

  const totalEarnings = tipEarnings + unlockEarnings + bookingEarnings + merchEarnings

  const stats = [
    {
      label: 'Total earned',
      value: fmt(totalEarnings),
      sub: 'All time, after platform fees',
      icon: <DollarSign className="w-4 h-4 text-gold" />,
      color: 'gold',
    },
    {
      label: 'Monthly recurring',
      value: fmt(subMonthlyRecurring),
      sub: `${activeSubs.length} active subscriber${activeSubs.length !== 1 ? 's' : ''}`,
      icon: <Users className="w-4 h-4 text-signal" />,
      color: 'signal',
    },
    {
      label: 'Tips received',
      value: fmt(tipEarnings),
      sub: `${(tips ?? []).length} tip${(tips ?? []).length !== 1 ? 's' : ''}`,
      icon: <Heart className="w-4 h-4 text-red" />,
      color: 'red',
    },
    {
      label: 'Merch earnings',
      value: fmt(merchEarnings),
      sub: `${(merch ?? []).reduce((s, m) => s + m.sales_count, 0)} units sold`,
      icon: <ShoppingBag className="w-4 h-4 text-green" />,
      color: 'green',
    },
  ]

  // Recent activity — merge tips + unlocks, sorted by date
  type ActivityItem = { type: string; label: string; amount: number; date: string }
  const activity: ActivityItem[] = [
    ...(tips ?? []).slice(0, 10).map((t) => ({
      type: 'tip',
      label: t.message ? `Tip: "${t.message.slice(0, 40)}"` : 'Tip received',
      amount: Math.floor(t.amount_cents * 0.88),
      date: t.created_at,
    })),
    ...(unlocks ?? []).slice(0, 10).map((u) => ({
      type: 'unlock',
      label: 'Content unlock',
      amount: Math.floor(u.amount_cents * 0.70),
      date: u.created_at,
    })),
    ...(bookings ?? []).slice(0, 5).map((b) => ({
      type: 'booking',
      label: `Booking — ${new Date(b.booking_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
      amount: Math.floor(b.total_cents * 0.82),
      date: b.booking_date,
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 15)

  const activityIcon: Record<string, React.ReactNode> = {
    tip: <Heart className="w-3.5 h-3.5 text-red" />,
    unlock: <TrendingUp className="w-3.5 h-3.5 text-signal" />,
    booking: <CalendarCheck className="w-3.5 h-3.5 text-green" />,
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-ice">Earnings</h1>
          <p className="text-mid text-sm mt-1">Your revenue after ChefHub fees</p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-4 mb-10">
          {stats.map((s) => (
            <div key={s.label} className="bg-panel border border-raised rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                {s.icon}
                <span className="text-xs font-mono text-muted uppercase tracking-wider">{s.label}</span>
              </div>
              <p className="text-3xl font-serif font-bold text-ice mb-1">{s.value}</p>
              <p className="text-xs text-muted">{s.sub}</p>
            </div>
          ))}
        </div>

        {/* Breakdown */}
        <div className="bg-panel border border-raised rounded-2xl p-6 mb-8">
          <h2 className="text-sm font-mono text-muted uppercase tracking-wider mb-5">Revenue breakdown</h2>
          <div className="space-y-3">
            {[
              { label: 'Bookings', amount: bookingEarnings, pct: '82%', count: (bookings ?? []).length },
              { label: 'Merch sales', amount: merchEarnings, pct: '85%', count: null },
              { label: 'Content unlocks', amount: unlockEarnings, pct: '70%', count: (unlocks ?? []).length },
              { label: 'Tips', amount: tipEarnings, pct: '88%', count: (tips ?? []).length },
            ]
              .sort((a, b) => b.amount - a.amount)
              .map(({ label, amount, pct, count }) => (
                <div key={label} className="flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm text-ice">{label}</span>
                      <div className="flex items-center gap-3">
                        {count !== null && (
                          <span className="text-xs text-muted font-mono">{count}×</span>
                        )}
                        <span className="text-xs text-muted font-mono">{pct} split</span>
                        <span className="text-sm font-mono text-ice w-20 text-right">{fmt(amount)}</span>
                      </div>
                    </div>
                    <div className="h-1.5 rounded-full bg-raised overflow-hidden">
                      <div
                        className="h-full rounded-full bg-signal/60"
                        style={{ width: totalEarnings > 0 ? `${(amount / totalEarnings) * 100}%` : '0%' }}
                      />
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Top merch */}
        {(merch ?? []).length > 0 && (
          <div className="bg-panel border border-raised rounded-2xl p-6 mb-8">
            <h2 className="text-sm font-mono text-muted uppercase tracking-wider mb-4">Top merch</h2>
            <div className="space-y-3">
              {(merch ?? []).slice(0, 5).map((m) => (
                <div key={m.title} className="flex items-center justify-between">
                  <span className="text-sm text-mid truncate flex-1 mr-4">{m.title}</span>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-xs text-muted font-mono">{m.sales_count} sold</span>
                    <span className="text-sm font-mono text-ice">
                      {fmt(Math.floor(m.price_cents * m.sales_count * 0.85))}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent activity */}
        <div className="bg-panel border border-raised rounded-2xl p-6">
          <h2 className="text-sm font-mono text-muted uppercase tracking-wider mb-4">Recent activity</h2>
          {activity.length === 0 ? (
            <p className="text-muted text-sm text-center py-8">No activity yet — get out there and cook!</p>
          ) : (
            <div className="space-y-3">
              {activity.map((item, i) => (
                <div key={i} className="flex items-center gap-3 py-2 border-b border-raised last:border-0">
                  <div className="w-7 h-7 rounded-lg bg-raised flex items-center justify-center shrink-0">
                    {activityIcon[item.type]}
                  </div>
                  <p className="text-sm text-mid flex-1 truncate">{item.label}</p>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-mono text-green">+{fmt(item.amount)}</p>
                    <p className="text-[10px] text-muted">
                      {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
