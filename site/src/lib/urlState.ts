import type { AvailabilityStatus } from '../types'
import { AMENITIES, ARRIVAL_DATES, type AmenityKey, EMPTY_FILTERS, type Filters, SORTS, type SortKey, STATUS_ORDER } from './format'
import { CATEGORY_KEYS, type CategoryKey } from './categories'

// Explorer state <-> hash query, e.g. #/?q=lake&status=available&sort=cost&view=table
// Kept in the hash (not location.search) so GitHub Pages needs no config and links stay shareable.

export type View = 'explore' | 'table'
export type Pane = 'list' | 'map'

export interface ExplorerState {
  filters: Filters
  sort: SortKey
  view: View
  pane: Pane
  /** category row selection; 'all' = none */
  cat: CategoryKey
}

export const DEFAULT_STATE: ExplorerState = { filters: EMPTY_FILTERS, sort: 'drive', view: 'explore', pane: 'list', cat: 'all' }

const list = (p: URLSearchParams, k: string) =>
  (p.get(k) ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

const numOrNull = (v: string | null) => {
  if (v == null || v === '') return null
  const n = Number(v)
  return Number.isFinite(n) && n >= 0 ? n : null
}

/** Parse the query part of a hash like "#/?q=x&sort=cost". Unknown values are ignored. */
export function stateFromHash(hash: string): ExplorerState {
  const qi = hash.indexOf('?')
  if (qi < 0) return DEFAULT_STATE
  const p = new URLSearchParams(hash.slice(qi + 1))
  const sort = p.get('sort') as SortKey | null
  const view = p.get('view')
  const pane = p.get('pane')
  const minKid = numOrNull(p.get('kids'))
  const amenityKeys = AMENITIES.map((a) => a.key)
  return {
    filters: {
      q: p.get('q') ?? '',
      regions: list(p, 'region'),
      statuses: list(p, 'status').filter((s): s is AvailabilityStatus => STATUS_ORDER.includes(s as AvailabilityStatus)),
      maxDrive: numOrNull(p.get('drive')),
      maxCost: numOrNull(p.get('cost')),
      minKid: minKid != null && minKid >= 0 && minKid <= 3 ? Math.round(minKid) : null,
      operators: list(p, 'operator'),
      water: p.get('water') === '1',
      boatHire: p.get('hire') === '1',
      hikes: p.get('hikes') === '1',
      dogs: p.get('dogs') === '1',
      amenities: list(p, 'amenity').filter((a): a is AmenityKey => amenityKeys.includes(a as AmenityKey)),
      hideFull: p.get('hidefull') === '1',
      arrive: ARRIVAL_DATES.includes(p.get('arrive') ?? '') ? p.get('arrive') : null,
    },
    sort: sort && SORTS.some((s) => s.key === sort) ? sort : DEFAULT_STATE.sort,
    view: view === 'table' ? 'table' : 'explore',
    pane: pane === 'map' ? 'map' : 'list',
    cat: CATEGORY_KEYS.includes(p.get('cat') as CategoryKey) ? (p.get('cat') as CategoryKey) : 'all',
  }
}

/** Build the explorer hash, e.g. "#/?q=lake&sort=cost". Defaults are left out. */
export function hashFromState(s: ExplorerState): string {
  const p = new URLSearchParams()
  const f = s.filters
  if (f.q.trim()) p.set('q', f.q)
  if (f.regions.length) p.set('region', f.regions.join(','))
  if (f.statuses.length) p.set('status', f.statuses.join(','))
  if (f.maxDrive != null) p.set('drive', String(f.maxDrive))
  if (f.maxCost != null) p.set('cost', String(f.maxCost))
  if (f.minKid != null) p.set('kids', String(f.minKid))
  if (f.operators.length) p.set('operator', f.operators.join(','))
  if (f.water) p.set('water', '1')
  if (f.boatHire) p.set('hire', '1')
  if (f.hikes) p.set('hikes', '1')
  if (f.dogs) p.set('dogs', '1')
  if (f.amenities.length) p.set('amenity', f.amenities.join(','))
  if (f.hideFull) p.set('hidefull', '1')
  if (f.arrive) p.set('arrive', f.arrive)
  if (s.cat !== 'all') p.set('cat', s.cat)
  if (s.sort !== DEFAULT_STATE.sort) p.set('sort', s.sort)
  if (s.view !== DEFAULT_STATE.view) p.set('view', s.view)
  if (s.pane !== DEFAULT_STATE.pane) p.set('pane', s.pane)
  const qs = p.toString()
  return qs ? `#/?${qs}` : '#/'
}

export const campHref = (id: string) => `#/camp/${encodeURIComponent(id)}`
