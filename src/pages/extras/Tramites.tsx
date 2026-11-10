import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Building2, CalendarClock, ChevronDown, Clock, Globe, Search, SearchX, Store, Wallet } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge, Button, ButtonLink, Card, EmptyState, Input, Segmented } from '@/components/ui'
import { useDebounced } from '@/hooks/useDebounced'
import data from '@/data/tramites-guia.json'
import { cn } from '@/lib/cn'

interface TramiteGuia {
  id: string
  nombre: string
  categoria: string
  area: string
  descripcion: string
  requisitos: string[]
  costo: string
  demora: string
  modalidad: 'online' | 'turno' | 'presencial'
  accion: { texto: string; enlace: string } | null
}

const TRAMITES = data as TramiteGuia[]
const CATEGORIAS = Array.from(new Set(TRAMITES.map((t) => t.categoria)))

const modalidades = {
  online: { label: '100% online', tone: 'success' as const, icon: Globe },
  turno: { label: 'Con turno', tone: 'info' as const, icon: CalendarClock },
  presencial: { label: 'Presencial', tone: 'neutral' as const, icon: Store },
}

const normalizar = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

export default function Tramites() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const cat = params.get('categoria') ?? 'Todos'
  const qd = useDebounced(q)
  const [abierto, setAbierto] = useState<string | null>(null)

  const set = (k: string, v: string) => {
    const p = new URLSearchParams(params)
    if (v && v !== 'Todos') p.set(k, v)
    else p.delete(k)
    setParams(p, { replace: true })
  }

  const resultados = useMemo(() => {
    const palabras = normalizar(qd.trim()).split(/\s+/).filter(Boolean)
    const puntaje = (t: TramiteGuia) => {
      const nombre = normalizar(t.nombre)
      if (palabras.every((p) => nombre.includes(p))) return 2
      if (palabras.every((p) => normalizar(`${t.nombre} ${t.descripcion}`).includes(p))) return 1
      return 0
    }
    return TRAMITES.filter((t) => {
      if (cat !== 'Todos' && t.categoria !== cat) return false
      const texto = normalizar([t.nombre, t.descripcion, t.area, t.categoria, ...t.requisitos].join(' '))
      return palabras.every((p) => texto.includes(p))
    }).sort((a, b) => (palabras.length ? puntaje(b) - puntaje(a) : 0))
  }, [qd, cat])

  return (
    <>
      <PageHeader title="Guía de trámites" subtitle="Qué necesitás, cuánto cuesta y dónde se hace" back />
      <div className="mx-auto max-w-4xl space-y-4 px-4 pb-6 pt-4 sm:px-6 lg:pt-0">
        <Input
          label="Buscar trámite"
          hideLabel
          type="search"
          placeholder="Buscar: libre deuda, habilitación, partida…"
          value={q}
          onChange={(e) => set('q', e.target.value)}
          leftIcon={<Search className="h-5 w-5" />}
        />
        <Segmented
          label="Categorías de trámites"
          scrollable
          value={cat}
          onChange={(v) => set('categoria', v)}
          options={[{ value: 'Todos', label: 'Todos', count: TRAMITES.length }, ...CATEGORIAS.map((c) => ({ value: c, label: c, count: TRAMITES.filter((t) => t.categoria === c).length }))]}
        />
        <p className="text-sm text-muted" aria-live="polite">
          {resultados.length === 1 ? '1 trámite' : `${resultados.length} trámites`}
        </p>

        {resultados.length === 0 ? (
          <Card padding="none">
            <EmptyState
              icon={<SearchX className="h-7 w-7" />}
              title="No encontramos ese trámite"
              description="Probá con otras palabras o consultá en Atención al Vecino al 0800-555-7373."
              action={
                <Button variant="outline" onClick={() => setParams({}, { replace: true })}>
                  Ver todos los trámites
                </Button>
              }
            />
          </Card>
        ) : (
          <ul className="space-y-3">
            {resultados.map((t) => {
              const open = abierto === t.id
              const m = modalidades[t.modalidad]
              const MIcon = m.icon
              return (
                <li key={t.id}>
                  <Card padding="none" className={cn('overflow-hidden transition-shadow', open && 'shadow-lift')}>
                    <button type="button" onClick={() => setAbierto(open ? null : t.id)} aria-expanded={open} aria-controls={`tr-${t.id}`} className="flex w-full items-start gap-3 p-4 text-left sm:p-5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={m.tone} size="sm">
                            <MIcon className="h-3 w-3" aria-hidden /> {m.label}
                          </Badge>
                          <span className="text-xs font-semibold text-subtle">{t.categoria}</span>
                        </div>
                        <h2 className="mt-1.5 font-bold text-ink">{t.nombre}</h2>
                        <p className="mt-0.5 text-sm text-muted">{t.descripcion}</p>
                      </div>
                      <ChevronDown className={cn('mt-1 h-5 w-5 shrink-0 text-subtle transition-transform', open && 'rotate-180')} aria-hidden />
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div id={`tr-${t.id}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                          <div className="border-t border-line px-4 pb-5 pt-4 sm:px-5">
                            <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                              <Dato icon={<Wallet className="h-4 w-4" />} label="Costo" valor={t.costo} />
                              <Dato icon={<Clock className="h-4 w-4" />} label="Demora" valor={t.demora} />
                              <Dato icon={<Building2 className="h-4 w-4" />} label="Dónde" valor={t.area} />
                            </dl>
                            <h3 className="mt-4 text-sm font-bold text-ink">Qué necesitás</h3>
                            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted marker:text-primary-ink">
                              {t.requisitos.map((r) => (
                                <li key={r}>{r}</li>
                              ))}
                            </ul>
                            {t.accion ? (
                              <ButtonLink to={t.accion.enlace} className="mt-4" rightIcon={<ArrowRight className="h-4 w-4" />}>
                                {t.accion.texto}
                              </ButtonLink>
                            ) : (
                              <p className="mt-4 rounded-xl bg-surface-2 p-3 text-sm text-muted">Se inicia en forma presencial en {t.area}, de lunes a viernes de 7:30 a 13:00.</p>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </>
  )
}

function Dato({ icon, label, valor }: { icon: React.ReactNode; label: string; valor: string }) {
  return (
    <div className="rounded-xl bg-surface-2/70 p-3">
      <dt className="flex items-center gap-1.5 text-xs text-muted">
        {icon}
        {label}
      </dt>
      <dd className="mt-0.5 font-semibold text-ink">{valor}</dd>
    </div>
  )
}
