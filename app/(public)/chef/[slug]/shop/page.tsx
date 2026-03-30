export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { getChefBySlug } from '@/lib/data/chefs'
import { getChefShopMerch } from '@/lib/data/shop'
import { getCurrentUser } from '@/lib/auth/utils'
import { ChefShopClient } from './chef-shop-client'

interface Props {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ from?: string; pb?: string; live?: string }>
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const chef = await getChefBySlug(slug)
  if (!chef) return {}
  const profile = chef.profile as unknown as { display_name: string | null; username: string }
  const name = profile?.display_name ?? profile?.username ?? 'Chef'
  return {
    title: `${name}'s Shop — ChefHub`,
  }
}

export default async function ChefShopPage({ params, searchParams }: Props) {
  const { slug } = await params
  const { from: videoId, pb: playbackId, live } = await searchParams

  const chefRaw = await getChefBySlug(slug)
  if (!chefRaw) notFound()

  const chef = chefRaw as unknown as {
    id: string
    slug: string
    profile: { display_name: string | null; username: string; avatar_url: string | null } | null
  }

  const chefMeta = {
    id: chef.id,
    display_name: chef.profile?.display_name ?? null,
    slug: chef.slug,
    avatar_url: chef.profile?.avatar_url ?? null,
  }

  const [items, user] = await Promise.all([
    getChefShopMerch(chef.id, chefMeta),
    getCurrentUser(),
  ])

  return (
    <Suspense>
      <ChefShopClient
        chef={chefMeta}
        items={items}
        isAuthed={!!user}
        miniPlayer={videoId ? { videoId, playbackId: playbackId ?? null, isLive: live === "1" } : undefined}
      />
    </Suspense>
  )
}
