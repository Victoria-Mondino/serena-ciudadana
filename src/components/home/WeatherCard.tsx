import { Droplets, RefreshCw, Thermometer, Umbrella, Wind } from 'lucide-react'
import { describirCodigo, type Clima } from '@/services/clima'
import { formatRelative } from '@/lib/format'
import { municipio } from '@/config/municipio'
import { WeatherIcon } from './WeatherIcon'
import { cn } from '@/lib/cn'

const glass = 'rounded-[1.75rem] border border-white/15 bg-white/[0.08] shadow-glass backdrop-blur-xl'

function diaCorto(fecha: string) {
  const d = new Date(`${fecha}T12:00:00-03:00`)
  return new Intl.DateTimeFormat('es-AR', { weekday: 'short', timeZone: municipio.zonaHoraria }).format(d).replace('.', '')
}

export function WeatherCard({
  clima,
  estado,
  desdeCache,
  onRetry,
}: {
  clima: Clima | null
  estado: 'cargando' | 'ok' | 'error'
  desdeCache: boolean
  onRetry: () => void
}) {
  if (!clima && estado === 'cargando') return <WeatherSkeleton />

  if (!clima) {
    return (
      <div className={cn(glass, 'flex flex-col items-center p-6 text-center')}>
        <p className="font-semibold">No pudimos obtener el clima</p>
        <p className="mt-1 text-sm text-white/70">El servicio meteorológico no responde. Probá de nuevo en un rato.</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-white/15 px-4 text-sm font-semibold hover:bg-white/25"
        >
          <RefreshCw className="h-4 w-4" /> Reintentar
        </button>
      </div>
    )
  }

  const { actual, hoy, proximos } = clima
  const desc = describirCodigo(actual.codigo).texto

  return (
    <section className={cn(glass, 'min-w-0 p-4 min-[380px]:p-5 sm:p-6')} aria-label={`Clima en ${municipio.clima.ubicacion}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <WeatherIcon codigo={actual.codigo} esDeDia={actual.esDeDia} className="h-14 w-14 drop-shadow-[0_4px_12px_rgba(0,0,0,0.25)]" />
          <div>
            <p className="tabular text-5xl font-extrabold leading-none tracking-tight">
              {actual.temperatura}
              <span className="align-top text-2xl font-bold text-white/70">°C</span>
            </p>
            <p className="mt-1.5 text-sm font-semibold text-white/90">{desc}</p>
          </div>
        </div>
        <div className="text-right text-sm">
          <p className="font-semibold">
            <span className="sr-only">Máxima </span>
            {hoy.maxima}°<span className="mx-1 text-white/60" aria-hidden>/</span>
            <span className="text-white/70">
              <span className="sr-only">mínima </span>
              {hoy.minima}°
            </span>
          </p>
          <p className="mt-0.5 text-xs text-white/60">Máx / mín</p>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-3 gap-2">
        {[
          { icon: Thermometer, label: 'Sensación', value: `${actual.sensacion}°` },
          { icon: Wind, label: 'Viento', value: `${actual.viento} km/h` },
          { icon: Droplets, label: 'Humedad', value: `${actual.humedad}%` },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-2xl bg-white/[0.07] px-3 py-2.5">
            <dt className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-wide text-white/60">
              <Icon className="h-3.5 w-3.5" aria-hidden />
              {label}
            </dt>
            <dd className="tabular mt-1 text-sm font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 border-t border-white/10 pt-4">
        <h3 className="sr-only">Pronóstico de los próximos 5 días</h3>
        <ul className="grid grid-cols-5 gap-1">
          {proximos.map((d) => (
            <li key={d.fecha} className="flex flex-col items-center gap-1.5 rounded-2xl py-1.5 text-center">
              <span className="text-xs font-semibold capitalize text-white/75">{diaCorto(d.fecha)}</span>
              <WeatherIcon codigo={d.codigo} className="h-6 w-6" />
              <span className="sr-only">{describirCodigo(d.codigo).texto}, </span>
              <span className="tabular text-sm font-bold">{d.maxima}°</span>
              <span className="tabular -mt-1 text-xs text-white/55">{d.minima}°</span>
              {d.probLluvia >= 30 && (
                <span className="flex items-center gap-0.5 text-2xs font-semibold text-sky-200">
                  <Umbrella className="h-3 w-3" aria-hidden />
                  {d.probLluvia}%
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-3 flex items-center justify-between text-2xs text-white/50">
        <span>{desdeCache ? 'Sin conexión · último dato guardado' : `Actualizado ${formatRelative(new Date(clima.actualizado))}`}</span>
        <span>Fuente: Open-Meteo</span>
      </p>
    </section>
  )
}

function WeatherSkeleton() {
  const sk = 'animate-pulse rounded-xl bg-white/10'
  return (
    <div className={cn(glass, 'p-5 sm:p-6')} aria-busy="true" aria-label="Cargando el clima">
      <div className="flex items-center gap-3">
        <div className={cn(sk, 'h-14 w-14 rounded-full')} />
        <div className="space-y-2">
          <div className={cn(sk, 'h-10 w-24')} />
          <div className={cn(sk, 'h-3.5 w-32')} />
        </div>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className={cn(sk, 'h-14 rounded-2xl')} />
        ))}
      </div>
      <div className="mt-5 grid grid-cols-5 gap-2 border-t border-white/10 pt-4">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className={cn(sk, 'h-20 rounded-2xl')} />
        ))}
      </div>
    </div>
  )
}
