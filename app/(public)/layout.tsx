import { GameNav } from '@/components/layout/game-nav'
import { Footer } from '@/components/layout/footer'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <GameNav />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  )
}
