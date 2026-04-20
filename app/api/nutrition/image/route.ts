import { NextRequest, NextResponse } from 'next/server'

interface WikiSummary {
  thumbnail?: { source: string }
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim()
  if (!q) return NextResponse.json({ imageUrl: null })

  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q)}`,
      {
        next: { revalidate: 86400 },
        headers: { 'User-Agent': 'ChefHub/1.0 (chefhub.com)' },
      }
    )
    if (!res.ok) return NextResponse.json({ imageUrl: null })

    const data = await res.json() as WikiSummary
    const imageUrl = data.thumbnail?.source ?? null

    return NextResponse.json(
      { imageUrl },
      { headers: { 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=3600' } }
    )
  } catch {
    return NextResponse.json({ imageUrl: null })
  }
}
