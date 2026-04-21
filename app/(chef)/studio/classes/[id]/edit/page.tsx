import { notFound } from 'next/navigation'
import { requireChef } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import { EditClass } from '@/components/studio/edit-class'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditClassPage({ params }: Props) {
  const { id } = await params
  const user = await requireChef()
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('classes')
    .select('id, title, description, type, skill_level, scheduled_at, duration_mins, max_students, location, tags, published_at')
    .eq('id', id)
    .eq('chef_id', user.chef!.id)
    .single()

  if (error || !data) notFound()

  return (
    <main className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Edit class</h1>
        <p className="text-mid text-sm mt-1">{data.title}</p>
      </div>
      <EditClass cls={{ ...data, cover_url: null }} />
    </main>
  )
}
