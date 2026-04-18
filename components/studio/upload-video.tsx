'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { UploadCloud, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

function uploadToMux(url: string, file: File, onProgress: (pct: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onload = () => xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed with status ${xhr.status}`))
    xhr.onerror = () => reject(new Error(`Network error — check browser console for CORS details`))
    xhr.open('PUT', url)
    xhr.setRequestHeader('Content-Type', file.type || 'video/mp4')
    xhr.send(file)
  })
}

const CUISINES = [
  'American', 'Italian', 'Mexican', 'Japanese', 'Chinese', 'French',
  'Indian', 'Thai', 'Mediterranean', 'Korean', 'Middle Eastern', 'Other',
]

const TIERS = [
  { value: 'free', label: 'Free', desc: 'Available to everyone' },
  { value: 'signature', label: 'Signature', desc: 'Subscribers only' },
  { value: 'tasting', label: 'Tasting', desc: 'Subscribers only' },
  { value: 'feature', label: 'Feature', desc: 'Paid one-time unlock' },
  { value: 'reserved', label: 'Reserved', desc: 'Paid one-time unlock' },
] as const

type Tier = typeof TIERS[number]['value']

interface FormValues {
  title: string
  description: string
  cuisine: string
  tier: Tier
  price_dollars: string
}

export function UploadVideo() {
  const [dragOver, setDragOver] = useState(false)
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      title: '',
      description: '',
      cuisine: '',
      tier: 'free',
      price_dollars: '',
    },
  })

  const selectedTier = watch('tier')
  const isPaid = selectedTier === 'feature' || selectedTier === 'reserved'

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('video/')) setVideoFile(file)
  }

  function handleVideoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) setVideoFile(file)
  }

  function handleThumbnailSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) setThumbnailFile(file)
  }

  async function onSubmit(values: FormValues, _publish: boolean) {
    if (!videoFile) {
      setSaveError('Please select a video file.')
      return
    }
    setSaving(true)
    setSaveError(null)
    setUploadProgress(0)
    try {
      const res = await fetch('/api/studio/create-upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: values.title,
          description: values.description || undefined,
          cuisine: values.cuisine || undefined,
          tier: values.tier,
          price_cents: values.price_dollars ? Math.round(parseFloat(values.price_dollars) * 100) : null,
        }),
      })
      if (!res.ok) {
        const { error } = await res.json()
        throw new Error(typeof error === 'string' ? error : 'Failed to prepare upload')
      }
      const { uploadUrl } = await res.json()
      await uploadToMux(uploadUrl, videoFile, setUploadProgress)
      setSaved(true)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setSaving(false)
    }
  }

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-12 h-12 rounded-full bg-green/15 flex items-center justify-center mb-4">
          <span className="text-green text-xl">✓</span>
        </div>
        <p className="text-ice font-medium mb-1">Video uploaded!</p>
        <p className="text-mid text-sm">It will be published once processing is complete.</p>
        <button onClick={() => { setSaved(false); setVideoFile(null); setThumbnailFile(null) }} className="text-signal text-sm mt-4">
          Upload another
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit((v) => onSubmit(v, false))} className="space-y-6">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={cn(
          'relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-12 text-center transition-colors cursor-pointer',
          dragOver
            ? 'border-signal bg-signal/5'
            : videoFile
              ? 'border-green/40 bg-green/5'
              : 'border-raised hover:border-slate'
        )}
      >
        <input
          type="file"
          accept="video/*"
          onChange={handleVideoSelect}
          className="absolute inset-0 opacity-0 cursor-pointer"
        />
        <UploadCloud className={cn('w-8 h-8', videoFile ? 'text-green' : 'text-muted')} />
        {videoFile ? (
          <>
            <p className="text-ice text-sm font-medium">{videoFile.name}</p>
            <p className="text-muted text-xs">{(videoFile.size / 1024 / 1024).toFixed(1)} MB · Click to change</p>
          </>
        ) : (
          <>
            <p className="text-ice text-sm font-medium">Drop your video here</p>
            <p className="text-muted text-xs">MP4, MOV, MKV · up to 4 GB</p>
          </>
        )}
      </div>

      {/* Title */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
          Title <span className="text-red">*</span>
        </label>
        <input
          {...register('title', { required: 'Title is required' })}
          placeholder="How to Break Down a Whole Chicken"
          className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
        />
        {errors.title && <p className="text-red text-xs mt-1">{errors.title.message}</p>}
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
          Description
        </label>
        <textarea
          {...register('description')}
          rows={3}
          placeholder="What's this video about?"
          className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal resize-none"
        />
      </div>

      {/* Cuisine */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
          Cuisine
        </label>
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
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-2">
          Access
        </label>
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

      {/* Price — only for paid tiers */}
      {isPaid && (
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
            Price <span className="text-red">*</span>
          </label>
          <div className="relative w-40">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">$</span>
            <input
              {...register('price_dollars', { required: isPaid ? 'Price is required for paid tiers' : false })}
              type="number"
              min="0.99"
              step="0.01"
              placeholder="9.99"
              className="w-full bg-panel border border-raised rounded-lg pl-6 pr-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal"
            />
          </div>
          {errors.price_dollars && <p className="text-red text-xs mt-1">{errors.price_dollars.message}</p>}
        </div>
      )}

      {/* Thumbnail */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
          Thumbnail
        </label>
        <div className="flex items-center gap-3">
          {thumbnailFile && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={URL.createObjectURL(thumbnailFile)}
              alt="Thumbnail preview"
              className="w-24 h-14 object-cover rounded-lg border border-raised"
            />
          )}
          <label className="flex items-center gap-2 px-3 py-2 bg-panel border border-raised rounded-lg text-sm text-mid hover:text-ice hover:border-slate transition-colors cursor-pointer">
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleThumbnailSelect} className="sr-only" />
            {thumbnailFile ? 'Change thumbnail' : 'Upload thumbnail'}
          </label>
        </div>
      </div>

      {saving && uploadProgress > 0 && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-mono text-muted">
            <span>Uploading…</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-raised overflow-hidden">
            <div className="h-full bg-signal transition-all duration-150 rounded-full" style={{ width: `${uploadProgress}%` }} />
          </div>
        </div>
      )}

      {saveError && <p className="text-red text-sm">{saveError}</p>}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 bg-panel border border-raised text-ice rounded-lg text-sm font-sans hover:bg-raised transition-colors disabled:opacity-50"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Save draft
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={handleSubmit((v) => onSubmit(v, true))}
          className="flex items-center gap-2 px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors disabled:opacity-50"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Upload video
        </button>
      </div>
    </form>
  )
}
