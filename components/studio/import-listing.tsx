"use client"

import { useState, useRef } from 'react'
import { X, Link2, FileText, Loader2, CheckCircle, AlertCircle } from 'lucide-react'

const ALLOWED_DOMAINS = [
  'amazon.com', 'amazon.co.uk', 'amazon.ca',
  'shopify.com', 'myshopify.com',
  'etsy.com',
  'williams-sonoma.com',
  'madeincookware.com',
  'hedleyandbennett.com',
  'allclad.com',
  'staub-online.com',
  'wusthof.com',
  'global-knife.com',
  'brightlandolive.com',
  'diasporaco.com',
  'burlapandbarrel.com',
  'instantpot.com',
]

const CATEGORIES = [
  { value: 'cookware', label: 'Cookware' },
  { value: 'knives', label: 'Knives' },
  { value: 'pantry', label: 'Pantry' },
  { value: 'apparel', label: 'Apparel' },
  { value: 'books', label: 'Books' },
  { value: 'appliances', label: 'Appliances' },
  { value: 'tools', label: 'Tools' },
  { value: 'other', label: 'Other' },
]

interface ImportListingModalProps {
  onClose: () => void
  onSuccess: () => void
}

type Tab = 'url' | 'csv'
type Status = 'idle' | 'loading' | 'success' | 'error'

export function ImportListingModal({ onClose, onSuccess }: ImportListingModalProps) {
  const [tab, setTab] = useState<Tab>('url')

  // URL tab state
  const [url, setUrl] = useState('')
  const [category, setCategory] = useState('')
  const [brand, setBrand] = useState('')
  const [urlStatus, setUrlStatus] = useState<Status>('idle')
  const [urlError, setUrlError] = useState('')

  // CSV tab state
  const fileRef = useRef<HTMLInputElement>(null)
  const [csvStatus, setCsvStatus] = useState<Status>('idle')
  const [csvError, setCsvError] = useState('')
  const [csvCount, setCsvCount] = useState<number | null>(null)

  async function handleUrlSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!url || !category || !brand) return
    setUrlStatus('loading')
    setUrlError('')

    try {
      const res = await fetch('/api/studio/import-listing/url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, category, brand }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Import failed')
      setUrlStatus('success')
      setTimeout(onSuccess, 1500)
    } catch (err) {
      setUrlError(err instanceof Error ? err.message : 'Something went wrong')
      setUrlStatus('error')
    }
  }

  async function handleCsvSubmit(e: React.FormEvent) {
    e.preventDefault()
    const file = fileRef.current?.files?.[0]
    if (!file) return

    setCsvStatus('loading')
    setCsvError('')
    setCsvCount(null)

    const form = new FormData()
    form.append('file', file)
    if (category) form.append('category', category)
    if (brand) form.append('brand', brand)

    try {
      const res = await fetch('/api/studio/import-listing/csv', {
        method: 'POST',
        body: form,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Import failed')
      setCsvCount(data.count ?? 0)
      setCsvStatus('success')
      setTimeout(onSuccess, 2000)
    } catch (err) {
      setCsvError(err instanceof Error ? err.message : 'Something went wrong')
      setCsvStatus('error')
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-deep border border-raised rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-raised">
            <h2 className="font-serif font-bold text-ice text-lg">Import a partner listing</h2>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-muted hover:text-ice hover:bg-raised transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-raised">
            {([
              { id: 'url', label: 'URL import', icon: Link2 },
              { id: 'csv', label: 'CSV upload', icon: FileText },
            ] as const).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-sans transition-colors border-b-2 ${
                  tab === id
                    ? 'border-signal text-signal'
                    : 'border-transparent text-mid hover:text-ice'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="p-6">
            {/* URL Tab */}
            {tab === 'url' && (
              <form onSubmit={handleUrlSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs text-mid mb-1.5">Product URL</label>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => { setUrl(e.target.value); setUrlStatus('idle') }}
                    placeholder="https://www.amazon.com/product/..."
                    required
                    className="w-full px-3 py-2 bg-panel border border-raised rounded-lg text-sm text-ice placeholder:text-muted focus:outline-none focus:border-signal transition-colors"
                  />
                  <p className="text-[11px] text-muted mt-1.5">
                    Supported: {ALLOWED_DOMAINS.slice(0, 5).join(', ')} and more
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-mid mb-1.5">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-panel border border-raised rounded-lg text-sm text-ice focus:outline-none focus:border-signal transition-colors"
                    >
                      <option value="">Select…</option>
                      {CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-mid mb-1.5">Brand name</label>
                    <input
                      type="text"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      placeholder="e.g. Made In"
                      required
                      className="w-full px-3 py-2 bg-panel border border-raised rounded-lg text-sm text-ice placeholder:text-muted focus:outline-none focus:border-signal transition-colors"
                    />
                  </div>
                </div>

                {urlStatus === 'error' && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-red/10 border border-red/30 text-red text-sm">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {urlError}
                  </div>
                )}

                {urlStatus === 'success' && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-green/10 border border-green/30 text-green text-sm">
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    Listing submitted — will appear once approved
                  </div>
                )}

                <button
                  type="submit"
                  disabled={urlStatus === 'loading' || urlStatus === 'success'}
                  className="w-full py-2.5 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {urlStatus === 'loading' && <Loader2 className="w-4 h-4 animate-spin" />}
                  {urlStatus === 'loading' ? 'Importing…' : 'Submit for review'}
                </button>
              </form>
            )}

            {/* CSV Tab */}
            {tab === 'csv' && (
              <form onSubmit={handleCsvSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs text-mid mb-1.5">CSV file</label>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".csv"
                    required
                    className="w-full text-sm text-mid file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-raised file:text-ice hover:file:bg-slate transition-colors"
                  />
                  <div className="mt-2 p-3 rounded-lg bg-raised border border-muted/20">
                    <p className="text-[11px] text-muted font-mono">
                      title, price_cents, image_url, product_url, category, brand, description
                    </p>
                    <p className="text-[11px] text-muted mt-1">Max 100 rows · Max 2 MB</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-mid mb-1.5">Default category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-panel border border-raised rounded-lg text-sm text-ice focus:outline-none focus:border-signal transition-colors"
                    >
                      <option value="">From CSV</option>
                      {CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-mid mb-1.5">Default brand</label>
                    <input
                      type="text"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      placeholder="From CSV"
                      className="w-full px-3 py-2 bg-panel border border-raised rounded-lg text-sm text-ice placeholder:text-muted focus:outline-none focus:border-signal transition-colors"
                    />
                  </div>
                </div>

                {csvStatus === 'error' && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-red/10 border border-red/30 text-red text-sm">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {csvError}
                  </div>
                )}

                {csvStatus === 'success' && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-green/10 border border-green/30 text-green text-sm">
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    {csvCount} listing{csvCount !== 1 ? 's' : ''} submitted for review
                  </div>
                )}

                <button
                  type="submit"
                  disabled={csvStatus === 'loading' || csvStatus === 'success'}
                  className="w-full py-2.5 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {csvStatus === 'loading' && <Loader2 className="w-4 h-4 animate-spin" />}
                  {csvStatus === 'loading' ? 'Uploading…' : 'Upload for review'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
