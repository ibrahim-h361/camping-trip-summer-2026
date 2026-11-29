import { useEffect, useState } from 'react'
import { ImageOff } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  src: string | null | undefined
  alt: string
  className?: string
  /** Rendered when there is no src or the image fails to load */
  placeholderLabel?: string
  loading?: 'lazy' | 'eager'
  /** The image's display width (an <img sizes> value). When set, Wikimedia thumbnails get a srcset. */
  sizes?: string
  /** Use 'high' for the image that is most likely the page's largest paint. */
  fetchPriority?: 'high' | 'auto'
  draggable?: boolean
}

// Wikimedia thumbnail URLs end in /<width>px-<file>. These widths are Wikimedia's standard steps.
const WIKI_THUMB = /^(https:\/\/(?:upload|thumb)\.wikimedia\.org\/.+\/thumb\/.+\/)(\d+)px-([^/]+)$/
const WIKI_WIDTHS = [500, 960, 1280]

/**
 * Photo URLs may be absolute ("https://…", "/…", "data:…") or relative to the site root
 * ("photos/<id>/1.webp"). Relative ones are resolved against Vite's BASE_URL.
 */
export function resolveSrc(src: string): string {
  if (/^([a-z][a-z0-9+.-]*:|\/)/i.test(src)) return src
  return import.meta.env.BASE_URL + src.replace(/^\.\//, '')
}

/** srcset for a Wikimedia thumbnail URL, or undefined for any other URL. */
export function wikimediaSrcSet(src: string): string | undefined {
  const m = WIKI_THUMB.exec(src)
  if (!m) return undefined
  const max = Number(m[2])
  const widths = WIKI_WIDTHS.filter((w) => w < max)
  if (!widths.length) return undefined
  return [...widths.map((w) => `${m[1]}${w}px-${m[3]} ${w}w`), `${src} ${max}w`].join(', ')
}

/** An <img> that swaps to a quiet placeholder when the URL is missing or broken. */
export function SafeImage({
  src,
  alt,
  className,
  placeholderLabel = 'Photo unavailable',
  loading = 'lazy',
  sizes,
  fetchPriority,
  draggable,
}: Props) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [src])

  if (!src || failed) {
    return (
      <div
        className={cn('flex flex-col items-center justify-center gap-2 bg-muted text-sm text-muted-foreground', className)}
        role="img"
        aria-label={`${alt} (${placeholderLabel.toLowerCase()})`}
      >
        <ImageOff className="size-6" strokeWidth={1.5} aria-hidden />
        {placeholderLabel}
      </div>
    )
  }
  const url = resolveSrc(src)
  return (
    <img
      className={cn('bg-muted object-cover', className)}
      src={url}
      srcSet={sizes ? wikimediaSrcSet(url) : undefined}
      sizes={sizes}
      alt={alt}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      draggable={draggable}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  )
}
