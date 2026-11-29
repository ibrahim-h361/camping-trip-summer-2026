import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { List, Map as MapIcon } from 'lucide-react'
import { campsites, usingSample } from './data'
import type { Campsite } from './types'
import { cn } from '@/lib/utils'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { EMPTY_FILTERS, type Filters, SORTS, type SortKey, activeFilterCount, formatDate, isFull, stayLabel } from './lib/format'
import { type ExplorerState, hashFromState } from './lib/urlState'
import { categoryOf } from './lib/categories'
import { useSaved } from './lib/saved'
import { Header } from './components/Header'
import type { FilterBounds } from './components/FiltersPanel'
import { CampCard } from './components/CampCard'
import { MapView } from './components/LazyMaps'
import { ThemeButton } from './components/ThemeButton'

// Loaded on first use: the filters dialog and the table are not needed for the first paint.
const FiltersDialog = lazy(() => import('./components/FiltersPanel').then((m) => ({ default: m.FiltersDialog })))
const CompareTable = lazy(() => import('./components/CompareTable').then((m) => ({ default: m.CompareTable })))

export function useMediaQuery(q: string) {
  const [m, setM] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [q])
  return m
}

// Tailwind breakpoints: md = 768px (tablet), lg = 1024px (split list + map)
const MQ_SPLIT = '(min-width: 1024px)'
const MQ_SHEET = '(max-width: 767px)'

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
    costs,
  }
}

function checkedNote(list: Campsite[]): string {
  const dates = [...new Set(list.map((c) => c.availability.checked_at).filter((d): d is string => !!d))].sort()
  if (dates.length === 0) return 'Availability has not been checked yet.'
  if (dates.length === 1) return `Availability checked on ${formatDate(dates[0])}.`
  return `Availability checked between ${formatDate(dates[0])} and ${formatDate(dates[dates.length - 1])}.`
}

interface Props {
  state: ExplorerState
  setState: Dispatch<SetStateAction<ExplorerState>>
  /** campsites after filters + category + sort (computed by App so the detail page can use the same order) */
  results: Campsite[]
  selectedId: string | null
  setSelectedId: (id: string | null) => void
  /** window scroll position, kept by App across route changes */
  scrollMemory: { current: number }
  dark: boolean
  onToggleDark: () => void
}

