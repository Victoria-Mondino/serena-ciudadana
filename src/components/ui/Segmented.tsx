import { motion } from 'framer-motion'
import { useId } from 'react'
import { cn } from '@/lib/cn'

/** Control segmentado / pestañas. Usar para filtros y pestañas de tributos. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
  scrollable,
}: {
  options: { value: T; label: string; count?: number }[]
  value: T
  onChange: (v: T) => void
  label: string
  className?: string
  scrollable?: boolean
}) {
  const id = useId()
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        'flex gap-1 rounded-2xl bg-surface-2 p-1',
        scrollable && 'no-scrollbar -mx-4 overflow-x-auto rounded-none bg-transparent px-4 sm:mx-0 sm:rounded-2xl sm:bg-surface-2 sm:px-1',
        className,
      )}
    >
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'relative flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-semibold transition-colors',
              !scrollable && 'flex-1',
              active ? 'text-ink' : 'text-muted hover:text-ink',
              scrollable && !active && 'bg-surface-2 sm:bg-transparent',
            )}
          >
            {active && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 rounded-xl bg-surface shadow-card ring-1 ring-line"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative">{o.label}</span>
            {o.count != null && (
              <span className={cn('relative rounded-full px-1.5 text-2xs font-bold', active ? 'bg-primary-soft text-primary-ink' : 'bg-line/70 text-muted')}>
                {o.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
