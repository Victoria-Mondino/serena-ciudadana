import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Info, MapPin, Video } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui'
import { LivePlayer } from '@/components/camara/LivePlayer'
import { MiniaturaCamara } from '@/components/camara/MiniaturaCamara'
import { useCamaraConRespaldo } from '@/hooks/useCamaraConRespaldo'

export function CamaraEnVivo() {
  const { camara, lista, elegir, onFalla, aviso } = useCamaraConRespaldo()
  if (!camara) return null
  const otras = lista.filter((c) => c.id !== camara.id).slice(0, 8)

  return (
    <section aria-labelledby="camara-titulo">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300">
            <Video className="h-5 w-5" aria-hidden />
            <span className="absolute -right-0.5 -top-0.5 h-3 w-3 animate-live-pulse rounded-full bg-red-600 ring-2 ring-bg" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-2xs font-extrabold uppercase tracking-[0.14em] text-red-700 dark:text-red-400">En vivo ahora</p>
            <h2 id="camara-titulo" className="text-lg font-extrabold leading-tight text-ink">
              Cámaras de Argentina
            </h2>
          </div>
        </div>
        <Link to={`/camara?cam=${camara.id}`} className="flex min-h-[44px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-2 text-sm font-semibold text-primary-ink hover:underline">
          Ver todas <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      <Card padding="none" className="overflow-hidden">
        <LivePlayer key={camara.id} camara={camara} lazy onFalla={onFalla} />
        <div className="space-y-3 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-bold text-ink">{camara.nombre}</p>
              <p className="mt-0.5 flex items-center gap-1 truncate text-sm text-muted">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
                {camara.ubicacion}
              </p>
            </div>
            {camara.fuente && <p className="shrink-0 pt-0.5 text-2xs text-subtle">Fuente: {camara.fuente}</p>}
          </div>

          <AnimatePresence>
            {aviso && (
              <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} role="status" className="flex gap-2 overflow-hidden rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
                <Info className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden /> {aviso}
              </motion.p>
            )}
          </AnimatePresence>

          {otras.length > 0 && (
            <div>
              <p className="mb-2 text-2xs font-bold uppercase tracking-wider text-subtle">Otras cámaras</p>
              <ul className="no-scrollbar -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0 lg:grid-cols-8">
                {otras.map((c) => (
                  <li key={c.id} className="w-[8.5rem] shrink-0 snap-start sm:w-auto">
                    <MiniaturaCamara camara={c} compacta onClick={() => elegir(c.id)} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Card>
    </section>
  )
}
