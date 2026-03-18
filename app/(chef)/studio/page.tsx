import Link from 'next/link'
import { Plus } from 'lucide-react'
import { requireChef } from '@/lib/auth/utils'
import { getStudioStats, getStudioContent } from '@/lib/data/studio'
import { ContentLibrary } from '@/components/studio/content-library'
import { StripeConnectBanner } from '@/components/studio/stripe-connect-banner'

export const metadata = { title: 'Studio — ChefHub' }

export default async function StudioPage() {
  const user = await requireChef()
  const [stats, items] = await Promise.all([
    getStudioStats(user.chef!.id),
    getStudioContent(user.chef!.id),
  ])

  return (
    <main className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-serif font-bold text-ice">Studio</h1>
          <p className="text-mid text-sm mt-1">Manage your content and channel</p>
        </div>
        <Link
          href="/studio/upload"
          className="flex items-center gap-2 px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Upload
        </Link>
      </div>

      {!user.chef!.stripe_account_id && <StripeConnectBanner className="mb-8" />}

      <ContentLibrary stats={stats} items={items} />
    </main>
  )
}
