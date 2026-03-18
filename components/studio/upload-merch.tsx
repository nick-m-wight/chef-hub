'use client'

import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { Loader2, Plus, Trash2, ExternalLink, ImagePlus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { saveMerch } from '@/lib/actions/studio'
import { createClient } from '@/lib/supabase/client'

type Fulfillment = 'printful' | 'external'

const PRODUCT_TYPES = [
  { value: 'apron', label: 'Apron', emoji: '🍳' },
  { value: 'tshirt', label: 'T-shirt', emoji: '👕' },
  { value: 'mug', label: 'Mug', emoji: '☕' },
  { value: 'cookbook', label: 'Cookbook', emoji: '📖' },
]

const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', 'One size']
const TAGS = ['Kitchen', 'Apparel', 'Gift', 'Signed', 'Limited edition', 'Bestseller']

// Allowed domains for external merch URLs (SSRF prevention)
const ALLOWED_MERCH_DOMAINS = [
  'shopify.com', 'myshopify.com', 'etsy.com', 'square.site',
  'squareup.com', 'gumroad.com', 'printful.com', 'printify.com',
  'woocommerce.com', 'bigcartel.com',
]

function isAllowedMerchUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return ALLOWED_MERCH_DOMAINS.some((d) => parsed.hostname.endsWith(d))
  } catch {
    return false
  }
}

interface FormValues {
  fulfillment: Fulfillment
  product_type: string
  title: string
  description: string
  price_dollars: string
  external_url: string
  variants: { size: string; stock: string; price_adj_dollars: string }[]
}

