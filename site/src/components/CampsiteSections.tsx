import { useState, type ComponentType, type ReactNode } from 'react'
import {
  Anchor,
  Baby,
  Bike,
  CalendarX,
  Car,
  Check,
  Coffee,
  CookingPot,
  Dog,
  Droplet,
  Flame,
  Grid2x2,
  Mountain,
  Plug,
  Recycle,
  Sailboat,
  Shell,
  ShowerHead,
  Star,
  Store,
  Tent,
  Toilet,
  TreePine,
  Truck,
  Tv,
  Umbrella,
  Utensils,
  WashingMachine,
  Waves,
  Wifi,
  type LucideProps,
} from 'lucide-react'
import type { Campsite } from '../types'
import { cn } from '@/lib/utils'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import {
  availabilityLine,
  bookingNotice,
  driveSentence,
  formatCost,
  formatDate,
  formatRating,
  hasBoatHire,
  isBeach,
  isForest,
  isLake,
  isFull,
  isMountain,
  isSafeUrl,
  perNight,
  ratingOf,
  tripCost,
  windowFor,
} from '../lib/format'
import { SafeImage } from './SafeImage'
import { DateGrid } from './DateGrid'
import { toneClass } from './CampCard'

type Icon = ComponentType<LucideProps>

// Building blocks of the campsite detail page. Each one hides itself (or says so in words) when data is missing.

export function Section({ title, children, className, id }: { title?: string; children: ReactNode; className?: string; id?: string }) {
  return (
    <section className={cn('border-b py-8 last:border-0 md:py-10', className)} aria-labelledby={title ? id : undefined}>
      {title && (
        <h2 id={id} className="mb-6 text-section font-semibold">
          {title}
        </h2>
      )}
      {children}
    </section>
  )
}

function ExtLink({ href, children, className }: { href: string | null; children: ReactNode; className?: string }) {
  if (!isSafeUrl(href)) return <span className={className}>{children}</span>
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn('underline underline-offset-4', className)}>
      {children}
    </a>
  )
}

function hostname(u: string) {
  try {
    const url = new URL(u)
    return url.hostname.replace(/^www\./, '')
  } catch {
    return u
  }
}

const join = (xs: (string | null | undefined | false)[]) => xs.filter(Boolean).join(' · ')

// ---------- photos ----------

/** Desktop photo grid: 1 big + up to 4 small, adapting to how many photos exist. */
export function PhotoGrid({ c, onOpenPhoto }: { c: Campsite; onOpenPhoto: (c: Campsite, index: number) => void }) {
  const shown = c.photos.slice(0, 5)
  const n = shown.length
  if (n === 0) return <SafeImage src={null} alt={c.name} className="h-[clamp(280px,40vw,480px)] w-full rounded-xl" placeholderLabel="No photos yet" />
  const layout = n === 1 ? 'grid-cols-1' : n === 2 ? 'grid-cols-2' : 'grid-cols-4 grid-rows-2'
  const cell = (i: number) => {
    if (n <= 2) return ''
    if (i === 0) return 'col-span-2 row-span-2'
    if (n === 3) return 'col-span-2'
    if (n === 4 && i === 3) return 'col-span-2'
    return ''
  }
  return (
    <div className={cn('relative grid h-[clamp(280px,40vw,480px)] w-full gap-2 overflow-hidden rounded-xl', layout)}>
      {shown.map((p, i) => (
        <button
          key={p.url + i}
          type="button"
          onClick={() => onOpenPhoto(c, i)}
          className={cn('group/ph relative min-h-0 overflow-hidden', cell(i))}
          aria-label={`Open photo ${i + 1} of ${c.photos.length}`}
        >
          <SafeImage
            src={p.url}
            alt={`${c.name}, photo ${i + 1}`}
            className="size-full transition-[filter] duration-(--motion-duration-fast) group-hover/ph:brightness-90"
            loading={i === 0 ? 'eager' : 'lazy'}
            fetchPriority={i === 0 ? 'high' : undefined}
            sizes={i === 0 ? '(max-width: 1120px) 50vw, 560px' : '280px'}
          />
        </button>
      ))}
      <button
        type="button"
        onClick={() => onOpenPhoto(c, 0)}
        className="absolute right-6 bottom-6 flex h-11 items-center gap-2 rounded-lg border border-foreground bg-background px-4 text-sm font-semibold hover:bg-muted"
      >
        <Grid2x2 className="size-4" />
        Show all photos
      </button>
    </div>
  )
}

// ---------- title + summary ----------

