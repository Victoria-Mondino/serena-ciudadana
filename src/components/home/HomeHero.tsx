import { MapPin } from 'lucide-react'
import { useNow } from '@/hooks/useNow'
import { greetingFor, nowParts } from '@/lib/time'
import { capitalize } from '@/lib/format'
import { municipio } from '@/config/municipio'
import { useAuth } from '@/context/AuthContext'
import { Logo } from '@/components/layout/Logo'
import { HeaderActions } from '@/components/layout/HeaderActions'
import type { useClima } from '@/hooks/useClima'
import { WeatherCard } from './WeatherCard'

const fmtHora = new Intl.DateTimeFormat('es-AR', { timeZone: municipio.zonaHoraria, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const fmtFecha = new Intl.DateTimeFormat('es-AR', { timeZone: municipio.zonaHoraria, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export function HomeHero({ clima }: { clima: ReturnType<typeof useClima> }) {
  const now = useNow()
  const { usuario } = useAuth()
  const { hour, second } = nowParts(now)
  const [hh, mm] = fmtHora.format(now).split(':')

  return (
    <section className="relative isolate overflow-hidden bg-brand-950 text-white">
      {/* Fondo: degradé institucional, halo celeste y siluetas de las sierras */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-700 via-brand-900 to-brand-950" aria-hidden />
      <div className="absolute -right-24 -top-32 -z-10 h-[28rem] w-[28rem] rounded-full bg-celeste-400/25 blur-3xl" aria-hidden />
      <div className="absolute -left-32 top-40 -z-10 h-80 w-80 rounded-full bg-brand-500/30 blur-3xl" aria-hidden />
      <div
        className="absolute inset-0 -z-10 opacity-[0.07]"
        style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.9) 1px, transparent 1px)', backgroundSize: '22px 22px' }}
        aria-hidden
      />
      <svg className="absolute inset-x-0 bottom-0 -z-10 h-44 w-full text-white" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden>
        <path d="M0 150 C 140 90 260 70 380 110 S 600 170 720 120 S 960 40 1100 90 S 1340 150 1440 110 V220 H0Z" fill="currentColor" fillOpacity="0.05" />
        <path d="M0 185 C 180 140 320 130 480 160 S 760 200 900 170 S 1200 120 1440 160 V220 H0Z" fill="currentColor" fillOpacity="0.06" />
      </svg>

      <div className="safe-top mx-auto max-w-6xl px-4 pb-24 pt-3 sm:px-6 lg:px-10 lg:pb-28 lg:pt-8">
        <div className="flex items-center justify-between">
          <Logo tono="blanco" className="lg:hidden" />
          <p className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-white/80 backdrop-blur lg:inline-flex">
            <MapPin className="h-3.5 w-3.5" aria-hidden />
            {municipio.nombre}, {municipio.provincia}
          </p>
          <HeaderActions variant="glass" />
        </div>

        <div className="mt-5 grid items-end gap-6 lg:mt-10 lg:grid-cols-[1fr_minmax(0,460px)] lg:gap-12">
          <div className="min-w-0">
            <p className="text-lg font-medium text-white/80 sm:text-xl">
              {greetingFor(hour)}
              {usuario ? ',' : ''}
            </p>
            <p className="text-balance text-[1.75rem] font-extrabold leading-tight tracking-tight sm:text-4xl">
              {usuario ? usuario.nombre : 'vecina, vecino'}
            </p>

            <time
              dateTime={now.toISOString()}
              className="mt-4 flex items-baseline gap-1 font-extrabold leading-none tracking-tighter"
              aria-label={`Son las ${hh}:${mm}`}
            >
              <span className="tabular text-[clamp(3.25rem,18vw,4.25rem)] sm:text-8xl">{hh}</span>
              <span className="tabular -translate-y-1 text-[clamp(2.75rem,15vw,3.5rem)] text-celeste-300 transition-opacity sm:text-7xl" style={{ opacity: second % 2 ? 0.35 : 1 }} aria-hidden>
                :
              </span>
              <span className="tabular text-[clamp(3.25rem,18vw,4.25rem)] sm:text-8xl">{mm}</span>
              <span className="tabular ml-1 text-xl font-bold text-white/50" aria-hidden>
                {String(second).padStart(2, '0')}
              </span>
            </time>
            <p className="mt-3 text-base font-semibold text-white/85">{capitalize(fmtFecha.format(now))}</p>
          </div>

          <WeatherCard clima={clima.clima} estado={clima.estado} desdeCache={clima.desdeCache} onRetry={clima.reintentar} />
        </div>
      </div>
    </section>
  )
}
