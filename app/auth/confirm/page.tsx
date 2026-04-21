'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'

export default function AuthConfirmPage() {
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const hash = window.location.hash.slice(1)
    const params = new URLSearchParams(hash)
    const accessToken = params.get('access_token')
    const refreshToken = params.get('refresh_token')

    if (!accessToken || !refreshToken) {
      setError('Invalid or expired sign-in link. Please request a new one.')
      return
    }

    const supabase = createClient()
    supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
      .then(async ({ data, error: sessionError }) => {
        if (sessionError || !data.session) {
          setError('Sign-in link has expired. Please request a new one.')
          return
        }
        const { data: profile } = await supabase
          .from('profiles')
          .select('role, onboarding_complete')
          .eq('id', data.session.user.id)
          .single()

        if (profile?.role === 'chef') router.replace('/studio/profile')
        else if (profile?.role === 'admin') router.replace('/admin/dashboard')
        else if (!profile?.onboarding_complete) router.replace('/onboarding')
        else router.replace('/dashboard')
      })
  }, [router])

  if (error) {
    return (
      <main className="min-h-screen bg-bg flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <p className="text-red font-medium mb-2">Sign-in failed</p>
          <p className="text-mid text-sm mb-6">{error}</p>
          <a href="/auth/signin" className="text-signal text-sm hover:underline">Back to sign in</a>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-bg flex items-center justify-center">
      <div className="flex items-center gap-3 text-mid">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span className="text-sm">Signing you in…</span>
      </div>
    </main>
  )
}
