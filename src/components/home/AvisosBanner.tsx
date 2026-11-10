import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, CloudLightning, Construction, HeartPulse, Recycle, X, type LucideIcon } from 'lucide-react'
import { descartarAviso, getAvisosVigentes, type Aviso, type TipoAviso } from '@/services/avisos'
import { alertaMeteorologica, type Clima } from '@/services/clima'
import { cn } from '@/lib/cn'

const estilo: Record<TipoAviso, { icon: LucideIcon; etiqueta: string; caja: string; icono: string }> = {
  meteo: {
    icon: CloudLightning,
    etiqueta: 'Alerta meteorológica',
    caja: 'border-amber-300/70 bg-amber-50 dark:border-amber-400/30 dark:bg-amber-500/10',
    icono: 'bg-amber-500 text-white',
  },
  corte: {
    icon: Construction,
    etiqueta: 'Corte de calle',
    caja: 'border-amber-300/60 bg-surface dark:border-amber-400/25',
    icono: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  },
  salud: {
    icon: HeartPulse,
    etiqueta: 'Salud',
    caja: 'border-line bg-surface',
    icono: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  servicio: {
    icon: Recycle,
    etiqueta: 'Servicios',
    caja: 'border-line bg-surface',
    icono: 'bg-accent-soft text-accent-ink',
  },
}

export function AvisosBanner({ clima }: { clima: Clima | null }) {
  const [avisos, setAvisos] = useState<Aviso[]>([])
  const [i, setI] = useState(0)
  const [pausa, setPausa] = useState(false)

  useEffect(() => {
    getAvisosVigentes().then(setAvisos)
  }, [])

  const lista = useMemo(() => {
    const meteo = clima ? alertaMeteorologica(clima) : null
    const extra: Aviso[] = meteo ? [{ id: 'meteo', tipo: 'meteo', titulo: meteo.titulo, detalle: meteo.detalle, desde: '', hasta: '' }] : []
    return [...extra, ...avisos]
  }, [avisos, clima])

  const total = lista.length
  const idx = total ? i % total : 0

  useEffect(() => {
    if (total < 2 || pausa || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setI((x) => x + 1), 7000)
    return () => window.clearInterval(id)
  }, [total, pausa])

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
      className={cn('relative overflow-hidden rounded-3xl border shadow-card transition-colors', s.caja)}
    >
      <div className="flex items-start gap-3 p-4 pr-2 sm:items-center sm:p-5 sm:pr-3">
        <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-2xl', s.icono)}>
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={aviso.id}
            className="min-w-0 flex-1"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.22 }}
            aria-live={pausa ? 'polite' : 'off'}
          >
            <p className="text-2xs font-bold uppercase tracking-wider text-muted">{s.etiqueta}</p>
            <p className="mt-0.5 font-bold leading-snug text-ink">{aviso.titulo}</p>
            <p className="mt-0.5 text-sm leading-snug text-muted">
              {aviso.detalle}{' '}
              {aviso.enlace && (
                <Link to={aviso.enlace} className="font-semibold text-primary-ink underline-offset-2 hover:underline">
                  Ver más
                </Link>
              )}
            </p>
          </motion.div>
        </AnimatePresence>
        <div className="flex shrink-0 flex-col items-center sm:flex-row">
          {total > 1 && (
            <div className="hidden items-center sm:flex">
              <button type="button" onClick={() => setI((x) => (x - 1 + total) % total)} aria-label="Aviso anterior" className="grid h-11 w-11 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-ink">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <span className="tabular w-8 text-center text-xs font-semibold text-muted">
                {idx + 1}/{total}
              </span>
              <button type="button" onClick={() => setI((x) => x + 1)} aria-label="Aviso siguiente" className="grid h-11 w-11 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-ink">
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
          <button type="button" onClick={descartar} aria-label="Ocultar este aviso" className="grid h-11 w-11 place-items-center rounded-full text-subtle hover:bg-surface-2 hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
      {total > 1 && (
        <div className="flex justify-center gap-1.5 pb-3 sm:hidden">
          {lista.map((a, n) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setI(n)}
              aria-label={`Ver aviso ${n + 1} de ${total}`}
              aria-current={n === idx}
              className="grid h-6 w-6 place-items-center"
            >
              <span className={cn('h-1.5 rounded-full transition-all', n === idx ? 'w-5 bg-primary-ink' : 'w-1.5 bg-line')} />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
