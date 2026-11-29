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
}

/** An <img> that swaps to a token-styled placeholder when the URL is missing or broken. */
export function SafeImage({ src, alt, className, placeholderLabel = 'Photo unavailable', loading = 'lazy' }: Props) {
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
        <Text size="1">{placeholderLabel}</Text>
      </Flex>
    )
  }
  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  )
}
