import { Link } from 'react-router-dom'
import { Clock, MapPin, Newspaper } from 'lucide-react'
import { SmartImage } from '@/components/ui'
import type { CategoriaNoticia, Noticia } from '@/services/noticias'
import { capitalize, formatDate, formatRelative } from '@/lib/format'
import { cn } from '@/lib/cn'
import { estiloCategoria } from './categorias'

export function CategoriaChip({ categoria, className }: { categoria: CategoriaNoticia; className?: string }) {
  const e = estiloCategoria[categoria]
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-2xs font-bold', e.chip, className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', e.punto)} aria-hidden />
      {categoria}
    </span>
  )
}

export function Zona({ zona, className }: { zona: string; className?: string }) {
  return (
    <span className={cn('inline-flex min-w-0 items-center gap-1 text-xs font-bold text-primary-ink', className)}>
      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
      <span className="truncate">{zona}</span>
    </span>
  )
}

const tarjeta =
  'group overflow-hidden rounded-3xl border border-line/80 bg-surface shadow-card transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lift'

/**
 * - `card`: imagen arriba (grillas)
 * - `fila`: imagen a la izquierda (listado en celular)
 * - `principal`: nota de tapa, grande
 */
export function NoticiaCard({ noticia: n, variante = 'card', eager }: { noticia: Noticia; variante?: 'card' | 'fila' | 'principal'; eager?: boolean }) {
  const href = `/noticias/${n.id}`

  if (variante === 'principal') {
    return (
      <Link to={href} className={cn(tarjeta, 'grid lg:grid-cols-[1.25fr_1fr]')}>
        <SmartImage src={n.imagen} alt="" className="aspect-[16/10] lg:aspect-auto lg:min-h-[340px]" eager fallbackIcon={<Newspaper className="h-10 w-10" />} />
        <div className="flex flex-col p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <CategoriaChip categoria={n.categoria} />
            <Zona zona={n.zona} />
          </div>
          <h2 className="mt-3 text-balance text-2xl font-extrabold leading-tight tracking-tight text-ink group-hover:underline sm:text-3xl">{n.titulo}</h2>
          <p className="mt-3 text-base leading-relaxed text-muted">{n.bajada}</p>
          <p className="mt-auto flex items-center gap-3 pt-5 text-xs font-medium text-subtle">
            <span>{capitalize(formatDate(n.fecha, { weekday: 'long', day: 'numeric', month: 'long' }))}</span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden /> {n.lectura} min
            </span>
          </p>
        </div>
      </Link>
    )
  }

  if (variante === 'fila') {
    return (
      <Link to={href} className={cn(tarjeta, 'flex gap-3.5 rounded-2xl p-2.5 pr-3.5')}>
        <SmartImage src={n.imagen} alt="" className="aspect-square w-28 shrink-0 rounded-xl" eager={eager} fallbackIcon={<Newspaper className="h-6 w-6" />} />
        <div className="flex min-w-0 flex-1 flex-col py-0.5">
          <div className="flex min-w-0 items-center gap-2">
            <CategoriaChip categoria={n.categoria} className="px-2 py-0.5" />
            <Zona zona={n.zona} />
          </div>
          <h3 className="mt-1.5 line-clamp-3 text-[0.9375rem] font-bold leading-snug text-ink group-hover:underline">{n.titulo}</h3>
          <p className="mt-auto pt-1 text-xs text-subtle">{formatRelative(n.fecha)}</p>
        </div>
      </Link>
    )
  }

  return (
    <Link to={href} className={cn(tarjeta, 'flex h-full flex-col')}>
      <div className="relative">
        <SmartImage src={n.imagen} alt="" className="aspect-[4/3]" eager={eager} fallbackIcon={<Newspaper className="h-8 w-8" />} />
        <CategoriaChip categoria={n.categoria} className="absolute left-2.5 top-2.5 shadow-sm ring-1 ring-black/5" />
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <Zona zona={n.zona} />
        <h3 className="mt-1.5 line-clamp-3 text-sm font-bold leading-snug text-ink group-hover:underline sm:text-[0.9375rem]">{n.titulo}</h3>
        <p className="mt-auto pt-2 text-xs text-subtle">{formatRelative(n.fecha)}</p>
      </div>
    </Link>
  )
}
