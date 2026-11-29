import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import {
  Badge,
  Box,
  Button,
  Callout,
  Dialog,
  Flex,
  IconButton,
  Link,
  SegmentedControl,
  Select,
  Text,
  TextField,
} from '@radix-ui/themes'
import { Cross2Icon, InfoCircledIcon, MagnifyingGlassIcon, MixerHorizontalIcon } from '@radix-ui/react-icons'
import { campsites, usingSample } from './data'
import type { AvailabilityStatus, Campsite } from './types'
import { EMPTY_FILTERS, type Filters, SORTS, type SortKey, activeFilterCount, formatDate } from './lib/format'
import type { ExplorerState } from './lib/urlState'
import { Header } from './components/Header'
import { FiltersPanel, type FilterBounds } from './components/FiltersPanel'
import { CampCard } from './components/CampCard'
import { MapView } from './components/LazyMaps'
import { CompareTable } from './components/CompareTable'

function useMediaQuery(q: string) {
  const [m, setM] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [q])
  return m
}

// Radix Themes breakpoints: md = 1024px, lg = 1280px
const MQ_SPLIT = '(min-width: 1024px)'
const MQ_SIDEBAR = '(min-width: 1280px)'

function computeBounds(list: Campsite[]): FilterBounds {
  const regionCounts = new Map<string, number>()
  list.forEach((c) => {
    const r = c.region ?? 'Unknown region'
    regionCounts.set(r, (regionCounts.get(r) ?? 0) + 1)
  })
  const drives = list.map((c) => c.drive_from_christchurch?.minutes).filter((n): n is number => n != null)
  const costs = list.map((c) => c.cost?.estimated_total_for_trip).filter((n): n is number => n != null)
  return {
    regions: [...regionCounts.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name)),
    maxDrive: Math.max(60, Math.ceil(Math.max(0, ...drives) / 15) * 15),
    maxCost: Math.max(500, Math.ceil(Math.max(0, ...costs) / 100) * 100),
  }
}

function checkedNote(list: Campsite[]): string {
  const dates = [...new Set(list.map((c) => c.availability.checked_at).filter((d): d is string => !!d))].sort()
  if (dates.length === 0) return 'Availability has not been checked yet'
  if (dates.length === 1) return `Availability checked on ${formatDate(dates[0])}`
  return `Availability checked between ${formatDate(dates[0])} and ${formatDate(dates[dates.length - 1])}`
}

interface Props {
  state: ExplorerState
  setState: Dispatch<SetStateAction<ExplorerState>>
  /** campsites after filters + sort (computed by App so the detail page can use the same order) */
  results: Campsite[]
  selectedId: string | null
  setSelectedId: (id: string | null) => void
  flyToken: number
  setFlyToken: Dispatch<SetStateAction<number>>
  /** window scroll position, kept by App across route changes */
  scrollMemory: { current: number }
  dark: boolean
  onToggleDark: () => void
  onOpenPhoto: (c: Campsite, index: number) => void
}

