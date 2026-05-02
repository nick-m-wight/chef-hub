import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth/utils'

// Domain allowlist — validated server-side only (OWASP A10)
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

// Block private/internal IP ranges
const PRIVATE_IP_PATTERN =
  /^(10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.|127\.|169\.254\.|::1$|fc00:|fe80:)/

// Returns the re-serialized URL from the parsed URL object (not raw user input) or null if invalid.
// Breaks taint flow: fetch receives parsed.href, not the original HTTP parameter value.
function getAllowedUrl(raw: string): string | null {
  let parsed: URL
  try {
    parsed = new URL(raw)
  } catch {
    return null
  }

  if (parsed.protocol !== 'https:') return null

  const host = parsed.hostname.toLowerCase()

  if (PRIVATE_IP_PATTERN.test(host)) return null

  const allowed = [...ALLOWED_DOMAINS].some(
    (domain) => host === domain || host.endsWith(`.${domain}`)
  )
  return allowed ? parsed.href : null
}

const BodySchema = z.object({
  url: z.string().url(),
  category: z.enum(['apparel', 'cookware', 'knives', 'pantry', 'books', 'appliances', 'tools', 'other']),
  brand: z.string().min(1).max(100),
})

export async function POST(req: NextRequest) {
  // Auth — chef or admin only
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!['chef', 'admin'].includes(user.profile.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  let body: z.infer<typeof BodySchema>
  try {
    body = BodySchema.parse(await req.json())
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const safeUrl = getAllowedUrl(body.url)
  if (!safeUrl) {
    return NextResponse.json(
      { error: 'URL domain is not on the approved list' },
      { status: 400 }
    )
  }

  // Fetch Open Graph metadata server-side
  let title = ''
  let description: string | null = null
  let image_url: string | null = null

  try {
    const res = await fetch(safeUrl, {
      headers: { 'User-Agent': 'ChefHub/1.0 (product-import)' },
      signal: AbortSignal.timeout(8000),
    })
    const html = await res.text()

    const ogTitle = html.match(/<meta[^>]+property="og:title"[^>]+content="([^"]+)"/i)
    const ogDesc = html.match(/<meta[^>]+property="og:description"[^>]+content="([^"]+)"/i)
    const ogImage = html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i)
    const titleTag = html.match(/<title>([^<]+)<\/title>/i)

    title = (ogTitle?.[1] ?? titleTag?.[1] ?? '').trim().slice(0, 255)
    description = (ogDesc?.[1] ?? '').trim().slice(0, 1000) || null
    image_url = ogImage?.[1]?.trim() ?? null
  } catch {
    // Non-fatal — store listing without metadata
  }

  if (!title) {
    // Fall back to domain name if scraping failed
    try {
      title = new URL(body.url).hostname
    } catch {
      title = body.brand
    }
  }

  const brandSlug = body.brand
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  const supabase = await createClient()

  const { error } = await supabase.from('partner_listings').insert({
    imported_by: user.id,
    title,
    description,
    brand: body.brand,
    brand_slug: brandSlug,
    category: body.category,
    price_cents: 0, // placeholder — admin sets price during review
    image_url,
    product_url: body.url,
    status: 'pending_review',
  })

  if (error) {
    return NextResponse.json({ error: 'Failed to save listing' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
