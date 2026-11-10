import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg'
  interactive?: boolean
}

const paddings = { none: '', sm: 'p-4', md: 'p-5', lg: 'p-6 sm:p-7' }

export function Card({ padding = 'md', interactive, className, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-3xl border border-line/80 bg-surface shadow-card',
        interactive && 'transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lift',
        paddings[padding],
        className,
      )}
      {...rest}
    />
  )
}

export function CardHeader({
  title,
  subtitle,
  icon,
  action,
  className,
}: {
  title: ReactNode
  subtitle?: ReactNode
  icon?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('mb-4 flex items-start gap-3', className)}>
      {icon && <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary-ink">{icon}</div>}
      <div className="min-w-0 flex-1">
        <h3 className="text-base font-bold leading-tight text-ink">{title}</h3>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
