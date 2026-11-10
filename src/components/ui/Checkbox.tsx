import { Check, Minus } from 'lucide-react'
import { cn } from '@/lib/cn'

/** Casilla accesible de 24px dentro de un área táctil de 44px */
export function Checkbox({
  checked,
  indeterminate,
  onChange,
  label,
  disabled,
  className,
}: {
  checked: boolean
  indeterminate?: boolean
  onChange: (v: boolean) => void
  label: string
  disabled?: boolean
  className?: string
}) {
  return (
    <label className={cn('relative grid h-11 w-11 shrink-0 cursor-pointer place-items-center', disabled && 'cursor-not-allowed opacity-40', className)}>
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        disabled={disabled}
        aria-label={label}
        aria-checked={indeterminate ? 'mixed' : checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span
        aria-hidden
        className={cn(
          'grid h-6 w-6 place-items-center rounded-md border-2 transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-accent/40',
          checked || indeterminate ? 'border-primary bg-primary text-primary-fg' : 'border-line bg-surface',
        )}
      >
        {indeterminate ? <Minus className="h-4 w-4" strokeWidth={3} /> : checked ? <Check className="h-4 w-4" strokeWidth={3} /> : null}
      </span>
    </label>
  )
}
