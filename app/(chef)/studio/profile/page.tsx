import { requireChef } from '@/lib/auth/utils'
import { EditProfile } from '@/components/studio/edit-profile'

export const metadata = { title: 'Profile — ChefHub Studio' }

export default async function ProfilePage() {
  const user = await requireChef()

  return (
    <main className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Your profile</h1>
        <p className="text-mid text-sm mt-1">Manage your public presence and account settings</p>
      </div>
      <EditProfile
        data={{
          userId:            user.id,
          email:             user.email ?? '',
          username:          user.profile?.username ?? '',
          display_name:      user.profile?.display_name ?? null,
          bio:               user.profile?.bio ?? null,
          avatar_url:        user.profile?.avatar_url ?? null,
          tagline:           user.chef?.tagline ?? null,
          location:          user.chef?.location ?? null,
          cuisines:          user.chef?.cuisines ?? null,
          base_rate:         user.chef?.base_rate ?? null,
          slug:              user.chef?.slug ?? '',
          stripe_account_id: user.chef?.stripe_account_id ?? null,
          mux_stream_key:    user.chef?.mux_stream_key ?? null,
          stream_schedule:   (user.chef as unknown as { stream_schedule?: string | null; instagram_handle?: string | null; tiktok_handle?: string | null; youtube_handle?: string | null })?.stream_schedule ?? null,
          instagram_handle:  (user.chef as unknown as { instagram_handle?: string | null })?.instagram_handle ?? null,
          tiktok_handle:     (user.chef as unknown as { tiktok_handle?: string | null })?.tiktok_handle ?? null,
          youtube_handle:    (user.chef as unknown as { youtube_handle?: string | null })?.youtube_handle ?? null,
        }}
      />
    </main>
  )
}
