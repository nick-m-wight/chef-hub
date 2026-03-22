'use client'

import Link from 'next/link'

interface MapNode {
  id: string
  label: string
  subLabel: string
  href: string
  x: number
  y: number
  icon: string
  active?: boolean
}

const NODES: MapNode[] = [
  { id: 'hearth',      label: 'The Hearth',      subLabel: 'Home',             href: '/',      x: 50, y: 50, icon: '🔥', active: true },
  { id: 'stage',       label: 'The Stage',       subLabel: 'Watch live',       href: '/watch', x: 50, y: 18, icon: '🎬' },
  { id: 'kitchen',     label: 'The Kitchen',     subLabel: 'Chef profiles',    href: '/watch?tab=chefs', x: 18, y: 50, icon: '🍳' },
  { id: 'provisions',  label: 'The Pantry',      subLabel: 'Daily quests',     href: '/quest', x: 82, y: 50, icon: '📋', active: true },
  { id: 'market',      label: 'The Market',      subLabel: 'Shop',             href: '/shop',  x: 20, y: 22, icon: '🏺' },
  { id: 'garden',      label: 'The Garden',      subLabel: 'Skills (soon)',    href: '#',      x: 80, y: 22, icon: '🌿' },
  { id: 'cellar',      label: 'The Cellar',      subLabel: 'Leaderboard',      href: '#',      x: 50, y: 82, icon: '🍷' },
]

const PATHS = [
  { from: 'hearth', to: 'stage' },
  { from: 'hearth', to: 'kitchen' },
  { from: 'hearth', to: 'provisions' },
  { from: 'hearth', to: 'market' },
  { from: 'hearth', to: 'training' },
  { from: 'hearth', to: 'hall-records' },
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
        <div className="absolute top-1/4 left-1/4 w-24 h-24 rounded-full bg-quest-daily/5 blur-2xl" />
        <div className="absolute bottom-1/4 right-1/4 w-24 h-24 rounded-full bg-quest-gold/5 blur-2xl" />
      </div>

      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Connection paths */}
        {PATHS.map(({ from, to }) => {
          const a = nodeMap[from]
          const b = nodeMap[to]
          if (!a || !b) return null
          return (
            <line
              key={`${from}-${to}`}
              x1={a.x} y1={a.y}
              x2={b.x} y2={b.y}
              stroke="rgba(201,168,76,0.2)"
              strokeWidth="0.4"
              strokeDasharray="1.5 1"
            />
          )
        })}

        {/* Node glow rings */}
        {NODES.map(node => (
          <circle
            key={`glow-${node.id}`}
            cx={node.x}
            cy={node.y}
            r={node.active ? 5 : 3.5}
            fill="none"
            stroke={node.active ? 'rgba(201,168,76,0.35)' : 'rgba(201,168,76,0.12)'}
            strokeWidth="0.5"
          />
        ))}
      </svg>

      {/* Clickable node overlays */}
      {NODES.map(node => (
        <Link
          key={node.id}
          href={node.href}
          className="absolute -translate-x-1/2 -translate-y-1/2 group z-20"
          style={{ left: `${node.x}%`, top: `${node.y}%` }}
          aria-label={node.label}
        >
          <div className={`
            relative flex flex-col items-center gap-1
            ${node.id === 'hearth' ? 'scale-110' : ''}
          `}>
            {/* Fire animation for center node */}
            {node.id === 'hearth' ? (
              <div className="text-2xl animate-flicker drop-shadow-[0_0_8px_rgba(255,140,66,0.8)]">
                {node.icon}
              </div>
            ) : (
              <div className={`
                w-9 h-9 rounded-full flex items-center justify-center text-base
                border transition-all duration-200
                ${node.href === '#'
                  ? 'bg-raised/60 border-muted/30 opacity-50 cursor-not-allowed'
                  : 'bg-raised/80 border-quest-gold/30 group-hover:border-quest-gold/70 group-hover:bg-slate/80 group-hover:animate-quest-glow'
                }
              `}>
                {node.icon}
              </div>
            )}

            {/* Tooltip label */}
            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute -bottom-10 left-1/2 -translate-x-1/2 pointer-events-none whitespace-nowrap z-30">
              <div className="bg-quest-panel border border-quest-gold/40 rounded px-2 py-1 text-center">
                <div className="text-quest-gold-light font-mono text-xs font-semibold leading-tight">{node.label}</div>
                <div className="text-mid font-mono text-[11px]">{node.subLabel}</div>
              </div>
            </div>

            {/* Always-visible label for center node */}
            {node.id === 'hearth' && (
              <div className="text-quest-gold font-mono text-[11px] font-semibold whitespace-nowrap mt-0.5">
                The Hearth
              </div>
            )}
          </div>
        </Link>
      ))}

      {/* Corner label */}
      <div className="absolute top-3 left-3 z-20">
        <span className="font-mono text-xs text-quest-gold/50 tracking-widest uppercase">World Map</span>
      </div>

      {/* Player dot — center for now */}
      <div
        className="absolute z-20 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        style={{ left: '50%', top: '50%' }}
      >
        <div className="w-2 h-2 rounded-full bg-quest-xp border border-quest-xp/80 shadow-[0_0_6px_rgba(120,184,32,0.8)] animate-pulse" />
      </div>
    </div>
  )
}
