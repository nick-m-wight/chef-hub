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
  tags:      z.array(z.string()).optional(),
  cover_url: z.string().url().nullable().optional(),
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

const ClassUpdateSchema = z.object({
  title:         z.string().min(1, 'Title is required').max(200),
  description:   z.string().nullable().optional(),
  skill_level:   z.enum(['beginner', 'intermediate', 'advanced', 'all']).default('all'),
  scheduled_at:  z.string().nullable().optional(),
  duration_mins: z.number().int().positive().nullable().optional(),
  max_students:  z.number().int().min(1).max(100).nullable().optional(),
  location:      z.string().nullable().optional(),
  tags:          z.array(z.string()).optional(),
})

const ProfileUpdateSchema = z.object({
  display_name:      z.string().max(60).nullable().optional(),
  bio:               z.string().max(400).nullable().optional(),
  tagline:           z.string().max(160).nullable().optional(),
  location:          z.string().max(100).nullable().optional(),
  cuisines:          z.array(z.string()).optional(),
  base_rate:         z.number().int().min(0).nullable().optional(),
  stream_schedule:   z.string().max(200).nullable().optional(),
  instagram_handle:  z.string().max(60).nullable().optional(),
  tiktok_handle:     z.string().max(60).nullable().optional(),
  youtube_handle:    z.string().max(60).nullable().optional(),
})

const PopupUpdateSchema = z.object({
  title:                    z.string().min(1).max(200),
  description:              z.string().nullable().optional(),
  location:                 z.string().min(1),
  event_date:               z.string(),
  ticket_price_cents:       z.number().int().positive(),
  total_seats:              z.number().int().positive(),
  wine_pairing_available:   z.boolean().optional(),
  wine_pairing_price_cents: z.number().int().positive().nullable().optional(),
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

export async function updateClass(
  id: string,
  input: z.infer<typeof ClassUpdateSchema>,
  publish: boolean
): Promise<ActionResult> {
  try {
    const user = await requireChef()
    const parsed = ClassUpdateSchema.parse(input)
    const supabase = await createClient()

    const { error } = await supabase
      .from('classes')
      .update({ ...parsed, published_at: publish ? new Date().toISOString() : undefined })
      .eq('id', id)
      .eq('chef_id', user.chef!.id)

    if (error) throw new Error(error.message)
    revalidatePath('/studio/classes')
    revalidatePath(`/studio/classes/${id}/edit`)
    return { success: true, data: { id } }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update class' }
  }
}

export async function updateChefProfile(
  input: z.infer<typeof ProfileUpdateSchema>
): Promise<ActionResult> {
  try {
    const user = await requireChef()
    const parsed = ProfileUpdateSchema.parse(input)
    const supabase = await createClient()

    await supabase.from('profiles').update({
      display_name: parsed.display_name,
      bio:          parsed.bio,
    }).eq('id', user.id)

    const { error: chefError } = await supabase.from('chefs').update({
      tagline:          parsed.tagline,
      location:         parsed.location,
      cuisines:         parsed.cuisines,
      base_rate:        parsed.base_rate,
      stream_schedule:  parsed.stream_schedule,
      instagram_handle: parsed.instagram_handle,
      tiktok_handle:    parsed.tiktok_handle,
      youtube_handle:   parsed.youtube_handle,
    }).eq('id', user.chef!.id)
    if (chefError) throw new Error(chefError.message)

    revalidatePath('/studio/profile')
    revalidatePath(`/chef/${user.chef!.slug}`)
    return { success: true, data: { id: user.id } }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update profile' }
  }
}

export async function sendPasswordReset(): Promise<ActionResult> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user?.email) return { success: false, error: 'No email address found' }
    await supabase.auth.resetPasswordForEmail(user.email, {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?next=/studio/profile`,
    })
    return { success: true, data: { id: user.id } }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to send reset email' }
  }
}

export async function updatePopup(
  id: string,
  input: z.infer<typeof PopupUpdateSchema>
): Promise<ActionResult> {
  try {
    const user = await requireChef()
    const parsed = PopupUpdateSchema.parse(input)
    const supabase = await createClient()

    const { error } = await supabase
      .from('popups')
      .update(parsed)
      .eq('id', id)
      .eq('chef_id', user.id)

    if (error) throw new Error(error.message)
    revalidatePath('/studio/popups')
    revalidatePath(`/studio/popups/${id}/edit`)
    return { success: true, data: { id } }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update popup' }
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
