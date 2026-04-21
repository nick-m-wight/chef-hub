'use client'

import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { Loader2, Plus, Trash2, ExternalLink, ArrowLeft, Eye } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { updateMerch } from '@/lib/actions/studio'
import { createClient } from '@/lib/supabase/client'

type Fulfillment = 'printful' | 'external'

const PRODUCT_TYPES = [
  { value: 'apron',         label: 'Apron' },
  { value: 'tshirt',        label: 'T-shirt' },
  { value: 'hoodie',        label: 'Hoodie' },
  { value: 'hat',           label: 'Hat' },
  { value: 'tote_bag',      label: 'Tote Bag' },
  { value: 'mug',           label: 'Mug' },
  { value: 'tumbler',       label: 'Tumbler' },
  { value: 'pint_glass',    label: 'Pint Glass' },
  { value: 'cutting_board', label: 'Cutting Board' },
  { value: 'kitchen_towel', label: 'Kitchen Towel' },
  { value: 'sticker',       label: 'Sticker Pack' },
  { value: 'cookbook',      label: 'Cookbook' },
]

const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', 'One size']
const TAGS  = ['Kitchen', 'Apparel', 'Gift', 'Signed', 'Limited edition', 'Bestseller']

const ALLOWED_MERCH_DOMAINS = [
  'shopify.com', 'myshopify.com', 'etsy.com', 'square.site',
  'squareup.com', 'gumroad.com', 'printful.com', 'printify.com',
  'woocommerce.com', 'bigcartel.com',
]

function isAllowedMerchUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return ALLOWED_MERCH_DOMAINS.some(d => parsed.hostname.endsWith(d))
  } catch { return false }
}

interface MerchItem {
  id: string
  title: string
  description: string | null
  price_cents: number
  fulfillment: string
  product_type: string | null
  external_url: string | null
  image_urls: string[] | null
  tags: string[] | null
  variants: unknown
  published_at: string | null
}

interface FormValues {
  title: string
  description: string
  price_dollars: string
  external_url: string
  variants: { size: string; stock: string; price_adj_dollars: string }[]
}

interface EditMerchProps {
  item: MerchItem
  slug: string
}

