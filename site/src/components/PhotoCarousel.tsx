import { useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Photo } from '../types'
import { cn } from '@/lib/utils'
import { SafeImage } from './SafeImage'

interface Props {
  photos: Photo[]
  alt: string
  /** each slide is a link to this href (cards) ... */
  href?: string
  /** ... or a button that calls this (detail page opens the lightbox) */
  onOpen?: (index: number) => void
  className?: string
  /** first slide loads eagerly with high priority */
  priority?: boolean
  sizes?: string
  /** dots (cards) or a "1 / 4" counter (detail page) */
  indicator?: 'dots' | 'count'
  /** extra overlay (heart button etc.) */
  children?: ReactNode
}

/**
 * Swipeable photo carousel. Native horizontal scroll with scroll-snap, so touch swipe is the
 * browser's own (smooth, no JS on the hot path). Arrow buttons appear on hover for mouse users.
 */
export function PhotoCarousel({ photos, alt, href, onOpen, className, priority, sizes, indicator = 'dots', children }: Props) {
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const n = photos.length

  const onScroll = () => {
    const el = track.current
    if (!el || !el.clientWidth) return
    setIndex(Math.round(el.scrollLeft / el.clientWidth))
  }
  const go = (delta: number) => {
    const el = track.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: (index + delta) * el.clientWidth, behavior: reduce ? 'auto' : 'smooth' })
  }

  const slide = (p: Photo | undefined, i: number) => {
    const img = (
      <SafeImage
        src={p?.url}
        alt={n > 1 ? `${alt}, photo ${i + 1} of ${n}` : alt}
        className="size-full"
        loading={priority && i === 0 ? 'eager' : 'lazy'}
        fetchPriority={priority && i === 0 ? 'high' : undefined}
        sizes={sizes}
        draggable={false}
        placeholderLabel={p ? 'Photo unavailable' : 'No photo yet'}
      />
    )
    const cls = 'block size-full shrink-0 snap-start snap-always outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset'
    if (href)
      return (
        <a key={i} href={href} className={cls} tabIndex={i === 0 ? 0 : -1} aria-label={i === 0 ? alt : undefined}>
          {img}
        </a>
      )
    if (onOpen && p)
      return (
        <button key={i} type="button" className={cn(cls, 'cursor-zoom-in')} onClick={() => onOpen(i)} aria-label={`Open photo ${i + 1} of ${n}`}>
          {img}
        </button>
      )
    return (
      <div key={i} className={cls}>
        {img}
      </div>
    )
  }

  const arrow = 'absolute top-1/2 z-10 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full bg-scrim text-foreground shadow-float transition-opacity duration-(--motion-duration-fast) ease-standard hover:scale-105 [@media(hover:hover)]:group-hover/carousel:flex'

  return (
    <div className={cn('group/carousel relative overflow-hidden bg-muted', className)}>
      <div ref={track} onScroll={onScroll} className="no-scrollbar flex size-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain">
        {n === 0 ? slide(undefined, 0) : photos.map(slide)}
      </div>

      {n > 1 && index > 0 && (
        <button type="button" className={cn(arrow, 'left-3')} onClick={() => go(-1)} aria-label="Previous photo">
          <ChevronLeft className="size-4" />
        </button>
      )}
      {n > 1 && index < n - 1 && (
        <button type="button" className={cn(arrow, 'right-3')} onClick={() => go(1)} aria-label="Next photo">
          <ChevronRight className="size-4" />
        </button>
      )}

      {n > 1 && indicator === 'dots' && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5" aria-hidden>
          {photos.slice(0, 5).map((_, i) => (
            <span
              key={i}
              className={cn(
                'size-1.5 rounded-full bg-on-photo transition-opacity duration-(--motion-duration-fast)',
                i === Math.min(index, 4) ? 'opacity-100' : 'opacity-60',
              )}
            />
          ))}
        </div>
      )}
      {n > 1 && indicator === 'count' && (
        <span className="pointer-events-none absolute right-3 bottom-3 rounded-md bg-shade px-2 py-0.5 text-xs font-semibold text-on-photo tabular-nums">
          {index + 1} / {n}
        </span>
      )}
      {children}
    </div>
  )
}
