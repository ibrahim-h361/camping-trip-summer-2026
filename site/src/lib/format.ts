import type { AvailabilityStatus, Campsite, KidRating, WindowStatus } from '../types'

// Availability in words. No colours: the UI shows status as plain text (see DESIGN.md).
export const STATUS_META: Record<AvailabilityStatus, { label: string; rank: number }> = {
  available: { label: 'Free any 2 nights', rank: 0 },
  partial: { label: 'Free on some dates', rank: 1 },
  'first-come': { label: 'First come, first served', rank: 2 },
  unknown: { label: 'Not confirmed yet', rank: 3 },
  full: { label: 'Fully booked', rank: 4 },
}
export const STATUS_ORDER: AvailabilityStatus[] = ['available', 'partial', 'first-come', 'unknown', 'full']

export const KID_META: Record<KidRating, { label: string; short: string; score: number }> = {
  great: { label: 'Great for kids', short: 'Great', score: 3 },
  good: { label: 'Good for kids', short: 'Good', score: 2 },
  ok: { label: 'OK for kids', short: 'OK', score: 1 },
  'not ideal': { label: 'Not ideal for kids', short: 'Not ideal', score: 0 },
}

// ---------- the trip: 2 nights, arriving any day 25 Dec 2026 ... 3 Jan 2027 ----------

export const GROUP = { adults: 8, children: 3, people: 11, nights: 2 }
export const GROUP_LABEL = '8 adults + 3 children'

export const ARRIVAL_DATES: string[] = Array.from({ length: 10 }, (_, i) => {
  const d = new Date(Date.UTC(2026, 11, 25 + i))
  return d.toISOString().slice(0, 10)
})

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const parts = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return { y, m, d, wd: new Date(Date.UTC(y, m - 1, d)).getUTCDay() }
}
const addDays = (iso: string, n: number) => {
  const { y, m, d } = parts(iso)
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
}
/** "25 Dec" */
export const dayMonth = (iso: string) => {
  const p = parts(iso)
  return `${p.d} ${MONTHS[p.m - 1]}`
}
export const weekday = (iso: string) => WEEKDAYS[parts(iso).wd]
/** "27–29 Dec" or "31 Dec – 2 Jan": the 2-night stay that starts on `arrive` */
export function stayLabel(arrive: string): string {
  const leave = addDays(arrive, GROUP.nights)
  const a = parts(arrive)
  const b = parts(leave)
  return a.m === b.m ? `${a.d}–${b.d} ${MONTHS[b.m - 1]}` : `${dayMonth(arrive)} – ${dayMonth(leave)}`
}

/** "25–27 Dec and 2–3 Jan" for a sorted list of ISO dates (consecutive days are joined). */
export function dateRanges(dates: string[]): string {
  const runs: [string, string][] = []
  for (const d of dates) {
    const last = runs[runs.length - 1]
    if (last && addDays(last[1], 1) === d) last[1] = d
    else runs.push([d, d])
  }
  const fmt = ([a, b]: [string, string]) => {
    if (a === b) return dayMonth(a)
    const pa = parts(a)
    const pb = parts(b)
    return pa.m === pb.m ? `${pa.d}–${pb.d} ${MONTHS[pb.m - 1]}` : `${dayMonth(a)} – ${dayMonth(b)}`
  }
  const out = runs.map(fmt)
  return out.length <= 1 ? (out[0] ?? '') : `${out.slice(0, -1).join(', ')} and ${out[out.length - 1]}`
}

export const windowFor = (c: Campsite, arrive: string): WindowStatus =>
  c.availability.two_night_windows.find((w) => w.arrive === arrive)?.status ?? 'unknown'

/** A free or on-request window on that arrival date */
export const openOn = (c: Campsite, arrive: string) => {
  const s = windowFor(c, arrive)
  return s === 'free' || s === 'on-request'
}

export type Tone = 'good' | 'plain' | 'muted'

