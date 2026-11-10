import { Link } from 'react-router-dom'
import { CalendarPlus, CarFront, MessageSquareWarning, Receipt, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

const accesos: { to: string; label: string; detalle: string; icon: LucideIcon; tono: string }[] = [
  { to: '/turnos', label: 'Sacar turno', detalle: 'Rentas, licencias y más', icon: CalendarPlus, tono: 'from-brand-600 to-brand-800 shadow-brand-700/25' },
  { to: '/deudas', label: 'Ver deudas', detalle: 'Tasas y patentes', icon: Receipt, tono: 'from-emerald-500 to-emerald-700 shadow-emerald-700/25' },
  { to: '/licencia', label: 'Licencia de conducir', detalle: 'Requisitos y examen', icon: CarFront, tono: 'from-celeste-500 to-celeste-700 shadow-celeste-700/25' },
  { to: '/reclamos', label: 'Hacer un reclamo', detalle: 'Baches, luces, basura', icon: MessageSquareWarning, tono: 'from-amber-500 to-orange-600 shadow-orange-600/25' },
]

export function AccesosRapidos() {
  return (
    <section aria-labelledby="accesos-titulo">
      <h2 id="accesos-titulo" className="mb-3 text-lg font-bold text-ink">
        Accesos rápidos
      </h2>
      <ul className="grid grid-cols-4 gap-2 sm:gap-4">
        {accesos.map(({ to, label, detalle, icon: Icon, tono }) => (
          <li key={to}>
            <Link
              to={to}
              className="group flex h-full flex-col items-center gap-2 rounded-3xl p-1 text-center transition-transform active:scale-95 sm:flex-row sm:items-center sm:gap-3.5 sm:border sm:border-line/80 sm:bg-surface sm:p-4 sm:text-left sm:shadow-card sm:hover:-translate-y-0.5 sm:hover:shadow-lift"
            >
              <span className={cn('grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-lg transition-transform group-hover:scale-105', tono)}>
                <Icon className="h-6 w-6" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-semibold leading-tight text-ink sm:text-[0.9375rem] sm:font-bold">{label}</span>
                <span className="mt-0.5 hidden text-xs text-muted sm:block">{detalle}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
