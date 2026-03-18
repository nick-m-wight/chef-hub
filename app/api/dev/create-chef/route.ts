import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { z } from 'zod'

if (process.env.NODE_ENV === 'production') {
  throw new Error('Dev create-chef route loaded in production — this should never happen')
}

const Schema = z.object({
  display_name: z.string().min(1).max(80),
  username:     z.string().min(2).max(30).regex(/^[a-z0-9_-]+$/, 'lowercase letters, numbers, _ and - only'),
  email:        z.string().email(),
  password:     z.string().min(6),
  tagline:      z.string().max(120).optional(),
  cuisines:     z.array(z.string()).optional(),
  location:     z.string().optional(),
  base_rate:    z.number().int().min(0).optional(),
})

export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 })
  }

  let body: unknown
  try { body = await req.json() } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = Schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })
  }

  const { display_name, username, email, password, tagline, cuisines, location, base_rate } = parsed.data
  const supabase = createAdminClient()

  // 1. Create auth user (bypasses email confirmation + rate limits)
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // auto-confirm
  })

  if (authError) {
    return NextResponse.json({ error: authError.message }, { status: 400 })
  }

  const userId = authData.user.id
  const slug = username.toLowerCase().replace(/[^a-z0-9]+/g, '-')

  // 2. Upsert profile (trigger may have already created a row)
  const { error: profileError } = await supabase
    .from('profiles')
    .upsert({
      id: userId,
      role: 'chef',
      username,
      display_name,
    }, { onConflict: 'id' })

  if (profileError) {
    // Clean up auth user if profile fails
    await supabase.auth.admin.deleteUser(userId)
    return NextResponse.json({ error: profileError.message }, { status: 500 })
  }

  // 3. Insert chef row
  const { error: chefError } = await supabase
    .from('chefs')
    .insert({
      id: userId,
      slug,
      tagline: tagline ?? `${display_name} — ChefHub`,
      cuisines: cuisines ?? ['American'],
      location: location ?? 'Minneapolis, MN',
      base_rate: base_rate ?? 15000,
      is_verified: true,
      is_approved: true,
      servsafe_verified: true,
    })

  if (chefError) {
    await supabase.auth.admin.deleteUser(userId)
    return NextResponse.json({ error: chefError.message }, { status: 500 })
  }

  return NextResponse.json({
    ok: true,
    userId,
    slug,
    message: `Chef created. Sign in at /sign-in with ${email} / ${password}`,
    profileUrl: `/chef/${slug}`,
  })
}
