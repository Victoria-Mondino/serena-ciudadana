import { Link } from 'react-router-dom'
import { ArrowUpRight, CalendarPlus, CarFront, MessageSquareWarning, Receipt, Zap, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'
import { SeccionTitulo } from './SeccionTitulo'

// Degradés con contraste AA para texto blanco
const accesos: { to: string; label: string; detalle: string; icon: LucideIcon; tono: string }[] = [
  { to: '/turnos', label: 'Sacar turno', detalle: 'Rentas, licencias y más', icon: CalendarPlus, tono: 'from-brand-600 to-brand-900 shadow-brand-800/30' },
  { to: '/deudas', label: 'Ver deudas', detalle: 'Tasas y patentes', icon: Receipt, tono: 'from-emerald-700 to-teal-900 shadow-emerald-900/30' },
  { to: '/licencia', label: 'Licencia de conducir', detalle: 'Requisitos y examen', icon: CarFront, tono: 'from-celeste-700 to-brand-800 shadow-celeste-800/30' },
  { to: '/reclamos/nuevo', label: 'Hacer un reclamo', detalle: 'Baches, luces, basura', icon: MessageSquareWarning, tono: 'from-orange-700 to-red-800 shadow-orange-900/30' },
]

export function AccesosRapidos() {
  return (
    <section aria-labelledby="accesos-titulo">
      <SeccionTitulo id="accesos-titulo" etiqueta="Lo más usado" titulo="Accesos rápidos" icon={Zap} tono="bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" />
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {accesos.map(({ to, label, detalle, icon: Icon, tono }) => (
          <li key={to}>
            <Link
              to={to}
              className={cn(
                'group relative isolate flex h-full min-h-[8.5rem] flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br p-4 text-white shadow-lg transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-xl active:scale-[0.98] sm:p-5',
                tono,
              )}
            >
              <Icon className="absolute -bottom-4 -right-4 -z-10 h-24 w-24 rotate-[-10deg] text-white/10 transition-transform duration-300 group-hover:rotate-0 group-hover:scale-110" aria-hidden />
              <div className="flex items-start justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <ArrowUpRight className="h-5 w-5 text-white/70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
              </div>
              <div className="mt-4">
                <span className="block text-[0.9375rem] font-extrabold leading-tight sm:text-base">{label}</span>
                <span className="mt-0.5 block text-xs text-white/80">{detalle}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
