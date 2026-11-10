import type { ReactNode } from 'react'
import { RefreshCw, WifiOff } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button } from './Button'

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  compact,
}: {
  icon: ReactNode
  title: string
  description?: ReactNode
  action?: ReactNode
  className?: string
  compact?: boolean
}) {
  return (
    <div className={cn('flex flex-col items-center text-center', compact ? 'px-4 py-8' : 'px-6 py-14', className)}>
      <div className="relative mb-5">
        <div className="absolute inset-0 -m-3 rounded-full bg-primary-soft/70 blur-xl" aria-hidden />
        <div className="relative grid h-16 w-16 place-items-center rounded-3xl border border-line bg-surface text-primary-ink shadow-card">
          {icon}
        </div>
      </div>
      <h3 className="text-balance text-lg font-bold text-ink">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-balance text-sm text-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function ErrorState({
  title = 'No pudimos cargar esta información',
  description = 'Revisá tu conexión e intentá de nuevo en unos segundos.',
  onRetry,
  className,
  compact,
}: {
  title?: string
  description?: ReactNode
  onRetry?: () => void
  className?: string
  compact?: boolean
}) {
  return (
    <EmptyState
      compact={compact}
      className={className}
      icon={<WifiOff className="h-7 w-7 text-red-600 dark:text-red-400" />}
      title={title}
      description={description}
      action={
        onRetry && (
          <Button variant="outline" size="sm" leftIcon={<RefreshCw className="h-4 w-4" />} onClick={onRetry}>
            Reintentar
          </Button>
        )
      }
    />
  )
}
