import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth/utils'

const MAX_ROWS = 100
const MAX_BYTES = 2 * 1024 * 1024 // 2 MB

const ALLOWED_DOMAINS = new Set([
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
])

const PRIVATE_IP_PATTERN =
  /^(10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.|127\.|169\.254\.|::1$|fc00:|fe80:)/

const VALID_CATEGORIES = new Set([
  'apparel', 'cookware', 'knives', 'pantry', 'books', 'appliances', 'tools', 'other',
])

function isAllowedUrl(raw: string): boolean {
  let parsed: URL
  try {
    parsed = new URL(raw)
  } catch {
    return false
  }
  if (parsed.protocol !== 'https:') return false
  const host = parsed.hostname.toLowerCase()
  if (PRIVATE_IP_PATTERN.test(host)) return false
  return [...ALLOWED_DOMAINS].some((d) => host === d || host.endsWith(`.${d}`))
}

function parseCsv(text: string): Record<string, string>[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim())
  if (lines.length < 2) return []

  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase())
  const rows: Record<string, string>[] = []

  for (let i = 1; i < lines.length; i++) {
    // Simple CSV split — handles quoted fields with commas
    const values: string[] = []
    let current = ''
    let inQuotes = false

    for (const char of lines[i]) {
      if (char === '"') {
        inQuotes = !inQuotes
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim())
        current = ''
      } else {
        current += char
      }
    }
    values.push(current.trim())

    const row: Record<string, string> = {}
    headers.forEach((h, idx) => {
      row[h] = values[idx] ?? ''
    })
    rows.push(row)
  }

  return rows
}

export async function POST(req: NextRequest) {
  // Auth — admin only for CSV bulk import
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (user.profile.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden — admin only' }, { status: 403 })
  }

  const formData = await req.formData()
  const file = formData.get('file')
  const defaultCategory = (formData.get('category') as string | null) ?? ''
  const defaultBrand = (formData.get('brand') as string | null) ?? ''

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'File exceeds 2 MB limit' }, { status: 400 })
  }

  const text = await file.text()
  const rows = parseCsv(text)

  if (rows.length === 0) {
    return NextResponse.json({ error: 'CSV is empty or has no data rows' }, { status: 400 })
  }

  if (rows.length > MAX_ROWS) {
    return NextResponse.json({ error: `CSV exceeds ${MAX_ROWS} row limit` }, { status: 400 })
  }

  const supabase = await createClient()
  const inserts = []
  const skipped: number[] = []

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]

    const productUrl = row['product_url'] ?? ''
    if (!isAllowedUrl(productUrl)) {
      skipped.push(i + 2) // 1-indexed, +1 for header
      continue
    }

    const title = (row['title'] ?? '').slice(0, 255)
    if (!title) {
      skipped.push(i + 2)
      continue
    }

    const priceCents = parseInt(row['price_cents'] ?? '0', 10)
    const rawCategory = row['category'] || defaultCategory
    const category = (VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'other') as
      'apparel' | 'cookware' | 'knives' | 'pantry' | 'books' | 'appliances' | 'tools' | 'other'
    const brand = (row['brand'] || defaultBrand || 'Unknown').slice(0, 100)
    const brandSlug = brand.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const imageUrl = row['image_url'] || null
    const description = (row['description'] ?? '').slice(0, 1000) || null

    inserts.push({
      imported_by: user.id,
      title,
      description,
      brand,
      brand_slug: brandSlug,
      category,
      price_cents: isNaN(priceCents) ? 0 : priceCents,
      image_url: imageUrl,
      product_url: productUrl,
      status: 'pending_review' as const,
    })
  }

  if (inserts.length === 0) {
    return NextResponse.json(
      { error: 'No valid rows to import. Check that product URLs are on the approved domain list.' },
      { status: 400 }
    )
  }

  const { error } = await supabase.from('partner_listings').insert(inserts)

  if (error) {
    return NextResponse.json({ error: 'Failed to save listings' }, { status: 500 })
  }

  return NextResponse.json({
    ok: true,
    count: inserts.length,
    skipped: skipped.length,
  })
}
