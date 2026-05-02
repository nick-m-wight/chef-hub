'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutGrid,
  Calendar,
  ShoppingBag,
  Users,
  Upload,
  Radio,
  BarChart2,
  CalendarDays,
  ChevronLeft,
  LogOut,
} from 'lucide-react'
import { Avatar } from '@/components/ui'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'

interface StudioSidebarProps {
  isLive: boolean
  chef: { name: string; avatar: string | null }
  onNavClick?: () => void
}

type NavItem = {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  exact?: boolean
  showLiveDot?: boolean
}

type NavSection = { label: string; items: NavItem[] }

const navSections: NavSection[] = [
  {
    label: 'Content',
    items: [
      { label: 'Library', href: '/studio', icon: LayoutGrid, exact: true },
    ],
  },
  {
    label: 'Monetize',
    items: [
      { label: 'Merch', href: '/studio/merch', icon: ShoppingBag },
      { label: 'Classes', href: '/studio/classes', icon: Users },
      { label: 'Uploads', href: '/studio/upload', icon: Upload },
    ],
  },
  {
    label: 'Events',
    items: [
      { label: 'Bookings', href: '/studio/bookings', icon: CalendarDays },
      { label: 'Popups', href: '/studio/popups', icon: Calendar },
    ],
  },
  {
    label: 'Broadcast',
    items: [{ label: 'Go Live', href: '/studio/go-live', icon: Radio, showLiveDot: true }],
  },
  {
    label: 'Analytics',
    items: [{ label: 'Insights', href: '/studio/insights', icon: BarChart2 }],
  },
]

export function StudioSidebar({ isLive, chef, onNavClick }: StudioSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleSignOut() {
    await createClient().auth.signOut()
    window.location.href = '/'
  }

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href)

  return (
    <aside className="w-60 min-h-screen bg-deep border-r border-raised flex flex-col shrink-0 sticky top-0 h-screen overflow-y-auto">
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-raised shrink-0">
        <Link
          href="/"
          className="flex items-center gap-1 text-mid hover:text-ice transition-colors group"
          title="Back to site"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span className="font-serif text-xl font-bold text-ice tracking-tight group-hover:text-ice">ChefHub</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 space-y-6">
        {navSections.map((section) => (
          <div key={section.label}>
            <p className="text-[10px] font-mono text-muted uppercase tracking-[0.15em] px-2 mb-1.5">
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon
                const active = isActive(item.href, item.exact)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavClick}
                    className={cn(
                      'flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm font-sans transition-colors',
                      active
                        ? 'bg-raised text-ice'
                        : 'text-mid hover:text-ice hover:bg-slate'
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {'showLiveDot' in item && item.showLiveDot && (
                      <span
                        className={cn(
                          'w-1.5 h-1.5 rounded-full shrink-0',
                          isLive ? 'bg-red animate-pulse-slow' : 'bg-muted'
                        )}
                      />
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Chef info */}
      <div className="p-3 border-t border-raised shrink-0 space-y-1">
        <Link
          href="/studio/profile"
          onClick={onNavClick}
          className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-raised transition-colors"
        >
          <Avatar src={chef.avatar} alt={chef.name} fallback={chef.name} size="sm" />
          <div className="min-w-0">
            <p className="text-sm text-ice font-medium truncate">{chef.name}</p>
            <p className="text-[11px] text-muted font-mono">Edit profile</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-muted hover:text-red hover:bg-red/5 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span className="text-sm font-sans">Sign out</span>
        </button>
      </div>
    </aside>
  )
}
