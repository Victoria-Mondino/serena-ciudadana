import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Brush, Bug, ChevronDown, Construction, Leaf, MapPin, Recycle, Trash2, TreeDeciduous, type LucideIcon } from 'lucide-react'
import { Badge, Card, EmptyState, Segmented, Skeleton } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useAuth } from '@/context/AuthContext'
import { barrioDeDomicilio, getOperativos, NOMBRES_OPERATIVO, type Operativo, type TipoOperativo } from '@/services/operativos'
import { cn } from '@/lib/cn'

const estilo: Record<TipoOperativo, { icon: LucideIcon; color: string }> = {
  residuos: { icon: Trash2, color: 'bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-200' },
  reciclables: { icon: Recycle, color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' },
  verdes: { icon: Leaf, color: 'bg-lime-100 text-lime-700 dark:bg-lime-500/15 dark:text-lime-300' },
  bacheo: { icon: Construction, color: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300' },
  poda: { icon: TreeDeciduous, color: 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300' },
  descacharrado: { icon: Bug, color: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300' },
  barrido: { icon: Brush, color: 'bg-accent-soft text-accent-ink' },
}

const VISIBLES = 4

function FilaOperativo({ o, conDetalle }: { o: Operativo; conDetalle: boolean }) {
  const { icon: Icon, color } = estilo[o.tipo]
  return (
    <li className="flex gap-3">
      <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', color)}>
        <Icon className="h-[1.1rem] w-[1.1rem]" aria-hidden />
      </span>
      <div className="min-w-0 pt-0.5">
        <p className="text-sm font-semibold leading-tight text-ink">{NOMBRES_OPERATIVO[o.tipo]}</p>
        <p className="tabular mt-0.5 text-xs text-muted">{o.horario}</p>
        {conDetalle && <p className="mt-1 text-xs leading-snug text-muted">{o.detalle}</p>}
      </div>
    </li>
  )
}

export function HoyEnBarrios() {
  const { usuario } = useAuth()
  const [dia, setDia] = useState<'hoy' | 'manana'>('hoy')
  const [verTodos, setVerTodos] = useState(false)
  const [abierto, setAbierto] = useState<string | null>(null)
  const { data, status } = useAsync(() => getOperativos(dia === 'hoy' ? 0 : 1), [dia])

  const miBarrio = barrioDeDomicilio(usuario?.domicilio, usuario?.barrio)
  const grupos = data
    ? [...data.porBarrio].sort((a, b) => Number(b.barrio === miBarrio) - Number(a.barrio === miBarrio))
    : []
  const visibles = verTodos ? grupos : grupos.slice(0, VISIBLES)
  const cuando = dia === 'hoy' ? 'hoy' : 'mañana'

  return (
    <section aria-labelledby="barrios-titulo">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <MapPin className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-2xs font-extrabold uppercase tracking-[0.14em] text-subtle">Servicios municipales</p>
            <h2 id="barrios-titulo" className="text-lg font-extrabold leading-tight text-ink">
              {dia === 'hoy' ? 'Hoy' : 'Mañana'} en los barrios
            </h2>
          </div>
        </div>
        <Segmented
          label="Elegí el día"
          value={dia}
          onChange={(v) => {
            setDia(v)
            setAbierto(null)
          }}
          className="w-full sm:w-40 sm:shrink-0"
          options={[
            { value: 'hoy', label: 'Hoy' },
            { value: 'manana', label: 'Mañana' },
          ]}
        />
      </div>

      <Card padding="none" className={cn('overflow-hidden transition-opacity', status === 'cargando' && data && 'opacity-50')} aria-busy={status === 'cargando'}>
        {status === 'cargando' && !data ? (
          <div className="space-y-4 p-5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="h-9 w-9" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : !data || (!data.generales.length && !grupos.length) ? (
          <EmptyState
            compact
            icon={<MapPin className="h-7 w-7" />}
            title={`No hay servicios programados para ${cuando}`}
            description="Los domingos y feriados solo funciona la guardia municipal."
          />
        ) : (
          <>
            {data.generales.length > 0 && (
              <div className="border-b border-line bg-emerald-50/70 px-4 py-3.5 dark:bg-emerald-500/10 sm:px-5">
                <p className="text-2xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">En toda la ciudad</p>
                <ul className="mt-2 space-y-2">
                  {data.generales.map((o) => (
                    <FilaOperativo key={o.id} o={o} conDetalle />
                  ))}
                </ul>
              </div>
            )}

            <ul className="divide-y divide-line">
              {visibles.map(({ barrio, operativos }) => {
                const expandido = abierto === barrio
                const esMio = barrio === miBarrio
                return (
                  <li key={barrio} className={cn('px-4 pb-4 sm:px-5', esMio && 'bg-primary-soft/40')}>
                    <button
                      type="button"
                      onClick={() => setAbierto(expandido ? null : barrio)}
                      aria-expanded={expandido}
                      className="flex min-h-[48px] w-full items-center gap-2 pt-1 text-left"
                    >
                        <MapPin className="h-4 w-4 shrink-0 text-primary-ink" aria-hidden />
                        <span className="font-bold text-ink">{barrio}</span>
                        {esMio && (
                          <Badge tone="primary" size="sm">
                            Tu barrio
                          </Badge>
                        )}
                        <span className="ml-auto flex items-center gap-1 text-xs font-semibold text-muted">
                          {expandido ? 'Menos' : 'Detalles'}
                          <ChevronDown className={cn('h-4 w-4 transition-transform', expandido && 'rotate-180')} aria-hidden />
                        </span>
                    </button>
                    <ul className="mt-1 grid gap-3 sm:grid-cols-2">
                      {operativos.map((o) => (
                        <FilaOperativo key={o.id} o={o} conDetalle={expandido} />
                      ))}
                    </ul>
                  </li>
                )
              })}
            </ul>

            <AnimatePresence initial={false}>
              {grupos.length > VISIBLES && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border-t border-line">
                  <button
                    type="button"
                    onClick={() => setVerTodos((v) => !v)}
                    className="flex min-h-[48px] w-full items-center justify-center gap-1.5 text-sm font-semibold text-primary-ink hover:bg-surface-2/60"
                  >
                    {verTodos ? 'Ver menos barrios' : `Ver los ${grupos.length} barrios`}
                    <ChevronDown className={cn('h-4 w-4 transition-transform', verTodos && 'rotate-180')} aria-hidden />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </Card>
    </section>
  )
}
