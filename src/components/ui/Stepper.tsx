import { Check } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/cn'

interface StepperProps {
  steps: string[]
  /** Índice del paso actual (desde 0) */
  current: number
  onStepClick?: (index: number) => void
  className?: string
}

/** Barra de progreso por pasos. Los pasos ya completados se pueden tocar para volver. */
export function Stepper({ steps, current, onStepClick, className }: StepperProps) {
  const pct = steps.length > 1 ? (current / (steps.length - 1)) * 100 : 100
  return (
    <nav aria-label="Progreso" className={className}>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold text-ink">
          <span className="text-muted">
            Paso {current + 1} de {steps.length} ·{' '}
          </span>
          {steps[current]}
        </p>
        <p className="tabular text-xs font-semibold text-muted">{Math.round(pct)}%</p>
      </div>

      <div
        className="relative h-2 overflow-hidden rounded-full bg-surface-2"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={steps.length}
        aria-valuenow={current + 1}
        aria-valuetext={`Paso ${current + 1} de ${steps.length}: ${steps[current]}`}
      >
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-primary to-accent"
          initial={false}
          animate={{ width: `${Math.max(pct, 4)}%` }}
          transition={{ type: 'spring', stiffness: 200, damping: 30 }}
        />
      </div>

      <ol className="mt-4 hidden items-start justify-between gap-2 sm:flex">
        {steps.map((s, i) => {
          const done = i < current
          const active = i === current
          const clickable = done && !!onStepClick
          return (
            <li key={s} className="flex min-w-0 flex-1 flex-col items-center gap-1.5 text-center">
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onStepClick?.(i)}
                aria-current={active ? 'step' : undefined}
                aria-label={`${s}${done ? ' (completado)' : active ? ' (actual)' : ''}`}
                className={cn(
                  'grid h-8 w-8 place-items-center rounded-full text-xs font-bold transition-colors',
                  done && 'bg-primary text-primary-fg',
                  active && 'bg-primary-soft text-primary-ink ring-2 ring-primary',
                  !done && !active && 'bg-surface-2 text-subtle',
                  clickable && 'hover:ring-2 hover:ring-accent',
                )}
              >
                {done ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
              </button>
              <span className={cn('truncate text-xs font-medium', active ? 'text-ink' : 'text-muted')}>{s}</span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