export function EditMerch({ item, slug }: EditMerchProps) {
  const [fulfillment, setFulfillment] = useState<Fulfillment>(
    (item.fulfillment as Fulfillment) ?? 'printful'
  )
  const [selectedProductType, setSelectedProductType] = useState(item.product_type ?? 'apron')
  const [tags, setTags] = useState<string[]>((item.tags as string[]) ?? [])
  const [existingImages, setExistingImages] = useState<string[]>((item.image_urls as string[]) ?? [])
  const [newFiles, setNewFiles] = useState<(File | null)[]>([null, null, null, null])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const rawVariants = Array.isArray(item.variants) ? item.variants as { size: string; stock: number; price_adj_cents: number }[] : []

  const { register, control, handleSubmit, formState: { errors } } = useForm<FormValues>({
    defaultValues: {
      title:        item.title,
      description:  item.description ?? '',
      price_dollars: (item.price_cents / 100).toFixed(2),
      external_url: item.external_url ?? '',
      variants: rawVariants.length > 0
        ? rawVariants.map(v => ({
            size:              v.size,
            stock:             String(v.stock),
            price_adj_dollars: (v.price_adj_cents / 100).toFixed(2),
          }))
        : [{ size: 'S', stock: '50', price_adj_dollars: '0.00' }],
    },
  })

  const { fields: variantFields, append: addVariant, remove: removeVariant } = useFieldArray({ control, name: 'variants' })

  const toggleTag = (tag: string) =>
    setTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])

  function handleNewImage(idx: number, file: File | null) {
    setNewFiles(prev => { const n = [...prev]; n[idx] = file; return n })
  }

  async function uploadNewImages(): Promise<string[]> {
    const supabase = createClient()
    const urls: string[] = []
    for (const file of newFiles) {
      if (!file) continue
      const ext = file.name.split('.').pop() ?? 'jpg'
      const path = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
      const { data, error } = await supabase.storage.from('merch-images').upload(path, file)
      if (data && !error) {
        const { data: { publicUrl } } = supabase.storage.from('merch-images').getPublicUrl(data.path)
        urls.push(publicUrl)
      }
    }
    return urls
  }

  async function onSubmit(values: FormValues, publish: boolean) {
    setSaving(true)
    setError(null)

    if (fulfillment === 'external' && values.external_url && !isAllowedMerchUrl(values.external_url)) {
      setError('External URL must be from a supported store platform')
      setSaving(false)
      return
    }

    const uploadedUrls = await uploadNewImages()
    const image_urls = [...existingImages, ...uploadedUrls]

    const result = await updateMerch(
      item.id,
      {
        fulfillment,
        product_type: fulfillment === 'printful' ? selectedProductType : null,
        title:        values.title,
        description:  values.description || null,
        price_cents:  Math.round(parseFloat(values.price_dollars) * 100),
        external_url: fulfillment === 'external' ? values.external_url || null : null,
        image_urls:   image_urls.length > 0 ? image_urls : undefined,
        tags,
        variants: fulfillment === 'printful'
          ? values.variants.map(v => ({
              size:           v.size,
              stock:          parseInt(v.stock) || 0,
              price_adj_cents: Math.round(parseFloat(v.price_adj_dollars || '0') * 100),
            }))
          : undefined,
      },
      publish
    )

    setSaving(false)
    if (result.success) { setSaved(true); setTimeout(() => setSaved(false), 2500) }
    else setError(result.error)
  }

  const inputClass = "w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
  const labelClass = "block text-xs font-mono text-ice/50 uppercase tracking-wider mb-1.5"

  return (
    <form onSubmit={handleSubmit(v => onSubmit(v, !!item.published_at))} className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link href="/studio" className="inline-flex items-center gap-1.5 text-muted hover:text-mid text-xs font-sans transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Studio
        </Link>
        <a
          href={`/chef/${slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-muted hover:text-mid text-xs font-sans transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          Preview on profile
        </a>
      </div>

      {/* Fulfillment */}
      <div>
        <label className={labelClass}>Fulfillment</label>
        <div className="flex gap-2">
          {(['printful', 'external'] as const).map(v => (
            <button key={v} type="button" onClick={() => setFulfillment(v)}
              className={cn('flex-1 p-3 rounded-xl border text-sm font-medium transition-colors text-center',
                fulfillment === v
                  ? 'border-signal/50 bg-signal/5 text-ice'
                  : 'border-raised bg-panel text-mid hover:border-slate hover:text-ice'
              )}>
              {v === 'printful' ? 'Print-on-demand' : 'Own store link'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Product name <span className="text-red">*</span></label>
          <input {...register('title', { required: true })} className={inputClass} />
          {errors.title && <p className="text-red text-xs mt-1">Required</p>}
        </div>
        {fulfillment === 'printful' ? (
          <div>
            <label className={labelClass}>Product type</label>
            <select
              value={selectedProductType}
              onChange={e => setSelectedProductType(e.target.value)}
              className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal"
            >
              {PRODUCT_TYPES.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        ) : <div />}
      </div>

      <div>
        <label className={labelClass}>Retail price <span className="text-red">*</span></label>
        <div className="relative w-40">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">$</span>
          <input {...register('price_dollars', { required: true })} type="number" min="0.01" step="0.01"
            className="w-full bg-panel border border-raised rounded-lg pl-6 pr-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal" />
        </div>
      </div>

      <div>
        <label className={labelClass}>Description</label>
        <textarea {...register('description')} rows={3} className={`${inputClass} resize-none`} />
      </div>

      {fulfillment === 'external' && (
        <div>
          <label className={labelClass}>Store URL</label>
          <div className="relative">
            <ExternalLink className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input {...register('external_url')} type="url"
              className="w-full bg-panel border border-raised rounded-lg pl-9 pr-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal" />
          </div>
        </div>
      )}

      {/* Existing images */}
      {existingImages.length > 0 && (
        <div>
          <label className={labelClass}>Current images</label>
          <div className="flex gap-2 flex-wrap">
            {existingImages.map((url, i) => (
              <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden bg-raised group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => setExistingImages(prev => prev.filter((_, idx) => idx !== i))}
                  className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-red text-xs">
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add new images */}
      <div>
        <label className={labelClass}>Add images</label>
        <div className="grid grid-cols-4 gap-3">
          {newFiles.map((file, idx) => (
            <label key={idx} className="aspect-square bg-panel border-2 border-dashed border-raised rounded-xl flex items-center justify-center cursor-pointer hover:border-slate transition-colors overflow-hidden">
              <input type="file" accept="image/*" className="sr-only"
                onChange={e => handleNewImage(idx, e.target.files?.[0] ?? null)} />
              {file
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
                : <Plus className="w-5 h-5 text-muted" />
              }
            </label>
          ))}
        </div>
      </div>

      {/* Variants */}
      {fulfillment === 'printful' && (
        <div>
          <label className={labelClass}>Variants</label>
          <div className="space-y-2">
            {variantFields.map((field, idx) => (
              <div key={field.id} className="flex gap-2 items-center">
                <select {...register(`variants.${idx}.size`)}
                  className="w-24 bg-panel border border-raised rounded-lg px-2 py-2 text-sm text-ice focus:outline-none focus:ring-1 focus:ring-signal">
                  {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <input {...register(`variants.${idx}.stock`)} type="number" min="0" placeholder="Stock"
                  className="w-24 bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal" />
                <div className="relative w-32">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-xs">+$</span>
                  <input {...register(`variants.${idx}.price_adj_dollars`)} type="number" step="0.01"
                    className="w-full bg-panel border border-raised rounded-lg pl-7 pr-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal" />
                </div>
                <button type="button" onClick={() => removeVariant(idx)} disabled={variantFields.length === 1}
                  className="text-muted hover:text-red transition-colors disabled:opacity-30">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => addVariant({ size: 'M', stock: '50', price_adj_dollars: '0.00' })}
            className="mt-2 flex items-center gap-1.5 text-sm text-signal hover:text-sky transition-colors">
            <Plus className="w-4 h-4" /> Add variant
          </button>
        </div>
      )}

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

      {error && <p className="text-red text-sm">{error}</p>}

      <div className="flex gap-3 pt-2 flex-wrap">
        <button type="submit" disabled={saving}
          className="flex items-center gap-2 px-4 py-2 bg-panel border border-raised text-ice rounded-lg text-sm font-sans hover:bg-raised transition-colors disabled:opacity-50">
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {saving ? 'Saving…' : saved ? 'Saved ✓' : item.published_at ? 'Save changes' : 'Save draft'}
        </button>
        {!item.published_at && (
          <button type="button" disabled={saving} onClick={handleSubmit(v => onSubmit(v, true))}
            className="flex items-center gap-2 px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors disabled:opacity-50">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving ? 'Saving…' : 'List product'}
          </button>
        )}
      </div>
    </form>
  )
}
