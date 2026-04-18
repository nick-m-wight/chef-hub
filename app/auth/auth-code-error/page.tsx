'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'

// Handles implicit-flow magic links where Supabase puts #access_token= in the hash.
// The server-side callback can't read the hash, so it falls through here.
// The Supabase browser client auto-detects the hash token and fires onAuthStateChange.
export default function AuthCodeErrorPage() {
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const supabase = createClient()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role, onboarding_complete')
          .eq('id', session.user.id)
          .single()

        if (profile?.role === 'chef') router.replace('/studio')
        else if (profile?.role === 'admin') router.replace('/admin/dashboard')
        else if (!profile?.onboarding_complete) router.replace('/onboarding')
        else router.replace('/dashboard')
      }
    })

    // If no hash token present at all, show error immediately
    const hash = window.location.hash
    if (!hash.includes('access_token')) {
      setError('Invalid or expired sign-in link. Please request a new one.')
    } else {
      // Give the client time to auto-detect and process the hash
      const timeout = setTimeout(() => {
        setError('Sign-in link has expired. Please request a new one.')
      }, 5000)
      return () => {
        clearTimeout(timeout)
        subscription.unsubscribe()
      }
    }

    return () => subscription.unsubscribe()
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
