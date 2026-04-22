import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ShoppingBag, ExternalLink, ArrowLeft } from 'lucide-react'
import { getMerchById } from '@/lib/data/shop'
import { getCurrentUser } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import { LikeButton } from '@/components/ui'

interface Props {
  params: Promise<{ id: string }>
}

export default async function MerchDetailPage({ params }: Props) {
  const { id } = await params
  const [item, user, supabase] = await Promise.all([
    getMerchById(id),
    getCurrentUser(),
    createClient(),
  ])
  if (!item) notFound()

  const likeData = user
    ? await supabase.from('likes').select('user_id').eq('user_id', user.id).eq('target_type', 'merch').eq('target_id', id).maybeSingle()
    : { data: null }
  const isLiked = !!likeData.data

  return (
    <main className="min-h-screen bg-bg">
      <div className="container mx-auto px-4 py-10 max-w-5xl">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-mid hover:text-ice text-sm font-sans transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Market
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Image */}
          <div className="aspect-square bg-panel border border-raised rounded-2xl overflow-hidden">
            {item.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.image_url}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ShoppingBag className="w-16 h-16 text-muted" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col gap-6">
            {item.chef && (
              <Link
                href={`/chef/${item.chef.slug}`}
                className="text-sm font-mono text-mid hover:text-signal transition-colors"
              >
                {item.chef.display_name ?? item.chef.slug}
              </Link>
            )}

            <div>
              <h1 className="text-3xl font-serif font-bold text-ice leading-tight">
                {item.title}
              </h1>
              <p className="text-2xl font-serif font-bold text-ice mt-3">
                ${(item.price_cents / 100).toFixed(2)}
              </p>
            </div>

            {item.description && (
              <p className="text-mid text-sm font-sans leading-relaxed">
                {item.description}
              </p>
            )}

            <div className="flex items-center gap-3">
              {item.fulfillment === 'external' && item.external_url ? (
                <a
                  href={item.external_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-signal text-white rounded-xl font-sans font-semibold hover:bg-signal/90 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  Shop Now
                </a>
              ) : item.fulfillment === 'printful' ? (
                <Link
                  href={`/shop?source=chef`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-signal text-white rounded-xl font-sans font-semibold hover:bg-signal/90 transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Cart
                </Link>
              ) : null}

              <LikeButton
                targetType="merch"
                targetId={id}
                initialCount={item.like_count ?? 0}
                initialLiked={isLiked}
                isAuthed={!!user}
              />
            </div>

            {item.tag_label && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-signal/15 border border-signal/30 text-signal text-xs font-mono w-fit">
                {item.tag_label}
              </span>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
