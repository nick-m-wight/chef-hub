'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, BookOpen, CalendarDays, Salad } from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/library', label: 'Library', icon: BookOpen },
  { href: '/bookings', label: 'Bookings', icon: CalendarDays },
  { href: '/transform', label: 'Transform', icon: Salad },
]

export function ViewerNav() {
  const pathname = usePathname()

  return (
    <nav className="flex gap-1 p-1 bg-panel border border-raised rounded-xl">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-sans transition-colors',
              active
                ? 'bg-raised text-ice'
                : 'text-mid hover:text-ice hover:bg-raised/50'
            )}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
