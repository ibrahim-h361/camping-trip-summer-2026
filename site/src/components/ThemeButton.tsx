import { Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'

export function ThemeButton({ dark, onToggle, className }: { dark: boolean; onToggle: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
      className={cn('flex size-11 items-center justify-center rounded-full hover:bg-muted', className)}
    >
      {dark ? <Sun className="size-5" strokeWidth={1.75} /> : <Moon className="size-5" strokeWidth={1.75} />}
    </button>
  )
}
