'use client'

import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { Plus, Trash2, Loader2, ArrowLeft, Eye } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { updateRecipe } from '@/lib/actions/studio'
import { CUISINES } from '@/lib/constants/cuisines'
import { ThumbnailUpload } from '@/components/studio/thumbnail-upload'

const UNITS = ['cup', 'tbsp', 'tsp', 'oz', 'lb', 'g', 'kg', 'ml', 'L', 'pinch', 'clove', 'piece', 'slice', 'to taste', 'as needed']
const TAGS  = ['Quick', 'Vegetarian', 'Vegan', 'Gluten-free', 'Dairy-free', 'Beginner', 'Meal prep']

interface Ingredient { qty: string; unit: string; name: string }
interface Step        { instruction: string }

interface FormValues {
  title:          string
  cuisine:        string
  prep_time_mins: string
  cook_time_mins: string
  servings:       string
  ingredients:    Ingredient[]
  steps:          Step[]
  access:         'free' | 'subscribers' | 'paid'
  price_dollars:  string
  video_id:       string
}

interface RecipeItem {
  id:             string
  title:          string
  cuisine:        string | null
  prep_time_mins: number | null
  cook_time_mins: number | null
  servings:       number | null
  ingredients:    unknown
  steps:          unknown
  tags:           string[] | null
  access:         string | null
  price_cents:    number | null
  video_id:       string | null
  published_at:   string | null
  image_url:      string | null
}

function parseIngredients(raw: unknown): Ingredient[] {
  if (!Array.isArray(raw) || raw.length === 0) return [{ qty: '', unit: 'cup', name: '' }]
  return (raw as { qty: string; unit: string; name: string }[]).map(i => ({
    qty:  String(i.qty ?? ''),
    unit: String(i.unit ?? 'cup'),
    name: String(i.name ?? ''),
  }))
}

function parseSteps(raw: unknown): Step[] {
  if (!Array.isArray(raw) || raw.length === 0) return [{ instruction: '' }]
  return (raw as { instruction: string }[]).map(s => ({ instruction: String(s.instruction ?? '') }))
}

