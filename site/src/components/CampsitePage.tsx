import { useEffect, useLayoutEffect, useState, type MouseEvent } from 'react'
import { ChevronLeft, Share } from 'lucide-react'
import type { Campsite } from '../types'
import { cn } from '@/lib/utils'
import { driveSentence } from '../lib/format'
import { Logo } from './Header'
import { ThemeButton } from './ThemeButton'
import { SaveButton } from './SaveButton'
import { PhotoCarousel } from './PhotoCarousel'
import { MiniMap } from './LazyMaps'
import {
  AttractionsSection,
  AvailabilitySection,
  BookingBar,
  BookingCard,
  Highlights,
  HikesSection,
  OffersSection,
  PhotoGrid,
  RatingLine,
  ReviewsSection,
  Section,
  Summary,
  ThingsToKnow,
  WaterSection,
} from './CampsiteSections'

interface TopBarProps {
  dark: boolean
  onToggleDark: () => void
  backHref: string
  onBack: (e: MouseEvent<HTMLAnchorElement>) => void
  /** phones: hide the bar (the photo carries round buttons instead) */
  hideOnPhone?: boolean
}

/** Slim bar for pages other than the explorer. */
export function TopBar({ dark, onToggleDark, backHref, onBack, hideOnPhone }: TopBarProps) {
  return (
    <header className={cn('sticky top-0 z-30 border-b bg-background pt-[env(safe-area-inset-top)]', hideOnPhone && 'hidden md:block')}>
      <div className="mx-auto flex h-20 max-w-[var(--detail-max)] items-center justify-between gap-4 px-6 lg:px-0">
        <Logo href={backHref} />
        <div className="flex items-center gap-1">
          <a href={backHref} onClick={onBack} className="flex h-11 items-center gap-1 rounded-full px-4 text-sm font-semibold hover:bg-muted">
            <ChevronLeft className="size-4" />
            All campsites
          </a>
          <ThemeButton dark={dark} onToggle={onToggleDark} />
        </div>
      </div>
    </header>
  )
}

function useShare(c: Campsite) {
  const [copied, setCopied] = useState(false)
  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: c.name, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* cancelled or blocked */
    }
  }
  return { share, copied }
}

interface Props {
  c: Campsite
  arrive: string | null
  onArrive: (d: string | null) => void
  dark: boolean
  onToggleDark: () => void
  backHref: string
  onBack: (e: MouseEvent<HTMLAnchorElement>) => void
  onOpenPhoto: (c: Campsite, index: number) => void
}

export function CampsitePage({ c, arrive, onArrive, dark, onToggleDark, backHref, onBack, onOpenPhoto }: Props) {
  const { share, copied } = useShare(c)

  useEffect(() => {
    document.title = `${c.name} · Campsite explorer`
  }, [c.name])

  // A new campsite starts at the top of the page.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [c.id])

  const hasMap = c.lat != null && c.lng != null
  const drive = driveSentence(c)

  return (
    <>
      <TopBar dark={dark} onToggleDark={onToggleDark} backHref={backHref} onBack={onBack} hideOnPhone />

      <main className="mx-auto max-w-[var(--detail-max)] pb-32 md:px-6 md:pt-6 lg:px-0 lg:pb-16">
        {/* phones: full-bleed swipe carousel with round buttons on top */}
        <div className="relative md:hidden">
          <PhotoCarousel
            photos={c.photos}
            alt={c.name}
            onOpen={(i) => onOpenPhoto(c, i)}
            priority
            sizes="100vw"
            indicator="count"
            className="aspect-[4/3]"
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))]">
            <a href={backHref} onClick={onBack} aria-label="Back to all campsites" className="pointer-events-auto flex size-11 items-center justify-center rounded-full bg-scrim text-foreground shadow-float">
              <ChevronLeft className="size-5" />
            </a>
            <div className="pointer-events-auto flex gap-3">
              <button type="button" onClick={share} aria-label="Share" className="flex size-11 items-center justify-center rounded-full bg-scrim text-foreground shadow-float">
                <Share className="size-4" />
              </button>
              <SaveButton id={c.id} name={c.name} variant="round" />
            </div>
          </div>
        </div>

        {/* title row */}
        <div className="px-6 pt-6 md:px-0 md:pt-0 md:pb-6">
          <h1 className="text-title font-bold">{c.name}</h1>
          <div className="mt-1 flex items-center justify-between gap-4">
            <RatingLine c={c} />
            <div className="-mr-3 hidden items-center md:flex">
              <button type="button" onClick={share} className="inline-flex h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold underline underline-offset-4 hover:bg-muted">
                <Share className="size-4" />
                {copied ? 'Link copied' : 'Share'}
              </button>
              <SaveButton id={c.id} name={c.name} variant="text" />
            </div>
          </div>
          {copied && <p className="mt-1 text-sm text-muted-foreground md:hidden">Link copied</p>}
        </div>

        <div className="hidden md:block">
          <PhotoGrid c={c} onOpenPhoto={onOpenPhoto} />
        </div>

        <div className="px-6 md:px-0 lg:mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_372px] lg:gap-24">
          <div className="min-w-0">
            <div className="border-b pt-6 md:pt-8 lg:hidden" />
            <Summary c={c} />
            <Highlights c={c} />
            <AvailabilitySection c={c} arrive={arrive} onArrive={onArrive} />
            <OffersSection c={c} />
            <HikesSection c={c} />
            <WaterSection c={c} />
            <AttractionsSection c={c} />
            <ReviewsSection c={c} />
            {hasMap && (
              <Section title="Where you’ll be" id="sec-map">
                <div className="h-72 overflow-hidden rounded-xl md:h-96">
                  <MiniMap c={c} dark={dark} />
                </div>
                {(c.region || drive) && (
                  <p className="mt-4 text-body">
                    <span className="font-semibold">{c.region}</span>
                    {drive && <span className="block text-muted-foreground">{drive}</span>}
                  </p>
                )}
              </Section>
            )}
            <ThingsToKnow c={c} />
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-[calc(var(--spacing)*28)]">
              <BookingCard c={c} arrive={arrive} onArrive={onArrive} />
            </div>
          </aside>
        </div>
      </main>

      <BookingBar c={c} arrive={arrive} />
    </>
  )
}

export function NotFoundPage({ dark, onToggleDark, backHref, onBack, what = 'Campsite' }: Omit<TopBarProps, 'hideOnPhone'> & { what?: string }) {
  useEffect(() => {
    document.title = `${what} not found · Campsite explorer`
  }, [what])
  return (
    <>
      <TopBar dark={dark} onToggleDark={onToggleDark} backHref={backHref} onBack={onBack} />
      <main className="mx-auto max-w-[var(--detail-max)] px-6 py-20">
        <h1 className="text-title font-bold">{what} not found</h1>
        <p className="mt-2 max-w-prose text-muted-foreground">
          {what === 'Campsite'
            ? 'This link does not match any campsite in the list. It may have been renamed or removed.'
            : 'This page does not exist.'}
        </p>
        <a href={backHref} onClick={onBack} className="mt-8 inline-flex h-12 items-center rounded-lg bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/90">
          See all campsites
        </a>
      </main>
    </>
  )
}
