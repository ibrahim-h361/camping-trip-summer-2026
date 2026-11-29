import type { ReactNode } from 'react'
import type { AvailabilityStatus, Campsite } from '../types'
import { cn } from '@/lib/utils'
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { AMENITIES, type AmenityKey, type Filters, OPERATORS, STATUS_META, STATUS_ORDER, formatCost, formatMinutes, openOn } from '../lib/format'
import { DateGrid } from './DateGrid'

export interface FilterBounds {
  regions: { name: string; count: number }[]
  maxDrive: number // minutes, rounded up
  maxCost: number // NZD, rounded up
  costs: number[] // every known 2-night total, for the histogram
}

const OPERATOR_LABEL: Record<string, string> = {
  DOC: 'DOC campsite',
  'Private holiday park': 'Holiday park',
  Council: 'Council campground',
  Other: 'Other',
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="border-b py-8 first:pt-2 last:border-0">
      <h3 className="text-section font-semibold">{title}</h3>
      {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
      <div className="mt-5">{children}</div>
    </section>
  )
}

function CheckRow({ label, sub, checked, onChange }: { label: string; sub?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 py-1 text-base">
      <span>
        {label}
        {sub && <span className="block text-sm text-muted-foreground">{sub}</span>}
      </span>
      <Checkbox checked={checked} onCheckedChange={(v) => onChange(v === true)} />
    </label>
  )
}

function SwitchRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 py-1 text-base">
      {label}
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  )
}

const toggleIn = <T,>(list: T[], v: T, on: boolean) => (on ? [...list, v] : list.filter((x) => x !== v))

/** Simple histogram of 2-night prices; bars at or under the limit are highlighted. */
function Histogram({ costs, max, limit }: { costs: number[]; max: number; limit: number }) {
  const BINS = 20
  const bins = Array.from({ length: BINS }, () => 0)
  costs.forEach((v) => bins[Math.min(BINS - 1, Math.floor((v / max) * BINS))]++)
  const top = Math.max(1, ...bins)
  return (
    <div className="flex h-12 items-end gap-0.5 px-3" aria-hidden>
      {bins.map((n, i) => (
        <span
          key={i}
          className={cn('flex-1 rounded-t-sm', ((i + 0.5) / BINS) * max <= limit ? 'bg-foreground/70' : 'bg-border')}
          // data-driven height
          style={{ height: n ? `${(n / top) * 100}%` : '0' }}
        />
      ))}
    </div>
  )
}

interface PanelProps {
  filters: Filters
  bounds: FilterBounds
  campsites: Campsite[]
  onChange: (f: Filters) => void
}

