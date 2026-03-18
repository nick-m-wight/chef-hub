import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth/utils'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: listing_id } = await params

  if (!listing_id) {
    return NextResponse.json({ error: 'Missing listing id' }, { status: 400 })
  }

  const supabase = await createClient()

  let session_id: string | null = null
  try {
    const body = await req.json()
    session_id = typeof body?.session_id === 'string' ? body.session_id : null
  } catch {
    // body is optional
  }

  const user = await getCurrentUser()

  await supabase.from('partner_clicks').insert({
    listing_id,
    viewer_id: user?.id ?? null,
    session_id,
  })

  return NextResponse.json({ ok: true })
}
