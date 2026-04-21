'use client'

import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { Video, PlayCircle, MapPin, Plus, Trash2, Loader2, ImagePlus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { saveClass } from '@/lib/actions/studio'
import { createClient } from '@/lib/supabase/client'

const SKILL_LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'all', label: 'All levels' },
] as const

const CLASS_TYPES = [
  {
    value: 'live',
    label: 'Live stream',
    desc: 'Real-time streaming class',
    Icon: Video,
  },
  {
    value: 'recorded',
    label: 'Pre-recorded',
    desc: 'On-demand video class',
    Icon: PlayCircle,
  },
  {
    value: 'in_person',
    label: 'In-person',
    desc: 'Physical location class',
    Icon: MapPin,
  },
] as const

const TAGS = ['Hands-on', 'Family-friendly', 'Date night', 'Quick meals', 'Baking', 'Vegan', 'Wine pairing']

interface FormValues {
  type: 'live' | 'recorded' | 'in_person'
  title: string
  description: string
  skill_level: 'beginner' | 'intermediate' | 'advanced' | 'all'
  scheduled_date: string
  scheduled_time: string
  duration_mins: string
  max_students: string
  location: string
  ticket_tiers: { name: string; price_dollars: string; quantity: string }[]
}

export function UploadClass() {
  const [selectedType, setSelectedType] = useState<'live' | 'recorded' | 'in_person'>('live')
  const [capacity, setCapacity] = useState(25)
  const [tags, setTags] = useState<string[]>([])
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      type: 'live',
      title: '',
      description: '',
      skill_level: 'all',
      scheduled_date: '',
      scheduled_time: '',
      duration_mins: '60',
      max_students: '25',
      location: '',
      ticket_tiers: [
        { name: 'General', price_dollars: '25.00', quantity: '' },
      ],
    },
  })

  const { fields: tierFields, append: addTier, remove: removeTier } = useFieldArray({
    control,
    name: 'ticket_tiers',
  })

  const toggleTag = (tag: string) =>
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))

  async function uploadCover(): Promise<string | null> {
    if (!coverFile) return null
    const supabase = createClient()
    const ext = coverFile.name.split('.').pop() ?? 'jpg'
    const path = `class-covers/${Date.now()}.${ext}`
    const { data, error } = await supabase.storage.from('thumbnails').upload(path, coverFile)
    if (error || !data) return null
    const { data: { publicUrl } } = supabase.storage.from('thumbnails').getPublicUrl(data.path)
    return publicUrl
  }

  async function onSubmit(values: FormValues, publish: boolean) {
    setSaving(true)
    setSaveError(null)

    const scheduled_at =
      values.scheduled_date && values.scheduled_time
        ? new Date(`${values.scheduled_date}T${values.scheduled_time}`).toISOString()
        : null

    const cover_url = await uploadCover()

    const result = await saveClass(
      {
        type: selectedType,
        title: values.title,
        description: values.description || null,
        skill_level: values.skill_level,
        scheduled_at,
        duration_mins: values.duration_mins ? parseInt(values.duration_mins) : null,
        location: selectedType === 'in_person' ? values.location || null : null,
        max_students: capacity,
        tags,
        cover_url: cover_url ?? undefined,
        ticket_tiers: values.ticket_tiers
          .filter((t) => t.name && t.price_dollars)
          .map((t) => ({
            name: t.name,
            price_cents: Math.round(parseFloat(t.price_dollars) * 100),
            quantity: t.quantity ? parseInt(t.quantity) : null,
          })),
      },
      publish
    )

    setSaving(false)
    if (result.success) {
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } else {
      setSaveError(result.error)
    }
  }

  return (
    <form onSubmit={handleSubmit((v) => onSubmit(v, false))} className="space-y-6">
      {/* Class type selector */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-2">
          Class type
        </label>
        <div className="grid grid-cols-3 gap-3">
          {CLASS_TYPES.map(({ value, label, desc, Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => setSelectedType(value)}
              className={cn(
                'flex flex-col items-center gap-2 p-4 rounded-xl border transition-colors text-center',
                selectedType === value
                  ? 'border-signal/50 bg-signal/5 text-ice'
                  : 'border-raised bg-panel text-mid hover:border-slate hover:text-ice'
              )}
            >
              <Icon className={cn('w-6 h-6', selectedType === value ? 'text-signal' : 'text-muted')} />
              <span className="text-sm font-medium">{label}</span>
              <span className="text-xs text-muted">{desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Title */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
          Title <span className="text-red">*</span>
        </label>
        <input
          {...register('title', { required: 'Title is required' })}
          placeholder="French Knife Skills: From Julienne to Chiffonade"
          className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
        />
        {errors.title && <p className="text-red text-xs mt-1">{errors.title.message}</p>}
      </div>

      {/* Cover image */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-2">
          Cover image (optional)
        </label>
        <label className="flex items-center gap-4 cursor-pointer">
          <div className="w-28 h-18 aspect-video w-40 rounded-xl border-2 border-dashed border-raised bg-panel hover:border-slate transition-colors overflow-hidden flex items-center justify-center">
            {coverFile ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={URL.createObjectURL(coverFile)} alt="" className="w-full h-full object-cover" />
            ) : (
              <ImagePlus className="w-6 h-6 text-muted" />
            )}
          </div>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
          />
          <div>
            <p className="text-sm text-mid">{coverFile ? coverFile.name : 'Choose an image'}</p>
            <p className="text-xs text-muted font-mono mt-1">JPEG, PNG, WebP · max 10 MB</p>
          </div>
        </label>
      </div>

      {/* Skill level */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
          Skill level
        </label>
        <div className="flex gap-2">
          {SKILL_LEVELS.map(({ value, label }) => (
            <label key={value} className="flex-1">
              <input {...register('skill_level')} type="radio" value={value} className="sr-only" />
              <span
                className={cn(
                  'block text-center py-2 rounded-lg text-sm border cursor-pointer transition-colors',
                  'border-raised bg-panel text-mid hover:text-ice'
                )}
              >
                {label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
          Description
        </label>
        <textarea
          {...register('description')}
          rows={3}
          placeholder="What will students learn? What's included?"
          className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal resize-none"
        />
      </div>

      {/* Date, time, duration */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
            Date
          </label>
          <input
            {...register('scheduled_date')}
            type="date"
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal"
          />
        </div>
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
            Start time
          </label>
          <input
            {...register('scheduled_time')}
            type="time"
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal"
          />
        </div>
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
            Duration (min)
          </label>
          <select
            {...register('duration_mins')}
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-sm text-ice focus:outline-none focus:ring-1 focus:ring-signal"
          >
            {[30, 45, 60, 90, 120, 150, 180].map((d) => (
              <option key={d} value={d}>{d} min</option>
            ))}
          </select>
        </div>
      </div>

      {/* In-person location */}
      {selectedType === 'in_person' && (
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
            Location
          </label>
          <input
            {...register('location')}
            placeholder="123 Main St, Minneapolis, MN"
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
          />
        </div>
      )}

      {/* Capacity slider */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-2">
          Capacity — <span className="text-ice">{capacity} students</span>
        </label>
        <input
          type="range"
          min={1}
          max={100}
          value={capacity}
          onChange={(e) => setCapacity(parseInt(e.target.value))}
          className="w-full accent-signal"
        />
        <div className="flex justify-between text-xs text-muted font-mono mt-1">
          <span>1</span>
          <span>100</span>
        </div>
      </div>

      {/* Ticket tiers */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-2">
          Ticket tiers
        </label>
        <div className="space-y-2">
          {tierFields.map((field, idx) => (
            <div key={field.id} className="flex gap-2 items-center">
              <input
                {...register(`ticket_tiers.${idx}.name`)}
                placeholder="General"
                className="flex-1 bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
              />
              <div className="relative w-32">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">$</span>
                <input
                  {...register(`ticket_tiers.${idx}.price_dollars`)}
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="25.00"
                  className="w-full bg-panel border border-raised rounded-lg pl-6 pr-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal"
                />
              </div>
              <input
                {...register(`ticket_tiers.${idx}.quantity`)}
                type="number"
                min="1"
                placeholder="Qty"
                className="w-20 bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
              />
              <button
                type="button"
                onClick={() => removeTier(idx)}
                disabled={tierFields.length === 1}
                className="text-muted hover:text-red transition-colors disabled:opacity-30"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => addTier({ name: 'VIP', price_dollars: '75.00', quantity: '' })}
          className="mt-2 flex items-center gap-1.5 text-sm text-signal hover:text-sky transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add tier
        </button>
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

      {saveError && <p className="text-red text-sm">{saveError}</p>}

      {/* Actions */}
      <div className="flex gap-3 pt-2 flex-wrap">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 bg-panel border border-raised text-ice rounded-lg text-sm font-sans hover:bg-raised transition-colors disabled:opacity-50"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {saving ? 'Saving…' : saved ? 'Saved ✓' : 'Save draft'}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={handleSubmit((v) => onSubmit(v, true))}
          className="flex items-center gap-2 px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors disabled:opacity-50"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {saving ? 'Saving…' : 'Publish class'}
        </button>
      </div>
    </form>
  )
}