export function Explorer({ state, setState, results, selectedId, setSelectedId, scrollMemory, dark, onToggleDark }: Props) {
  const { filters, sort, view, pane, cat } = state
  const [filtersOpen, setFiltersOpenRaw] = useState(false)
  const [filtersUsed, setFiltersUsed] = useState(false)
  const setFiltersOpen = (o: boolean) => {
    if (o) setFiltersUsed(true)
    setFiltersOpenRaw(o)
  }
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const isSplit = useMediaQuery(MQ_SPLIT)
  const isPhone = useMediaQuery(MQ_SHEET)
  const saved = useSaved()
  const headerRef = useRef<HTMLElement>(null)

  const bounds = useMemo(() => computeBounds(campsites), [])
  const nActive = activeFilterCount(filters)

  const setFilters = useCallback(
    (u: Filters | ((f: Filters) => Filters)) => setState((s) => ({ ...s, filters: typeof u === 'function' ? u(s.filters) : u })),
    [setState],
  )

  useEffect(() => {
    document.title = 'Campsite explorer · Summer 2026/27'
  }, [])

  // Restore the scroll position from the last visit, then keep recording it.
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

  // The sticky map and the phone map sit under the header: publish its real height.
  useLayoutEffect(() => {
    const el = headerRef.current
    if (!el) return
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--header-h', `${el.getBoundingClientRect().height}px`))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Drop the selection when filters hide the selected campsite.
  useEffect(() => {
    if (selectedId && !results.some((c) => c.id === selectedId)) setSelectedId(null)
  }, [results, selectedId, setSelectedId])

  const showMapFull = !isSplit && view === 'explore' && pane === 'map'
  // Phone map is a full-screen layer: stop the page behind it from scrolling.
  useEffect(() => {
    if (!showMapFull) return
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = prev
    }
  }, [showMapFull])

  const setPane = (p: 'list' | 'map') => {
    setState((s) => ({ ...s, pane: p }))
    if (p === 'list') setSelectedId(null)
  }
  const clear = () => setState((s) => ({ ...s, filters: EMPTY_FILTERS, cat: 'all' }))

  const map = (
    <MapView campsites={results} selectedId={selectedId} hoveredId={hoveredId} arrive={filters.arrive} dark={dark} onSelect={setSelectedId} />
  )

  const catLabel = cat !== 'all' ? categoryOf(cat).label : null
  const nFull = results.filter(isFull).length
  const summary =
    [
      `${results.length} campsite${results.length === 1 ? '' : 's'}`,
      filters.arrive ? `for ${stayLabel(filters.arrive)}` : null,
      catLabel ? `in ${catLabel}` : null,
    ]
      .filter(Boolean)
      .join(' ') + (nFull ? ` · ${nFull} fully booked` : '')

  const list =
    results.length === 0 ? (
      <div className="py-20">
        <h2 className="text-section font-semibold">No exact matches</h2>
        <p className="mt-2 text-muted-foreground">Try changing or removing some of your filters or the category.</p>
        <button type="button" onClick={clear} className="mt-6 h-12 rounded-lg border border-foreground px-6 font-semibold hover:bg-muted">
          Remove all filters
        </button>
      </div>
    ) : (
      <div className="@container">
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 @min-[540px]:grid-cols-2 @min-[860px]:grid-cols-3 @min-[1180px]:grid-cols-4 @min-[1560px]:grid-cols-5">
          {results.map((c, i) => (
            <CampCard key={c.id} c={c} arrive={filters.arrive} priority={i < 2} onHover={isSplit ? setHoveredId : undefined} highlighted={c.id === selectedId} />
          ))}
        </div>
      </div>
    )

  const toolbar = (
    <div className="flex items-center justify-between gap-4 pb-6">
      <p className="min-w-0 text-body font-semibold" aria-live="polite">
        {summary}
        {(nActive > 0 || cat !== 'all') && (
          <button type="button" onClick={clear} className="ml-3 font-semibold underline underline-offset-4">
            Clear
          </button>
        )}
      </p>
      <label className="flex shrink-0 items-center gap-2 text-sm">
        <span className="sr-only">Sort by</span>
        <NativeSelect value={sort} onChange={(e) => setState((s) => ({ ...s, sort: e.target.value as SortKey }))} className="[&_select]:border-transparent [&_select]:bg-transparent [&_select]:pr-8 [&_select]:text-right [&_select]:text-sm [&_select]:font-semibold [&_select]:hover:bg-muted md:[&_select]:text-base">
          {SORTS.map((s) => (
            <NativeSelectOption key={s.key} value={s.key}>
              {s.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </label>
    </div>
  )

  return (
    <>
      <Header
        ref={headerRef}
        q={filters.q}
        onQ={(q) => setFilters((f) => ({ ...f, q }))}
        arrive={filters.arrive}
        onOpenFilters={() => setFiltersOpen(true)}
        filtersActive={nActive > 0}
        cat={cat}
        onCat={(k) => setState((s) => ({ ...s, cat: k }))}
        savedCount={saved.size}
        dark={dark}
        onToggleDark={onToggleDark}
        compareHref={hashFromState({ ...state, view: view === 'table' ? 'explore' : 'table' })}
      />

      {usingSample && (
        <p className="mx-auto max-w-[var(--page-max)] px-4 pt-4 text-sm text-muted-foreground md:px-10">
          Sample data only. The real campsite research is not loaded yet.
        </p>
      )}

      <main id="results" className="scroll-mt-[var(--header-h)]">
        {view === 'table' ? (
          <section className="mx-auto max-w-[var(--page-max)] px-4 py-6 md:px-10" aria-label="Compare campsites">
            <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4">
              <h1 className="text-title font-bold">Compare campsites</h1>
              <a href={hashFromState({ ...state, view: "explore" })} className="inline-flex h-11 items-center font-semibold underline underline-offset-4">
                Back to photos
              </a>
            </div>
            <p className="pb-4 text-muted-foreground">{summary}. Tap a column to sort. Prices are for 2 nights for 8 adults and 3 children.</p>
            <Suspense fallback={<p className="py-16 text-center text-muted-foreground">Loading table…</p>}>
              <CompareTable campsites={results} arrive={filters.arrive} />
            </Suspense>
          </section>
        ) : isSplit ? (
          <div className="mx-auto flex max-w-[var(--page-max)]">
            <section className="min-w-0 flex-[1_1_60%] px-10 pt-6 pb-16" aria-label="Campsite list">
              {toolbar}
              {list}
            </section>
            <aside
              className="sticky top-[var(--header-h)] h-[calc(100dvh-var(--header-h))] flex-[1_1_40%] self-start"
              aria-label="Map"
            >
              {map}
            </aside>
          </div>
        ) : showMapFull ? (
          <section className="fixed inset-x-0 top-[var(--header-h)] bottom-0 z-20" aria-label="Map">
            {map}
          </section>
        ) : (
          <section className="mx-auto max-w-[var(--page-max)] px-6 pt-5 pb-28 md:px-10" aria-label="Campsite list">
            {toolbar}
            {list}
          </section>
        )}
      </main>

      {!showMapFull && (
        <footer className="border-t bg-muted">
          <div className="mx-auto flex max-w-[var(--page-max)] flex-col gap-1 px-6 py-8 pb-28 text-sm text-muted-foreground md:px-10 lg:pb-8">
            <p>
              Prices are for 8 adults and 3 children on tent sites for 2 nights, at any time from 25 Dec 2026 to 5 Jan 2027, leaving from Christchurch.
            </p>
            <p>{checkedNote(campsites)} Confirm on the booking site before you book.</p>
            <p>
              Map data &copy;{' '}
              <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                OpenStreetMap
              </a>{' '}
              contributors.
            </p>
            <div className="mt-3 flex items-center gap-4 md:hidden">
              <a href={hashFromState({ ...state, view: view === 'table' ? 'explore' : 'table' })} className="flex h-11 items-center font-semibold text-foreground underline underline-offset-4">
                {view === 'table' ? 'Back to photos' : 'Compare in a table'}
              </a>
              <ThemeButton dark={dark} onToggle={onToggleDark} className="-ml-2" />
            </div>
          </div>
        </footer>
      )}

      {!isSplit && view === 'explore' && (
        <button
          type="button"
          onClick={() => setPane(pane === 'map' ? 'list' : 'map')}
          className={cn(
            'fixed bottom-safe left-1/2 z-40 flex h-12 -translate-x-1/2 items-center gap-2 rounded-full bg-inverse px-5 text-sm font-semibold text-inverse-foreground shadow-float',
            'transition-transform duration-(--motion-duration-fast) ease-standard hover:scale-105 active:scale-95',
          )}
        >
          {pane === 'map' ? (
            <>
              List <List className="size-4" />
            </>
          ) : (
            <>
              Map <MapIcon className="size-4" />
            </>
          )}
        </button>
      )}

      {filtersUsed && (
        <Suspense fallback={null}>
          <FiltersDialog
            open={filtersOpen}
            onOpenChange={setFiltersOpen}
            sheet={isPhone}
            filters={filters}
            bounds={bounds}
            campsites={campsites}
            onChange={setFilters}
            onClear={() => setFilters(EMPTY_FILTERS)}
            activeCount={nActive}
            resultCount={results.length}
          />
        </Suspense>
      )}
    </>
  )
}
