import { useCallback, useEffect, useRef } from 'react'
import { Dialog, Flex, IconButton, Text, VisuallyHidden, Link } from '@radix-ui/themes'
import { ChevronLeftIcon, ChevronRightIcon, Cross2Icon } from '@radix-ui/react-icons'
import type { Photo } from '../types'
import { SafeImage } from './SafeImage'
import { isSafeUrl } from '../lib/format'

const SWIPE_MIN = 40 // px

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

  // Touch swipe: one finger, mostly horizontal, at least SWIPE_MIN px. A second finger
  // (pinch zoom) cancels the gesture so the browser's own zoom keeps working.
  const touch = useRef<{ x: number; y: number; multi: boolean } | null>(null)
  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length > 1) {
      if (touch.current) touch.current.multi = true
      return
    }
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, multi: false }
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    const t = touch.current
    if (!t || e.touches.length > 0) return
    touch.current = null
    if (t.multi || !many) return
    const dx = e.changedTouches[0].clientX - t.x
    const dy = e.changedTouches[0].clientY - t.y
    if (Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1)
  }

  if (!photo) return null

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onIndexChange(null)}>
      <Dialog.Content className="lightbox" maxWidth="none" size="1" aria-describedby={undefined}>
        <VisuallyHidden>
          <Dialog.Title>
            {title} — photo {i + 1} of {photos.length}
          </Dialog.Title>
        </VisuallyHidden>
        <div className="lightbox__stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onTouchCancel={() => (touch.current = null)}>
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
            <IconButton className="lightbox__close" variant="solid" color="gray" highContrast radius="full" size="3" aria-label="Close photo">
              <Cross2Icon width="18" height="18" />
            </IconButton>
          </Dialog.Close>
        </div>
        <Flex justify="between" align="center" gap="3" px="2" pt="2" wrap="wrap">
          <Text size={{ initial: '2', md: '1' }} color="gray">
            {photo.credit ? `Photo: ${photo.credit}` : 'Photo'}
            {isSafeUrl(photo.source_page) && (
              <>
                {' · '}
                <Link href={photo.source_page} target="_blank" rel="noopener noreferrer" size={{ initial: '2', md: '1' }}>
                  Source page
                </Link>
              </>
            )}
          </Text>
          {many && (
            <Text size={{ initial: '2', md: '1' }} color="gray">
              {i + 1} / {photos.length}
              <span className="hide-touch"> · use ← → keys</span>
              <span className="show-touch"> · swipe for more</span>
            </Text>
          )}
        </Flex>
      </Dialog.Content>
    </Dialog.Root>
  )
}
