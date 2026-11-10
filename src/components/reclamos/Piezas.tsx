import { CircleDot, Construction, Lightbulb, MapPinned, TreeDeciduous, Trash2, type LucideIcon } from 'lucide-react'
import { Badge } from '@/components/ui'
import type { CategoriaReclamo, EstadoReclamo, EventoReclamo } from '@/services/reclamos'
import { municipio } from '@/config/municipio'
import { cn } from '@/lib/cn'

const iconos: Record<CategoriaReclamo, { icon: LucideIcon; tono: string }> = {
  baches: { icon: Construction, tono: 'from-amber-500 to-orange-600' },
  luminarias: { icon: Lightbulb, tono: 'from-yellow-400 to-amber-500' },
  residuos: { icon: Trash2, tono: 'from-emerald-500 to-emerald-700' },
  arbolado: { icon: TreeDeciduous, tono: 'from-lime-500 to-green-700' },
  otros: { icon: CircleDot, tono: 'from-brand-500 to-brand-700' },
}

export function IconoCategoria({ categoria, size = 'md', className }: { categoria: CategoriaReclamo; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const { icon: Icon, tono } = iconos[categoria]
  const s = { sm: 'h-10 w-10 rounded-xl', md: 'h-12 w-12 rounded-2xl', lg: 'h-14 w-14 rounded-2xl' }[size]
  return (
    <span className={cn('grid shrink-0 place-items-center bg-gradient-to-br text-white shadow-md', tono, s, className)}>
      <Icon className={size === 'sm' ? 'h-5 w-5' : 'h-6 w-6'} aria-hidden />
    </span>
  )
}

const estados: Record<EstadoReclamo, { tone: 'primary' | 'warning' | 'success'; label: string }> = {
  recibido: { tone: 'primary', label: 'Recibido' },
  'en-proceso': { tone: 'warning', label: 'En proceso' },
  resuelto: { tone: 'success', label: 'Resuelto' },
}

export function EstadoReclamoBadge({ estado }: { estado: EstadoReclamo }) {
  const e = estados[estado]
  return (
    <Badge tone={e.tone} dot size="sm">
      {e.label}
    </Badge>
  )
}

const ORDEN: EstadoReclamo[] = ['recibido', 'en-proceso', 'resuelto']

/** Barra de 3 etapas: Recibido → En proceso → Resuelto */
export function ProgresoReclamo({ estado, compacto }: { estado: EstadoReclamo; compacto?: boolean }) {
  const idx = ORDEN.indexOf(estado)
  return (
    <div aria-label={`Estado: ${estados[estado].label}, etapa ${idx + 1} de 3`} role="img">
      <div className="flex gap-1">
        {ORDEN.map((e, i) => (
          <span
            key={e}
            className={cn('h-1.5 flex-1 rounded-full', i <= idx ? (estado === 'resuelto' ? 'bg-emerald-500' : estado === 'en-proceso' ? 'bg-amber-500' : 'bg-primary') : 'bg-line')}
          />
        ))}
      </div>
      {!compacto && (
        <div className="mt-2 grid grid-cols-3 text-2xs font-semibold">
          {ORDEN.map((e, i) => (
            <span key={e} className={cn(i === 1 && 'text-center', i === 2 && 'text-right', i <= idx ? 'text-ink' : 'text-subtle')}>
              {estados[e].label}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

const fmt = new Intl.DateTimeFormat('es-AR', { timeZone: municipio.zonaHoraria, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

export function LineaTiempo({ eventos }: { eventos: EventoReclamo[] }) {
  const lista = [...eventos].reverse()
  return (
    <ol className="space-y-5">
      {lista.map((e, i) => {
        const actual = i === 0
        return (
          <li key={`${e.estado}-${e.fecha}`} className="relative flex gap-4">
            {i < lista.length - 1 && <span className="absolute left-[0.6875rem] top-7 h-[calc(100%-0.5rem)] w-0.5 bg-line" aria-hidden />}
            <span
              className={cn(
                'relative mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ring-4',
                actual ? (e.estado === 'resuelto' ? 'bg-emerald-500 ring-emerald-500/20' : e.estado === 'en-proceso' ? 'bg-amber-500 ring-amber-500/20' : 'bg-primary ring-primary/20') : 'bg-line ring-transparent',
              )}
              aria-hidden
            >
              <span className="h-2 w-2 rounded-full bg-white" />
            </span>
            <div className="min-w-0">
              <p className={cn('text-sm font-bold', actual ? 'text-ink' : 'text-muted')}>{e.titulo}</p>
              <p className="text-xs text-subtle">{fmt.format(new Date(e.fecha)).replace('.', '')} h</p>
              {e.detalle && <p className="mt-1 text-sm text-muted">{e.detalle}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

/** Mapa de OpenStreetMap embebido (gratis, sin API key) con un marcador */
export function MapaUbicacion({ lat, lon, exacta = true, className }: { lat: number; lon: number; exacta?: boolean; className?: string }) {
  const d = exacta ? 0.0035 : 0.009
  const bbox = [lon - d * 1.6, lat - d, lon + d * 1.6, lat + d].map((n) => n.toFixed(5)).join(',')
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik${exacta ? `&marker=${lat.toFixed(5)},${lon.toFixed(5)}` : ''}`
  return (
    <div className={cn('relative overflow-hidden rounded-2xl border border-line bg-surface-2', className)}>
      <iframe title="Mapa de la ubicación del reclamo" src={src} loading="lazy" className="h-full w-full border-0" />
      {!exacta && (
        <span className="pointer-events-none absolute left-2 top-2 inline-flex items-center gap-1 rounded-lg bg-surface/95 px-2 py-1 text-2xs font-bold text-muted shadow">
          <MapPinned className="h-3 w-3" aria-hidden /> Ubicación aproximada del barrio
        </span>
      )}
    </div>
  )
}
