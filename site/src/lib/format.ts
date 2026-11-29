import type { AvailabilityStatus, Campsite, KidRating } from '../types'

// Radix colour scale per availability status. Badges use the `color` prop;
// map pins use the matching CSS class (see styles.css .pin--*), which reads the same Radix scale.
export const STATUS_META: Record<
  AvailabilityStatus,
  { label: string; color: 'grass' | 'amber' | 'red' | 'blue' | 'gray'; rank: number }
> = {
  available: { label: 'Available', color: 'grass', rank: 0 },
  partial: { label: 'Partial', color: 'amber', rank: 1 },
  'first-come': { label: 'First come', color: 'blue', rank: 2 },
  unknown: { label: 'Unknown', color: 'gray', rank: 3 },
  full: { label: 'Full', color: 'red', rank: 4 },
}
export const STATUS_ORDER: AvailabilityStatus[] = ['available', 'partial', 'first-come', 'unknown', 'full']

export const KID_META: Record<KidRating, { label: string; short: string; color: 'grass' | 'teal' | 'amber' | 'orange'; score: number }> = {
  great: { label: 'Great for kids', short: 'Great', color: 'grass', score: 3 },
  good: { label: 'Good for kids', short: 'Good', color: 'teal', score: 2 },
  ok: { label: 'OK for kids', short: 'OK', color: 'amber', score: 1 },
  'not ideal': { label: 'Not ideal for kids', short: 'Not ideal', color: 'orange', score: 0 },
}

export const OPERATORS = ['DOC', 'Private holiday park', 'Council', 'Other'] as const

export type AmenityKey = 'showers' | 'kitchen' | 'power' | 'toilets' | 'water' | 'laundry' | 'playground' | 'wifi' | 'bbq'
export const AMENITIES: { key: AmenityKey; label: string; re: RegExp }[] = [
  { key: 'showers', label: 'Showers', re: /shower/i },
  { key: 'kitchen', label: 'Kitchen', re: /kitchen/i },
  { key: 'power', label: 'Power', re: /power/i },
  { key: 'toilets', label: 'Flush toilets', re: /flush/i },
  { key: 'water', label: 'Drinking water', re: /drinking water|potable|tap water/i },
  { key: 'laundry', label: 'Laundry', re: /laundry/i },
  { key: 'playground', label: 'Playground', re: /playground/i },
  { key: 'wifi', label: 'Wi-Fi', re: /wi-?fi/i },
  { key: 'bbq', label: 'BBQ', re: /bbq|barbecue/i },
]

export function hasAmenity(c: Campsite, key: AmenityKey): boolean {
  const a = AMENITIES.find((x) => x.key === key)
  if (!a) return false
  if (key === 'power') {
    // "Non-powered tent" must not count as power
    return [...c.amenities, ...c.site_types].some((s) => a.re.test(s) && !/non[\s-]?power/i.test(s))
  }
  return c.amenities.some((s) => a.re.test(s))
}

const HIRE_RE = /(kayak|canoe|boat|paddle|\bsup\b|raft|hire)/i
export const hasBoatHire = (c: Campsite) =>
  c.water_activities.some((w) => HIRE_RE.test(w.activity) || HIRE_RE.test(w.details ?? ''))

export function formatMinutes(min: number | null | undefined): string | null {
  if (min == null) return null
  const total = Math.round(min)
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h === 0) return `${m} min`
  return m === 0 ? `${h} h` : `${h} h ${m} min`
}

export function formatDrive(c: Campsite): string | null {
  const d = c.drive_from_christchurch
  if (!d) return null
  const parts = [d.km != null ? `${Math.round(d.km)} km` : null, formatMinutes(d.minutes)].filter(Boolean)
  return parts.length ? parts.join(' · ') : null
}

export function formatCost(n: number | null | undefined, currency?: string | null): string | null {
  if (n == null) return null
  const v = new Intl.NumberFormat('en-NZ', { maximumFractionDigits: 0 }).format(n)
  return currency && currency !== 'NZD' ? `${currency} ${v}` : `$${v}`
}

