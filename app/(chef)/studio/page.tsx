import Link from 'next/link'
import { AlertTriangle } from 'lucide-react'
import { requireChef } from '@/lib/auth/utils'
import { getStudioContent } from '@/lib/data/studio'
import { ContentLibrary } from '@/components/studio/content-library'

export const metadata = { title: 'Studio — ChefHub' }

export default async function StudioPage() {
  const user = await requireChef()
  const items = await getStudioContent(user.chef!.id)
  const stripeConnected = !!user.chef?.stripe_account_id

  return (
    <main className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Studio</h1>
        <p className="text-mid text-sm mt-1">Manage your content and channel</p>
      </div>

      {!stripeConnected && (
        <div className="mb-6 flex items-start gap-3 p-4 bg-amber/10 border border-amber/30 rounded-xl">
          <AlertTriangle className="w-5 h-5 text-amber shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-amber mb-0.5">Stripe not connected</p>
            <p className="text-xs text-mid">Connect Stripe to accept payments from subscribers, tips, and sales.</p>
          </div>
          <Link
            href="/studio/connect"
            className="shrink-0 px-3 py-1.5 bg-amber text-bg rounded-lg text-xs font-sans font-medium hover:bg-amber/90 transition-colors"
          >
            Connect
          </Link>
        </div>
      )}

      <ContentLibrary items={items} />
    </main>
  )
}
