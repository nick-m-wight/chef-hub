'use client'

import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Loader2, Copy, Check, ExternalLink, X, Camera, Instagram, Youtube } from 'lucide-react'
import { cn } from '@/lib/utils'
import { updateChefProfile, sendPasswordReset } from '@/lib/actions/studio'
import { CUISINES } from '@/lib/constants/cuisines'

const SORTED_CUISINES = [...CUISINES].sort((a, b) => a.localeCompare(b))

interface ProfileData {
  userId:            string
  email:             string
  username:          string
  display_name:      string | null
  bio:               string | null
  avatar_url:        string | null
  tagline:           string | null
  location:          string | null
  cuisines:          string[] | null
  base_rate:         number | null
  slug:              string
  stripe_account_id: string | null
  mux_stream_key:    string | null
  stream_schedule:   string | null
  instagram_handle:  string | null
  tiktok_handle:     string | null
  youtube_handle:    string | null
}

interface FormValues {
  display_name:     string
  bio:              string
  tagline:          string
  location:         string
  base_rate:        string
  stream_schedule:  string
  instagram_handle: string
  tiktok_handle:    string
  youtube_handle:   string
}

type Tab = 'profile' | 'account'

export function EditProfile({ data }: { data: ProfileData }) {
  const [tab, setTab]                   = useState<Tab>('profile')
  const [avatarSrc, setAvatarSrc]       = useState<string | null>(data.avatar_url)
  const [avatarUploading, setAvatarUploading] = useState(false)
  const [avatarError, setAvatarError]   = useState<string | null>(null)
  const avatarInputRef                  = useRef<HTMLInputElement>(null)

  const [cuisines, setCuisines]         = useState<string[]>(data.cuisines ?? [])
  const [cuisineSearch, setCuisineSearch] = useState('')

  const [saving, setSaving]             = useState(false)
  const [saved, setSaved]               = useState(false)
  const [error, setError]               = useState<string | null>(null)
  const [resetSent, setResetSent]       = useState(false)
  const [copied, setCopied]             = useState(false)

  const { register, handleSubmit } = useForm<FormValues>({
    defaultValues: {
      display_name:    data.display_name ?? '',
      bio:             data.bio ?? '',
      tagline:         data.tagline ?? '',
      location:        data.location ?? '',
      base_rate:        data.base_rate ? (data.base_rate / 100).toFixed(0) : '',
      stream_schedule:  data.stream_schedule ?? '',
      instagram_handle: data.instagram_handle ?? '',
      tiktok_handle:    data.tiktok_handle ?? '',
      youtube_handle:   data.youtube_handle ?? '',
    },
  })

  const toggleCuisine = (c: string) =>
    setCuisines(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c])

  const filteredCuisines = cuisineSearch.trim()
    ? SORTED_CUISINES.filter(c => c.toLowerCase().includes(cuisineSearch.toLowerCase()))
    : []

  async function handleAvatarFile(file: File) {
    setAvatarError(null)
    setAvatarUploading(true)
    const local = URL.createObjectURL(file)
    setAvatarSrc(local)
    try {
      const form = new FormData()
      form.append('file', file)
      form.append('type', 'avatar')
      const res = await fetch('/api/studio/upload-thumbnail', { method: 'POST', body: form })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Upload failed')
      URL.revokeObjectURL(local)
      setAvatarSrc(json.url)
    } catch (err) {
      setAvatarSrc(data.avatar_url)
      setAvatarError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setAvatarUploading(false)
    }
  }

  async function onSubmit(values: FormValues) {
    setSaving(true)
    setError(null)
    const result = await updateChefProfile({
      display_name:     values.display_name || null,
      bio:              values.bio || null,
      tagline:          values.tagline || null,
      location:         values.location || null,
      cuisines,
      base_rate:        values.base_rate ? Math.round(parseFloat(values.base_rate) * 100) : null,
      stream_schedule:  values.stream_schedule || null,
      instagram_handle: values.instagram_handle.replace(/^@/, '') || null,
      tiktok_handle:    values.tiktok_handle.replace(/^@/, '') || null,
      youtube_handle:   values.youtube_handle.replace(/^@/, '') || null,
    })
    setSaving(false)
    if (result.success) { setSaved(true); setTimeout(() => setSaved(false), 2500) }
    else setError(result.error)
  }

  async function handlePasswordReset() {
    const result = await sendPasswordReset()
    if (result.success) { setResetSent(true); setTimeout(() => setResetSent(false), 5000) }
  }

  function copyStreamKey() {
    if (!data.mux_stream_key) return
    navigator.clipboard.writeText(data.mux_stream_key)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const inputClass = "w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
  const labelClass = "block text-xs font-mono text-muted uppercase tracking-wider mb-1.5"

  return (
    <div className="max-w-2xl space-y-8">

      {/* ── Header: avatar + name ── */}
      <div className="flex items-center gap-6">
        <button
          type="button"
          onClick={() => avatarInputRef.current?.click()}
          className="relative w-24 h-24 rounded-full overflow-hidden bg-raised border-2 border-raised hover:border-slate transition-colors group shrink-0"
          title="Change profile photo"
        >
          {avatarSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarSrc} alt="Profile photo" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Camera className="w-8 h-8 text-muted" />
            </div>
          )}
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Camera className="w-6 h-6 text-white" />
          </div>
          {avatarUploading && (
            <div className="absolute inset-0 bg-bg/70 flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-signal animate-spin" />
            </div>
          )}
        </button>
        <input
          ref={avatarInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={e => { const f = e.target.files?.[0]; if (f) handleAvatarFile(f) }}
        />
        <div>
          <p className="text-xl font-serif font-semibold text-ice">{data.display_name || data.username}</p>
          <p className="text-sm text-muted font-mono">@{data.username}</p>
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            className="mt-2 text-xs text-signal hover:text-signal/80 font-mono transition-colors"
          >
            Change photo
          </button>
          {avatarError && <p className="text-red text-xs mt-1">{avatarError}</p>}
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="flex gap-1 bg-deep rounded-lg p-1 border border-raised w-fit">
        {(['profile', 'account'] as Tab[]).map(t => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              'px-4 py-1.5 rounded-md text-sm font-sans capitalize transition-colors',
              tab === t ? 'bg-raised text-ice' : 'text-mid hover:text-ice'
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {/* ── Tab content ── */}
      <div>

        {/* ── Profile tab ── */}
        {tab === 'profile' && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Display name</label>
                <input {...register('display_name')} placeholder="Chef Marcus" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Username</label>
                <input value={data.username} disabled className={`${inputClass} opacity-50 cursor-not-allowed`} />
              </div>
            </div>

            <div>
              <label className={labelClass}>Bio</label>
              <textarea
                {...register('bio')}
                rows={3}
                placeholder="Tell people about your cooking style…"
                className={`${inputClass} resize-none`}
              />
            </div>

            <div>
              <label className={labelClass}>Tagline</label>
              <input {...register('tagline')} placeholder="Bringing bold flavors to the Twin Cities" className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Location</label>
              <input {...register('location')} placeholder="Minneapolis, MN" className={inputClass} />
            </div>

            {/* Cuisines — searchable */}
            <div>
              <label className={labelClass}>Cuisines you cook</label>
              {cuisines.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {[...cuisines].sort((a, b) => a.localeCompare(b)).map(c => (
                    <span key={c} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-signal/15 border border-signal/40 text-signal">
                      {c}
                      <button type="button" onClick={() => toggleCuisine(c)} className="text-signal/60 hover:text-signal">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <div className="relative">
                <input
                  type="text"
                  value={cuisineSearch}
                  onChange={e => setCuisineSearch(e.target.value)}
                  placeholder="Search cuisines to add (e.g. Italian, Thai…)"
                  className={inputClass}
                />
                {cuisineSearch && (
                  <div className="absolute z-20 left-0 right-0 mt-1 bg-deep border border-raised rounded-lg shadow-xl max-h-52 overflow-y-auto">
                    {filteredCuisines.length === 0 ? (
                      <p className="text-muted text-xs px-3 py-2.5">No match</p>
                    ) : (
                      filteredCuisines.map(c => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => { toggleCuisine(c); setCuisineSearch('') }}
                          className={cn(
                            'w-full text-left px-3 py-2 text-sm transition-colors flex items-center justify-between',
                            cuisines.includes(c)
                              ? 'text-signal bg-signal/5'
                              : 'text-mid hover:text-ice hover:bg-raised'
                          )}
                        >
                          {c}
                          {cuisines.includes(c) && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className={labelClass}>Booking rate ($/hr)</label>
              <div className="relative w-40">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">$</span>
                <input
                  {...register('base_rate')}
                  type="number" min="0" step="5" placeholder="250"
                  className="w-full bg-panel border border-raised rounded-lg pl-6 pr-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal"
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Stream schedule</label>
              <input
                {...register('stream_schedule')}
                placeholder="e.g. Sundays at 7pm CT"
                className={inputClass}
              />
              <p className="text-xs text-muted mt-1">Shown publicly on your profile so fans know when to tune in.</p>
            </div>

            {/* Social handles */}
            <div>
              <label className={labelClass}>Social media</label>
              <div className="space-y-2">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-muted text-xs font-mono pointer-events-none select-none">
                    <Instagram className="w-3.5 h-3.5" />
                    @
                  </span>
                  <input
                    {...register('instagram_handle')}
                    placeholder="yourhandle"
                    className="w-full bg-panel border border-raised rounded-lg pl-12 pr-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
                  />
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-muted text-xs font-mono pointer-events-none select-none">
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.87a8.18 8.18 0 0 0 4.78 1.52V7a4.85 4.85 0 0 1-1.01-.31z"/></svg>
                    @
                  </span>
                  <input
                    {...register('tiktok_handle')}
                    placeholder="yourhandle"
                    className="w-full bg-panel border border-raised rounded-lg pl-12 pr-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
                  />
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-muted text-xs font-mono pointer-events-none select-none">
                    <Youtube className="w-3.5 h-3.5" />
                    @
                  </span>
                  <input
                    {...register('youtube_handle')}
                    placeholder="yourhandle"
                    className="w-full bg-panel border border-raised rounded-lg pl-12 pr-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
                  />
                </div>
              </div>
            </div>

            {error && <p className="text-red text-sm">{error}</p>}

            <div className="flex items-center gap-4 pt-1">
              <button type="submit" disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors disabled:opacity-50">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {saving ? 'Saving…' : saved ? 'Saved ✓' : 'Save profile'}
              </button>
              <a
                href={`/chef/${data.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-muted hover:text-mid text-xs font-sans transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                View public profile
              </a>
            </div>
          </form>
        )}

        {/* ── Account tab ── */}
        {tab === 'account' && (
          <div className="space-y-6">
            <section>
              <h2 className="text-sm font-mono text-muted uppercase tracking-wider mb-4">Email</h2>
              <input value={data.email} disabled className={`${inputClass} opacity-50 cursor-not-allowed`} />
            </section>

            <section>
              <h2 className="text-sm font-mono text-muted uppercase tracking-wider mb-4">Password</h2>
              <div className="flex items-center justify-between bg-panel border border-raised rounded-xl p-4">
                <p className="text-xs text-muted font-mono">
                  {resetSent ? 'Reset link sent — check your email' : 'Send a reset link to your email address'}
                </p>
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  className="px-3 py-1.5 bg-raised border border-raised rounded-lg text-sm text-mid hover:text-ice hover:border-slate transition-colors shrink-0"
                >
                  {resetSent ? 'Sent ✓' : 'Reset password'}
                </button>
              </div>
            </section>

            <section>
              <h2 className="text-sm font-mono text-muted uppercase tracking-wider mb-4">Payments</h2>
              <div className="bg-panel border border-raised rounded-xl p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-ice font-medium">Stripe Connect</p>
                  <p className="text-xs font-mono mt-0.5">
                    {data.stripe_account_id
                      ? <span className="text-green">Connected — {data.stripe_account_id}</span>
                      : <span className="text-muted">Not connected — you won't receive payouts</span>
                    }
                  </p>
                </div>
                <a
                  href={data.stripe_account_id ? 'https://dashboard.stripe.com' : '/studio/connect'}
                  target={data.stripe_account_id ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-raised border border-raised rounded-lg text-sm text-mid hover:text-ice hover:border-slate transition-colors shrink-0"
                >
                  {data.stripe_account_id ? 'Stripe dashboard' : 'Connect Stripe'}
                </a>
              </div>
            </section>

            {data.mux_stream_key && (
              <section>
                <h2 className="text-sm font-mono text-muted uppercase tracking-wider mb-4">Stream key</h2>
                <div className="bg-panel border border-raised rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <code className="flex-1 text-xs font-mono text-mid bg-deep px-3 py-2 rounded-lg truncate">
                      {'•'.repeat(32)}
                    </code>
                    <button
                      type="button"
                      onClick={copyStreamKey}
                      className="flex items-center gap-1.5 px-3 py-2 bg-raised border border-raised rounded-lg text-sm text-mid hover:text-ice transition-colors shrink-0"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-green" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied' : 'Copy key'}
                    </button>
                  </div>
                  <p className="text-xs text-muted font-mono mt-2">Keep this secret. Use in OBS or streaming software.</p>
                </div>
              </section>
            )}
          </div>
        )}
      </div>

    </div>
  )
}
