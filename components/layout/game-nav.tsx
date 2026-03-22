import Link from 'next/link'
import { getCurrentUser } from '@/lib/auth/utils'
import { UserMenu } from './user-menu'
import { Tv2 } from 'lucide-react'

const NAV_LINKS = [
  { href: '/quest',            label: 'Map',        icon: '🗺️' },
  { href: '/watch',            label: 'The Stage',  icon: '🎬' },
  { href: '/shop',             label: 'The Market', icon: '🏺' },
  { href: '/watch?tab=chefs',  label: 'Chefs',      icon: '⚔️' },
  { href: '/quest/character',  label: 'Kitchen',    icon: '🍳' },
]

export async function GameNav({ activePath }: { activePath?: string }) {
  const user = await getCurrentUser()
  const isChef = user?.profile?.role === 'chef'

  return (
    <header className="sticky top-0 z-40 w-full border-b border-quest-gold/20 bg-quest-panel/95 backdrop-blur-sm">
      <div className="flex h-14 items-center justify-between px-5 gap-4">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <span className="text-lg animate-flicker group-hover:animate-none">🔥</span>
          <span className="font-serif text-base font-bold text-quest-gold-light italic tracking-wide">
            ChefHub
          </span>
        </Link>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ href, label, icon }) => {
            const active = activePath ? activePath === href || activePath.startsWith(href.split('?')[0]) : false
            return (
              <Link
                key={href}
                href={href}
                className={`
                  flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs transition-all
                  ${active
                    ? 'text-quest-gold bg-quest-gold/10 border border-quest-gold/30'
                    : 'text-mid hover:text-quest-gold-light hover:bg-raised/60'
                  }
                `}
              >
                <span className="text-sm leading-none">{icon}</span>
                {label}
              </Link>
            )
          })}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <>
              {isChef && (
                <Link
                  href="/studio"
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-signal/10 border border-signal/30 text-signal rounded-lg text-xs font-mono hover:bg-signal/20 transition-colors"
                >
                  <Tv2 className="w-3.5 h-3.5" />
                  Studio
                </Link>
              )}
              <UserMenu profile={user.profile} chefSlug={user.chef?.slug ?? null} />
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/sign-in"
                className="font-mono text-xs text-mid hover:text-quest-gold-light transition-colors px-3 py-1.5"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="font-mono text-xs px-3 py-1.5 rounded-lg bg-quest-gold/15 border border-quest-gold/35 text-quest-gold hover:bg-quest-gold/25 transition-colors"
              >
                Join the Guild
              </Link>
            </div>
          )}
        </div>

      </div>
    </header>
  )
}
