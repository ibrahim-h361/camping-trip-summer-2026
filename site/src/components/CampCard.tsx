import { Star } from 'lucide-react'
import type { Campsite } from '../types'
import { cn } from '@/lib/utils'
import { availabilityLine, cardFeatures, photoFlag, driveShort, formatCost, formatRating, perNight, ratingOf, sitesShort, tripCost, type Tone } from '../lib/format'
import { campHref } from '../lib/urlState'
import { PhotoCarousel } from './PhotoCarousel'
import { SaveButton } from './SaveButton'

export const toneClass: Record<Tone, string> = {
  good: 'text-primary',
  plain: 'text-foreground',
  muted: 'text-muted-foreground',
}

interface Props {
  c: Campsite
  arrive: string | null
  highlighted?: boolean
  onHover?: (id: string | null) => void
  /** The first cards' photos are the page's largest paint on phones: load them at once. */
  priority?: boolean
}

/** Price as people read it: "$380 total · $190 night", or "Price on request". */
export function PriceLine({ c, className }: { c: Campsite; className?: string }) {
  const total = formatCost(tripCost(c), c.cost?.currency)
  const night = formatCost(perNight(c), c.cost?.currency)
  if (!total) return <p className={cn('text-muted-foreground', className)}>Price on request</p>
  return (
    <p className={className}>
      <span className="font-semibold">{total} total</span>
      {night && <span className="text-muted-foreground"> · {night} night</span>}
    </p>
  )
}

export function CampCard({ c, arrive, highlighted, onHover, priority = false, layout = 'grid' }: Props & { layout?: 'grid' | 'row' }) {
  const href = campHref(c.id)
  const rating = ratingOf(c)
  const status = availabilityLine(c, arrive)
  const sub = [c.region, driveShort(c)].filter(Boolean).join(' · ')
  const facts = [sitesShort(c), ...cardFeatures(c)].filter(Boolean).join(' · ')
  const row = layout === 'row'
  const flag = photoFlag(c, arrive)
  const full = c.availability.status === 'full'

  return (
    <article
      className={cn('group/card relative flex', row ? 'flex-row items-center gap-3' : 'flex-col gap-3')}
      onMouseEnter={() => onHover?.(c.id)}
      onMouseLeave={() => onHover?.(null)}
      data-highlighted={highlighted || undefined}
    >
      <PhotoCarousel
        photos={c.photos}
        alt={c.name}
        href={href}
        priority={priority}
        sizes={row ? '128px' : '(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 400px'}
        className={row ? 'aspect-square w-32 shrink-0 rounded-lg' : 'aspect-square rounded-xl sm:aspect-[20/19]'}
      >
        {/* fully booked: a light veil over the photo, so the card reads as unavailable at a glance */}
        {full && <div className="pointer-events-none absolute inset-0 bg-veil" aria-hidden />}
        {flag && !row && (
          <span className="pointer-events-none absolute top-3 left-3 max-w-[calc(100%-4.5rem)] truncate rounded-full bg-scrim px-3 py-1 text-sm font-semibold text-foreground shadow-float">
            {flag}
          </span>
        )}
        {!row && <SaveButton id={c.id} name={c.name} />}
      </PhotoCarousel>

      <a href={href} className="flex min-w-0 flex-1 flex-col text-body outline-none focus-visible:underline">
        <span className="flex items-start justify-between gap-2">
          <span className="truncate font-semibold">{c.name}</span>
          {rating != null && (
            <span className="flex shrink-0 items-center gap-1" aria-label={`Rated ${formatRating(rating)} out of 5`}>
              <Star className="size-3 fill-foreground" strokeWidth={0} aria-hidden />
              {formatRating(rating)}
            </span>
          )}
        </span>
        {sub && <span className="truncate text-muted-foreground">{sub}</span>}
        {facts && <span className="truncate text-muted-foreground">{facts}</span>}
        <span className={cn('truncate', toneClass[status.tone])}>{status.text}</span>
        <PriceLine c={c} className="mt-1.5 truncate" />
      </a>
    </article>
  )
}
