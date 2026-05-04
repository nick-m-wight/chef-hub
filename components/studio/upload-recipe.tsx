'use client'

import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { Plus, Trash2, Loader2, Sparkles, ChevronDown, ImagePlus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { saveRecipe } from '@/lib/actions/studio'
import { CUISINES } from '@/lib/constants/cuisines'
import { calcPoints } from '@/lib/transform/points'

const UNITS = ['cup', 'tbsp', 'tsp', 'oz', 'lb', 'g', 'kg', 'ml', 'L', 'pinch', 'clove', 'piece', 'slice', 'to taste', 'as needed']
const TAGS = ['Quick', 'Vegetarian', 'Vegan', 'Gluten-free', 'Dairy-free', 'Beginner', 'Meal prep']

type Mode = 'build' | 'paste'

interface FormValues {
  title: string
  cuisine: string
  prep_time_mins: string
  cook_time_mins: string
  servings: string
  ingredients: { qty: string; unit: string; name: string }[]
  steps: { instruction: string }[]
  access: 'free' | 'subscribers' | 'paid'
  price_dollars: string
  video_id: string
  // Nutrition per serving (optional)
  calories_per_serving: string
  protein_g_per_serving: string
  fat_g_per_serving: string
  sat_fat_g_per_serving: string
  sugar_g_per_serving: string
  fiber_g_per_serving: string
}

interface UploadRecipeProps {
  videos: { id: string; title: string }[]
}

export function UploadRecipe({ videos }: UploadRecipeProps) {
  const [mode, setMode] = useState<Mode>('build')
  const [tags, setTags] = useState<string[]>([])
  const [pasteText, setPasteText] = useState('')
  const [parsing, setParsing] = useState(false)
  const [parseError, setParseError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [savingPublish, setSavingPublish] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [showNutrition, setShowNutrition] = useState(false)
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      title: '',
      cuisine: '',
      prep_time_mins: '',
      cook_time_mins: '',
      servings: '',
      ingredients: [{ qty: '', unit: 'cup', name: '' }],
      steps: [{ instruction: '' }],
      access: 'free',
      price_dollars: '',
      video_id: '',
      calories_per_serving: '',
      protein_g_per_serving: '',
      fat_g_per_serving: '',
      sat_fat_g_per_serving: '',
      sugar_g_per_serving: '',
      fiber_g_per_serving: '',
    },
  })

  const { fields: ingredientFields, append: addIngredient, remove: removeIngredient } = useFieldArray({ control, name: 'ingredients' })
  const { fields: stepFields, append: addStep, remove: removeStep } = useFieldArray({ control, name: 'steps' })

  const access = watch('access')
  const cal = parseFloat(watch('calories_per_serving'))
  const protein = parseFloat(watch('protein_g_per_serving'))
  const satFat = parseFloat(watch('sat_fat_g_per_serving'))
  const sugar = parseFloat(watch('sugar_g_per_serving'))
  const pointsPreview =
    !isNaN(cal) && cal > 0
      ? calcPoints(Math.round(cal), satFat || 0, sugar || 0, protein || 0)
      : null

  const toggleTag = (tag: string) =>
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))

  async function parseWithAI() {
    if (!pasteText.trim()) return
    setParsing(true)
    setParseError(null)
    try {
      const res = await fetch('/api/studio/parse-recipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: pasteText }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Parse failed')
      const { title, cuisine, prep_time_mins, cook_time_mins, servings, ingredients, steps } = data
      if (title) setValue('title', title)
      if (cuisine) setValue('cuisine', cuisine)
      if (prep_time_mins) setValue('prep_time_mins', String(prep_time_mins))
      if (cook_time_mins) setValue('cook_time_mins', String(cook_time_mins))
      if (servings) setValue('servings', String(servings))
      if (ingredients?.length) setValue('ingredients', ingredients)
      if (steps?.length) setValue('steps', steps.map((s: string) => ({ instruction: s })))
      setMode('build')
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Could not parse recipe. Please check the text and try again.')
    } finally {
      setParsing(false)
    }
  }

  async function onSubmit(values: FormValues, publish: boolean) {
    publish ? setSavingPublish(true) : setSaving(true)
    setSaveError(null)
    const result = await saveRecipe(
      {
        title: values.title,
        cuisine: values.cuisine || null,
        prep_time_mins: values.prep_time_mins ? parseInt(values.prep_time_mins) : null,
        cook_time_mins: values.cook_time_mins ? parseInt(values.cook_time_mins) : null,
        servings: values.servings ? parseInt(values.servings) : null,
        ingredients: values.ingredients.filter((i) => i.name.trim()),
        steps: values.steps
          .filter((s) => s.instruction.trim())
          .map((s, i) => ({ step_number: i + 1, instruction: s.instruction })),
        tags,
        access: values.access,
        price_cents:
          values.access === 'paid' && values.price_dollars
            ? Math.round(parseFloat(values.price_dollars) * 100)
            : null,
        video_id: values.video_id || null,
        calories_per_serving:  values.calories_per_serving  ? parseInt(values.calories_per_serving)  : null,
        protein_g_per_serving: values.protein_g_per_serving ? parseFloat(values.protein_g_per_serving) : null,
        fat_g_per_serving:     values.fat_g_per_serving     ? parseFloat(values.fat_g_per_serving)     : null,
        sat_fat_g_per_serving: values.sat_fat_g_per_serving ? parseFloat(values.sat_fat_g_per_serving) : null,
        sugar_g_per_serving:   values.sugar_g_per_serving   ? parseFloat(values.sugar_g_per_serving)   : null,
        fiber_g_per_serving:   values.fiber_g_per_serving   ? parseFloat(values.fiber_g_per_serving)   : null,
      },
      publish
    )
    setSaving(false)
    setSavingPublish(false)
    if (result.success) {
      if (thumbnailFile) {
        const form = new FormData()
        form.append('file', thumbnailFile)
        form.append('type', 'recipe')
        form.append('id', result.data.id)
        await fetch('/api/studio/upload-thumbnail', { method: 'POST', body: form }).catch(() => {})
      }
      setSaved(true)
    } else {
      setSaveError(result.error)
    }
  }

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-12 h-12 rounded-full bg-green/15 flex items-center justify-center mb-4">
          <span className="text-green text-xl">✓</span>
        </div>
        <p className="text-ice font-medium mb-1">Recipe saved!</p>
        <button onClick={() => setSaved(false)} className="text-signal text-sm mt-4">
          Add another
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit((v) => onSubmit(v, false))} className="space-y-6">
      {/* Mode toggle */}
      <div className="flex gap-2">
        {(['build', 'paste'] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-sans transition-colors border',
              mode === m
                ? 'bg-signal/10 border-signal/40 text-signal'
                : 'bg-panel border-raised text-mid hover:text-ice'
            )}
          >
            {m === 'build' ? 'Build it' : 'Paste & parse'}
          </button>
        ))}
      </div>

      {/* Thumbnail */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
          Thumbnail
        </label>
        <div className="flex items-start gap-4">
          <div className="relative w-32 h-20 rounded-lg overflow-hidden bg-raised border border-raised shrink-0">
            {thumbnailPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={thumbnailPreview} alt="Thumbnail" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ImagePlus className="w-6 h-6 text-muted" />
              </div>
            )}
          </div>
          <label className="flex items-center gap-2 px-3 py-2 bg-panel border border-raised rounded-lg text-sm text-mid hover:text-ice hover:border-slate transition-colors cursor-pointer w-fit mt-1">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (!f) return
                setThumbnailFile(f)
                setThumbnailPreview(URL.createObjectURL(f))
              }}
            />
            {thumbnailPreview ? 'Replace thumbnail' : 'Upload thumbnail'}
          </label>
        </div>
      </div>

      {/* Basic fields — always shown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
            Title <span className="text-red">*</span>
          </label>
          <input
            {...register('title', { required: 'Title is required' })}
            placeholder="Pan-Seared Duck Breast with Cherry Reduction"
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
          />
          {errors.title && <p className="text-red text-xs mt-1">{errors.title.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
            Cuisine
          </label>
          <select
            {...register('cuisine')}
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-sm text-ice focus:outline-none focus:ring-1 focus:ring-signal"
          >
            <option value="">Select cuisine</option>
            {CUISINES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
            Servings
          </label>
          <input
            {...register('servings')}
            type="number"
            min="1"
            placeholder="4"
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
          />
        </div>
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
            Prep time (min)
          </label>
          <input
            {...register('prep_time_mins')}
            type="number"
            min="1"
            placeholder="20"
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
          />
        </div>
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
            Cook time (min)
          </label>
          <input
            {...register('cook_time_mins')}
            type="number"
            min="1"
            placeholder="30"
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
          />
        </div>
      </div>

      {/* Tags */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-2">
          Tags
        </label>
        <div className="flex flex-wrap gap-2">
          {TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => toggleTag(tag)}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-sans border transition-colors',
                tags.includes(tag)
                  ? 'bg-signal/15 border-signal/40 text-signal'
                  : 'bg-panel border-raised text-mid hover:border-slate hover:text-ice'
              )}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Build it / Paste & parse */}
      {mode === 'paste' ? (
        <div className="space-y-3">
          <label className="block text-xs font-mono text-muted uppercase tracking-wider">
            Paste recipe text
          </label>
          <textarea
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            rows={10}
            placeholder="Paste your recipe here — ingredients, steps, and all. AI will extract the structure."
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal resize-none"
          />
          {parseError && <p className="text-red text-sm">{parseError}</p>}
          <button
            type="button"
            onClick={parseWithAI}
            disabled={parsing || !pasteText.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors disabled:opacity-50"
          >
            {parsing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {parsing ? 'Parsing…' : 'Parse with AI'}
          </button>
        </div>
      ) : (
        <>
          {/* Ingredients */}
          <div>
            <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-2">
              Ingredients
            </label>
            <div className="space-y-2">
              {ingredientFields.map((field, idx) => (
                <div key={field.id} className="flex gap-2 items-center">
                  <input
                    {...register(`ingredients.${idx}.qty`)}
                    placeholder="2"
                    className="w-16 bg-panel border border-raised rounded-lg px-2 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
                  />
                  <select
                    {...register(`ingredients.${idx}.unit`)}
                    className="w-28 bg-panel border border-raised rounded-lg px-2 py-2 text-sm text-ice focus:outline-none focus:ring-1 focus:ring-signal"
                  >
                    {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                  <input
                    {...register(`ingredients.${idx}.name`)}
                    placeholder="all-purpose flour"
                    className="flex-1 bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
                  />
                  <button
                    type="button"
                    onClick={() => removeIngredient(idx)}
                    disabled={ingredientFields.length === 1}
                    className="text-muted hover:text-red transition-colors disabled:opacity-30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => addIngredient({ qty: '', unit: 'cup', name: '' })}
              className="mt-2 flex items-center gap-1.5 text-sm text-signal hover:text-sky transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add ingredient
            </button>
          </div>

          {/* Steps */}
          <div>
            <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-2">
              Steps
            </label>
            <div className="space-y-2">
              {stepFields.map((field, idx) => (
                <div key={field.id} className="flex gap-3 items-start">
                  <span className="text-muted font-mono text-sm pt-2.5 w-6 shrink-0 text-right">
                    {idx + 1}.
                  </span>
                  <textarea
                    {...register(`steps.${idx}.instruction`)}
                    rows={2}
                    placeholder="Describe this step…"
                    className="flex-1 bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal resize-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeStep(idx)}
                    disabled={stepFields.length === 1}
                    className="text-muted hover:text-red transition-colors disabled:opacity-30 pt-2.5"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => addStep({ instruction: '' })}
              className="mt-2 flex items-center gap-1.5 text-sm text-signal hover:text-sky transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add step
            </button>
          </div>
        </>
      )}

      {/* Access control */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-2">
          Access
        </label>
        <div className="space-y-2">
          {(
            [
              { value: 'free', label: 'Free', desc: 'Anyone can view' },
              { value: 'subscribers', label: 'Subscribers only', desc: 'Channel subscribers only' },
              { value: 'paid', label: 'Paid one-time', desc: 'Unlock for a one-time fee' },
            ] as const
          ).map(({ value, label, desc }) => (
            <label
              key={value}
              className={cn(
                'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors',
                access === value
                  ? 'border-signal/50 bg-signal/5'
                  : 'border-raised bg-panel hover:border-slate'
              )}
            >
              <input
                {...register('access')}
                type="radio"
                value={value}
                className="accent-signal"
              />
              <div>
                <span className="text-sm text-ice font-medium">{label}</span>
                <span className="text-xs text-mid block">{desc}</span>
              </div>
            </label>
          ))}
        </div>
        {access === 'paid' && (
          <div className="mt-3">
            <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
              Price (USD)
            </label>
            <div className="relative w-40">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">$</span>
              <input
                {...register('price_dollars')}
                type="number"
                min="0.99"
                step="0.01"
                placeholder="4.99"
                className="w-full bg-panel border border-raised rounded-lg pl-6 pr-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal"
              />
            </div>
          </div>
        )}
      </div>

      {/* Linked video */}
      {videos.length > 0 && (
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
            Link to video (optional)
          </label>
          <select
            {...register('video_id')}
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-sm text-ice focus:outline-none focus:ring-1 focus:ring-signal"
          >
            <option value="">No linked video</option>
            {videos.map((v) => (
              <option key={v.id} value={v.id}>{v.title}</option>
            ))}
          </select>
        </div>
      )}

      {/* Nutrition per serving (optional — enables Transform points) */}
      <div className="border border-raised rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowNutrition((v) => !v)}
          className="w-full flex items-center justify-between px-4 py-3 text-sm text-mid hover:text-ice transition-colors"
        >
          <span className="font-mono text-xs uppercase tracking-wider">
            Nutrition per serving
            <span className="ml-2 text-muted normal-case font-sans">(optional — enables Transform points)</span>
          </span>
          <div className="flex items-center gap-2">
            {pointsPreview !== null && (
              <span className="text-xs font-mono text-signal">{pointsPreview} pts/serving</span>
            )}
            <ChevronDown className={cn('w-4 h-4 transition-transform', showNutrition && 'rotate-180')} />
          </div>
        </button>

        {showNutrition && (
          <div className="px-4 pb-4 border-t border-raised">
            <div className="grid grid-cols-3 gap-3 mt-4">
              {[
                { field: 'calories_per_serving' as const,  label: 'Calories',   unit: 'kcal', step: '1' },
                { field: 'protein_g_per_serving' as const, label: 'Protein',    unit: 'g',    step: '0.1' },
                { field: 'fat_g_per_serving' as const,     label: 'Total fat',  unit: 'g',    step: '0.1' },
                { field: 'sat_fat_g_per_serving' as const, label: 'Sat. fat',   unit: 'g',    step: '0.1' },
                { field: 'sugar_g_per_serving' as const,   label: 'Sugar',      unit: 'g',    step: '0.1' },
                { field: 'fiber_g_per_serving' as const,   label: 'Fiber',      unit: 'g',    step: '0.1' },
              ].map(({ field, label, unit, step }) => (
                <div key={field}>
                  <label className="block text-[10px] font-mono text-muted uppercase tracking-wider mb-1">
                    {label}
                  </label>
                  <div className="relative">
                    <input
                      {...register(field)}
                      type="number"
                      min="0"
                      step={step}
                      placeholder="0"
                      className="w-full bg-panel border border-raised rounded-lg px-2 py-1.5 pr-8 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-muted text-[10px]">{unit}</span>
                  </div>
                </div>
              ))}
            </div>
            {pointsPreview !== null && (
              <p className="text-xs text-signal mt-3">
                = <strong>{pointsPreview} Transform points</strong> per serving
              </p>
            )}
          </div>
        )}
      </div>

      {saveError && <p className="text-red text-sm">{saveError}</p>}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={saving || savingPublish}
          className="flex items-center gap-2 px-4 py-2 bg-panel border border-raised text-ice rounded-lg text-sm font-sans hover:bg-raised transition-colors disabled:opacity-50"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {saving ? 'Saving…' : 'Save draft'}
        </button>
        <button
          type="button"
          disabled={saving || savingPublish}
          onClick={handleSubmit((v) => onSubmit(v, true))}
          className="flex items-center gap-2 px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors disabled:opacity-50"
        >
          {savingPublish && <Loader2 className="w-4 h-4 animate-spin" />}
          {savingPublish ? 'Publishing…' : 'Publish recipe'}
        </button>
      </div>
    </form>
  )
}
