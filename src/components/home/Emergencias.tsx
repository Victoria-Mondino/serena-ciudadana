import { Link } from 'react-router-dom'
import { Ambulance, ArrowRight, Flame, ShieldAlert, Siren } from 'lucide-react'
import { Card } from '@/components/ui'

const lineas = [
  { numero: '911', nombre: 'Policía', icon: Siren },
  { numero: '100', nombre: 'Bomberos', icon: Flame },
  { numero: '107', nombre: 'Ambulancia', icon: Ambulance },
  { numero: '103', nombre: 'Defensa Civil', icon: ShieldAlert },
]

export function Emergencias() {
  return (
    <Card className="relative overflow-hidden border-red-200/70 dark:border-red-500/25">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-red-500 via-red-600 to-rose-700" aria-hidden />
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-ink">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-red-600 text-white">
            <Siren className="h-4 w-4" aria-hidden />
          </span>
          ¿Una emergencia?
        </h2>
        <Link to="/telefonos" className="flex min-h-[44px] items-center gap-1 text-sm font-semibold text-primary-ink hover:underline">
          Todos los teléfonos <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      <ul className="mt-2 grid grid-cols-2 gap-2">
        {lineas.map(({ numero, nombre, icon: Icon }) => (
          <li key={numero}>
            <a
              href={`tel:${numero}`}
              aria-label={`Llamar a ${nombre}, ${numero}`}
              className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-red-200 bg-red-50/70 px-3 transition-colors hover:bg-red-100 active:scale-[0.98] dark:border-red-500/25 dark:bg-red-500/10 dark:hover:bg-red-500/15"
            >
              <Icon className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400" aria-hidden />
              <span>
                <span className="tabular block text-lg font-extrabold leading-none text-red-700 dark:text-red-300">{numero}</span>
                <span className="block text-xs font-semibold text-red-900/70 dark:text-red-200/80">{nombre}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Card>
  )
}
