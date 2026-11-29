import { useCallback, useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import type { Photo } from '../types'
import { isSafeUrl } from '../lib/format'
import { SafeImage } from './SafeImage'

const SWIPE_MIN = 40 // px

interface Props {
  photos: Photo[]
  index: number | null
  title: string
  onIndexChange: (i: number | null) => void
}

/**
 * Same-page photo viewer. Escape, the close button or a click outside the photo closes it;
 * Left/Right arrow keys, the side buttons and a touch swipe go to the previous/next photo.
 * Built on the same Base UI Dialog primitive as the shadcn Dialog, styled as a full-screen stage.
 */
export function Lightbox({ photos, index, title, onIndexChange }: Props) {
  const open = index !== null && photos.length > 0
  const i = Math.min(index ?? 0, Math.max(0, photos.length - 1))
  const photo = photos[i]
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
    window.addEventListener('keydown', onKey, true) // capture: the dialog stops key events from bubbling
    return () => window.removeEventListener('keydown', onKey, true)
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

  // A click on the dark stage (not the photo or a control) closes the viewer.
  const onStageClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onIndexChange(null)
  }

  const navCls =
    'absolute top-1/2 z-10 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full border border-on-photo/40 text-on-photo hover:bg-on-photo/10 sm:flex'

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(o) => !o && onIndexChange(null)}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Popup
          className="fixed inset-0 z-50 flex flex-col bg-stage text-on-photo outline-none transition-opacity duration-(--motion-duration-normal) data-ending-style:opacity-0 data-starting-style:opacity-0"
          aria-describedby={undefined}
        >
          <div className="flex h-16 shrink-0 items-center justify-between px-2 pt-[env(safe-area-inset-top)] sm:px-6">
            <DialogPrimitive.Close className="flex h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold hover:bg-on-photo/10" aria-label="Close photo">
              <X className="size-5" />
              <span className="hidden sm:inline">Close</span>
            </DialogPrimitive.Close>
            <DialogPrimitive.Title className="truncate px-4 text-sm font-semibold">
              {many ? `${i + 1} / ${photos.length}` : title}
            </DialogPrimitive.Title>
            <span className="w-11" aria-hidden />
          </div>

          <div
            className="relative flex min-h-0 flex-1 items-center justify-center px-0 sm:px-24"
            onClick={onStageClick}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            onTouchCancel={() => (touch.current = null)}
          >
            {photo && (
              <SafeImage
                key={photo.url}
                src={photo.url}
                alt={`${title}, photo ${i + 1} of ${photos.length}`}
                className="max-h-full max-w-full object-contain"
                loading="eager"
              />
            )}
            {many && (
              <>
                <button type="button" className={`${navCls} left-6`} onClick={() => go(-1)} aria-label="Previous photo">
                  <ChevronLeft className="size-5" />
                </button>
                <button type="button" className={`${navCls} right-6`} onClick={() => go(1)} aria-label="Next photo">
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}
          </div>

          <p className="shrink-0 px-6 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] text-center text-sm text-on-photo/70">
            {photo?.credit ? `Photo: ${photo.credit}` : title}
            {photo && isSafeUrl(photo.source_page) && (
              <>
                {' · '}
                <a href={photo.source_page} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  Source
                </a>
              </>
            )}
            {many && <span className="sm:hidden"> · Swipe for more</span>}
          </p>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
