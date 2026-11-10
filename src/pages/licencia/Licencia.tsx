import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, BadgeCheck, CalendarPlus, Cake, Check, ChevronDown, FileText, Info, RefreshCw, Sparkles, TimerReset, TrendingUp } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { ButtonLink, Card, Segmented } from '@/components/ui'
import { Simulador } from '@/components/licencia/Simulador'
import { CATEGORIAS, COSTOS, DOCUMENTACION, FAQ, PASOS, type Categoria } from '@/services/licencia'
import { formatMoney } from '@/lib/format'
import { cn } from '@/lib/cn'

type Tab = 'requisitos' | 'pasos' | 'costos' | 'examen' | 'faq'

const accesos = [
  { sub: 'original', titulo: 'Original', detalle: 'Tu primera licencia', icon: Sparkles },
  { sub: 'renovacion', titulo: 'Renovación', detalle: 'Si vence o venció', icon: RefreshCw },
  { sub: 'ampliacion', titulo: 'Ampliación', detalle: 'Sumar categoría', icon: TrendingUp },
]

export default function Licencia() {
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as Tab) || 'requisitos'

  return (
    <>
      <PageHeader title="Licencia de conducir" subtitle="Requisitos, costos y simulador de examen" back />
      <div className="mx-auto max-w-6xl space-y-5 px-4 pb-6 pt-4 sm:px-6 lg:px-10 lg:pt-0">
        {/* Accesos directos al turno */}
        <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-celeste-700 via-brand-800 to-brand-950 p-5 text-white shadow-lift sm:p-7" aria-labelledby="lic-turno">
          <div className="absolute -right-16 -top-20 -z-10 h-64 w-64 rounded-full bg-celeste-300/30 blur-3xl" aria-hidden />
          <h2 id="lic-turno" className="text-xl font-extrabold sm:text-2xl">
            Sacá tu turno en el Centro de Licencias
          </h2>
          <p className="mt-1 text-sm text-white/80">Lunes a viernes de 7:30 a 13:00 · Av. San Martín 450</p>
          <ul className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
            {accesos.map(({ sub, titulo, detalle, icon: Icon }) => (
              <li key={sub}>
                <ButtonLink
                  to={`/turnos?tramite=licencia&sub=${sub}`}
                  variant="glass"
                  className="!h-auto w-full flex-col !items-start gap-1 whitespace-normal rounded-2xl p-3 text-left sm:p-4"
                >
                  <Icon className="h-5 w-5 text-celeste-200" aria-hidden />
                  <span className="text-[0.8125rem] font-bold sm:text-base">{titulo}</span>
                  <span className="hidden text-xs font-medium text-white/70 sm:block">{detalle}</span>
                </ButtonLink>
              </li>
            ))}
          </ul>
        </section>

        <Segmented
          label="Secciones de licencia"
          scrollable
          value={tab}
          onChange={(v) => setParams({ tab: v }, { replace: true })}
          options={[
            { value: 'requisitos', label: 'Requisitos' },
            { value: 'pasos', label: 'Pasos' },
            { value: 'costos', label: 'Costos' },
            { value: 'examen', label: 'Simulador' },
            { value: 'faq', label: 'Preguntas' },
          ]}
        />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            {tab === 'requisitos' && <Requisitos />}
            {tab === 'pasos' && <Pasos />}
            {tab === 'costos' && <Costos />}
            {tab === 'examen' && <Simulador />}
            {tab === 'faq' && <Faq />}
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  )
}

function Requisitos() {
  const [cat, setCat] = useState<Categoria['id']>('B')
  const c = CATEGORIAS.find((x) => x.id === cat)!
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-4">
        <div role="radiogroup" aria-label="Categoría de licencia" className="grid grid-cols-5 gap-2">
          {CATEGORIAS.map((x) => {
            const activo = x.id === cat
            return (
              <button
                key={x.id}
                type="button"
                role="radio"
                aria-checked={activo}
                aria-label={`Clase ${x.id}: ${x.nombre}`}
                onClick={() => setCat(x.id)}
                className={cn(
                  'flex flex-col items-center rounded-2xl border py-3 transition-colors',
                  activo ? 'border-primary bg-primary text-primary-fg shadow-md shadow-primary/25' : 'border-line bg-surface text-ink hover:bg-surface-2',
                )}
              >
                <span className="text-2xl font-extrabold leading-none">{x.id}</span>
                <span className={cn('mt-1 hidden text-2xs font-semibold sm:block', activo ? 'text-white/80' : 'text-muted')}>{x.nombre.split(' ')[0]}</span>
              </button>
            )
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={cat} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }}>
            <Card>
              <p className="text-xs font-bold uppercase tracking-wider text-subtle">Clase {c.id}</p>
              <h3 className="mt-0.5 text-xl font-extrabold text-ink">{c.nombre}</h3>
              <p className="mt-1 text-sm text-muted">{c.descripcion}</p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Dato icon={<Cake className="h-4 w-4" />} label="Edad mínima" valor={c.edadMinima} />
                <Dato icon={<TimerReset className="h-4 w-4" />} label="Vigencia" valor={c.vigencia} />
              </div>

              <h4 className="mt-5 text-sm font-bold text-ink">Subclases</h4>
              <ul className="mt-2 flex flex-wrap gap-2">
                {c.subclases.map((s) => (
                  <li key={s} className="rounded-xl bg-surface-2 px-3 py-1.5 text-xs font-semibold text-ink">
                    {s}
                  </li>
                ))}
              </ul>

              <h4 className="mt-5 text-sm font-bold text-ink">Requisitos de esta categoría</h4>
              <ul className="mt-2 space-y-2 text-sm text-muted">
                {c.requisitos.map((r) => (
                  <li key={r} className="flex gap-2">
                    <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary-ink" aria-hidden /> {r}
                  </li>
                ))}
              </ul>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>

      <Card className="h-fit">
        <h3 className="flex items-center gap-2 font-bold text-ink">
          <FileText className="h-5 w-5 text-primary-ink" aria-hidden /> Documentación para todas las categorías
        </h3>
        <ul className="mt-3 space-y-2.5 text-sm text-ink">
          {DOCUMENTACION.map((d) => (
            <li key={d} className="flex gap-2.5">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
              </span>
              {d}
            </li>
          ))}
        </ul>
        <ButtonLink to="/turnos?tramite=licencia" fullWidth className="mt-5" leftIcon={<CalendarPlus className="h-4 w-4" />}>
          Sacar turno
        </ButtonLink>
      </Card>
    </div>
  )
}