export function RatingLine({ c, className }: { c: Campsite; className?: string }) {
  const r = ratingOf(c)
  return (
    <p className={cn('flex flex-wrap items-center gap-x-1 text-body', className)}>
      {r != null && (
        <>
          <Star className="size-3.5 fill-foreground" strokeWidth={0} aria-hidden />
          <span className="font-semibold">{formatRating(r)}</span>
          <span aria-hidden>·</span>
        </>
      )}
      <span className="font-semibold underline underline-offset-4">{c.region ?? 'South Island'}</span>
    </p>
  )
}

export function Summary({ c }: { c: Campsite }) {
  const kind = c.type ?? 'Campsite'
  const tents = c.site_types.some((s) => /tent|non-?powered/i.test(s)) ? 'Tent sites' : c.site_types[0]
  return (
    <Section className="pt-6 md:pt-8 lg:pt-0">
      <h2 className="text-section font-semibold">{c.region ? `${kind} in ${c.region}` : kind}</h2>
      <p className="mt-1 text-body text-muted-foreground">
        {join([
          c.sites_needed != null && `${c.sites_needed} site${c.sites_needed === 1 ? '' : 's'} for your group of 11`,
          tents,
          c.max_people_per_site != null && `up to ${c.max_people_per_site} people a site`,
        ])}
      </p>
    </Section>
  )
}

// ---------- highlights ----------

function Row({ icon: I, title, sub }: { icon: Icon; title: string; sub?: string | null }) {
  return (
    <li className="flex gap-6">
      <I className="mt-0.5 size-6 shrink-0" strokeWidth={1.5} aria-hidden />
      <div>
        <p className="font-semibold">{title}</p>
        {sub && <p className="text-body text-muted-foreground">{sub}</p>}
      </div>
    </li>
  )
}

export function Highlights({ c }: { c: Campsite }) {
  const rows: { icon: Icon; title: string; sub?: string | null }[] = []
  const kid = c.kid_friendly?.rating
  if (kid === 'great' || kid === 'good') rows.push({ icon: Baby, title: kid === 'great' ? 'Great for kids' : 'Good for kids', sub: c.kid_friendly?.why })
  if (hasBoatHire(c)) {
    const w = c.water_activities.find((x) => /kayak|canoe|boat|paddle|hire/i.test(`${x.activity} ${x.details ?? ''}`))
    rows.push({ icon: Sailboat, title: 'Kayaks and boats', sub: w ? join([w.activity, w.where]) : null })
  }
  if (isLake(c)) rows.push({ icon: Waves, title: 'By a lake', sub: c.water_activities.find((w) => /swim/i.test(w.activity))?.where ?? null })
  else if (isBeach(c)) rows.push({ icon: Shell, title: 'Near the beach or coast', sub: null })
  else if (isForest(c)) rows.push({ icon: TreePine, title: 'In the forest', sub: null })
  else if (isMountain(c)) rows.push({ icon: Mountain, title: 'In the mountains', sub: null })
  const drive = driveSentence(c)
  if (drive) rows.push({ icon: Car, title: drive, sub: 'By car, leaving from Christchurch' })
  if (c.dogs_allowed === true) rows.push({ icon: Dog, title: 'Dogs allowed', sub: null })
  if (c.availability.status === 'first-come') rows.push({ icon: CalendarX, title: 'No bookings', sub: 'First come, first served. Arrive early.' })
  if (!rows.length) return null
  return (
    <Section>
      <ul className="flex flex-col gap-6">
        {rows.slice(0, 5).map((r) => (
          <Row key={r.title} {...r} />
        ))}
      </ul>
    </Section>
  )
}

// ---------- availability + booking ----------

const WINDOW_NOTE = { free: 'Free', 'on-request': 'Ask', full: 'Full', unknown: '' } as const

export function ArrivalPicker({ c, arrive, onArrive }: { c: Campsite; arrive: string | null; onArrive: (d: string | null) => void }) {
  const hasWindows = c.availability.two_night_windows.length > 0
  return (
    <DateGrid
      label="Arrival date"
      value={arrive}
      onChange={onArrive}
      note={hasWindows ? (d) => WINDOW_NOTE[windowFor(c, d)] || null : undefined}
      isUnavailable={(d) => windowFor(c, d) === 'full'}
    />
  )
}

