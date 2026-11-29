import { useEffect, useLayoutEffect, type MouseEvent } from 'react'
import { Badge, Box, Button, Card, Flex, Grid, Heading, IconButton, Text, Tooltip } from '@radix-ui/themes'
import { ArrowLeftIcon, ChevronLeftIcon, ChevronRightIcon, MoonIcon, SunIcon } from '@radix-ui/react-icons'
import { navigate } from 'wouter/use-hash-location'
import type { Campsite } from '../types'
import { formatCost, formatDate, formatDrive } from '../lib/format'
import { campHref } from '../lib/urlState'
import { KidBadge, StatusBadge } from './Badges'
import { MiniMap } from './LazyMaps'
import {
  AmenitiesSection,
  AttractionsSection,
  AvailabilitySection,
  BookingButtons,
  CostSection,
  Gallery,
  HikesSection,
  ReviewsSection,
  SitesSection,
  SourcesSection,
  WaterSection,
} from './CampsiteSections'

interface TopBarProps {
  dark: boolean
  onToggleDark: () => void
  backHref: string
  onBack: (e: MouseEvent<HTMLAnchorElement>) => void
  children?: React.ReactNode
}

/** Slim bar for pages other than the explorer: back link, optional middle content, theme toggle. */
export function TopBar({ dark, onToggleDark, backHref, onBack, children }: TopBarProps) {
  return (
    <div className="toolbar">
      <Flex className="page-width topbar-inner" px={{ initial: "4", md: "5" }} py="3" gap="3" align="center" justify="between" wrap="wrap">
        <Button asChild variant="ghost" size="2">
          <a href={backHref} onClick={onBack}>
            <ArrowLeftIcon /> Back to all campsites
          </a>
        </Button>
        <Flex gap="3" align="center">
          {children}
          <Tooltip content={dark ? 'Light mode' : 'Dark mode'}>
            <IconButton variant="soft" color="gray" onClick={onToggleDark} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
              {dark ? <SunIcon /> : <MoonIcon />}
            </IconButton>
          </Tooltip>
        </Flex>
      </Flex>
    </div>
  )
}

interface Props {
  c: Campsite
  /** campsites in the explorer's current filtered + sorted order, for previous / next */
  order: Campsite[]
  dark: boolean
  onToggleDark: () => void
  backHref: string
  onBack: (e: MouseEvent<HTMLAnchorElement>) => void
  onOpenPhoto: (c: Campsite, index: number) => void
}

