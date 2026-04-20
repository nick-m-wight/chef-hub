'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Loader2, Eye, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { updateVideo } from '@/lib/actions/studio'
import { ThumbnailUpload } from '@/components/studio/thumbnail-upload'

const CUISINES = [
  'American', 'Italian', 'Mexican', 'Japanese', 'Chinese', 'French',
  'Indian', 'Thai', 'Mediterranean', 'Korean', 'Middle Eastern', 'Other',
]

const TIERS = [
  { value: 'free',      label: 'Free',      desc: 'Everyone' },
  { value: 'signature', label: 'Signature', desc: 'Subscribers' },
  { value: 'tasting',   label: 'Tasting',   desc: 'Subscribers' },
  { value: 'feature',   label: 'Feature',   desc: 'Paid unlock' },
  { value: 'reserved',  label: 'Reserved',  desc: 'Paid unlock' },
] as const

type Tier = typeof TIERS[number]['value']

interface FormValues {
  title:         string
  description:   string
  cuisine:       string
  tier:          Tier
  price_dollars: string
}

interface VideoItem {
  id:           string
  title:        string
  description:  string | null
  cuisine:      string | null
  tier:         string | null
  price_cents:     number | null
  published_at:    string | null
  mux_playback_id: string | null
  thumbnail_url:   string | null
}

interface EditVideoProps {
  video: VideoItem
}

const labelClass = 'block text-xs font-mono text-muted uppercase tracking-wider mb-1.5'

export function EditVideo({ video }: EditVideoProps) {
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      title:         video.title,
      description:   video.description ?? '',
      cuisine:       video.cuisine ?? '',
      tier:          (video.tier as Tier) ?? 'free',
      price_dollars: video.price_cents ? (video.price_cents / 100).toFixed(2) : '',
    },
  })

  const selectedTier = watch('tier')
  const isPaid = selectedTier === 'feature' || selectedTier === 'reserved'

  async function onSubmit(values: FormValues) {
    setSaving(true)
    setError(null)
    const result = await updateVideo(video.id, {
      title:       values.title,
      description: values.description || null,
      cuisine:     values.cuisine || null,
      tier:        values.tier,
      price_cents: values.price_dollars ? Math.round(parseFloat(values.price_dollars) * 100) : null,
    })
    setSaving(false)
    if (result.success) {
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } else {
      setError(result.error)
    }
  }

  return (
    <div className="max-w-2xl">
      <Link
        href="/studio"
        className="inline-flex items-center gap-1.5 text-muted hover:text-mid text-xs font-sans transition-colors mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Studio
      </Link>

      <h1 className="text-2xl font-serif font-bold text-ice mb-6">Edit Video</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Title */}
        <div>
          <label className={labelClass}>Title <span className="text-red">*</span></label>
          <input
            {...register('title', { required: 'Title is required' })}
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
          />
          {errors.title && <p className="text-red text-xs mt-1">{errors.title.message}</p>}
        </div>

        {/* Description */}
        <div>
          <label className={labelClass}>Description</label>
          <textarea
            {...register('description')}
            rows={3}
            placeholder="What's this video about?"
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal resize-none"
          />
        </div>

        {/* Cuisine */}
        <div>
          <label className={labelClass}>Cuisine</label>
          <select
            {...register('cuisine')}
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-sm text-ice focus:outline-none focus:ring-1 focus:ring-signal"
          >
            <option value="">Select cuisine</option>
            {CUISINES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Access tier */}
        <div>
          <label className={labelClass}>Access</label>
          <div className="grid grid-cols-5 gap-2">
            {TIERS.map(({ value, label, desc }) => (
              <label key={value} className="cursor-pointer">
                <input {...register('tier')} type="radio" value={value} className="sr-only" />
                <span className={cn(
                  'flex flex-col gap-1 p-3 rounded-xl border text-center transition-colors',
                  selectedTier === value
                    ? 'border-signal/50 bg-signal/5 text-ice'
                    : 'border-raised bg-panel text-mid hover:border-slate hover:text-ice'
                )}>
                  <span className="text-xs font-medium">{label}</span>
                  <span className="text-[10px] text-muted leading-tight">{desc}</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Price — paid tiers only */}
        {isPaid && (
          <div>
            <label className={labelClass}>Price <span className="text-red">*</span></label>
            <div className="relative w-40">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">$</span>
              <input
                {...register('price_dollars', { required: isPaid ? 'Price is required' : false })}
                type="number" min="0.99" step="0.01" placeholder="9.99"
                className="w-full bg-panel border border-raised rounded-lg pl-6 pr-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal"
              />
            </div>
            {errors.price_dollars && <p className="text-red text-xs mt-1">{errors.price_dollars.message}</p>}
          </div>
        )}

        <ThumbnailUpload
          type="video"
          id={video.id}
          currentUrl={video.thumbnail_url}
          onUploaded={() => {}}
        />

        {error && <p className="text-red text-sm">{error}</p>}

        <div className="flex gap-3 pt-2 flex-wrap items-center">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors disabled:opacity-50"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving ? 'Saving…' : saved ? 'Saved ✓' : 'Save changes'}
          </button>

          <a
            href={`/watch/${video.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-panel border border-raised text-mid rounded-lg text-sm font-sans hover:text-ice hover:border-slate transition-colors ml-auto"
          >
            <Eye className="w-4 h-4" />
            Preview
          </a>
        </div>
      </form>
    </div>
  )
}