/** One short line of availability text, e.g. "Free any 2 nights", "Free if you arrive 25–28 Dec", "Fully booked". */
export function availabilityLine(c: Campsite, arrive: string | null = null): { text: string; tone: Tone } {
  const a = c.availability
  if (arrive) {
    const s = windowFor(c, arrive)
    const stay = stayLabel(arrive)
    if (s === 'free') return { text: `Free ${stay}`, tone: 'good' }
    if (s === 'on-request') return { text: `On request ${stay}`, tone: 'plain' }
    if (s === 'full') return { text: `Full ${stay}`, tone: 'muted' }
    if (a.status === 'first-come') return { text: 'First come, first served', tone: 'plain' }
    return { text: `Not confirmed for ${stay}`, tone: 'muted' }
  }
  if (a.status === 'first-come') return { text: 'First come, first served', tone: 'plain' }
  if (a.status === 'full') return { text: 'Fully booked', tone: 'muted' }
  const free = a.two_night_windows.filter((w) => w.status === 'free').map((w) => w.arrive)
  if (free.length === ARRIVAL_DATES.length) return { text: 'Free any 2 nights', tone: 'good' }
  if (free.length) return { text: `Free if you arrive ${dateRanges(free)}`, tone: 'good' }
  const req = a.two_night_windows.filter((w) => w.status === 'on-request').map((w) => w.arrive)
  if (req.length) return { text: `On request if you arrive ${dateRanges(req)}`, tone: 'plain' }
  if (a.status === 'available') return { text: 'Free any 2 nights', tone: 'good' }
  return { text: 'Dates not confirmed yet', tone: 'muted' }
}

/** Fully booked for the whole trip period. */
export const isFull = (c: Campsite) => c.availability.status === 'full'

/**
 * Short label for the top-left of a card photo (like Airbnb's "Guest favourite" label), or null.
 * Only for campsites you cannot simply book. If an arrival date is chosen and that stay is open, no label.
 */
export function photoFlag(c: Campsite, arrive: string | null = null): string | null {
  if (arrive && openOn(c, arrive)) return null
  switch (c.availability.status) {
    case 'full':
      return 'Fully booked'
    case 'unknown':
      return 'Dates not confirmed'
    case 'first-come':
      return 'No bookings · first come'
    default:
      return null
  }
}

/** Heading + one line for the top of the booking card / bar, or null when the campsite can be booked. */
export function bookingNotice(c: Campsite): { title: string; text: string } | null {
  const a = c.availability
  if (a.status === 'full') return { title: 'Fully booked for your dates', text: 'No 2-night stay is free between 25\u00a0Dec and 5\u00a0Jan.' }
  if (a.status === 'unknown') return { title: 'Dates not confirmed', text: a.detail ?? 'Nobody has confirmed free dates yet. Ask the campground.' }
  if (a.status === 'first-come') return { title: 'First come, first served', text: a.detail ?? 'You cannot book. Arrive early to get a site.' }
  return null
}

/** Stable: fully booked campsites move to the end, the order inside each group stays the same. */
export const fullLast = (list: Campsite[]) => [...list.filter((c) => !isFull(c)), ...list.filter(isFull)]

/** Number of arrival dates with a free window */
export const freeCount = (c: Campsite) => c.availability.two_night_windows.filter((w) => w.status === 'free').length

export const OPERATORS = ['DOC', 'Private holiday park', 'Council', 'Other'] as const

export type AmenityKey = 'showers' | 'kitchen' | 'power' | 'toilets' | 'water' | 'laundry' | 'playground' | 'wifi' | 'bbq'
export const AMENITIES: { key: AmenityKey; label: string; re: RegExp }[] = [
  { key: 'showers', label: 'Showers', re: /shower/i },
  { key: 'kitchen', label: 'Kitchen', re: /kitchen/i },
  { key: 'power', label: 'Power', re: /power/i },
  { key: 'toilets', label: 'Flush toilets', re: /flush/i },
  { key: 'water', label: 'Drinking water', re: /drinking water|potable|tap water|water from tap/i },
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
  if (key === 'toilets') return c.amenities.some((s) => a.re.test(s) && !/non[\s-]?flush/i.test(s))
  return c.amenities.some((s) => a.re.test(s))
}