export function FiltersPanel({ filters: f, bounds, campsites, onChange }: PanelProps) {
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => onChange({ ...f, [k]: v })
  const driveStep = 15
  const costStep = 20
  const costLimit = f.maxCost ?? bounds.maxCost

  return (
    <div>
      <Section title="Arrival date" hint="You stay 2 nights. Pick a day to see only the campsites with room for your group from that day.">
        <DateGrid
          label="Arrival date"
          value={f.arrive}
          onChange={(d) => set('arrive', d)}
          note={(d) => {
            const n = campsites.filter((c) => openOn(c, d)).length
            return `${n} open`
          }}
        />
      </Section>

      <Section title="Price for 2 nights" hint="The total for 8 adults and 3 children on tent sites.">
        <Histogram costs={bounds.costs} max={bounds.maxCost} limit={costLimit} />
        <Slider
          aria-label="Maximum price for 2 nights"
          min={100}
          max={bounds.maxCost}
          step={costStep}
          value={[costLimit]}
          onValueChange={(v) => {
            const n = Array.isArray(v) ? v[0] : v
            set('maxCost', n >= bounds.maxCost ? null : n)
          }}
        />
        <p className="mt-4 text-base">{f.maxCost == null ? 'Any price' : `Up to ${formatCost(f.maxCost)}`}</p>
        {f.maxCost != null && <p className="text-sm text-muted-foreground">Campsites without a price are hidden.</p>}
      </Section>

      <Section title="Drive from Christchurch">
        <Slider
          aria-label="Maximum drive time"
          min={driveStep * 2}
          max={bounds.maxDrive}
          step={driveStep}
          value={[f.maxDrive ?? bounds.maxDrive]}
          onValueChange={(v) => {
            const n = Array.isArray(v) ? v[0] : v
            set('maxDrive', n >= bounds.maxDrive ? null : n)
          }}
        />
        <p className="mt-4 text-base">{f.maxDrive == null ? 'Any distance' : `Up to ${formatMinutes(f.maxDrive)}`}</p>
      </Section>

      <Section title="Availability">
        {STATUS_ORDER.map((s) => (
          <CheckRow
            key={s}
            label={STATUS_META[s].label}
            checked={f.statuses.includes(s)}
            onChange={(on) => set('statuses', toggleIn<AvailabilityStatus>(f.statuses, s, on))}
          />
        ))}
        <div className="mt-3 border-t pt-3">
          <SwitchRow label="Hide fully booked" checked={f.hideFull} onChange={(v) => set('hideFull', v)} />
        </div>
      </Section>

      <Section title="Kids">
        <div role="radiogroup" aria-label="Kid-friendly" className="grid grid-cols-3 gap-2">
          {[
            { v: null, label: 'Any' },
            { v: 2, label: 'Good or better' },
            { v: 3, label: 'Great only' },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              role="radio"
              aria-checked={f.minKid === o.v}
              onClick={() => set('minKid', o.v)}
              className={cn(
                'min-h-12 rounded-lg border px-2 text-sm font-semibold transition-colors',
                f.minKid === o.v ? 'border-primary bg-accent text-accent-foreground ring-1 ring-primary' : 'hover:border-foreground',
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Type of place">
        {OPERATORS.map((o) => (
          <CheckRow key={o} label={OPERATOR_LABEL[o]} checked={f.operators.includes(o)} onChange={(on) => set('operators', toggleIn(f.operators, o, on))} />
        ))}
      </Section>

      <Section title="Amenities">
        <div className="grid gap-x-8 sm:grid-cols-2">
          {AMENITIES.map((a) => (
            <CheckRow
              key={a.key}
              label={a.label}
              checked={f.amenities.includes(a.key)}
              onChange={(on) => set('amenities', toggleIn<AmenityKey>(f.amenities, a.key, on))}
            />
          ))}
        </div>
      </Section>

      <Section title="Things to do">
        <SwitchRow label="Water activities" checked={f.water} onChange={(v) => set('water', v)} />
        <SwitchRow label="Kayak or boat hire" checked={f.boatHire} onChange={(v) => set('boatHire', v)} />
        <SwitchRow label="Walks and hikes" checked={f.hikes} onChange={(v) => set('hikes', v)} />
        <SwitchRow label="Dogs allowed" checked={f.dogs} onChange={(v) => set('dogs', v)} />
      </Section>

      <Section title="Region">
        <div className="grid gap-x-8 sm:grid-cols-2">
          {bounds.regions.map((r) => (
            <CheckRow
              key={r.name}
              label={r.name}
              sub={`${r.count} campsite${r.count === 1 ? '' : 's'}`}
              checked={f.regions.includes(r.name)}
              onChange={(on) => set('regions', toggleIn(f.regions, r.name, on))}
            />
          ))}
        </div>
      </Section>
    </div>
  )
}

interface DialogProps extends PanelProps {
  open: boolean
  onOpenChange: (o: boolean) => void
  /** phones get a bottom sheet, wider screens a centred dialog */
  sheet: boolean
  onClear: () => void
  activeCount: number
  resultCount: number
}

export function FiltersDialog({ open, onOpenChange, sheet, onClear, activeCount, resultCount, ...panel }: DialogProps) {
  const body = (
    <>
      <div className="relative flex h-16 shrink-0 items-center justify-center border-b px-14">
        {sheet ? <SheetTitle className="text-base font-bold">Filters</SheetTitle> : <DialogTitle className="text-base font-bold">Filters</DialogTitle>}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6">
        <FiltersPanel {...panel} />
      </div>
      <div className="flex shrink-0 items-center justify-between gap-4 border-t px-6 pt-4 pb-safe">
        <button type="button" onClick={onClear} disabled={activeCount === 0} className="h-12 rounded-lg px-2 text-base font-semibold underline underline-offset-4 disabled:text-muted-foreground disabled:no-underline">
          Clear all
        </button>
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          className="h-12 rounded-lg bg-primary px-6 text-base font-semibold text-primary-foreground hover:bg-primary/90"
        >
          {resultCount === 0 ? 'No campsites match' : `Show ${resultCount} campsite${resultCount === 1 ? '' : 's'}`}
        </button>
      </div>
    </>
  )
  // the shadcn close button moves to the top-left, as a 44px round target
  const closeCls = '[&>[data-slot$=close]]:top-2.5 [&>[data-slot$=close]]:right-auto [&>[data-slot$=close]]:left-3 [&>[data-slot$=close]]:size-11 [&>[data-slot$=close]]:rounded-full'
  if (sheet)
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="bottom" className={cn('gap-0 rounded-t-2xl border-0 p-0 data-[side=bottom]:h-[92dvh]', closeCls)}>
          {body}
        </SheetContent>
      </Sheet>
    )
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn('flex h-[min(90dvh,880px)] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-[780px]', closeCls)}>
        {body}
      </DialogContent>
    </Dialog>
  )
}
