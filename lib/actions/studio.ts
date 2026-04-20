'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireChef } from '@/lib/auth/utils'
import { calcPoints } from '@/lib/transform/points'

// --- Schemas ---

const VideoSchema = z.object({
  title:       z.string().min(1, 'Title is required').max(200),
  description: z.string().nullable().optional(),
  cuisine:     z.string().nullable().optional(),
  tier:        z.enum(['free', 'signature', 'tasting', 'feature', 'reserved']),
  price_cents: z.number().int().positive().nullable().optional(),
})

const RecipeSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  cuisine: z.string().nullable().optional(),
  prep_time_mins: z.number().int().positive().nullable().optional(),
  cook_time_mins: z.number().int().positive().nullable().optional(),
  servings: z.number().int().positive().nullable().optional(),
  ingredients: z
    .array(z.object({ qty: z.string().min(1), unit: z.string(), name: z.string().min(1) }))
    .min(1, 'At least one ingredient required'),
  steps: z
    .array(z.object({ step_number: z.number().int().min(1), instruction: z.string().min(1) }))
    .min(1, 'At least one step required'),
  tags: z.array(z.string()).optional(),
  access: z.enum(['free', 'subscribers', 'paid']).default('free'),
  price_cents: z.number().int().positive().nullable().optional(),
  video_id: z.string().uuid().nullable().optional(),
  // Nutrition (optional — enables points calculation)
  calories_per_serving:  z.number().int().min(0).nullable().optional(),
  protein_g_per_serving: z.number().min(0).nullable().optional(),
  fat_g_per_serving:     z.number().min(0).nullable().optional(),
  sat_fat_g_per_serving: z.number().min(0).nullable().optional(),
  sugar_g_per_serving:   z.number().min(0).nullable().optional(),
  fiber_g_per_serving:   z.number().min(0).nullable().optional(),
})

const ClassSchema = z.object({
  type: z.enum(['live', 'recorded', 'in_person']),
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().nullable().optional(),
  skill_level: z.enum(['beginner', 'intermediate', 'advanced', 'all']).default('all'),
  scheduled_at: z.string().nullable().optional(),
  duration_mins: z.number().int().positive().nullable().optional(),
  location: z.string().nullable().optional(),
  max_students: z.number().int().min(1).max(100).nullable().optional(),
  tags: z.array(z.string()).optional(),
  ticket_tiers: z
    .array(
      z.object({
        name: z.string().min(1),
        price_cents: z.number().int().positive(),
        quantity: z.number().int().positive().nullable().optional(),
      })
    )
    .min(1, 'At least one ticket tier required'),
})

const MerchSchema = z.object({
  fulfillment: z.enum(['printful', 'external']),
  product_type: z.string().nullable().optional(),
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().nullable().optional(),
  price_cents: z.number().int().positive('Price is required'),
  external_url: z.string().url('Must be a valid URL').nullable().optional(),
  image_urls: z.array(z.string().url()).optional(),
  tags: z.array(z.string()).optional(),
  variants: z
    .array(
      z.object({
        size: z.string(),
        stock: z.number().int().min(0),
        price_adj_cents: z.number().int(),
      })
    )
    .optional(),
})

// --- Return type ---

type ActionResult<T = { id: string }> =
  | { success: true; data: T }
  | { success: false; error: string }

// --- Actions ---

export async function updateVideo(
  id: string,
  input: z.infer<typeof VideoSchema>
): Promise<ActionResult> {
  try {
    const user = await requireChef()
    const parsed = VideoSchema.parse(input)
    const supabase = await createClient()

    const { error } = await supabase
      .from('videos')
      .update(parsed)
      .eq('id', id)
      .eq('chef_id', user.chef!.id)

    if (error) throw new Error(error.message)
    revalidatePath('/studio')
    revalidatePath(`/watch/${id}`)
    revalidatePath(`/chef/${user.chef!.slug}`)
    return { success: true, data: { id } }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update video' }
  }
}

