import { useId } from 'react'
import { cn } from '@/lib/cn'

/** Escudo minimalista: sol naciente sobre las sierras, dentro de un escudo institucional */
export function Escudo({ className, tono = 'color' }: { className?: string; tono?: 'color' | 'blanco' }) {
  const id = useId()
  const clip = `escudo-${id}`
  const blanco = tono === 'blanco'
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <defs>
        <clipPath id={clip}>
          <path d="M24 3.5 41.5 9v13.2c0 10.6-7.3 18.6-17.5 22.3C13.8 40.8 6.5 32.8 6.5 22.2V9L24 3.5Z" />
        </clipPath>
        <linearGradient id={`${clip}-g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={blanco ? '#ffffff' : '#1B3A9C'} stopOpacity={blanco ? 0.18 : 1} />
          <stop offset="1" stopColor={blanco ? '#ffffff' : '#0E1B40'} stopOpacity={blanco ? 0.08 : 1} />
        </linearGradient>
      </defs>
      <path
        d="M24 3.5 41.5 9v13.2c0 10.6-7.3 18.6-17.5 22.3C13.8 40.8 6.5 32.8 6.5 22.2V9L24 3.5Z"
        fill={`url(#${clip}-g)`}
        stroke={blanco ? 'rgba(255,255,255,.55)' : 'none'}
        strokeWidth="1.2"
      />
      <g clipPath={`url(#${clip})`}>
        <circle cx="24" cy="21" r="6" fill="#38BDF8" />
        <path d="M2 33c6-6.5 10.5-8.5 15-5.5 3.6 2.4 6.6 2 10-1.5 4.3-4.4 9.3-5 19 1.5V48H2Z" fill={blanco ? '#ffffff' : '#8DB0F4'} fillOpacity={blanco ? 0.9 : 1} />
        <path d="M2 38.5c7-4 12.5-4.5 19-1.5 6.3 2.9 13 2.4 25-2V48H2Z" fill={blanco ? '#ffffff' : '#ffffff'} fillOpacity={blanco ? 0.55 : 0.92} />
      </g>
    </svg>
  )
}

export function Logo({
  className,
  tono = 'color',
  compacto,
}: {
  className?: string
  tono?: 'color' | 'blanco'
  compacto?: boolean
}) {
  const blanco = tono === 'blanco'
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <Escudo className="h-10 w-10 shrink-0" tono={tono} />
      {!compacto && (
        <span className="flex flex-col leading-none">
          <span className={cn('whitespace-nowrap text-2xs font-semibold uppercase tracking-[0.16em]', blanco ? 'text-white/70' : 'text-muted')}>
            Municipalidad de
          </span>
          <span className={cn('mt-1 text-[1.05rem] font-extrabold tracking-tight', blanco ? 'text-white' : 'text-ink')}>Villa Serena</span>
        </span>
      )}
    </span>
  )
}
