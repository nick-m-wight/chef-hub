'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'

interface MapNode {
  id: string
  label: string
  subLabel: string
  href: string | null   // null = coming soon, not navigable
  x: number
  y: number
  icon: string
  active?: boolean      // currently active/home
  current?: boolean     // player is here right now
}

const NODES: MapNode[] = [
  { id: 'hearth',     label: 'The Hearth',   subLabel: 'Home',           href: '/',                  x: 50, y: 50, icon: '🔥', active: true },
  { id: 'stage',      label: 'The Stage',    subLabel: 'Watch & stream', href: '/watch',             x: 50, y: 16, icon: '🎬' },
  { id: 'kitchen',    label: 'The Kitchen',  subLabel: 'Browse chefs',   href: '/watch?tab=chefs',   x: 18, y: 50, icon: '🍳' },
  { id: 'pantry',     label: 'The Pantry',   subLabel: 'Daily quests',   href: '/quest',             x: 82, y: 50, icon: '📋', current: true },
  { id: 'market',     label: 'The Market',   subLabel: 'Shop',           href: '/shop',              x: 20, y: 22, icon: '🏺' },
  { id: 'character',  label: 'My Kitchen',   subLabel: 'Equipment rack', href: '/quest/character',   x: 80, y: 22, icon: '⚔️' },
  { id: 'cellar',     label: 'The Cellar',   subLabel: 'Leaderboard',    href: null,                 x: 50, y: 84, icon: '🍷' },
]

const PATHS = [
  { from: 'hearth', to: 'stage' },
  { from: 'hearth', to: 'kitchen' },
  { from: 'hearth', to: 'pantry' },
  { from: 'hearth', to: 'market' },
  { from: 'hearth', to: 'character' },
  { from: 'hearth', to: 'cellar' },
]

export function WorldMap() {
  const nodeMap = Object.fromEntries(NODES.map(n => [n.id, n]))

  return (
    <div className="relative w-full h-full min-h-[420px] rounded-xl overflow-hidden border border-quest-gold/20 bg-quest-panel">
      {/* Fog overlay */}
      <div className="absolute inset-0 bg-gradient-radial from-transparent via-transparent to-black/60 pointer-events-none z-10" />

      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-amber/5 blur-3xl" />
        <div className="absolute top-1/4 left-1/4 w-24 h-24 rounded-full bg-signal/5 blur-2xl" />
        <div className="absolute bottom-1/4 right-1/4 w-24 h-24 rounded-full bg-quest-gold/5 blur-2xl" />
      </div>

      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
        {/* Connection paths */}
        {PATHS.map(({ from, to }) => {
          const a = nodeMap[from]
          const b = nodeMap[to]
          if (!a || !b) return null
          const isComingSoon = !b.href
          return (
            <line
              key={`${from}-${to}`}
              x1={a.x} y1={a.y} x2={b.x} y2={b.y}
              stroke={isComingSoon ? 'rgba(58,58,80,0.5)' : 'rgba(201,168,76,0.2)'}
              strokeWidth="0.4"
              strokeDasharray="1.5 1"
            />
          )
        })}

        {/* Node glow rings */}
        {NODES.map(node => (
          <circle
            key={`glow-${node.id}`}
            cx={node.x} cy={node.y}
            r={node.active || node.current ? 5 : 3.5}
            fill="none"
            stroke={
              node.current ? 'rgba(91,143,239,0.4)'
              : node.active ? 'rgba(201,168,76,0.35)'
              : node.href ? 'rgba(201,168,76,0.12)'
              : 'rgba(58,58,80,0.3)'
            }
            strokeWidth="0.5"
          />
        ))}
      </svg>

      {/* Nodes */}
      {NODES.map(node => {
        const isComingSoon = !node.href
        const isCurrentPage = node.current

        const inner = (
          <div className={cn(
            'relative flex flex-col items-center gap-1',
            node.id === 'hearth' ? 'scale-110' : '',
          )}>
            {node.id === 'hearth' ? (
              <div className="text-2xl animate-flicker drop-shadow-[0_0_8px_rgba(255,140,66,0.8)]">
                {node.icon}
              </div>
            ) : (
              <div className={cn(
                'w-9 h-9 rounded-full flex items-center justify-center text-base border transition-all duration-200',
                isComingSoon
                  ? 'bg-raised/30 border-muted/20 opacity-40 cursor-not-allowed'
                  : isCurrentPage
                  ? 'bg-signal/15 border-signal/50 shadow-[0_0_8px_rgba(91,143,239,0.3)]'
                  : 'bg-raised/80 border-quest-gold/30 group-hover:border-quest-gold/70 group-hover:bg-slate/80',
              )}>
                {node.icon}
              </div>
            )}

            {/* Tooltip */}
            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute -bottom-11 left-1/2 -translate-x-1/2 pointer-events-none whitespace-nowrap z-30">
              <div className="bg-quest-panel border border-quest-gold/40 rounded px-2 py-1 text-center shadow-lg">
                <div className="text-quest-gold font-mono text-xs font-semibold leading-tight">
                  {node.label}
                  {isComingSoon && <span className="ml-1 text-muted font-normal">·</span>}
                </div>
                <div className="font-mono text-[10px] text-mid">
                  {isComingSoon ? '🔒 Coming soon' : node.subLabel}
                </div>
              </div>
            </div>

            {/* Hearth always-visible label */}
            {node.id === 'hearth' && (
              <div className="text-quest-gold font-mono text-[11px] font-semibold whitespace-nowrap mt-0.5">
                The Hearth
              </div>
            )}

            {/* "You are here" indicator */}
            {isCurrentPage && (
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-signal border border-bg shadow-[0_0_5px_rgba(91,143,239,0.8)] animate-pulse" />
            )}
          </div>
        )

        if (isComingSoon) {
          return (
            <div
              key={node.id}
              className="absolute -translate-x-1/2 -translate-y-1/2 group z-20"
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
            >
              {inner}
            </div>
          )
        }

        return (
          <Link
            key={node.id}
            href={node.href!}
            className="absolute -translate-x-1/2 -translate-y-1/2 group z-20"
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
            aria-label={node.label}
          >
            {inner}
          </Link>
        )
      })}

      {/* Corner label */}
      <div className="absolute top-3 left-3 z-20">
        <span className="font-mono text-xs text-quest-gold/40 tracking-widest uppercase">World Map</span>
      </div>
    </div>
  )
}
