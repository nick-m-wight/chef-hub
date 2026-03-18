import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

if (process.env.NODE_ENV === 'production') {
  throw new Error('Dev clear route loaded in production — this should never happen')
}

export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 })
  }

  const { type } = await req.json()
  const supabase = await createClient()

  switch (type) {
    case 'videos': {
      const { error } = await supabase.from('videos').delete().neq('id', '00000000-0000-0000-0000-000000000000')
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
      return NextResponse.json({ ok: true, message: 'All videos cleared' })
    }
    case 'merch': {
      const { error } = await supabase.from('merch').delete().neq('id', '00000000-0000-0000-0000-000000000000')
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
      return NextResponse.json({ ok: true, message: 'All merch cleared' })
    }
    case 'partner_listings': {
      const { error } = await supabase.from('partner_listings').delete().neq('id', '00000000-0000-0000-0000-000000000000')
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
      return NextResponse.json({ ok: true, message: 'All partner listings cleared' })
    }
    case 'recipes': {
      const { error } = await supabase.from('recipes').delete().neq('id', '00000000-0000-0000-0000-000000000000')
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
      return NextResponse.json({ ok: true, message: 'All recipes cleared' })
    }
    case 'all': {
      await Promise.all([
        supabase.from('videos').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
        supabase.from('merch').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
        supabase.from('partner_listings').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
        supabase.from('recipes').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
      ])
      return NextResponse.json({ ok: true, message: 'All test data cleared' })
    }
    default:
      return NextResponse.json({ error: `Unknown type: ${type}` }, { status: 400 })
  }
}
