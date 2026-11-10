import { cn } from '@/lib/cn'

/** Bloque de carga con brillo animado. Componer varios para armar el esqueleto de una pantalla. */
export function Skeleton({ className, rounded = 'rounded-xl' }: { className?: string; rounded?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'animate-shimmer bg-[length:200%_100%] bg-gradient-to-r from-surface-2 via-line/70 to-surface-2',
        rounded,
        className,
      )}
    />
  )
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn('space-y-2', className)} aria-hidden>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={cn('h-3.5', i === lines - 1 ? 'w-2/3' : 'w-full')} rounded="rounded-md" />
      ))}
    </div>
  )
}
