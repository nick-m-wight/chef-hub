'use client'

import { useRef, useState } from 'react'
import { ImagePlus, Loader2, X } from 'lucide-react'

interface ThumbnailUploadProps {
  type: 'video' | 'recipe' | 'class' | 'avatar'
  id?: string
  currentUrl: string | null
  onUploaded?: (url: string) => void
  label?: string
}

export function ThumbnailUpload({ type, id, currentUrl, onUploaded, label }: ThumbnailUploadProps) {
  const [preview, setPreview] = useState<string | null>(currentUrl)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFile(file: File) {
    setError(null)
    setUploading(true)

    const localPreview = URL.createObjectURL(file)
    setPreview(localPreview)

    try {
      const form = new FormData()
      form.append('file', file)
      form.append('type', type)
      if (id) form.append('id', id)

      const res = await fetch('/api/studio/upload-thumbnail', { method: 'POST', body: form })
      const data = await res.json()

      if (!res.ok) throw new Error(data.error ?? 'Upload failed')

      URL.revokeObjectURL(localPreview)
      setPreview(data.url)
      onUploaded?.(data.url)
    } catch (err) {
      setPreview(currentUrl)
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
        {label ?? 'Thumbnail'}
      </label>

      {type === 'avatar' ? (
        /* Avatar — large circle */
        <div className="flex items-center gap-5">
          <div className="relative w-24 h-24 rounded-full overflow-hidden bg-raised border-2 border-raised shrink-0">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ImagePlus className="w-7 h-7 text-muted" />
              </div>
            )}
            {uploading && (
              <div className="absolute inset-0 bg-bg/70 flex items-center justify-center rounded-full">
                <Loader2 className="w-5 h-5 text-signal animate-spin" />
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2 px-3 py-2 bg-panel border border-raised rounded-lg text-sm text-mid hover:text-ice hover:border-slate transition-colors cursor-pointer w-fit">
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
              />
              {preview ? 'Change photo' : 'Upload photo'}
            </label>
            <p className="text-[11px] text-muted font-mono">JPEG, PNG, WebP · max 5 MB</p>
            {error && <p className="text-red text-xs">{error}</p>}
          </div>
        </div>
      ) : (
        /* Video / recipe / class — landscape rectangle */
        <div className="flex items-start gap-4">
          <div className="relative w-32 h-20 rounded-lg overflow-hidden bg-raised border border-raised shrink-0">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Thumbnail" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ImagePlus className="w-6 h-6 text-muted" />
              </div>
            )}
            {uploading && (
              <div className="absolute inset-0 bg-bg/70 flex items-center justify-center">
                <Loader2 className="w-5 h-5 text-signal animate-spin" />
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2 px-3 py-2 bg-panel border border-raised rounded-lg text-sm text-mid hover:text-ice hover:border-slate transition-colors cursor-pointer w-fit">
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
              />
              {preview ? 'Replace thumbnail' : 'Upload thumbnail'}
            </label>
            <p className="text-[11px] text-muted font-mono">JPEG, PNG, WebP · max 5 MB</p>
            {error && <p className="text-red text-xs">{error}</p>}
          </div>
        </div>
      )}
    </div>
  )
}
