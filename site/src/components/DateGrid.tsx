import { cn } from '@/lib/utils'
import { ARRIVAL_DATES, dayMonth, weekday } from '../lib/format'

interface Props {
  value: string | null
  onChange: (date: string | null) => void
  /** small line under each date, e.g. "12 free" or "Full" */
  note?: (date: string) => string | null
  /** dates shown struck through and not selectable */
  isUnavailable?: (date: string) => boolean
  label: string
}

/** Arrival dates 25 Dec ... 3 Jan as a small calendar-like grid of bordered boxes. Tap again to clear. */
export function DateGrid({ value, onChange, note, isUnavailable, label }: Props) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-5 gap-2">
      {ARRIVAL_DATES.map((d) => {
        const selected = d === value
        const off = isUnavailable?.(d) ?? false
        const n = note?.(d)
        return (
          <button
            key={d}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`${weekday(d)} ${dayMonth(d)}${off ? ', fully booked' : n ? `, ${n}` : ''}`}
            disabled={off && !selected}
            onClick={() => onChange(selected ? null : d)}
            className={cn(
              'flex min-h-16 flex-col items-center justify-center rounded-lg border px-1 py-2 text-center transition-colors duration-(--motion-duration-fast)',
              selected ? 'border-primary bg-accent text-accent-foreground ring-1 ring-primary' : 'hover:border-foreground',
              off && 'cursor-not-allowed border-dashed bg-muted text-muted-foreground hover:border-border',
            )}
          >
            <span className={cn('text-xs', selected ? '' : 'text-muted-foreground')}>{weekday(d)}</span>
            <span className={cn('text-sm font-semibold', off && 'font-normal line-through')}>{dayMonth(d)}</span>
            {n && <span className={cn('text-xs', selected ? '' : 'text-muted-foreground')}>{n}</span>}
          </button>
        )
      })}
    </div>
  )
}
