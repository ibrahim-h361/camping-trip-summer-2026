import { useMemo, useState } from 'react'
import { Badge, Flex, Link, Table, Text } from '@radix-ui/themes'
import { CaretDownIcon, CaretSortIcon, CaretUpIcon } from '@radix-ui/react-icons'
import type { Campsite } from '../types'
import {
  KID_META,
  STATUS_META,
  compareNullable,
  formatCost,
  formatMinutes,
  hasBoatHire,
  isSafeUrl,
  driveMinutes,
  tripCost,
} from '../lib/format'
import { StatusBadge } from './Badges'
import { campHref } from '../lib/urlState'

type Col = 'name' | 'region' | 'operator' | 'km' | 'drive' | 'cost' | 'status' | 'kid' | 'hikes' | 'water' | 'dogs'

const COLS: { key: Col; label: string; value: (c: Campsite) => number | string | null; numeric?: boolean }[] = [
  { key: 'name', label: 'Campsite', value: (c) => c.name },
  { key: 'region', label: 'Region', value: (c) => c.region },
  { key: 'operator', label: 'Operator', value: (c) => c.operator },
  { key: 'km', label: 'km', value: (c) => c.drive_from_christchurch?.km ?? null, numeric: true },
  { key: 'drive', label: 'Drive', value: driveMinutes, numeric: true },
  { key: 'cost', label: 'Est. cost', value: tripCost, numeric: true },
  { key: 'status', label: 'Availability', value: (c) => STATUS_META[c.availability.status].rank },
  { key: 'kid', label: 'Kids', value: (c) => (c.kid_friendly?.rating ? -KID_META[c.kid_friendly.rating].score : null) },
  { key: 'hikes', label: 'Hikes', value: (c) => -c.hikes.length, numeric: true },
  { key: 'water', label: 'Water', value: (c) => (hasBoatHire(c) ? 0 : c.water_activities.length ? 1 : 2) },
  { key: 'dogs', label: 'Dogs', value: (c) => (c.dogs_allowed == null ? null : c.dogs_allowed ? 0 : 1) },
]

interface Props {
  campsites: Campsite[]
}

export function CompareTable({ campsites }: Props) {
  const [sort, setSort] = useState<{ col: Col; dir: 1 | -1 }>({ col: 'drive', dir: 1 })
  const rows = useMemo(() => {
    const col = COLS.find((c) => c.key === sort.col)!
    return [...campsites].sort((a, b) => compareNullable(col.value(a), col.value(b), sort.dir) || a.name.localeCompare(b.name))
  }, [campsites, sort])

  const toggle = (col: Col) => setSort((s) => (s.col === col ? { col, dir: s.dir === 1 ? -1 : 1 } : { col, dir: 1 }))

  if (campsites.length === 0) {
    return (
      <Text as="p" color="gray" size="2" className="empty">
        No campsites match these filters.
      </Text>
    )
  }

  return (
    <Table.Root variant="surface" size="2" className="compare">
      <Table.Header>
        <Table.Row>
          {COLS.map((c) => {
            const active = sort.col === c.key
            const Icon = !active ? CaretSortIcon : sort.dir === 1 ? CaretUpIcon : CaretDownIcon
            return (
              <Table.ColumnHeaderCell
                key={c.key}
                aria-sort={active ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}
                justify={c.numeric ? 'end' : 'start'}
              >
                <button type="button" className="sort-btn" data-active={active || undefined} onClick={() => toggle(c.key)}>
                  {c.label}
                  <Icon />
                </button>
              </Table.ColumnHeaderCell>
            )
          })}
          <Table.ColumnHeaderCell>Book</Table.ColumnHeaderCell>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {rows.map((c) => (
          <Table.Row key={c.id} className="compare__row" onClick={() => (window.location.hash = campHref(c.id))}>
            <Table.RowHeaderCell>
              <a className="link-btn" href={campHref(c.id)} onClick={(e) => e.stopPropagation()}>
                {c.name}
              </a>
            </Table.RowHeaderCell>
            <Table.Cell>{c.region ?? '—'}</Table.Cell>
            <Table.Cell>{c.operator ?? '—'}</Table.Cell>
            <Table.Cell justify="end" className="tabular">
              {c.drive_from_christchurch?.km != null ? Math.round(c.drive_from_christchurch.km) : '—'}
            </Table.Cell>
            <Table.Cell justify="end" className="tabular nowrap">
              {formatMinutes(driveMinutes(c)) ?? '—'}
            </Table.Cell>
            <Table.Cell justify="end" className="tabular">
              <Text weight="medium">{formatCost(tripCost(c), c.cost?.currency) ?? '—'}</Text>
            </Table.Cell>
            <Table.Cell>
              <StatusBadge status={c.availability.status} />
            </Table.Cell>
            <Table.Cell>
              {c.kid_friendly?.rating ? (
                <Badge color={KID_META[c.kid_friendly.rating].color} variant="outline" size={{ initial: "3", md: "1" }}>
                  {KID_META[c.kid_friendly.rating].short}
                </Badge>
              ) : (
                '—'
              )}
            </Table.Cell>
            <Table.Cell justify="end" className="tabular">
              {c.hikes.length || '—'}
            </Table.Cell>
            <Table.Cell className="nowrap">{hasBoatHire(c) ? 'Hire' : c.water_activities.length ? 'Yes' : '—'}</Table.Cell>
            <Table.Cell>{c.dogs_allowed == null ? '—' : c.dogs_allowed ? 'Yes' : 'No'}</Table.Cell>
            <Table.Cell onClick={(e) => e.stopPropagation()}>
              {isSafeUrl(c.booking?.url) ? (
                <Link href={c.booking!.url!} target="_blank" rel="noopener noreferrer" size="2">
                  Book
                </Link>
              ) : (
                <Flex>
                  <Text color="gray" size={{ initial: '2', md: '1' }}>
                    {c.booking?.method ?? '—'}
                  </Text>
                </Flex>
              )}
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  )
}