export function AvailabilitySection({ c, arrive, onArrive }: { c: Campsite; arrive: string | null; onArrive: (d: string | null) => void }) {
  const line = availabilityLine(c, arrive)
  return (
    <Section title="Your 2 nights" id="sec-dates">
      <p className={cn('text-body font-semibold', toneClass[line.tone])}>{line.text}</p>
      {c.availability.detail && <p className="mt-2 text-body text-muted-foreground">{c.availability.detail}</p>}
      <div className="mt-6 lg:hidden">
        <p className="mb-3 text-sm font-semibold">Choose an arrival day</p>
        <ArrivalPicker c={c} arrive={arrive} onArrive={onArrive} />
      </div>
    </Section>
  )
}

/** Plain-text notice at the top of the booking card: "Fully booked for your dates" + one line. */
function BookingNotice({ c }: { c: Campsite }) {
  const n = bookingNotice(c)
  if (!n) return null
  return (
    <div className="mb-6 border-b pb-6">
      <h2 className="text-section font-semibold">{n.title}</h2>
      <p className="mt-1 text-body text-muted-foreground">{n.text}</p>
    </div>
  )
}

function BookLink({ c, className, short = false }: { c: Campsite; className?: string; short?: boolean }) {
  const full = isFull(c)
  if (!isSafeUrl(c.booking?.url))
    return (
      <span className={cn('flex h-12 items-center justify-center rounded-lg bg-muted px-6 text-base font-semibold text-muted-foreground', className)}>
        {c.availability.status === 'first-come' ? 'No bookings' : 'Booking link not known'}
      </span>
    )
  return (
    <a
      href={c.booking!.url!}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'flex h-12 items-center justify-center rounded-lg px-6 text-base font-semibold whitespace-nowrap transition-colors duration-(--motion-duration-fast)',
        // fully booked: the secondary (outlined) style, so booking does not look like the next step
        full ? 'border border-foreground bg-background text-foreground hover:bg-muted' : 'bg-primary text-primary-foreground hover:bg-primary/90',
        className,
      )}
    >
      {full ? (short ? 'Booking site' : 'Check the booking site') : short ? 'Check & book' : 'Check availability & book'}
    </a>
  )
}

function Price({ c, big = false }: { c: Campsite; big?: boolean }) {
  const total = formatCost(tripCost(c), c.cost?.currency)
  const night = formatCost(perNight(c), c.cost?.currency)
  if (!total) return <p className={cn('font-semibold', big && 'text-section')}>Price on request</p>
  return (
    <div>
      <p>
        <span className={cn('font-semibold', big ? 'text-section' : 'text-base')}>{total} total</span>
        <span className="text-muted-foreground"> · 2 nights</span>
      </p>
      {night && <p className="text-sm text-muted-foreground">{night} a night for your group of 11</p>}
    </div>
  )
}

/** Desktop: the sticky booking card in the right column. */
export function BookingCard({ c, arrive, onArrive }: { c: Campsite; arrive: string | null; onArrive: (d: string | null) => void }) {
  const line = availabilityLine(c, arrive)
  const site = isSafeUrl(c.website) && c.website !== c.booking?.url ? c.website : null
  return (
    <div className="rounded-xl border p-6 shadow-card">
      <BookingNotice c={c} />
      <Price c={c} big />
      <p className="mt-6 mb-3 text-sm font-semibold">Arrival day</p>
      <ArrivalPicker c={c} arrive={arrive} onArrive={onArrive} />
      {/* the notice at the top already says "Fully booked" */}
      {!isFull(c) && <p className={cn('mt-4 text-sm', toneClass[line.tone])}>{line.text}</p>}
      <BookLink c={c} className="mt-4 w-full" />
      {site && (
        <a href={site} target="_blank" rel="noopener noreferrer" className="mt-3 flex h-11 items-center justify-center text-sm font-semibold underline underline-offset-4">
          Visit the website
        </a>
      )}
      <p className="mt-3 text-center text-sm text-muted-foreground">
        You book with {c.operator === 'DOC' ? 'DOC' : 'the campground'}.{' '}
        {c.availability.checked_at ? `Dates checked ${formatDate(c.availability.checked_at)}.` : ''}
      </p>
    </div>
  )
}

