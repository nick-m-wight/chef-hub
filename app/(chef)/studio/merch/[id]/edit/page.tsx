import { notFound } from 'next/navigation'
import { requireChef } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import { EditMerch } from '@/components/studio/edit-merch'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditMerchPage({ params }: Props) {
  const { id } = await params
  const user = await requireChef()
  const supabase = await createClient()

  const { data: item } = await supabase
    .from('merch')
    .select('id, title, description, price_cents, fulfillment, product_type, external_url, image_urls, tags, variants, published_at')
    .eq('id', id)
    .eq('chef_id', user.chef!.id)
    .single()

  if (!item) notFound()

  return (
    <main className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Edit product</h1>
        <p className="text-mid text-sm mt-1">{item.title}</p>
      </div>
      <EditMerch item={item} slug={user.chef!.slug} />
    </main>
  )
}
