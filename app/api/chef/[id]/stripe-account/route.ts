import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('chefs')
    .select('stripe_account_id')
    .eq('id', id)
    .eq('is_approved', true)
    .single()

  if (error || !data) {
    return NextResponse.json({ error: 'Chef not found' }, { status: 404 })
  }

  return NextResponse.json({ stripe_account_id: data.stripe_account_id })
}