/** Phones and tablets: the booking bar at the bottom of the screen. */
export function BookingBar({ c, arrive }: { c: Campsite; arrive: string | null }) {
  const total = formatCost(tripCost(c), c.cost?.currency)
  const line = availabilityLine(c, arrive)
  const notice = bookingNotice(c)
  const price = total ? (
    <>
      <span className="font-semibold">{total} total</span> <span className="text-muted-foreground">· 2 nights</span>
    </>
  ) : (
    <span className="font-semibold">Price on request</span>
  )
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background pt-3 pb-safe lg:hidden">
      <div className="mx-auto flex max-w-[var(--detail-max)] items-center justify-between gap-4 px-6">
        <button
          type="button"
          className="flex min-h-11 min-w-0 flex-col justify-center text-left"
          onClick={() => document.getElementById('sec-dates')?.scrollIntoView({ block: 'start', behavior: 'smooth' })}
        >
          {notice ? (
            <>
              <span className="block max-w-full text-body font-semibold">{notice.title}</span>
              {/* full: the reason; otherwise the price (the long detail text is in "Your 2 nights") */}
              <span className="block max-w-full truncate text-sm text-muted-foreground underline underline-offset-4">
                {isFull(c) ? notice.text : price}
              </span>
            </>
          ) : (
            <>
              <span className="block max-w-full truncate text-base">{price}</span>
              <span className={cn('block max-w-full truncate text-sm underline underline-offset-4', toneClass[line.tone])}>{line.text}</span>
            </>
          )}
        </button>
        <BookLink c={c} short className="shrink-0 px-4" />
      </div>
    </div>
  )
}

// ---------- what this place offers ----------

const AMENITY_ICONS: [RegExp, Icon][] = [
  [/shower/i, ShowerHead],
  [/kitchen|cook|oven/i, CookingPot],
  [/toilet/i, Toilet],
  [/water|tap/i, Droplet],
  [/laundry/i, WashingMachine],
  [/wi-?fi/i, Wifi],
  [/bbq|barbecue|fire/i, Flame],
  [/playground|jumping|kids/i, Baby],
  [/bike|pump track|cycle/i, Bike],
  [/power|electric/i, Plug],
  [/dump/i, Truck],
  [/recycl|rubbish/i, Recycle],
  [/jetty|boat|ramp|launch/i, Anchor],
  [/shop|store/i, Store],
  [/cafe|coffee/i, Coffee],
  [/tv|lounge/i, Tv],
  [/picnic|table/i, Utensils],
  [/shelter/i, Umbrella],
  [/tent|site/i, Tent],
]
const amenityIcon = (a: string): Icon => (/non[\s-]?power/i.test(a) ? Tent : (AMENITY_ICONS.find(([re]) => re.test(a))?.[1] ?? Check))

function AmenityList({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
      {items.map((a) => {
        const I = amenityIcon(a)
        return (
          <li key={a} className="flex items-center gap-4 text-body">
            <I className="size-6 shrink-0" strokeWidth={1.5} aria-hidden />
            {a}
          </li>
        )
      })}
    </ul>
  )
}

export function OffersSection({ c }: { c: Campsite }) {
  const [all, setAll] = useState(false)
  const items = [...new Set([...c.amenities, ...c.site_types])]
  if (!items.length)
    return (
      <Section title="What this place offers" id="sec-offers">
        <p className="text-muted-foreground">The campground does not list its facilities.</p>
      </Section>
    )
  const MAX = 10
  return (
    <Section title="What this place offers" id="sec-offers">
      <AmenityList items={items.slice(0, MAX)} />
      {items.length > MAX && (
        <>
          <button type="button" onClick={() => setAll(true)} className="mt-8 h-12 rounded-lg border border-foreground px-6 font-semibold hover:bg-muted">
            Show all {items.length} amenities
          </button>
          <Dialog open={all} onOpenChange={setAll}>
            <DialogContent className="max-h-[85dvh] gap-6 overflow-y-auto rounded-2xl p-6 sm:max-w-xl">
              <DialogTitle className="text-section font-semibold">What this place offers</DialogTitle>
              <AmenityList items={items} />
            </DialogContent>
          </Dialog>
        </>
      )}
    </Section>
  )
}

// ---------- things to do ----------

