'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Loader2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { updateClass } from '@/lib/actions/studio'
import { ThumbnailUpload } from '@/components/studio/thumbnail-upload'

const SKILL_LEVELS = [
  { value: 'beginner',     label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced',     label: 'Advanced' },
  { value: 'all',          label: 'All levels' },
] as const

const TAGS = ['Hands-on', 'Family-friendly', 'Date night', 'Quick meals', 'Baking', 'Vegan', 'Wine pairing']

interface ClassItem {
  id:            string
  title:         string
  description:   string | null
  type:          'live' | 'recorded' | 'in_person'
  skill_level:   string
  scheduled_at:  string | null
  duration_mins: number | null
  max_students:  number | null
  location:      string | null
  tags:          string[] | null
  cover_url:     string | null
  published_at:  string | null
}

interface FormValues {
  title:          string
  description:    string
  skill_level:    'beginner' | 'intermediate' | 'advanced' | 'all'
  scheduled_date: string
  scheduled_time: string
  duration_mins:  string
  max_students:   string
  location:       string
}

export function EditClass({ cls }: { cls: ClassItem }) {
  const [tags, setTags]     = useState<string[]>(cls.tags ?? [])
  const [capacity, setCapacity] = useState(cls.max_students ?? 25)
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState<string | null>(null)
  const [saved, setSaved]   = useState(false)

  const scheduledDate = cls.scheduled_at ? new Date(cls.scheduled_at).toISOString().split('T')[0] : ''
  const scheduledTime = cls.scheduled_at
    ? new Date(cls.scheduled_at).toTimeString().slice(0, 5)
    : ''

  const { register, handleSubmit } = useForm<FormValues>({
    defaultValues: {
      title:          cls.title,
      description:    cls.description ?? '',
      skill_level:    (cls.skill_level as FormValues['skill_level']) ?? 'all',
      scheduled_date: scheduledDate,
      scheduled_time: scheduledTime,
      duration_mins:  cls.duration_mins ? String(cls.duration_mins) : '60',
      max_students:   String(cls.max_students ?? 25),
      location:       cls.location ?? '',
    },
  })

  const toggleTag = (tag: string) =>
    setTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])

  async function onSubmit(values: FormValues, publish: boolean) {
    setSaving(true)
    setError(null)
    const scheduled_at =
      values.scheduled_date && values.scheduled_time
        ? new Date(`${values.scheduled_date}T${values.scheduled_time}`).toISOString()
        : null

    const result = await updateClass(
      cls.id,
      {
        title:         values.title,
        description:   values.description || null,
        skill_level:   values.skill_level,
        scheduled_at,
        duration_mins: values.duration_mins ? parseInt(values.duration_mins) : null,
        max_students:  capacity,
        location:      cls.type === 'in_person' ? values.location || null : null,
        tags,
      },
      publish
    )
    setSaving(false)
    if (result.success) { setSaved(true); setTimeout(() => setSaved(false), 2500) }
    else setError(result.error)
  }

  const inputClass = "w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
  const labelClass = "block text-xs font-mono text-muted uppercase tracking-wider mb-1.5"

  return (
    <form onSubmit={handleSubmit(v => onSubmit(v, !!cls.published_at))} className="space-y-6">
      <Link href="/studio/classes" className="inline-flex items-center gap-1.5 text-muted hover:text-mid text-xs font-sans transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Classes
      </Link>

      <ThumbnailUpload
        type="class"
        id={cls.id}
        currentUrl={cls.cover_url}
        label="Cover image"
      />

      <div>
        <label className={labelClass}>Title <span className="text-red">*</span></label>
        <input {...register('title', { required: true })} className={inputClass} />
      </div>

      <div>
        <label className={labelClass}>Description</label>
        <textarea {...register('description')} rows={3} className={`${inputClass} resize-none`} />
      </div>

      <div>
        <label className={labelClass}>Skill level</label>
        <div className="flex gap-2">
          {SKILL_LEVELS.map(({ value, label }) => (
            <label key={value} className="flex-1">
              <input {...register('skill_level')} type="radio" value={value} className="sr-only" />
              <span className="block text-center py-2 rounded-lg text-sm border cursor-pointer transition-colors border-raised bg-panel text-mid hover:text-ice">
                {label}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className={labelClass}>Date</label>
          <input {...register('scheduled_date')} type="date" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Start time</label>
          <input {...register('scheduled_time')} type="time" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Duration (min)</label>
          <select {...register('duration_mins')} className={inputClass}>
            {[30, 45, 60, 90, 120, 150, 180].map(d => (
              <option key={d} value={d}>{d} min</option>
            ))}
          </select>
        </div>
      </div>

      {cls.type === 'in_person' && (
        <div>
          <label className={labelClass}>Location</label>
          <input {...register('location')} placeholder="123 Main St, Minneapolis, MN" className={inputClass} />
        </div>
      )}

      <div>
        <label className={labelClass}>Capacity — <span className="text-ice">{capacity} students</span></label>
        <input
          type="range" min={1} max={100} value={capacity}
          onChange={e => setCapacity(parseInt(e.target.value))}
          className="w-full accent-signal"
        />
      </div>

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

      {error && <p className="text-red text-sm">{error}</p>}

      <div className="flex gap-3 pt-2 flex-wrap">
        <button type="submit" disabled={saving}
          className="flex items-center gap-2 px-4 py-2 bg-panel border border-raised text-ice rounded-lg text-sm font-sans hover:bg-raised transition-colors disabled:opacity-50">
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {saving ? 'Saving…' : saved ? 'Saved ✓' : cls.published_at ? 'Save changes' : 'Save draft'}
        </button>
        {!cls.published_at && (
          <button type="button" disabled={saving} onClick={handleSubmit(v => onSubmit(v, true))}
            className="flex items-center gap-2 px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors disabled:opacity-50">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Publish class
          </button>
        )}
      </div>
    </form>
  )
}
