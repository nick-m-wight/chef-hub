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
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Studio</h1>
        <p className="text-mid text-sm mt-1">Manage your content and channel</p>
      </div>

      {!user.chef!.stripe_account_id && <StripeConnectBanner className="mb-8" />}

      <ContentLibrary stats={stats} items={items} />
    </main>
  )
}
