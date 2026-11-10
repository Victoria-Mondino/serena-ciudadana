import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

/** Encabezado de sección del Inicio: ícono de color + etiqueta + título + acción opcional */
export function SeccionTitulo({
  id,
  etiqueta,
  titulo,
  icon: Icon,
  tono = 'bg-primary-soft text-primary-ink',
  accion,
  className,
}: {
  id: string
  etiqueta: string
  titulo: ReactNode
  icon: LucideIcon
  tono?: string
  accion?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('mb-3 flex items-end justify-between gap-3', className)}>
      <div className="flex min-w-0 items-center gap-3">
        <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl', tono)}>
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-2xs font-extrabold uppercase tracking-[0.14em] text-subtle">{etiqueta}</p>
          <h2 id={id} className="truncate text-lg font-extrabold leading-tight text-ink">
            {titulo}
          </h2>
        </div>
      </div>
      {accion}
    </div>
  )
}
