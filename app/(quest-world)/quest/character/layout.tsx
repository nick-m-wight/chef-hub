import { GameNav } from '@/components/layout/game-nav'

export default function CharacterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <GameNav activePath="/quest/character" />
      {children}
    </>
  )
}
