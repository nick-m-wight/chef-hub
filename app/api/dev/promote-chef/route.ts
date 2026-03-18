import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

if (process.env.NODE_ENV === 'production') {
  throw new Error('Dev promote-chef route loaded in production — this should never happen')
}

export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 })
  }

  const { email } = await req.json()
  if (!email) return NextResponse.json({ error: 'Email required' }, { status: 400 })

  const supabase = await createClient()

  // Find profile by joining auth via username or display_name lookup
  // Supabase auth.users isn't accessible from the client SDK, so we look up by profile
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, username, role')
    .limit(100)

  if (profileError) return NextResponse.json({ error: profileError.message }, { status: 500 })

  // We can't filter by email server-side without service role — use the current session user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Not authenticated. Sign in first, then use this tool.' }, { status: 401 })

  const myProfile = profile?.find(p => p.id === user.id)
  if (!myProfile) return NextResponse.json({ error: 'Profile not found for current user.' }, { status: 404 })

  // Update role to chef
  const { error: roleError } = await supabase
    .from('profiles')
    .update({ role: 'chef' })
    .eq('id', user.id)

  if (roleError) return NextResponse.json({ error: roleError.message }, { status: 500 })

  // Create or update chefs row
  const slug = myProfile.username.toLowerCase().replace(/[^a-z0-9]+/g, '-')

  const { error: chefError } = await supabase
    .from('chefs')
    .upsert({
      id: user.id,
      slug,
      tagline: 'Test chef — dev environment',
      cuisines: ['American', 'Italian'],
      location: 'Minneapolis, MN',
      base_rate: 15000,
      is_verified: true,
      is_approved: true,
      servsafe_verified: true,
    }, { onConflict: 'id' })

  if (chefError) return NextResponse.json({ error: chefError.message }, { status: 500 })

  return NextResponse.json({
    ok: true,
    message: `Promoted to approved chef. Slug: /chef/${slug}. Sign out and back in for role to take effect.`,
    slug,
  })
}
