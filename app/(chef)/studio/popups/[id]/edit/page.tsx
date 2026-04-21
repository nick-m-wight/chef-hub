import { notFound } from 'next/navigation'
import { requireChef } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import { EditPopup } from '@/components/studio/edit-popup'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditPopupPage({ params }: Props) {
  const { id } = await params
  const user = await requireChef()
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('popups')
    .select('id, title, description, location, event_date, ticket_price_cents, total_seats, wine_pairing_available, wine_pairing_price_cents')
    .eq('id', id)
    .eq('chef_id', user.id)
    .single()

  if (error || !data) notFound()

  return (
    <main className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Edit popup</h1>
        <p className="text-mid text-sm mt-1">{data.title}</p>
      </div>
      <EditPopup popup={data} />
    </main>
  )
}
