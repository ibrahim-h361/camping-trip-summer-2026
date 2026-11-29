import { useEffect, useState } from 'react'
import { Flex, Text } from '@radix-ui/themes'
import { ImageIcon } from '@radix-ui/react-icons'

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
}

// Wikimedia thumbnail URLs end in /<width>px-<file>. These widths are Wikimedia's standard steps.
const WIKI_THUMB = /^(https:\/\/(?:upload|thumb)\.wikimedia\.org\/.+\/thumb\/.+\/)(\d+)px-([^/]+)$/
const WIKI_WIDTHS = [500, 960, 1280]

/** srcset for a Wikimedia thumbnail URL, or undefined for any other URL. */
export function wikimediaSrcSet(src: string): string | undefined {
  const m = WIKI_THUMB.exec(src)
  if (!m) return undefined
  const max = Number(m[2])
  const widths = WIKI_WIDTHS.filter((w) => w < max)
  if (!widths.length) return undefined
  return [...widths.map((w) => `${m[1]}${w}px-${m[3]} ${w}w`), `${src} ${max}w`].join(', ')
}

/** An <img> that swaps to a token-styled placeholder when the URL is missing or broken. */
export function SafeImage({ src, alt, className, placeholderLabel = 'Photo unavailable', loading = 'lazy', sizes, fetchPriority }: Props) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [src])

  if (!src || failed) {
    return (
      <Flex
        className={`img-placeholder ${className ?? ''}`}
        direction="column"
        align="center"
        justify="center"
        gap="1"
        role="img"
        aria-label={`${alt} (${placeholderLabel.toLowerCase()})`}
      >
        <ImageIcon width="24" height="24" />
        <Text size={{ initial: '2', md: '1' }}>{placeholderLabel}</Text>
      </Flex>
    )
  }
  return (
    <img
      className={className}
      src={src}
      srcSet={sizes ? wikimediaSrcSet(src) : undefined}
      sizes={sizes}
      alt={alt}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  )
}
