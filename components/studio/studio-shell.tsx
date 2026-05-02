'use client'

import { useState } from 'react'
import { Menu } from 'lucide-react'
import { StudioSidebar } from './sidebar'
import { cn } from '@/lib/utils'

interface StudioShellProps {
  children: React.ReactNode
  isLive: boolean
  chef: { name: string; avatar: string | null }
}

export function StudioShell({ children, isLive, chef }: StudioShellProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex bg-bg min-h-screen">
      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 inset-x-0 z-40 h-14 bg-deep border-b border-raised flex items-center px-4 gap-3 shrink-0">
        <button
          onClick={() => setOpen(true)}
          className="p-2 rounded-lg text-mid hover:text-ice hover:bg-raised transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="font-serif text-xl font-bold text-ice tracking-tight">ChefHub</span>
      </div>

      {/* Sidebar — slide-in drawer on mobile, static on desktop */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 transition-transform duration-200 ease-in-out',
          'md:static md:translate-x-0 md:z-auto md:transition-none',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <StudioSidebar isLive={isLive} chef={chef} onNavClick={() => setOpen(false)} />
      </div>

      {/* Mobile backdrop */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-bg/80 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Main content — offset by mobile top bar height */}
      <div className="flex-1 overflow-auto min-w-0 pt-14 md:pt-0">
        {children}
      </div>
    </div>
  )
}