function Dato({ icon, label, valor }: { icon: React.ReactNode; label: string; valor: string }) {
  return (
    <div className="rounded-2xl bg-surface-2/70 p-3">
      <p className="flex items-center gap-1.5 text-xs font-semibold text-muted">
        {icon}
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-ink">{valor}</p>
    </div>
  )
}

function Pasos() {
  return (
    <Card>
      <ol className="relative space-y-6">
        {PASOS.map((p, i) => (
          <li key={p.titulo} className="relative flex gap-4">
            {i < PASOS.length - 1 && <span className="absolute left-[1.1875rem] top-11 h-[calc(100%-1.25rem)] w-0.5 bg-line" aria-hidden />}
            <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-sm font-extrabold text-primary-fg shadow-md shadow-primary/25">{i + 1}</span>
            <div className="min-w-0 pt-1.5">
              <h3 className="flex flex-wrap items-center gap-2 font-bold text-ink">
                {p.titulo}
                {p.aplica !== 'todos' && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-2xs font-bold text-accent-ink">Solo original y ampliación</span>}
              </h3>
              <p className="mt-1 text-sm text-muted">{p.detalle}</p>
            </div>
          </li>
        ))}
      </ol>
      <ButtonLink to="/turnos?tramite=licencia" className="mt-6" rightIcon={<ArrowRight className="h-4 w-4" />}>
        Empezar: sacar turno
      </ButtonLink>
    </Card>
  )
}

function Costos() {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <Card padding="none" className="overflow-hidden">
        <table className="w-full text-sm">
          <caption className="sr-only">Costos de la licencia de conducir</caption>
          <thead>
            <tr className="border-b border-line bg-surface-2/60 text-left text-xs uppercase tracking-wider text-muted">
              <th scope="col" className="px-5 py-3 font-semibold">
                Trámite
              </th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">
                Tasa municipal
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {COSTOS.map((c) => (
              <tr key={c.concepto}>
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-ink">{c.concepto}</p>
                  <p className="text-xs text-muted">{c.detalle}</p>
                </td>
                <td className="tabular px-5 py-3.5 text-right font-bold text-ink">{c.valor === 0 ? <span className="text-emerald-700 dark:text-emerald-300">Sin cargo</span> : formatMoney(c.valor, { decimals: false })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <div className="space-y-4">
        <Card className="border-amber-200 bg-amber-50/60 dark:border-amber-500/25 dark:bg-amber-500/10">
          <p className="flex items-center gap-2 font-bold text-ink">
            <Info className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden /> Además, el CENAT
          </p>
          <p className="mt-2 text-sm text-muted">El Certificado Nacional de Antecedentes de Tránsito es un trámite nacional y se paga aparte, en línea, antes del turno. Su valor lo fija la Agencia Nacional de Seguridad Vial.</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">
            Valores de referencia 2026 según la Ordenanza Tarifaria municipal. Las personas con Certificado Único de Discapacidad y los mayores de 70 años no pagan la tasa municipal.
          </p>
          <p className="mt-3 text-sm text-muted">Pagás en el Centro de Licencias con tarjeta, transferencia o QR el día del turno.</p>
        </Card>
      </div>
    </div>
  )
}

function Faq() {
  const [abierta, setAbierta] = useState<number | null>(0)
  return (
    <Card padding="none" className="overflow-hidden">
      <ul className="divide-y divide-line">
        {FAQ.map((f, i) => {
          const open = abierta === i
          return (
            <li key={f.p}>
              <h3>
                <button
                  type="button"
                  onClick={() => setAbierta(open ? null : i)}
                  aria-expanded={open}
                  aria-controls={`faq-${i}`}
                  className="flex min-h-[56px] w-full items-center gap-3 px-5 py-4 text-left font-semibold text-ink hover:bg-surface-2/60"
                >
                  <span className="flex-1">{f.p}</span>
                  <ChevronDown className={cn('h-5 w-5 shrink-0 text-subtle transition-transform', open && 'rotate-180')} aria-hidden />
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div id={`faq-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <p className="px-5 pb-5 text-sm leading-relaxed text-muted">{f.r}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