export function Explorer({
  state,
  setState,
  results,
  selectedId,
  setSelectedId,
  flyToken,
  setFlyToken,
  scrollMemory,
  dark,
  onToggleDark,
  onOpenPhoto,
}: Props) {
  const { filters, sort, view, pane } = state
  const [filtersOpen, setFiltersOpen] = useState(false)

  const isSplit = useMediaQuery(MQ_SPLIT)
  const hasSidebar = useMediaQuery(MQ_SIDEBAR)
  const cardRefs = useRef(new Map<string, HTMLDivElement>())
  const toolbarRef = useRef<HTMLDivElement>(null)

  const bounds = useMemo(() => computeBounds(campsites), [])
  const nActive = activeFilterCount(filters)

  const setFilters = useCallback(
    (u: Filters | ((f: Filters) => Filters)) =>
      setState((s) => ({ ...s, filters: typeof u === 'function' ? u(s.filters) : u })),
    [setState],
  )
  const setSort = (sort: SortKey) => setState((s) => ({ ...s, sort }))

  useEffect(() => {
    document.title = 'Summer Campsite Explorer'
  }, [])

  // Restore the scroll position from the last visit, then keep recording it.
  // The listener is removed during the route change commit, before the browser clamps
  // the scroll for the (shorter or longer) next page, so the stored value stays correct.
  useLayoutEffect(() => {
    window.scrollTo(0, scrollMemory.current)
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => (scrollMemory.current = window.scrollY))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [scrollMemory])

  // Sticky offsets depend on the toolbar's real height.
  useLayoutEffect(() => {
    const el = toolbarRef.current
    if (!el) return
    const ro = new ResizeObserver(() =>
      document.documentElement.style.setProperty('--toolbar-h', `${el.getBoundingClientRect().height}px`),
    )
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Drop the selection when filters hide the selected campsite.
  useEffect(() => {
    if (selectedId && !results.some((c) => c.id === selectedId)) setSelectedId(null)
  }, [results, selectedId, setSelectedId])

  const selectFromMap = useCallback(
    (c: Campsite) => {
      setSelectedId(c.id)
      const el = cardRefs.current.get(c.id)
      if (el) {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        el.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
      }
    },
    [setSelectedId],
  )

  const selectFromList = useCallback(
    (c: Campsite) => {
      setSelectedId(c.id)
      setFlyToken((t) => t + 1)
      if (!isSplit) setState((s) => ({ ...s, pane: 'map' }))
    },
    [isSplit, setSelectedId, setFlyToken, setState],
  )

  // Narrow screens: a card click switches to the map pane; bring the map into view.
  // Skip the value present at mount so returning from a detail page keeps its scroll position.
  const flyAtMount = useRef(flyToken)
  useEffect(() => {
    if (isSplit || pane !== 'map' || !flyToken || flyToken === flyAtMount.current) return
    document.querySelector('.map-pane')?.scrollIntoView({ block: 'start' })
  }, [flyToken, pane, isSplit])

  const toggleStatus = (s: AvailabilityStatus) =>
    setFilters((f) => ({ ...f, statuses: f.statuses.length === 1 && f.statuses[0] === s ? [] : [s] }))

  const clear = () => setFilters(EMPTY_FILTERS)

  const filtersPanel = (showTitle: boolean) => (
    <FiltersPanel filters={filters} bounds={bounds} onChange={setFilters} onClear={clear} showTitle={showTitle} />
  )

  const list =
    results.length === 0 ? (
      <Flex direction="column" align="center" gap="3" className="empty">
        <Text color="gray">No campsites match these filters.</Text>
        <Button variant="soft" onClick={clear}>
          Clear filters
        </Button>
      </Flex>
    ) : (
      <div className="card-grid">
        {results.map((c, i) => (
          <CampCard
            key={c.id}
            ref={(el) => {
              if (el) cardRefs.current.set(c.id, el)
              else cardRefs.current.delete(c.id)
            }}
            c={c}
            selected={c.id === selectedId}
            onSelect={selectFromList}
            onOpenPhoto={onOpenPhoto}
            priority={i === 0}
          />
        ))}
      </div>
    )

  const map = (
    <MapView campsites={results} selectedId={selectedId} flyToken={flyToken} dark={dark} onSelect={selectFromMap} />
  )

  // One segmented control: on narrow screens it also switches between list and map.
  const viewValue = view === 'table' ? 'table' : isSplit ? 'explore' : pane
  const onViewChange = (v: string) =>
    setState((s) =>
      v === 'table' ? { ...s, view: 'table' } : { ...s, view: 'explore', pane: v === 'map' ? 'map' : v === 'list' ? 'list' : s.pane },
    )

  return (
    <>
      <Header campsites={campsites} dark={dark} onToggleDark={onToggleDark} onStatusClick={toggleStatus} />

      {usingSample && (
        <Box px={{ initial: '4', md: '5' }} pt="3" className="page-width">
          <Callout.Root color="amber" size="1">
            <Callout.Icon>
              <InfoCircledIcon />
            </Callout.Icon>
            <Callout.Text>Sample data only. The real campsite research is not loaded yet.</Callout.Text>
          </Callout.Root>
        </Box>
      )}

      <div className="toolbar" ref={toolbarRef}>
        <Flex className="page-width" px={{ initial: '4', md: '5' }} py="3" gap="3" align="center" wrap="wrap">
          <Box className="toolbar__search">
            <TextField.Root
              size={{ initial: '3', md: '2' }}
              placeholder="Search name, region, hikes, tags…"
              value={filters.q}
              onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
              aria-label="Search campsites"
            >
              <TextField.Slot>
                <MagnifyingGlassIcon />
              </TextField.Slot>
              {filters.q && (
                <TextField.Slot>
                  <IconButton size="1" variant="ghost" color="gray" aria-label="Clear search" onClick={() => setFilters((f) => ({ ...f, q: '' }))}>
                    <Cross2Icon />
                  </IconButton>
                </TextField.Slot>
              )}
            </TextField.Root>
          </Box>

          {!hasSidebar && (
            <Button variant="soft" color="gray" size={{ initial: '3', md: '2' }} className="toolbar__filters" onClick={() => setFiltersOpen(true)}>
              <MixerHorizontalIcon /> Filters
              {nActive > 0 && (
                <Badge variant="solid" radius="full" size="1">
                  {nActive}
                </Badge>
              )}
            </Button>
          )}

          {view === 'explore' && (
            <Flex align="center" gap="2" className="toolbar__sort">
              <Text size="2" color="gray" className="hide-xs">
                Sort
              </Text>
              <Select.Root value={sort} onValueChange={(v) => setSort(v as SortKey)} size={{ initial: '3', md: '2' }}>
                <Select.Trigger aria-label="Sort by" />
                <Select.Content>
                  {SORTS.map((s) => (
                    <Select.Item key={s.key} value={s.key}>
                      {s.label}
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select.Root>
            </Flex>
          )}

          <SegmentedControl.Root value={viewValue} onValueChange={onViewChange} aria-label="View" className="toolbar__view" size={{ initial: '3', md: '2' }}>
            {isSplit ? (
              <SegmentedControl.Item value="explore">Map + list</SegmentedControl.Item>
            ) : (
              <>
                <SegmentedControl.Item value="list">List</SegmentedControl.Item>
                <SegmentedControl.Item value="map">Map</SegmentedControl.Item>
              </>
            )}
            <SegmentedControl.Item value="table">Compare</SegmentedControl.Item>
          </SegmentedControl.Root>

          <Flex align="center" gap="2" className="toolbar__count">
            <Text size="2" weight="medium" aria-live="polite">
              {results.length} of {campsites.length} shown
            </Text>
            {nActive > 0 && (
              <Button size="1" variant="ghost" onClick={clear}>
                Clear filters
              </Button>
            )}
          </Flex>
        </Flex>
      </div>

      <main className={`layout page-width${hasSidebar ? ' layout--sidebar' : ''} layout--${view}`}>
        {hasSidebar && <aside className="sidebar">{filtersPanel(true)}</aside>}

        {view === 'table' ? (
          <section className="table-pane" aria-label="Comparison table">
            <CompareTable campsites={results} />
          </section>
        ) : isSplit ? (
          <>
            <section className="list-pane" aria-label="Campsite list">
              {list}
            </section>
            <section className="map-pane" aria-label="Map">
              {map}
            </section>
          </>
        ) : pane === 'list' ? (
          <section className="list-pane" aria-label="Campsite list">
            {list}
          </section>
        ) : (
          <section className="map-pane map-pane--mobile" aria-label="Map">
            {map}
          </section>
        )}
      </main>

      <footer className="site-footer page-width">
        <Text as="p" size="2" color="gray">
          {checkedNote(campsites)}; confirm on the booking site before booking.
        </Text>
        <Text as="p" size={{ initial: '2', md: '1' }} color="gray" mt="1">
          Map data &copy;{' '}
          <Link href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" size={{ initial: '2', md: '1' }}>
            OpenStreetMap
          </Link>{' '}
          contributors. Costs are estimates for 7 adults + 3 children, 11 nights, tent sites.
        </Text>
      </footer>

      <Dialog.Root open={filtersOpen && !hasSidebar} onOpenChange={setFiltersOpen}>
        <Dialog.Content className="filter-sheet" maxWidth="440px" aria-describedby={undefined}>
          <Flex justify="between" align="center" className="sheet__head">
            <Dialog.Title size="4" mb="0">
              Filter campsites
            </Dialog.Title>
            <Dialog.Close>
              <IconButton variant="soft" color="gray" size="3" aria-label="Close filters">
                <Cross2Icon width="20" height="20" />
              </IconButton>
            </Dialog.Close>
          </Flex>
          <div className="sheet__body">{filtersPanel(false)}</div>
          <Flex justify="between" align="center" gap="3" className="sheet__foot">
            <Button variant="soft" color="gray" size="3" onClick={clear} disabled={nActive === 0}>
              Clear all{nActive ? ` (${nActive})` : ''}
            </Button>
            <Dialog.Close>
              <Button size="3">Show {results.length} result{results.length === 1 ? '' : 's'}</Button>
            </Dialog.Close>
          </Flex>
        </Dialog.Content>
      </Dialog.Root>
    </>
  )
}
