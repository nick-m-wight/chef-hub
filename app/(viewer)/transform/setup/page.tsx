export const dynamic = 'force-dynamic'

import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth/utils'
import { TransformSetupForm } from './setup-form'

export const metadata = { title: 'Set Up Your Profile — ChefHub Transform' }

export default async function TransformSetupPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/sign-in')

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-lg mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-serif font-bold text-ice mb-2">Your Transform Profile</h1>
          <p className="text-mid text-sm">
            We use this to calculate your daily points budget. It stays private.
          </p>
        </div>
        <TransformSetupForm />
      </div>
    </div>
  )
}
