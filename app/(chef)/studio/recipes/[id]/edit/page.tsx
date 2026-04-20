import { notFound } from 'next/navigation'
import { requireChef } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import { EditRecipe } from '@/components/studio/edit-recipe'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditRecipePage({ params }: Props) {
  const { id } = await params
  const user = await requireChef()
  const supabase = await createClient()

  const { data: recipe } = await supabase
    .from('recipes')
    .select('id, title, cuisine, prep_time_mins, cook_time_mins, servings, ingredients, steps, tags, access, price_cents, video_id, published_at, image_url')
    .eq('id', id)
    .eq('chef_id', user.chef!.id)
    .single()

  if (!recipe) notFound()

  const videos = await supabase
    .from('videos')
    .select('id, title')
    .eq('chef_id', user.chef!.id)
    .not('published_at', 'is', null)
    .order('created_at', { ascending: false })
    .limit(50)

  return (
    <main className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Edit recipe</h1>
        <p className="text-mid text-sm mt-1">{recipe.title}</p>
      </div>
      <EditRecipe recipe={recipe} videos={videos.data ?? []} />
    </main>
  )
}
