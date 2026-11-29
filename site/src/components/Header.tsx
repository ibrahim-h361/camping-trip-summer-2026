import { forwardRef, type ComponentType } from 'react'
import {
  Baby,
  CalendarCheck,
  Heart,
  LayoutGrid,
  Mountain,
  PiggyBank,
  Sailboat,
  Search,
  Shell,
  SlidersHorizontal,
  Tent,
  TreePine,
  Waves,
  X,
  type LucideProps,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { CATEGORIES, type CategoryKey } from '../lib/categories'
import { GROUP_LABEL, stayLabel } from '../lib/format'
import { ThemeButton } from './ThemeButton'

const CATEGORY_ICONS: Record<CategoryKey, ComponentType<LucideProps>> = {
  all: LayoutGrid,
  lakes: Waves,
  beach: Shell,
  forest: TreePine,
  mountains: Mountain,
  kids: Baby,
  free: CalendarCheck,
  doc: Tent,
  cheapest: PiggyBank,
  kayak: Sailboat,
  saved: Heart,
}

export function Logo({ href = '#/', compact = false }: { href?: string; compact?: boolean }) {
  return (
    <a href={href} className="flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-lg text-primary" aria-label="Campsite explorer, home">
      <Tent className="size-7" strokeWidth={2} aria-hidden />
      {!compact && <span className="text-lg font-extrabold tracking-tight">Campsite explorer</span>}
    </a>
  )
}

interface Props {
  q: string
  onQ: (q: string) => void
  arrive: string | null
  onOpenFilters: () => void
  filtersActive: boolean
  cat: CategoryKey
  onCat: (k: CategoryKey) => void
  /** hide 'Saved' when nothing is saved */
  savedCount: number
  dark: boolean
  onToggleDark: () => void
  compareHref: string
}

export const Header = forwardRef<HTMLElement, Props>(function Header(
  { q, onQ, arrive, onOpenFilters, filtersActive, cat, onCat, savedCount, dark, onToggleDark, compareHref },
  ref,
) {
  const when = arrive ? stayLabel(arrive) : 'Any 2 nights'
  const cats = CATEGORIES.filter((c) => c.key !== 'saved' || savedCount > 0 || cat === 'saved')

  const clearQ = q ? (
    <button type="button" onClick={() => onQ('')} className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-foreground" aria-label="Clear search">
      <X className="size-4" />
    </button>
  ) : null

  return (
    <header ref={ref} className="sticky top-0 z-30 border-b bg-background pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex max-w-[var(--page-max)] items-center gap-3 px-4 pt-3 pb-2 md:gap-6 md:px-10 md:pt-4 md:pb-4">
        {/* phones: tent mark only; wider: the wordmark */}
        <div className="md:hidden">
          <Logo compact />
        </div>
        <div className="hidden md:block lg:flex-1">
          <Logo />
        </div>

        {/* phones: one pill (search + when/who line) */}
        <div className="flex min-w-0 flex-1 items-center rounded-full border bg-background shadow-pill lg:hidden">
          {/* the whole pill is the search field's label: a tap anywhere focuses it */}
          <label className="flex min-w-0 flex-1 cursor-text items-center self-stretch">
            <Search className="ml-4 size-4 shrink-0" strokeWidth={2.5} aria-hidden />
            <span className="flex min-w-0 flex-1 flex-col py-1.5 pl-3">
              <input
                type="search"
                value={q}
                onChange={(e) => onQ(e.target.value)}
                placeholder="Where to?"
                aria-label="Search campsites"
                enterKeyHint="search"
                className="h-6 w-full min-w-0 bg-transparent font-semibold outline-none placeholder:text-foreground [&::-webkit-search-cancel-button]:hidden"
              />
              <span className="truncate text-xs text-muted-foreground">
                {when} · {GROUP_LABEL}
              </span>
            </span>
          </label>
          {clearQ}
        </div>
        <button
          type="button"
          onClick={onOpenFilters}
          aria-label={filtersActive ? 'Filters (some are on)' : 'Filters'}
          className={cn('flex size-11 shrink-0 items-center justify-center rounded-full border lg:hidden', filtersActive && 'border-foreground bg-muted')}
        >
          <SlidersHorizontal className="size-4" />
        </button>

        {/* tablet and up: Where · When · Who */}
        <div className="hidden h-16 min-w-0 flex-[0_1_850px] items-center rounded-full border bg-background shadow-pill lg:flex">
          <label className="flex h-full min-w-0 flex-[1.4] cursor-text flex-col justify-center rounded-full pr-2 pl-8 hover:bg-muted">
            <span className="text-xs font-semibold">Where</span>
            <span className="flex items-center">
              <input
                type="search"
                value={q}
                onChange={(e) => onQ(e.target.value)}
                placeholder="Search campsites, lakes, hikes"
                aria-label="Search campsites"
                className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
              />
            </span>
          </label>
          {clearQ}
          <span className="h-8 w-px shrink-0 bg-border" aria-hidden />
          <button type="button" onClick={onOpenFilters} className="flex h-full min-w-0 flex-1 flex-col justify-center rounded-full px-6 text-left hover:bg-muted">
            <span className="text-xs font-semibold">When</span>
            <span className={cn('truncate text-sm', arrive ? 'text-foreground' : 'text-muted-foreground')}>{when}</span>
          </button>
          <span className="h-8 w-px shrink-0 bg-border" aria-hidden />
          <div className="flex h-full min-w-0 flex-1 items-center justify-between gap-2 pr-2 pl-6">
            <span className="flex min-w-0 flex-col">
              <span className="text-xs font-semibold">Who</span>
              <span className="truncate text-sm text-muted-foreground">{GROUP_LABEL}</span>
            </span>
            <button
              type="button"
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
              aria-label="Show results"
              onClick={() => document.getElementById('results')?.scrollIntoView({ block: 'start' })}
            >
              <Search className="size-4" strokeWidth={3} />
            </button>
          </div>
        </div>

        <div className="hidden items-center justify-end gap-1 md:flex lg:flex-1">
          <a href={compareHref} className="hidden h-11 items-center rounded-full px-4 text-sm font-semibold hover:bg-muted md:flex">
            Compare
          </a>
          <ThemeButton dark={dark} onToggle={onToggleDark} />
        </div>
      </div>

      <div className="mx-auto flex max-w-[var(--page-max)] items-center gap-6 md:px-10">
        <nav aria-label="Categories" className="no-scrollbar flex min-w-0 flex-1 gap-6 overflow-x-auto px-4 md:gap-8 md:px-0">
          {cats.map((c) => {
            const Icon = CATEGORY_ICONS[c.key]
            const active = c.key === cat
            return (
              <button
                key={c.key}
                type="button"
                onClick={() => onCat(active && c.key !== 'all' ? 'all' : c.key)}
                aria-pressed={active}
                className={cn(
                  'group/cat relative flex min-h-11 min-w-11 shrink-0 flex-col items-center gap-1.5 pt-1 pb-3 text-xs font-semibold whitespace-nowrap transition-colors duration-(--motion-duration-fast)',
                  active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="size-6" strokeWidth={1.5} aria-hidden />
                {c.label}
                <span
                  className={cn(
                    'absolute inset-x-0 bottom-0 h-0.5 rounded-full',
                    active ? 'bg-foreground' : 'bg-transparent group-hover/cat:bg-border',
                  )}
                  aria-hidden
                />
              </button>
            )
          })}
        </nav>
        <button
          type="button"
          onClick={onOpenFilters}
          className={cn('mb-2 hidden h-12 shrink-0 items-center gap-2 rounded-xl border px-4 text-xs font-semibold hover:border-foreground lg:flex', filtersActive && 'border-foreground bg-muted')}
        >
          <SlidersHorizontal className="size-4" />
          Filters
        </button>
      </div>
    </header>
  )
})