const hasTag = (c: Campsite, re: RegExp) => c.tags.some((t) => re.test(t))
export const isLake = (c: Campsite) => hasTag(c, /^lake/i)
export const isBeach = (c: Campsite) => hasTag(c, /beach|coast|harbour|sounds/i)
export const isForest = (c: Campsite) => hasTag(c, /forest|bush|trees/i)
export const isMountain = (c: Campsite) => hasTag(c, /mountain|alpine/i)

/** At most 3 short features for a card line: "Showers · Kitchen · Lake swimming" */
export function cardFeatures(c: Campsite): string[] {
  const out: string[] = []
  if (hasBoatHire(c)) out.push('Kayak hire')
  if (hasAmenity(c, 'showers')) out.push('Showers')
  if (hasAmenity(c, 'kitchen')) out.push('Kitchen')
  if (hasAmenity(c, 'playground')) out.push('Playground')
  if (isLake(c) && hasTag(c, /swim/i)) out.push('Lake swimming')
  else if (isBeach(c)) out.push('Beach')
  if (c.dogs_allowed === true) out.push('Dogs OK')
  return out.slice(0, 3)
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
  const p = [d.km != null ? `${Math.round(d.km)} km` : null, formatMinutes(d.minutes)].filter(Boolean)
  return p.length ? p.join(' · ') : null
}

/** "2 h 5 min drive" (card) */
export const driveShort = (c: Campsite) => {
  const m = formatMinutes(c.drive_from_christchurch?.minutes)
  return m ? `${m} drive` : null
}

/** "About 2 h 5 min from Christchurch" */
export const driveSentence = (c: Campsite) => {
  const m = formatMinutes(c.drive_from_christchurch?.minutes)
  const km = c.drive_from_christchurch?.km
  if (m) return `About ${m} from Christchurch${km != null ? ` (${Math.round(km)} km)` : ''}`
  if (km != null) return `About ${Math.round(km)} km from Christchurch`
  return null
}

export const perNight = (c: Campsite) =>
  c.cost?.per_night_for_group ?? (c.cost?.estimated_total_for_trip != null ? c.cost.estimated_total_for_trip / GROUP.nights : null)

/** "2 sites for your group of 11" */
export const sitesSentence = (c: Campsite) =>
  c.sites_needed != null ? `${c.sites_needed} site${c.sites_needed === 1 ? '' : 's'} for your group of ${GROUP.people}` : null
export const sitesShort = (c: Campsite) =>
  c.sites_needed != null ? `${c.sites_needed} site${c.sites_needed === 1 ? '' : 's'} needed` : null

export const ratingOf = (c: Campsite) => c.review_summary?.rating_out_of_5 ?? null
export const formatRating = (n: number) => n.toFixed(1)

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
  /** leave out campsites that are fully booked */
  hideFull: boolean
  /** arrival date (YYYY-MM-DD): only campsites with a free or on-request 2-night window from that day */
  arrive: string | null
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
  hideFull: false,
  arrive: null,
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
    f.amenities.length +
    (f.hideFull ? 1 : 0) +
    (f.arrive ? 1 : 0)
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
  if (f.hideFull && isFull(c)) return false
  if (f.arrive && !openOn(c, f.arrive)) return false
  return true
}

export type SortKey = 'drive' | 'cost' | 'availability' | 'rating' | 'name'
export const SORTS: { key: SortKey; label: string }[] = [
  { key: 'drive', label: 'Shortest drive' },
  { key: 'cost', label: 'Lowest price' },
  { key: 'availability', label: 'Most free dates' },
  { key: 'rating', label: 'Highest rated' },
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
      return STATUS_META[c.availability.status].rank * 100 - freeCount(c)
    case 'rating':
      return ratingOf(c) == null ? null : -(ratingOf(c) as number)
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
