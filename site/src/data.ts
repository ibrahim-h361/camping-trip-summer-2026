import type { Campsite, AvailabilityStatus, KidRating, Photo, Hike, Attraction, WaterActivity, TwoNightWindow, WindowStatus } from './types'
import sample from '../fixtures/sample.json'

// Real research data: one JSON array per region in data/campsites/*.json.
// Loaded at build time. If no files exist yet, the sample fixture is used instead.
const files = import.meta.glob('../../data/campsites/*.json', { eager: true, import: 'default' }) as Record<string, unknown>

type Raw = Record<string, unknown>

const isObj = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v)
const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() !== '' ? v.trim() : null)
const num = (v: unknown): number | null => {
  if (typeof v === 'number' && Number.isFinite(v)) return v
  if (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v))) return Number(v)
  return null
}
const bool = (v: unknown): boolean | null => (typeof v === 'boolean' ? v : null)
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
const strArr = (v: unknown): string[] => arr(v).map(str).filter((s): s is string => s !== null)

const WINDOW_STATUSES: WindowStatus[] = ['free', 'on-request', 'full', 'unknown']
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

const STATUSES: AvailabilityStatus[] = ['available', 'partial', 'full', 'first-come', 'unknown']
const KID: KidRating[] = ['great', 'good', 'ok', 'not ideal']

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function normalise(r: Raw, index: number): Campsite | null {
  const name = str(r.name)
  if (!name) return null
  const drive = isObj(r.drive_from_christchurch) ? r.drive_from_christchurch : null
  const booking = isObj(r.booking) ? r.booking : null
  const cost = isObj(r.cost) ? r.cost : null
  const av = isObj(r.availability) ? r.availability : {}
  const kid = isObj(r.kid_friendly) ? r.kid_friendly : null
  const rev = isObj(r.review_summary) ? r.review_summary : null
  const statusRaw = str(av.status)?.toLowerCase() as AvailabilityStatus | undefined
  const kidRaw = str(kid?.rating)?.toLowerCase() as KidRating | undefined
  const lat = num(r.lat)
  const lng = num(r.lng)
  const validCoords = lat !== null && lng !== null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180

  return {
    id: str(r.id) ?? `${slug(name)}-${index}`,
    name,
    region: str(r.region),
    operator: str(r.operator),
    type: str(r.type),
    lat: validCoords ? lat : null,
    lng: validCoords ? lng : null,
    drive_from_christchurch: drive ? { km: num(drive.km), minutes: num(drive.minutes), source: str(drive.source) } : null,
    booking: booking
      ? { url: str(booking.url), method: str(booking.method), phone: str(booking.phone), email: str(booking.email) }
      : null,
    website: str(r.website),
    cost: cost
      ? {
          currency: str(cost.currency),
          tent_site_per_night: str(cost.tent_site_per_night),
          per_night_for_group: num(cost.per_night_for_group),
          estimated_total_for_trip: num(cost.estimated_total_for_trip),
          estimate_basis: str(cost.estimate_basis),
          notes: str(cost.notes),
        }
      : null,
    availability: {
      status: statusRaw && STATUSES.includes(statusRaw) ? statusRaw : 'unknown',
      detail: str(av.detail),
      checked_at: str(av.checked_at),
      how_checked: str(av.how_checked),
      two_night_windows: arr(av.two_night_windows)
        .filter(isObj)
        .map((w): TwoNightWindow | null => {
          const arrive = str(w.arrive)
          if (!arrive || !ISO_DATE.test(arrive)) return null
          const st = str(w.status)?.toLowerCase() as WindowStatus | undefined
          return { arrive, leave: str(w.leave), status: st && WINDOW_STATUSES.includes(st) ? st : 'unknown' }
        })
        .filter((w): w is TwoNightWindow => w !== null),
    },
    site_types: strArr(r.site_types),
    max_people_per_site: num(r.max_people_per_site),
    sites_needed: (() => {
      const n = num(r.sites_needed)
      return n != null && n >= 1 ? Math.round(n) : null
    })(),
    amenities: strArr(r.amenities),
    dogs_allowed: bool(r.dogs_allowed),
    kid_friendly: kid ? { rating: kidRaw && KID.includes(kidRaw) ? kidRaw : null, why: str(kid.why) } : null,
    attractions: arr(r.attractions)
      .filter(isObj)
      .map((a): Attraction | null => {
        const n = str(a.name)
        return n ? { name: n, distance_km: num(a.distance_km), note: str(a.note) } : null
      })
      .filter((a): a is Attraction => a !== null),
    hikes: arr(r.hikes)
      .filter(isObj)
      .map((h): Hike | null => {
        const n = str(h.name)
        return n
          ? {
              name: n,
              distance_km_from_camp: num(h.distance_km_from_camp),
              length: str(h.length),
              difficulty: str(h.difficulty),
              kid_friendly: bool(h.kid_friendly),
              url: str(h.url),
            }
          : null
      })
      .filter((h): h is Hike => h !== null),
    water_activities: arr(r.water_activities)
      .filter(isObj)
      .map((w): WaterActivity | null => {
        const a = str(w.activity)
        return a ? { activity: a, where: str(w.where), details: str(w.details), url: str(w.url) } : null
      })
      .filter((w): w is WaterActivity => w !== null),
    photos: arr(r.photos)
      .map((p): Photo | null => {
        if (typeof p === 'string') return str(p) ? { url: p, credit: null, source_page: null } : null
        if (!isObj(p)) return null
        const url = str(p.url)
        return url ? { url, credit: str(p.credit), source_page: str(p.source_page) } : null
      })
      .filter((p): p is Photo => p !== null),
    review_summary: rev
      ? { rating: str(rev.rating), rating_out_of_5: (() => { const n = num(rev.rating_out_of_5); return n != null && n >= 0 && n <= 5 ? n : null })(), pros: strArr(rev.pros), cons: strArr(rev.cons), considerations: str(rev.considerations) }
      : null,
    sources: strArr(r.sources),
    tags: strArr(r.tags),
  }
}

function load(): { campsites: Campsite[]; usingSample: boolean } {
  const realRecords = Object.keys(files)
    .sort()
    .flatMap((k) => arr(files[k]))
  const usingSample = realRecords.length === 0
  const raw = usingSample ? arr(sample) : realRecords
  const seen = new Set<string>()
  const campsites: Campsite[] = []
  raw.forEach((r, i) => {
    if (!isObj(r)) return
    const c = normalise(r, i)
    if (!c) return
    // ids must be unique for React keys and map markers
    let id = c.id
    let n = 2
    while (seen.has(id)) id = `${c.id}-${n++}`
    seen.add(id)
    campsites.push({ ...c, id })
  })
  return { campsites, usingSample }
}

export const { campsites, usingSample } = load()
