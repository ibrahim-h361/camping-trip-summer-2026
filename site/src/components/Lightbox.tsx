import { useCallback, useEffect } from 'react'
import { Dialog, Flex, IconButton, Text, VisuallyHidden, Link } from '@radix-ui/themes'
import { ChevronLeftIcon, ChevronRightIcon, Cross2Icon } from '@radix-ui/react-icons'
import type { Photo } from '../types'
import { SafeImage } from './SafeImage'
import { isSafeUrl } from '../lib/format'

interface Props {
  photos: Photo[]
  index: number | null
  title: string
  onIndexChange: (i: number | null) => void
}

/**
 * Same-page photo viewer. Escape or a click outside the photo closes it (Radix Dialog behaviour);
 * Left/Right arrow keys and the side buttons go to the previous/next photo.
 */
export function Lightbox({ photos, index, title, onIndexChange }: Props) {
  const open = index !== null && photos.length > 0
  const i = index ?? 0
  const photo = photos[Math.min(i, photos.length - 1)]
  const many = photos.length > 1

  const go = useCallback(
    (delta: number) => {
      if (index === null || photos.length === 0) return
      onIndexChange((index + delta + photos.length) % photos.length)
    },
    [index, photos.length, onIndexChange],
  )

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        go(-1)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        go(1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, go])

  if (!photo) return null

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onIndexChange(null)}>
      <Dialog.Content className="lightbox" maxWidth="none" size="1" aria-describedby={undefined}>
        <VisuallyHidden>
          <Dialog.Title>
            {title} — photo {i + 1} of {photos.length}
          </Dialog.Title>
        </VisuallyHidden>
        <div className="lightbox__stage">
          <SafeImage key={photo.url} src={photo.url} alt={`${title}, photo ${i + 1}`} className="lightbox__img" loading="eager" />
          {many && (
            <>
              <IconButton
                className="lightbox__nav lightbox__nav--prev"
                variant="solid"
                color="gray"
                highContrast
                radius="full"
                size="3"
                aria-label="Previous photo"
                onClick={() => go(-1)}
              >
                <ChevronLeftIcon width="20" height="20" />
              </IconButton>
              <IconButton
                className="lightbox__nav lightbox__nav--next"
                variant="solid"
                color="gray"
                highContrast
                radius="full"
                size="3"
                aria-label="Next photo"
                onClick={() => go(1)}
              >
                <ChevronRightIcon width="20" height="20" />
              </IconButton>
            </>
          )}
          <Dialog.Close>
            <IconButton className="lightbox__close" variant="solid" color="gray" highContrast radius="full" aria-label="Close photo">
              <Cross2Icon />
            </IconButton>
          </Dialog.Close>
        </div>
        <Flex justify="between" align="center" gap="3" px="2" pt="2" wrap="wrap">
          <Text size="1" color="gray">
            {photo.credit ? `Photo: ${photo.credit}` : 'Photo'}
            {isSafeUrl(photo.source_page) && (
              <>
                {' · '}
                <Link href={photo.source_page} target="_blank" rel="noopener noreferrer" size="1">
                  Source page
                </Link>
              </>
            )}
          </Text>
          {many && (
            <Text size="1" color="gray">
              {i + 1} / {photos.length} · use ← → keys
            </Text>
          )}
        </Flex>
      </Dialog.Content>
    </Dialog.Root>
  )
}
