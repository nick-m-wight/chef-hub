'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function QuestOptIn() {
  const router = useRouter()
  const [loading, setLoading] = useState<'in' | 'out' | null>(null)

  const respond = async (optedIn: boolean) => {
    setLoading(optedIn ? 'in' : 'out')
    await fetch('/api/quest/opt-in', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ opted_in: optedIn }),
    })
    if (optedIn) {
      router.refresh()
    } else {
      router.push('/dashboard')
    }
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-8">

        {/* Icon */}
        <div className="text-6xl">🍳</div>

        {/* Heading */}
        <div className="space-y-3">
          <h1 className="text-4xl font-serif font-bold text-ice">ChefHub Quest</h1>
          <p className="text-mid font-sans text-base leading-relaxed">
            Complete daily cooking challenges, earn XP, unlock real kitchen gear for your character,
            and climb the leaderboard alongside your favorite chefs.
          </p>
          <p className="text-muted font-sans text-sm">
            Totally optional — you can always find it later in your profile.
          </p>
        </div>

        {/* Perks */}
        <div className="bg-panel border border-raised rounded-xl p-5 text-left space-y-3">
          {[
            { icon: '⚔️', text: 'Daily quests that teach real cooking techniques' },
            { icon: '🎒', text: 'Unlock knives, cookware, aprons & seasonal items' },
            { icon: '🏆', text: 'Compete in monthly city challenges with your chef' },
          ].map(({ icon, text }) => (
            <div key={text} className="flex items-start gap-3">
              <span className="text-xl shrink-0">{icon}</span>
              <span className="font-sans text-sm text-mid leading-snug">{text}</span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <button
            onClick={() => respond(true)}
            disabled={loading !== null}
            className="w-full py-3 rounded-xl font-mono text-sm font-semibold bg-quest-gold/15 border border-quest-gold/40 text-quest-gold hover:bg-quest-gold/25 transition-colors disabled:opacity-50"
          >
            {loading === 'in' ? 'Starting quest…' : "Let's go →"}
          </button>
          <button
            onClick={() => respond(false)}
            disabled={loading !== null}
            className="w-full py-2 font-sans text-sm text-muted hover:text-mid transition-colors disabled:opacity-50"
          >
            {loading === 'out' ? 'Saving…' : 'Skip — just let me cook'}
          </button>
        </div>

      </div>
    </div>
  )
}