export function EditRecipe({ recipe, videos }: { recipe: RecipeItem; videos: { id: string; title: string }[] }) {
  const [tags, setTags]   = useState<string[]>(recipe.tags ?? [])
  const [saving, setSaving]   = useState(false)
  const [error, setError]     = useState<string | null>(null)
  const [saved, setSaved]     = useState(false)

  const { register, control, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({
    defaultValues: {
      title:          recipe.title,
      cuisine:        recipe.cuisine ?? '',
      prep_time_mins: recipe.prep_time_mins ? String(recipe.prep_time_mins) : '',
      cook_time_mins: recipe.cook_time_mins ? String(recipe.cook_time_mins) : '',
      servings:       recipe.servings ? String(recipe.servings) : '',
      ingredients:    parseIngredients(recipe.ingredients),
      steps:          parseSteps(recipe.steps),
      access:         (recipe.access as 'free' | 'subscribers' | 'paid') ?? 'free',
      price_dollars:  recipe.price_cents ? (recipe.price_cents / 100).toFixed(2) : '',
      video_id:       recipe.video_id ?? '',
    },
  })

  const { fields: ingredientFields, append: addIngredient, remove: removeIngredient } = useFieldArray({ control, name: 'ingredients' })
  const { fields: stepFields,       append: addStep,       remove: removeStep       } = useFieldArray({ control, name: 'steps' })

  const access = watch('access')
  const toggleTag = (tag: string) =>
    setTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])

  async function onSubmit(values: FormValues, publish: boolean) {
    setSaving(true)
    setError(null)
    const result = await updateRecipe(
      recipe.id,
      {
        title:          values.title,
        cuisine:        values.cuisine || null,
        prep_time_mins: values.prep_time_mins ? parseInt(values.prep_time_mins) : null,
        cook_time_mins: values.cook_time_mins ? parseInt(values.cook_time_mins) : null,
        servings:       values.servings ? parseInt(values.servings) : null,
        ingredients:    values.ingredients.filter(i => i.name.trim()),
        steps:          values.steps.filter(s => s.instruction.trim()).map((s, i) => ({ step_number: i + 1, instruction: s.instruction })),
        tags,
        access:         values.access,
        price_cents:    values.access === 'paid' && values.price_dollars ? Math.round(parseFloat(values.price_dollars) * 100) : null,
        video_id:       values.video_id || null,
      },
      publish
    )
    setSaving(false)
    if (result.success) {
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } else {
      setError(result.error)
    }
  }

  const inputClass = "w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
  const labelClass = "block text-xs font-mono text-ice/50 uppercase tracking-wider mb-1.5"

  return (
    <form onSubmit={handleSubmit(v => onSubmit(v, !!recipe.published_at))} className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link href="/studio" className="inline-flex items-center gap-1.5 text-muted hover:text-mid text-xs font-sans transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Studio
        </Link>
        {recipe.published_at && (
          <a
            href={`/recipes/${recipe.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-muted hover:text-mid text-xs font-sans transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            Preview
          </a>
        )}
      </div>

      <ThumbnailUpload
        type="recipe"
        id={recipe.id}
        currentUrl={recipe.image_url ?? null}
        onUploaded={() => {}}
      />

      {/* Basic fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className={labelClass}>Title <span className="text-red">*</span></label>
          <input {...register('title', { required: true })} className={inputClass} />
          {errors.title && <p className="text-red text-xs mt-1">Required</p>}
        </div>
        <div>
          <label className={labelClass}>Cuisine</label>
          <select {...register('cuisine')} className={inputClass}>
            <option value="">Select cuisine</option>
            {CUISINES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass}>Servings</label>
          <input {...register('servings')} type="number" min="1" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Prep time (min)</label>
          <input {...register('prep_time_mins')} type="number" min="1" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Cook time (min)</label>
          <input {...register('cook_time_mins')} type="number" min="1" className={inputClass} />
        </div>
      </div>

      {/* Tags */}
      <div>
        <label className={labelClass}>Tags</label>
        <div className="flex flex-wrap gap-2">
          {TAGS.map(tag => (
            <button key={tag} type="button" onClick={() => toggleTag(tag)}
              className={cn('px-3 py-1.5 rounded-full text-xs font-sans border transition-colors',
                tags.includes(tag)
                  ? 'bg-signal/15 border-signal/40 text-signal'
                  : 'bg-panel border-raised text-mid hover:border-slate hover:text-ice'
              )}>
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Ingredients */}
      <div>
        <label className={labelClass}>Ingredients</label>
        <div className="space-y-2">
          {ingredientFields.map((field, idx) => (
            <div key={field.id} className="flex gap-2 items-center">
              <input {...register(`ingredients.${idx}.qty`)} placeholder="2"
                className="w-16 bg-panel border border-raised rounded-lg px-2 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal" />
              <select {...register(`ingredients.${idx}.unit`)}
                className="w-28 bg-panel border border-raised rounded-lg px-2 py-2 text-sm text-ice focus:outline-none focus:ring-1 focus:ring-signal">
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
              <input {...register(`ingredients.${idx}.name`)} placeholder="all-purpose flour"
                className="flex-1 bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal" />
              <button type="button" onClick={() => removeIngredient(idx)} disabled={ingredientFields.length === 1}
                className="text-muted hover:text-red transition-colors disabled:opacity-30">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => addIngredient({ qty: '', unit: 'cup', name: '' })}
          className="mt-2 flex items-center gap-1.5 text-sm text-signal hover:text-sky transition-colors">
          <Plus className="w-4 h-4" /> Add ingredient
        </button>
      </div>

      {/* Steps */}
      <div>
        <label className={labelClass}>Steps</label>
        <div className="space-y-2">
          {stepFields.map((field, idx) => (
            <div key={field.id} className="flex gap-3 items-start">
              <span className="text-muted font-mono text-sm pt-2.5 w-6 shrink-0 text-right">{idx + 1}.</span>
              <textarea {...register(`steps.${idx}.instruction`)} rows={2} placeholder="Describe this step…"
                className="flex-1 bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal resize-none" />
              <button type="button" onClick={() => removeStep(idx)} disabled={stepFields.length === 1}
                className="text-muted hover:text-red transition-colors disabled:opacity-30 pt-2.5">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => addStep({ instruction: '' })}
          className="mt-2 flex items-center gap-1.5 text-sm text-signal hover:text-sky transition-colors">
          <Plus className="w-4 h-4" /> Add step
        </button>
      </div>

      {/* Access */}
      <div>
        <label className={labelClass}>Access</label>
        <div className="space-y-2">
          {([
            { value: 'free',        label: 'Free',             desc: 'Anyone can view' },
            { value: 'subscribers', label: 'Subscribers only', desc: 'Channel subscribers only' },
            { value: 'paid',        label: 'Paid one-time',    desc: 'Unlock for a one-time fee' },
          ] as const).map(({ value, label, desc }) => (
            <label key={value} className={cn('flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors',
              access === value ? 'border-signal/50 bg-signal/5' : 'border-raised bg-panel hover:border-slate')}>
              <input {...register('access')} type="radio" value={value} className="accent-signal" />
              <div>
                <span className="text-sm text-ice font-medium">{label}</span>
                <span className="text-xs text-mid block">{desc}</span>
              </div>
            </label>
          ))}
        </div>
        {access === 'paid' && (
          <div className="mt-3">
            <label className={labelClass}>Price (USD)</label>
            <div className="relative w-40">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">$</span>
              <input {...register('price_dollars')} type="number" min="0.99" step="0.01"
                className="w-full bg-panel border border-raised rounded-lg pl-6 pr-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal" />
            </div>
          </div>
        )}
      </div>

      {/* Linked video */}
      {videos.length > 0 && (
        <div>
          <label className={labelClass}>Link to video (optional)</label>
          <select {...register('video_id')} className={inputClass}>
            <option value="">No linked video</option>
            {videos.map(v => <option key={v.id} value={v.id}>{v.title}</option>)}
          </select>
        </div>
      )}

      {error && <p className="text-red text-sm">{error}</p>}

      <div className="flex gap-3 pt-2 flex-wrap">
        <button type="submit" disabled={saving}
          className="flex items-center gap-2 px-4 py-2 bg-panel border border-raised text-ice rounded-lg text-sm font-sans hover:bg-raised transition-colors disabled:opacity-50">
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {saving ? 'Saving…' : saved ? 'Saved ✓' : recipe.published_at ? 'Save changes' : 'Save draft'}
        </button>
        {!recipe.published_at && (
          <button type="button" disabled={saving} onClick={handleSubmit(v => onSubmit(v, true))}
            className="flex items-center gap-2 px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors disabled:opacity-50">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Publish recipe
          </button>
        )}
      </div>
    </form>
  )
}
