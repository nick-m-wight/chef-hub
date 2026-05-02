import { getCurrentUser } from '@/lib/auth/utils'
import { StudioShell } from '@/components/studio/studio-shell'

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()
  const isLive = !!(user?.chef?.mux_stream_id)
  const chefName = user?.profile?.display_name || user?.profile?.username || 'Chef'
  const chefAvatar = user?.profile?.avatar_url ?? null

  return (
    <StudioShell isLive={isLive} chef={{ name: chefName, avatar: chefAvatar }}>
      {children}
    </StudioShell>
  )
}
