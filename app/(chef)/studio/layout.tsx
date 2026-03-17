import { getCurrentUser } from '@/lib/auth/utils'
import { StudioSidebar } from '@/components/studio/sidebar'

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()
  const isLive = !!(user?.chef?.mux_stream_id)
  const chefName = user?.profile?.display_name || user?.profile?.username || 'Chef'
  const chefAvatar = user?.profile?.avatar_url ?? null

  return (
    <div className="flex bg-bg min-h-screen">
      <StudioSidebar isLive={isLive} chef={{ name: chefName, avatar: chefAvatar }} />
      <div className="flex-1 overflow-auto min-w-0">{children}</div>
    </div>
  )
}
