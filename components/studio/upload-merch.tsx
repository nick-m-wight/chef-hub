'use client'

import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { Loader2, Plus, Trash2, ExternalLink, ImagePlus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { saveMerch } from '@/lib/actions/studio'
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
  const [tagInput, setTagInput] = useState('')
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

  const removeTag = (tag: string) => setTags(prev => prev.filter(t => t !== tag))

  function handleTagKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter' && e.key !== ',') return
    e.preventDefault()
    const val = tagInput.trim().replace(/,$/, '')
    if (val && !tags.includes(val)) setTags(prev => [...prev, val])
    setTagInput('')
  }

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
      setTimeout(() => setSaved(false), 2500)
    } else {
      setSaveError(result.error)
    }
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

        {/* Product type (POD only) */}
        {fulfillment === 'printful' ? (
          <div>
            <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
              Product type
            </label>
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

      {/* Price */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
          Retail price <span className="text-red">*</span>
        </label>
        <div className="relative w-40">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">$</span>
          <input
            {...register('price_dollars', { required: 'Price is required' })}
            type="number" min="0.01" step="0.01" placeholder="39.99"
            className="w-full bg-panel border border-raised rounded-lg pl-6 pr-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal"
          />
        </div>
        {errors.price_dollars && <p className="text-red text-xs mt-1">{errors.price_dollars.message}</p>}
      </div>

      {/* Tags */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
          Tags
        </label>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {tags.map(tag => (
              <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-signal/15 border border-signal/40 text-signal">
                {tag}
                <button type="button" onClick={() => removeTag(tag)} className="text-signal/60 hover:text-signal leading-none">×</button>
              </span>
            ))}
          </div>
        )}
        <input
          type="text"
          value={tagInput}
          onChange={e => setTagInput(e.target.value)}
          onKeyDown={handleTagKey}
          placeholder="Type a tag and press Enter"
          className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
        />
        <p className="text-xs text-muted mt-1">Press Enter or comma to add. E.g. "Apparel", "Gift", "Bestseller"</p>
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
          {saving ? 'Saving…' : saved ? 'Listed ✓' : 'List product'}
        </button>
      </div>
    </form>
  )
}