export function HikesSection({ c }: { c: Campsite }) {
  if (!c.hikes.length) return null
  return (
    <Section title="Walks and hikes" id="sec-hikes">
      <ul className="flex flex-col gap-5">
        {c.hikes.map((h, i) => (
          <li key={h.name + i}>
            <ExtLink href={h.url} className="font-semibold">
              {h.name}
            </ExtLink>
            <p className="text-body text-muted-foreground">
              {join([
                h.length,
                h.difficulty,
                h.distance_km_from_camp != null && (h.distance_km_from_camp === 0 ? 'Starts at the camp' : `${h.distance_km_from_camp} km from camp`),
                h.kid_friendly === true ? 'Good for kids' : h.kid_friendly === false ? 'Not for young kids' : null,
              ])}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  )
}

export function WaterSection({ c }: { c: Campsite }) {
  if (!c.water_activities.length) return null
  return (
    <Section title="On the water" id="sec-water">
      <ul className="flex flex-col gap-5">
        {c.water_activities.map((w, i) => (
          <li key={w.activity + i}>
            <ExtLink href={w.url} className="font-semibold">
              {w.activity}
            </ExtLink>
            {(w.where || w.details) && <p className="text-body text-muted-foreground">{join([w.where, w.details])}</p>}
          </li>
        ))}
      </ul>
    </Section>
  )
}

export function AttractionsSection({ c }: { c: Campsite }) {
  if (!c.attractions.length) return null
  return (
    <Section title="Nearby" id="sec-nearby">
      <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {c.attractions.map((a, i) => (
          <li key={a.name + i}>
            <p className="font-semibold">{a.name}</p>
            <p className="text-body text-muted-foreground">{join([a.distance_km != null && (a.distance_km === 0 ? "At the campsite" : `${a.distance_km} km away`), a.note])}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}

// ---------- reviews ----------

export function ReviewsSection({ c }: { c: Campsite }) {
  const r = c.review_summary
  if (!r || (!r.pros.length && !r.cons.length && r.rating_out_of_5 == null)) return null
  const n = r.rating_out_of_5
  return (
    <Section id="sec-reviews">
      <div className="mb-8 flex items-end gap-4">
        {n != null && (
          <p className="flex items-center gap-2 text-display font-bold">
            <Star className="size-7 fill-foreground" strokeWidth={0} aria-hidden />
            {formatRating(n)}
          </p>
        )}
        <div>
          <h2 id="sec-reviews" className="text-section font-semibold">
            Reviews
          </h2>
          {r.rating && <p className="text-sm text-muted-foreground">{r.rating}</p>}
        </div>
      </div>
      <div className="grid gap-8 sm:grid-cols-2">
        {r.pros.length > 0 && (
          <div>
            <h3 className="mb-3 font-semibold">What people like</h3>
            <ul className="flex flex-col gap-2 text-body">
              {r.pros.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        )}
        {r.cons.length > 0 && (
          <div>
            <h3 className="mb-3 font-semibold">What to watch for</h3>
            <ul className="flex flex-col gap-2 text-body">
              {r.cons.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Section>
  )
}

// ---------- things to know ----------

function Know({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 font-semibold">{title}</h3>
      <div className="flex flex-col gap-2 text-body text-muted-foreground">{children}</div>
    </div>
  )
}

export function ThingsToKnow({ c }: { c: Campsite }) {
  const b = c.booking
  const cost = c.cost
  return (
    <Section title="Things to know" id="sec-know">
      <div className="grid gap-8 md:grid-cols-3">
        <Know title="Booking">
          {b?.method && <p>{b.method}</p>}
          {b?.phone && (
            <p>
              <a href={`tel:${b.phone.replace(/\s+/g, '')}`} className="underline underline-offset-4">
                {b.phone}
              </a>
            </p>
          )}
          {b?.email && (
            <p className="break-all">
              <a href={`mailto:${b.email}`} className="underline underline-offset-4">
                {b.email}
              </a>
            </p>
          )}
          {c.availability.how_checked && <p>How the dates were checked: {c.availability.how_checked}</p>}
          {!b?.method && !b?.phone && !b?.email && !c.availability.how_checked && <p>Ask the campground how to book.</p>}
        </Know>
        <Know title="Price">
          {cost?.tent_site_per_night && <p>{cost.tent_site_per_night}</p>}
          {cost?.estimate_basis && <p>{cost.estimate_basis}</p>}
          {cost?.notes && <p>{cost.notes}</p>}
          {!cost?.tent_site_per_night && !cost?.estimate_basis && <p>Price on request.</p>}
        </Know>
        <Know title="Good to know">
          {c.review_summary?.considerations && <p>{c.review_summary.considerations}</p>}
          <p>{c.dogs_allowed === true ? 'Dogs are allowed.' : c.dogs_allowed === false ? 'No dogs.' : 'Ask about dogs.'}</p>
          {c.kid_friendly?.rating === 'not ideal' && c.kid_friendly.why && <p>{c.kid_friendly.why}</p>}
        </Know>
      </div>
      {c.sources.length > 0 && (
        <div className="mt-8">
          <h3 className="mb-3 font-semibold">Sources</h3>
          <ul className="flex flex-col gap-1 text-body">
            {c.sources.map((s, i) => (
              <li key={s + i} className="break-words">
                {isSafeUrl(s) ? (
                  <a href={s} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                    {hostname(s)}
                  </a>
                ) : (
                  s
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  )
}