export function CampsitePage({ c, order, dark, onToggleDark, backHref, onBack, onOpenPhoto }: Props) {
  const idx = order.findIndex((x) => x.id === c.id)
  const prev = idx > 0 ? order[idx - 1] : null
  const next = idx >= 0 && idx < order.length - 1 ? order[idx + 1] : null

  useEffect(() => {
    document.title = `${c.name} · Campsite explorer`
  }, [c.name])

  // A new campsite starts at the top of the page.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [c.id])

  // Previous / next replace the history entry, so Back still returns to the explorer in one step.
  const step = (e: MouseEvent<HTMLAnchorElement>, to: Campsite) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    navigate(`/camp/${encodeURIComponent(to.id)}`, { replace: true })
  }

  const drive = formatDrive(c)
  const cost = formatCost(c.cost?.estimated_total_for_trip, c.cost?.currency)

  return (
    <>
      <TopBar dark={dark} onToggleDark={onToggleDark} backHref={backHref} onBack={onBack}>
        {idx >= 0 && order.length > 1 && (
          <Flex gap="2" align="center" className="prevnext">
            {prev ? (
              <Button asChild variant="soft" color="gray" size="2">
                <a href={campHref(prev.id)} onClick={(e) => step(e, prev)} aria-label={`Previous campsite: ${prev.name}`}>
                  <ChevronLeftIcon /> <span className="hide-xs">Previous</span>
                </a>
              </Button>
            ) : (
              <Button variant="soft" color="gray" size="2" disabled aria-label="No previous campsite">
                <ChevronLeftIcon /> <span className="hide-xs">Previous</span>
              </Button>
            )}
            <Text size={{ initial: '2', md: '1' }} color="gray" className="nowrap">
              {idx + 1} / {order.length}
            </Text>
            {next ? (
              <Button asChild variant="soft" color="gray" size="2">
                <a href={campHref(next.id)} onClick={(e) => step(e, next)} aria-label={`Next campsite: ${next.name}`}>
                  <span className="hide-xs">Next</span> <ChevronRightIcon />
                </a>
              </Button>
            ) : (
              <Button variant="soft" color="gray" size="2" disabled aria-label="No next campsite">
                <span className="hide-xs">Next</span> <ChevronRightIcon />
              </Button>
            )}
          </Flex>
        )}
      </TopBar>

      <main className="detail-page detail-page--with-bar">
        <Gallery c={c} onOpenPhoto={onOpenPhoto} />

        <Flex justify="between" align={{ initial: 'start', md: 'end' }} gap="4" mt="5" wrap="wrap">
          <Box minWidth="0">
            <Heading as="h1" size={{ initial: '7', md: '8' }}>
              {c.name}
            </Heading>
            <Text as="p" size="3" color="gray" mt="1">
              {[...new Set([c.region, c.type, c.operator].filter(Boolean))].join(' · ') || 'Region not listed'}
            </Text>
            <Flex gap="2" mt="3" wrap="wrap">
              <StatusBadge status={c.availability.status} size="3" />
              <KidBadge c={c} size="3" />
              {c.dogs_allowed === true && <Badge color="gray" size="3">Dogs allowed</Badge>}
              {c.dogs_allowed === false && <Badge color="gray" size="3">No dogs</Badge>}
            </Flex>
          </Box>
          <Box display={{ initial: 'none', sm: 'block' }}>
            <BookingButtons c={c} />
          </Box>
        </Flex>

        <div className="detail-layout">
          <div className="detail-main">
            <Card size="3">
              <AvailabilitySection c={c} />
            </Card>
            <Card size="3">
              <CostSection c={c} />
            </Card>
            <Card size="3">
              <HikesSection c={c} />
            </Card>
            <Grid columns={{ initial: '1', sm: '2' }} gap="4">
              <Card size="3">
                <WaterSection c={c} />
              </Card>
              <Card size="3">
                <AttractionsSection c={c} />
              </Card>
            </Grid>
            <Card size="3">
              <ReviewsSection c={c} />
            </Card>
            <Card size="3">
              <SourcesSection c={c} />
            </Card>
          </div>

          <aside className="detail-aside">
            <Card size="2">
              <Flex direction="column" gap="3">
                <MiniMap c={c} dark={dark} />
                <Flex justify="between" gap="3" wrap="wrap">
                  <Box>
                    <Text as="div" size={{ initial: '2', md: '1' }} color="gray">
                      Drive from Christchurch
                    </Text>
                    <Text as="div" size="3" weight="medium">
                      {drive ?? 'Not known'}
                    </Text>
                  </Box>
                  <Box className="text-end">
                    <Text as="div" size={{ initial: '2', md: '1' }} color="gray">
                      Est. trip cost
                    </Text>
                    <Text as="div" size="5" weight="bold" className="tabular">
                      {cost ?? '—'}
                    </Text>
                  </Box>
                </Flex>
              </Flex>
            </Card>
            <Card size="3">
              <SitesSection c={c} />
            </Card>
            <Card size="3">
              <AmenitiesSection c={c} />
            </Card>
          </aside>
        </div>
        <Text as="p" size="2" color="gray" mt="5">
          {c.availability.checked_at
            ? `Availability checked on ${formatDate(c.availability.checked_at)}`
            : 'Availability not checked yet'}
          ; confirm on the booking site before booking.
        </Text>
      </main>

      {/* Phones: booking actions stay within thumb reach at the bottom of the screen. */}
      <Box display={{ initial: 'block', sm: 'none' }} className="booking-bar">
        <BookingButtons c={c} bar />
      </Box>
    </>
  )
}

export function NotFoundPage({
  dark,
  onToggleDark,
  backHref,
  onBack,
  what = 'Campsite',
}: Omit<TopBarProps, 'children'> & { what?: string }) {
  useEffect(() => {
    document.title = `${what} not found · Campsite explorer`
  }, [what])
  return (
    <>
      <TopBar dark={dark} onToggleDark={onToggleDark} backHref={backHref} onBack={onBack} />
      <main className="detail-page">
        <Flex direction="column" align="center" gap="4" className="empty">
          <Text size="8" aria-hidden>
            ⛺
          </Text>
          <Heading as="h1" size="7">
            {what} not found
          </Heading>
          <Text color="gray" align="center">
            {what === 'Campsite'
              ? 'This campsite link does not match any campsite in the list. It may have been renamed or removed.'
              : 'This page does not exist.'}
          </Text>
          <Button asChild size="3">
            <a href={backHref} onClick={onBack}>
              <ArrowLeftIcon /> Back to all campsites
            </a>
          </Button>
        </Flex>
      </main>
    </>
  )
}
