import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight, CloudLightning, Construction, HeartPulse, Recycle, X, type LucideIcon } from 'lucide-react'
import { descartarAviso, getAvisosVigentes, type Aviso, type TipoAviso } from '@/services/avisos'
import { alertaMeteorologica, type Clima } from '@/services/clima'
import { cn } from '@/lib/cn'

const DURACION = 7000

// Degradés con contraste AA para texto blanco
const estilo: Record<TipoAviso, { icon: LucideIcon; etiqueta: string; fondo: string; halo: string }> = {
  meteo: { icon: CloudLightning, etiqueta: 'Alerta meteorológica', fondo: 'from-red-700 via-red-700 to-rose-900', halo: 'bg-red-400/40' },
  corte: { icon: Construction, etiqueta: 'Corte de calle', fondo: 'from-amber-700 via-orange-700 to-orange-900', halo: 'bg-yellow-300/40' },
  salud: { icon: HeartPulse, etiqueta: 'Salud', fondo: 'from-emerald-700 via-emerald-800 to-teal-900', halo: 'bg-emerald-300/40' },
  servicio: { icon: Recycle, etiqueta: 'Servicios', fondo: 'from-sky-700 via-brand-700 to-brand-900', halo: 'bg-celeste-300/40' },
}

export function AvisosBanner({ clima }: { clima: Clima | null }) {
  const [avisos, setAvisos] = useState<Aviso[]>([])
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const [pausa, setPausa] = useState(false)
  const reducir = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    getAvisosVigentes().then(setAvisos)
  }, [])

  const lista = useMemo(() => {
    const meteo = clima ? alertaMeteorologica(clima) : null
    const extra: Aviso[] = meteo ? [{ id: 'meteo', tipo: 'meteo', titulo: meteo.titulo, detalle: meteo.detalle, desde: '', hasta: '' }] : []
    return [...extra, ...avisos]
  }, [avisos, clima])

  const total = lista.length
  const idx = total ? ((i % total) + total) % total : 0
  const ir = (d: number) => {
    setDir(d)
    setI((x) => x + d)
  }

  useEffect(() => {
    if (total < 2 || pausa || reducir) return
    const id = window.setTimeout(() => ir(1), DURACION)
    return () => window.clearTimeout(id)
  }, [total, pausa, reducir, idx])

  if (!total) return null
  const aviso = lista[idx]
  const s = estilo[aviso.tipo]
  const Icon = s.icon

  const descartar = () => {
    if (aviso.tipo !== 'meteo') descartarAviso(aviso.id)
    setAvisos((l) => l.filter((a) => a.id !== aviso.id))
  }

  return (
    <section
      aria-label="Avisos para vecinos"
      aria-roledescription="carrusel"
      onMouseEnter={() => setPausa(true)}
      onMouseLeave={() => setPausa(false)}
      onFocus={() => setPausa(true)}
      onBlur={() => setPausa(false)}
      className={cn('relative isolate overflow-hidden rounded-3xl bg-gradient-to-br text-white shadow-lift transition-colors duration-500', s.fondo)}
    >
      {/* Decoración: halo de color, patrón de puntos e ícono gigante de fondo */}
      <div className={cn('absolute -right-10 -top-16 -z-10 h-56 w-56 rounded-full blur-3xl transition-colors duration-500', s.halo)} aria-hidden />
      <div className="absolute inset-0 -z-10 opacity-[0.08]" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.9) 1px, transparent 1px)', backgroundSize: '18px 18px' }} aria-hidden />
      <Icon className="absolute -bottom-6 right-6 -z-10 h-40 w-40 rotate-[-12deg] text-white/[0.08] sm:right-28" aria-hidden />

      <div className="flex items-start gap-4 p-5 pr-3 sm:items-center sm:p-6 sm:pr-4">
        <motion.span
          key={aviso.id}
          initial={{ scale: 0.6, rotate: -10, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 18 }}
          className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/15 shadow-glass ring-1 ring-white/25 backdrop-blur sm:h-16 sm:w-16"
        >
          <Icon className="h-7 w-7 sm:h-8 sm:w-8" aria-hidden />
        </motion.span>

        <div className="min-w-0 flex-1 overflow-hidden">
          <AnimatePresence mode="wait" initial={false} custom={dir}>
            <motion.div
              key={aviso.id}
              custom={dir}
              initial={{ opacity: 0, x: 24 * dir }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 * dir }}
              transition={{ duration: 0.25 }}
              drag={total > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.3}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) ir(1)
                else if (info.offset.x > 60) ir(-1)
              }}
              aria-live={pausa ? 'polite' : 'off'}
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-2xs font-extrabold uppercase tracking-wider ring-1 ring-white/25">
                {aviso.tipo === 'meteo' && <span className="h-1.5 w-1.5 animate-live-pulse rounded-full bg-white" aria-hidden />}
                {s.etiqueta}
              </span>
              <p className="mt-2 text-balance text-lg font-extrabold leading-snug sm:text-xl">{aviso.titulo}</p>
              <p className="mt-1 text-sm leading-snug text-white/90">{aviso.detalle}</p>
              {aviso.enlace && (
                <Link
                  to={aviso.enlace}
                  className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white px-4 text-sm font-bold text-slate-900 shadow-md transition-transform hover:scale-[1.03] active:scale-95"
                >
                  Ver más <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex shrink-0 flex-col items-center gap-1 sm:flex-row">
          {total > 1 && (
            <div className="hidden items-center gap-1 sm:flex">
              <button type="button" onClick={() => ir(-1)} aria-label="Aviso anterior" className="grid h-11 w-11 place-items-center rounded-full bg-white/10 ring-1 ring-white/20 hover:bg-white/20">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <span className="tabular w-10 text-center text-sm font-bold">
                {idx + 1}/{total}
              </span>
              <button type="button" onClick={() => ir(1)} aria-label="Aviso siguiente" className="grid h-11 w-11 place-items-center rounded-full bg-white/10 ring-1 ring-white/20 hover:bg-white/20">
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
          <button type="button" onClick={descartar} aria-label="Ocultar este aviso" className="grid h-11 w-11 place-items-center rounded-full text-white/80 hover:bg-white/15 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Indicadores: puntos (celular) y barra de tiempo hasta el próximo aviso */}
      {total > 1 && (
        <>
          <div className="-mt-2 flex justify-center gap-1 pb-3 sm:hidden">
            {lista.map((a, n) => (
              <button key={a.id} type="button" onClick={() => setI(n)} aria-label={`Ver aviso ${n + 1} de ${total}`} aria-current={n === idx} className="grid h-6 w-6 place-items-center">
                <span className={cn('h-1.5 rounded-full transition-all', n === idx ? 'w-6 bg-white' : 'w-1.5 bg-white/45')} />
              </button>
            ))}
          </div>
          <div className="h-1 w-full bg-white/15" aria-hidden>
            {!reducir && (
              <motion.div
                key={`${aviso.id}-${pausa}`}
                className="h-full bg-white/80"
                initial={{ width: '0%' }}
                animate={{ width: pausa ? '0%' : '100%' }}
                transition={{ duration: pausa ? 0 : DURACION / 1000, ease: 'linear' }}
              />
            )}
          </div>
        </>
      )}
    </section>
  )
}
