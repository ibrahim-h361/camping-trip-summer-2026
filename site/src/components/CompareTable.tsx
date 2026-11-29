import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import type { Campsite } from '../types'
import { cn } from '@/lib/utils'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  KID_META,
  availabilityLine,
  compareNullable,
  driveMinutes,
  formatCost,
  formatMinutes,
  formatRating,
  freeCount,
  hasBoatHire,
  isSafeUrl,
  perNight,
  ratingOf,
  STATUS_META,
  tripCost,
} from '../lib/format'
import { campHref } from '../lib/urlState'
import { toneClass } from './CampCard'

type Col = 'name' | 'region' | 'drive' | 'cost' | 'night' | 'status' | 'rating' | 'kid' | 'sites' | 'hikes' | 'water' | 'dogs'

const COLS: { key: Col; label: string; value: (c: Campsite) => number | string | null; numeric?: boolean }[] = [
  { key: 'name', label: 'Campsite', value: (c) => c.name },
  { key: 'region', label: 'Region', value: (c) => c.region },
  { key: 'drive', label: 'Drive', value: driveMinutes, numeric: true },
  { key: 'cost', label: '2 nights', value: tripCost, numeric: true },
  { key: 'night', label: 'A night', value: perNight, numeric: true },
  { key: 'status', label: 'Availability', value: (c) => STATUS_META[c.availability.status].rank * 100 - freeCount(c) },
  { key: 'rating', label: 'Rating', value: (c) => (ratingOf(c) == null ? null : -(ratingOf(c) as number)), numeric: true },
  { key: 'kid', label: 'Kids', value: (c) => (c.kid_friendly?.rating ? -KID_META[c.kid_friendly.rating].score : null) },
  { key: 'sites', label: 'Sites', value: (c) => c.sites_needed, numeric: true },
  { key: 'hikes', label: 'Hikes', value: (c) => -c.hikes.length, numeric: true },
  { key: 'water', label: 'On the water', value: (c) => (hasBoatHire(c) ? 0 : c.water_activities.length ? 1 : 2) },
  { key: 'dogs', label: 'Dogs', value: (c) => (c.dogs_allowed == null ? null : c.dogs_allowed ? 0 : 1) },
]

const blank = <span className="text-muted-foreground">Not known</span>

export function CompareTable({ campsites, arrive }: { campsites: Campsite[]; arrive: string | null }) {
  const [sort, setSort] = useState<{ col: Col; dir: 1 | -1 }>({ col: 'drive', dir: 1 })
  const rows = useMemo(() => {
    const col = COLS.find((c) => c.key === sort.col)!
    return [...campsites].sort((a, b) => compareNullable(col.value(a), col.value(b), sort.dir) || a.name.localeCompare(b.name))
  }, [campsites, sort])

  const toggle = (col: Col) => setSort((s) => (s.col === col ? { col, dir: s.dir === 1 ? -1 : 1 } : { col, dir: 1 }))

  if (campsites.length === 0) return <p className="py-16 text-center text-muted-foreground">No campsites match these filters.</p>

  const sticky = 'sticky left-0 z-10 bg-background'
  return (
    <Table className="text-body [&_td]:py-3 [&_th]:h-12">
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          {COLS.map((c) => {
            const active = sort.col === c.key
            const Icon = !active ? ArrowUpDown : sort.dir === 1 ? ArrowUp : ArrowDown
            return (
              <TableHead
                key={c.key}
                aria-sort={active ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}
                className={cn(c.numeric && 'text-right', c.key === 'name' && cn(sticky, 'min-w-44'))}
              >
                <button
                  type="button"
                  onClick={() => toggle(c.key)}
                  className={cn('inline-flex h-11 items-center gap-1.5 font-semibold', active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground')}
                >
                  {c.label}
                  <Icon className="size-3.5" aria-hidden />
                </button>
              </TableHead>
            )
          })}
          <TableHead className="text-muted-foreground">Book</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((c) => {
          const av = availabilityLine(c, arrive)
          const r = ratingOf(c)
          return (
            <TableRow key={c.id}>
              <TableCell className={cn(sticky, 'max-w-56 font-semibold whitespace-normal')}>
                <a href={campHref(c.id)} className="underline-offset-4 hover:underline">
                  {c.name}
                </a>
              </TableCell>
              <TableCell>{c.region ?? blank}</TableCell>
              <TableCell className="text-right tabular-nums">{formatMinutes(driveMinutes(c)) ?? blank}</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">{formatCost(tripCost(c), c.cost?.currency) ?? <span className="font-normal text-muted-foreground">On request</span>}</TableCell>
              <TableCell className="text-right tabular-nums">{formatCost(perNight(c), c.cost?.currency) ?? ''}</TableCell>
              <TableCell className={cn('max-w-64 truncate', toneClass[av.tone])}>{av.text}</TableCell>
              <TableCell className="text-right tabular-nums">{r != null ? formatRating(r) : ''}</TableCell>
              <TableCell>{c.kid_friendly?.rating ? KID_META[c.kid_friendly.rating].short : ''}</TableCell>
              <TableCell className="text-right tabular-nums">{c.sites_needed ?? ''}</TableCell>
              <TableCell className="text-right tabular-nums">{c.hikes.length || ''}</TableCell>
              <TableCell>{hasBoatHire(c) ? 'Kayak hire' : c.water_activities.length ? 'Yes' : ''}</TableCell>
              <TableCell>{c.dogs_allowed == null ? '' : c.dogs_allowed ? 'Yes' : 'No'}</TableCell>
              <TableCell>
                {isSafeUrl(c.booking?.url) ? (
                  <a href={c.booking!.url!} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline-offset-4 hover:underline">
                    Book
                  </a>
                ) : (
                  <span className="text-muted-foreground">{c.booking?.method ?? ''}</span>
                )}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