export async function updateRecipe(
  id: string,
  input: z.infer<typeof RecipeSchema>,
  publish: boolean
): Promise<ActionResult> {
  try {
    const user = await requireChef()
    const parsed = RecipeSchema.parse(input)
    const supabase = await createClient()

    const { error } = await supabase
      .from('recipes')
      .update({
        ...parsed,
        published_at: publish ? new Date().toISOString() : null,
      })
      .eq('id', id)
      .eq('chef_id', user.chef!.id)

    if (error) throw new Error(error.message)
    revalidatePath('/studio')
    revalidatePath(`/chef/${user.chef!.slug}`)
    return { success: true, data: { id } }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update recipe' }
  }
}

export async function saveRecipe(
  input: z.infer<typeof RecipeSchema>,
  publish: boolean
): Promise<ActionResult> {
  try {
    const user = await requireChef()
    const parsed = RecipeSchema.parse(input)
    const supabase = await createClient()

    // Calculate points if nutrition data provided
    const points_per_serving =
      parsed.calories_per_serving != null
        ? calcPoints(
            parsed.calories_per_serving,
            parsed.sat_fat_g_per_serving ?? 0,
            parsed.sugar_g_per_serving ?? 0,
            parsed.protein_g_per_serving ?? 0
          )
        : null

    const { data, error } = await supabase
      .from('recipes')
      .insert({
        chef_id: user.chef!.id,
        ...parsed,
        points_per_serving,
        published_at: publish ? new Date().toISOString() : null,
      })
      .select('id')
      .single()

    if (error) throw new Error(error.message)
    revalidatePath('/studio')
    revalidatePath(`/chef/${user.chef!.slug}`)
    return { success: true, data: { id: data.id } }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to save recipe' }
  }
}

export async function saveClass(
  input: z.infer<typeof ClassSchema>,
  publish: boolean
): Promise<ActionResult> {
  try {
    const user = await requireChef()
    const { ticket_tiers, ...classData } = ClassSchema.parse(input)
    const supabase = await createClient()

    const { data: classRecord, error: classError } = await supabase
      .from('classes')
      .insert({
        chef_id: user.chef!.id,
        ...classData,
        published_at: publish ? new Date().toISOString() : null,
      })
      .select('id')
      .single()

    if (classError) throw new Error(classError.message)

    const { error: ticketsError } = await supabase.from('class_tickets').insert(
      ticket_tiers.map((t) => ({
        class_id: classRecord.id,
        name: t.name,
        price_cents: t.price_cents,
        quantity: t.quantity ?? null,
      }))
    )

    if (ticketsError) throw new Error(ticketsError.message)

    revalidatePath('/studio')
    return { success: true, data: { id: classRecord.id } }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to save class' }
  }
}

export async function updateMerch(
  id: string,
  input: z.infer<typeof MerchSchema>,
  publish: boolean
): Promise<ActionResult> {
  try {
    const user = await requireChef()
    const parsed = MerchSchema.parse(input)
    const supabase = await createClient()

    const { error } = await supabase
      .from('merch')
      .update({
        ...parsed,
        published_at: publish ? new Date().toISOString() : null,
      })
      .eq('id', id)
      .eq('chef_id', user.chef!.id)

    if (error) throw new Error(error.message)
    revalidatePath('/studio')
    revalidatePath(`/chef/${user.chef!.slug}`)
    return { success: true, data: { id } }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update merch' }
  }
}

export async function saveMerch(
  input: z.infer<typeof MerchSchema>,
  publish: boolean
): Promise<ActionResult> {
  try {
    const user = await requireChef()
    const parsed = MerchSchema.parse(input)
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('merch')
      .insert({
        chef_id: user.chef!.id,
        ...parsed,
        published_at: publish ? new Date().toISOString() : null,
      })
      .select('id')
      .single()

    if (error) throw new Error(error.message)
    revalidatePath('/studio')
    revalidatePath(`/chef/${user.chef!.slug}`)
    return { success: true, data: { id: data.id } }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to save merch' }
  }
}