export function formatDate(iso: string | null | undefined): string | null {
  if (!iso) return null
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T00:00:00` : iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const driveMinutes = (c: Campsite) => c.drive_from_christchurch?.minutes ?? null
export const tripCost = (c: Campsite) => c.cost?.estimated_total_for_trip ?? null

// ---------- filtering and sorting ----------

export interface Filters {
  q: string
  regions: string[]
  statuses: AvailabilityStatus[]
  maxDrive: number | null // minutes; null = no limit
  maxCost: number | null // NZD; null = no limit
  minKid: number | null // KID_META score; null = any
  operators: string[]
  water: boolean
  boatHire: boolean
  hikes: boolean
  dogs: boolean
  amenities: AmenityKey[]
}

export const EMPTY_FILTERS: Filters = {
  q: '',
  regions: [],
  statuses: [],
  maxDrive: null,
  maxCost: null,
  minKid: null,
  operators: [],
  water: false,
  boatHire: false,
  hikes: false,
  dogs: false,
  amenities: [],
}

export function activeFilterCount(f: Filters): number {
  return (
    (f.q.trim() ? 1 : 0) +
    (f.regions.length ? 1 : 0) +
    (f.statuses.length ? 1 : 0) +
    (f.maxDrive != null ? 1 : 0) +
    (f.maxCost != null ? 1 : 0) +
    (f.minKid != null ? 1 : 0) +
    (f.operators.length ? 1 : 0) +
    [f.water, f.boatHire, f.hikes, f.dogs].filter(Boolean).length +
    f.amenities.length
  )
}

export const operatorGroup = (c: Campsite): string =>
  OPERATORS.includes(c.operator as (typeof OPERATORS)[number]) ? (c.operator as string) : 'Other'

function haystack(c: Campsite): string {
  return [
    c.name,
    c.region,
    c.type,
    c.operator,
    ...c.tags,
    ...c.attractions.map((a) => `${a.name} ${a.note ?? ''}`),
    ...c.hikes.map((h) => h.name),
    ...c.water_activities.map((w) => `${w.activity} ${w.where ?? ''}`),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

export function matches(c: Campsite, f: Filters): boolean {
  const q = f.q.trim().toLowerCase()
  if (q) {
    const h = haystack(c)
    if (!q.split(/\s+/).every((t) => h.includes(t))) return false
  }
  if (f.regions.length && !f.regions.includes(c.region ?? 'Unknown region')) return false
  if (f.statuses.length && !f.statuses.includes(c.availability.status)) return false
  if (f.maxDrive != null) {
    const m = driveMinutes(c)
    if (m == null || m > f.maxDrive) return false
  }
  if (f.maxCost != null) {
    const v = tripCost(c)
    if (v == null || v > f.maxCost) return false
  }
  if (f.minKid != null) {
    const r = c.kid_friendly?.rating
    if (!r || KID_META[r].score < f.minKid) return false
  }
  if (f.operators.length && !f.operators.includes(operatorGroup(c))) return false
  if (f.water && c.water_activities.length === 0) return false
  if (f.boatHire && !hasBoatHire(c)) return false
  if (f.hikes && c.hikes.length === 0) return false
  if (f.dogs && c.dogs_allowed !== true) return false
  if (f.amenities.some((k) => !hasAmenity(c, k))) return false
  return true
}

export type SortKey = 'drive' | 'cost' | 'availability' | 'name'
export const SORTS: { key: SortKey; label: string }[] = [
  { key: 'drive', label: 'Drive time' },
  { key: 'cost', label: 'Estimated cost' },
  { key: 'availability', label: 'Availability' },
  { key: 'name', label: 'Name' },
]

// nulls always sort last, whatever the direction
export function compareNullable(a: number | string | null, b: number | string | null, dir: 1 | -1): number {
  if (a == null && b == null) return 0
  if (a == null) return 1
  if (b == null) return -1
  if (typeof a === 'string' || typeof b === 'string') return String(a).localeCompare(String(b)) * dir
  return (a - b) * dir
}

export function sortValue(c: Campsite, key: SortKey): number | string | null {
  switch (key) {
    case 'drive':
      return driveMinutes(c)
    case 'cost':
      return tripCost(c)
    case 'availability':
      return STATUS_META[c.availability.status].rank
    case 'name':
      return c.name
  }
}

export function sortCampsites(list: Campsite[], key: SortKey, dir: 1 | -1 = 1): Campsite[] {
  return [...list].sort(
    (a, b) => compareNullable(sortValue(a, key), sortValue(b, key), dir) || a.name.localeCompare(b.name),
  )
}

export function isSafeUrl(u: string | null | undefined): u is string {
  return !!u && /^https?:\/\//i.test(u)
}
