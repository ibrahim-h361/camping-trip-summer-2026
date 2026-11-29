import { Heart } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toggleSaved, useSaved } from '../lib/saved'

/** Heart toggle. `photo` sits on a photo (white outline, dark fill); `text` is the detail page's "Save" link. */
export function SaveButton({ id, name, variant = 'photo', className }: { id: string; name: string; variant?: 'photo' | 'text' | 'round'; className?: string }) {
  const saved = useSaved().has(id)
  const label = saved ? `Remove ${name} from saved` : `Save ${name}`
  const icon = (
    <Heart
      className={cn(
        'transition-transform duration-(--motion-duration-fast) ease-standard active:scale-90',
        variant === 'photo' ? 'size-6 stroke-on-photo' : 'size-4',
        saved ? 'fill-primary stroke-primary' : variant === 'photo' ? 'fill-shade' : 'fill-transparent',
      )}
      strokeWidth={2}
      aria-hidden
    />
  )
  const onClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    toggleSaved(id)
  }
  if (variant === 'text')
    return (
      <button type="button" onClick={onClick} aria-pressed={saved} aria-label={label} className={cn('inline-flex h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold underline underline-offset-4 hover:bg-muted', className)}>
        {icon}
        {saved ? 'Saved' : 'Save'}
      </button>
    )
  if (variant === 'round')
    return (
      <button type="button" onClick={onClick} aria-pressed={saved} aria-label={label} className={cn('flex size-11 items-center justify-center rounded-full bg-scrim text-foreground shadow-float', className)}>
        {icon}
      </button>
    )
  return (
    <button type="button" onClick={onClick} aria-pressed={saved} aria-label={label} className={cn('absolute top-1.5 right-1.5 z-10 flex size-11 items-center justify-center', className)}>
      {icon}
    </button>
  )
}