export function UploadMerch() {
  const [fulfillment, setFulfillment] = useState<Fulfillment>('printful')
  const [selectedProductType, setSelectedProductType] = useState('apron')
  const [tags, setTags] = useState<string[]>([])
  const [imageFiles, setImageFiles] = useState<(File | null)[]>([null, null, null, null])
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
      fulfillment: 'printful',
      product_type: 'apron',
      title: '',
      description: '',
      price_dollars: '',
      external_url: '',
      variants: [{ size: 'S', stock: '50', price_adj_dollars: '0.00' }],
    },
  })

  const { fields: variantFields, append: addVariant, remove: removeVariant } = useFieldArray({
    control,
    name: 'variants',
  })

  const toggleTag = (tag: string) =>
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))

  function handleImageChange(idx: number, file: File | null) {
    setImageFiles((prev) => {
      const next = [...prev]
      next[idx] = file
      return next
    })
  }

  async function uploadImages(): Promise<string[]> {
    const supabase = createClient()
    const urls: string[] = []
    for (const file of imageFiles) {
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
    setSaveError(null)

    // Validate external URL domain
    if (fulfillment === 'external' && values.external_url) {
      if (!isAllowedMerchUrl(values.external_url)) {
        setSaveError('External URL must be from a supported store platform (Shopify, Etsy, etc.)')
        setSaving(false)
        return
      }
    }

    const image_urls = await uploadImages()

    const result = await saveMerch(
      {
        fulfillment,
        product_type: fulfillment === 'printful' ? selectedProductType : null,
        title: values.title,
        description: values.description || null,
        price_cents: Math.round(parseFloat(values.price_dollars) * 100),
        external_url: fulfillment === 'external' ? values.external_url || null : null,
        image_urls: image_urls.length > 0 ? image_urls : undefined,
        tags,
        variants:
          fulfillment === 'printful'
            ? values.variants.map((v) => ({
                size: v.size,
                stock: parseInt(v.stock) || 0,
                price_adj_cents: Math.round(parseFloat(v.price_adj_dollars || '0') * 100),
              }))
            : undefined,
      },
      publish
    )

    setSaving(false)
    if (result.success) {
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
        <p className="text-ice font-medium mb-1">Product saved!</p>
        <button onClick={() => setSaved(false)} className="text-signal text-sm mt-4">
          Add another
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit((v) => onSubmit(v, false))} className="space-y-6">
      {/* Fulfillment toggle */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-2">
          Fulfillment
        </label>
        <div className="flex gap-2">
          {(
            [
              { value: 'printful', label: 'Print-on-demand', desc: 'Printful integration' },
              { value: 'external', label: 'Own store link', desc: 'Link your existing store' },
            ] as const
          ).map(({ value, label, desc }) => (
            <button
              key={value}
              type="button"
              onClick={() => setFulfillment(value)}
              className={cn(
                'flex-1 flex flex-col items-center gap-1 p-3 rounded-xl border transition-colors text-center',
                fulfillment === value
                  ? 'border-signal/50 bg-signal/5 text-ice'
                  : 'border-raised bg-panel text-mid hover:border-slate hover:text-ice'
              )}
            >
              <span className="text-sm font-medium">{label}</span>
              <span className="text-xs text-muted">{desc}</span>
            </button>
          ))}
        </div>
      </div>

      {fulfillment === 'printful' && (
        /* Product type selector */
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-2">
            Product type
          </label>
          <div className="grid grid-cols-4 gap-3">
            {PRODUCT_TYPES.map(({ value, label, emoji }) => (
              <button
                key={value}
                type="button"
                onClick={() => setSelectedProductType(value)}
                className={cn(
                  'flex flex-col items-center gap-2 p-3 rounded-xl border transition-colors',
                  selectedProductType === value
                    ? 'border-signal/50 bg-signal/5'
                    : 'border-raised bg-panel hover:border-slate'
                )}
              >
                <span className="text-2xl">{emoji}</span>
                <span className={cn('text-xs font-sans', selectedProductType === value ? 'text-signal' : 'text-mid')}>
                  {label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Title */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
          Product name <span className="text-red">*</span>
        </label>
        <input
          {...register('title', { required: 'Product name is required' })}
          placeholder="Chef Marcus Apron — Black"
          className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
        />
        {errors.title && <p className="text-red text-xs mt-1">{errors.title.message}</p>}
      </div>

      {/* Price */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
          Retail price <span className="text-red">*</span>
        </label>
        <div className="relative w-40">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">$</span>
          <input
            {...register('price_dollars', { required: 'Price is required' })}
            type="number"
            min="0.01"
            step="0.01"
            placeholder="39.99"
            className="w-full bg-panel border border-raised rounded-lg pl-6 pr-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal"
          />
        </div>
        {errors.price_dollars && (
          <p className="text-red text-xs mt-1">{errors.price_dollars.message}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
          Description
        </label>
        <textarea
          {...register('description')}
          rows={3}
          placeholder="High-quality canvas apron with adjustable neck strap…"
          className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal resize-none"
        />
      </div>

      {/* External URL */}
      {fulfillment === 'external' && (
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
            Store URL
          </label>
          <div className="relative">
            <ExternalLink className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              {...register('external_url')}
              type="url"
              placeholder="https://yourstore.myshopify.com/products/..."
              className="w-full bg-panel border border-raised rounded-lg pl-9 pr-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
            />
          </div>
          <p className="text-xs text-muted mt-1">
            Supported: Shopify, Etsy, Square, Gumroad, Printify, BigCartel
          </p>
        </div>
      )}

      {/* Image slots */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-2">
          Images (up to 4)
        </label>
        <div className="grid grid-cols-4 gap-3">
          {imageFiles.map((file, idx) => (
            <label
              key={idx}
              className="aspect-square bg-panel border-2 border-dashed border-raised rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-slate transition-colors overflow-hidden"
            >
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => handleImageChange(idx, e.target.files?.[0] ?? null)}
              />
              {file ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={URL.createObjectURL(file)}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImagePlus className="w-6 h-6 text-muted" />
              )}
            </label>
          ))}
        </div>
        <p className="text-xs text-muted mt-1">Max 10MB per image.</p>
      </div>

      {/* Variants (POD only) */}
      {fulfillment === 'printful' && (
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-2">
            Variants
          </label>
          <div className="space-y-2">
            {variantFields.map((field, idx) => (
              <div key={field.id} className="flex gap-2 items-center">
                <select
                  {...register(`variants.${idx}.size`)}
                  className="w-24 bg-panel border border-raised rounded-lg px-2 py-2 text-sm text-ice focus:outline-none focus:ring-1 focus:ring-signal"
                >
                  {SIZES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <input
                  {...register(`variants.${idx}.stock`)}
                  type="number"
                  min="0"
                  placeholder="Stock"
                  className="w-24 bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
                />
                <div className="relative w-32">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-xs">+$</span>
                  <input
                    {...register(`variants.${idx}.price_adj_dollars`)}
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    className="w-full bg-panel border border-raised rounded-lg pl-7 pr-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeVariant(idx)}
                  disabled={variantFields.length === 1}
                  className="text-muted hover:text-red transition-colors disabled:opacity-30"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => addVariant({ size: 'M', stock: '50', price_adj_dollars: '0.00' })}
            className="mt-2 flex items-center gap-1.5 text-sm text-signal hover:text-sky transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add variant
          </button>
        </div>
      )}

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
          List product
        </button>
      </div>
    </form>
  )
}
