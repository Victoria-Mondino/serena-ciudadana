import { useMemo, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Building2, CalendarRange, ChevronDown, History, Home, PartyPopper, Search, X } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge, Button, ButtonLink, Card, Checkbox, EmptyState, ErrorState, Segmented, Skeleton } from '@/components/ui'
import { Patente } from '@/components/cuenta/Patente'
import { CuotaFila } from '@/components/deudas/CuotaFila'
import { PagoModal } from '@/components/deudas/PagoModal'
import { PlanModal } from '@/components/deudas/PlanModal'
import { useAuth } from '@/context/AuthContext'
import { useAsync } from '@/hooks/useAsync'
import { getCuentasCalculadas, getPlanes, getResumenDeuda, NOMBRE_TRIBUTO, type Cuota, type TipoTributo } from '@/services/deudas'
import { formatDate, formatMoney } from '@/lib/format'
import { cn } from '@/lib/cn'
import { useBarraAccion } from '@/hooks/useBarraAccion'

interface CuentaVista {
  id: string
  titulo: string
  subtitulo: string
  icono: ReactNode
  cuotas: Cuota[]
}

export default function Deudas() {
  const { usuario } = useAuth()
  const dni = usuario!.dni
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tributo') as TipoTributo) || 'inmuebles'
  const [version, setVersion] = useState(0)
  const cuentas = useAsync(() => getCuentasCalculadas(dni), [dni, version])
  const resumen = useAsync(() => getResumenDeuda(dni), [dni, version])
  const planes = useMemo(() => getPlanes(dni), [dni, version])
  const [seleccion, setSeleccion] = useState<Set<string>>(new Set())
  const [pagando, setPagando] = useState<Cuota[] | null>(null)
  const [plan, setPlan] = useState(false)

  useBarraAccion(seleccion.size > 0)
  const todas = useMemo(
    () => (cuentas.data ? [...cuentas.data.inmuebles, ...cuentas.data.vehiculos, ...cuentas.data.comercios].flatMap((c) => c.cuotas) : []),
    [cuentas.data],
  )
  const seleccionadas = todas.filter((c) => seleccion.has(c.id))
  const totalSel = seleccionadas.reduce((a, c) => a + c.total, 0)
  const vencidas = todas.filter((c) => c.estado === 'vencida')

  const vistas: Record<TipoTributo, CuentaVista[]> = useMemo(() => {
    const d = cuentas.data
    if (!d) return { inmuebles: [], vehiculos: [], comercios: [] }
    return {
      inmuebles: d.inmuebles.map((i) => ({ id: i.id, titulo: i.direccion, subtitulo: `Partida ${i.partida} · ${i.tipo}`, icono: <IconoCuenta icon={<Home className="h-5 w-5" />} />, cuotas: i.cuotas })),
      vehiculos: d.vehiculos.map((v) => ({ id: v.id, titulo: v.descripcion, subtitulo: v.tipo, icono: <Patente dominio={v.dominio} />, cuotas: v.cuotas })),
      comercios: d.comercios.map((c) => ({ id: c.id, titulo: c.nombre, subtitulo: `${c.rubro} · CUIT ${c.cuit}`, icono: <IconoCuenta icon={<Building2 className="h-5 w-5" />} />, cuotas: c.cuotas })),
    }
  }, [cuentas.data])

  const pendientes = (l: CuentaVista[]) => l.flatMap((c) => c.cuotas).filter((q) => q.estado === 'vencida' || q.estado === 'por-vencer').length

  const toggle = (ids: string[], v: boolean) =>
    setSeleccion((s) => {
      const n = new Set(s)
      ids.forEach((id) => (v ? n.add(id) : n.delete(id)))
      return n
    })

  const refrescar = () => {
    setSeleccion(new Set())
    setVersion((x) => x + 1)
  }

  return (
    <>
      <PageHeader
        title="Deudas e impuestos"
        subtitle="Tasas, patentes y comercios"
        actions={
          <ButtonLink to="/deudas/historial" variant="ghost" size="sm" className="hidden text-primary-ink sm:inline-flex" leftIcon={<History className="h-4 w-4" />}>
            Historial de pagos
          </ButtonLink>
        }
      />
      <div className={cn('mx-auto max-w-6xl space-y-5 px-4 pt-4 sm:px-6 lg:px-10 lg:pt-0', seleccion.size ? 'pb-36' : 'pb-6')}>
        {/* Resumen */}
        {resumen.status === 'error' ? (
          <Card padding="none">
            <ErrorState onRetry={resumen.retry} />
          </Card>
        ) : !resumen.data ? (
          <Skeleton className="h-56" rounded="rounded-3xl" />
        ) : (
          <section aria-label="Resumen de deuda" className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-900 to-brand-950 p-5 text-white shadow-lift sm:p-7">
            <div className="absolute -right-20 -top-24 -z-10 h-64 w-64 rounded-full bg-celeste-400/25 blur-3xl" aria-hidden />
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-sm font-semibold text-white/75">Total adeudado</p>
                <p className="tabular mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">{formatMoney(resumen.data.total)}</p>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  <Pill punto="bg-red-400" label="Vencido" valor={resumen.data.vencido} detalle={`${resumen.data.cuotasVencidas} cuota${resumen.data.cuotasVencidas === 1 ? '' : 's'}`} />
                  <Pill
                    punto="bg-amber-300"
                    label="Por vencer"
                    valor={resumen.data.porVencer}
                    detalle={resumen.data.proximoVencimiento ? `próx. ${formatDate(resumen.data.proximoVencimiento.vencimiento, { day: 'numeric', month: 'short' }).replace('.', '')}` : '—'}
                  />
                  {resumen.data.enPlan > 0 && <Pill punto="bg-celeste-300" label="En plan de pagos" valor={resumen.data.enPlan} detalle={`${planes.length} plan${planes.length > 1 ? 'es' : ''}`} />}
                </div>
              </div>
              {resumen.data.vencido > 0 ? (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button variant="glass" leftIcon={<CalendarRange className="h-4 w-4" />} onClick={() => setPlan(true)}>
                    Plan de pagos
                  </Button>
                  <Button variant="white" onClick={() => setPagando(vencidas)}>
                    Pagar lo vencido
                  </Button>
                </div>
              ) : (
                <p className="flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-3 text-sm font-semibold">
                  <PartyPopper className="h-5 w-5 text-celeste-300" aria-hidden /> No tenés cuotas vencidas. ¡Gracias por estar al día!
                </p>
              )}
            </div>
          </section>
        )}

        {/* Planes activos */}
        {planes.map((p) => (
          <Card key={p.id} padding="sm" className="flex flex-wrap items-center gap-3 border-celeste-300/60 bg-accent-soft/40">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent-ink">
              <CalendarRange className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-ink">
                Plan de pagos {p.numero} · {p.cuotas} cuotas de {formatMoney(p.valorCuota)}
              </p>
              <p className="text-xs text-muted">
                Anticipo {formatMoney(p.anticipo)} · primera cuota el {formatDate(p.primerVencimiento, { day: 'numeric', month: 'long' })}
              </p>
            </div>
            <Badge tone="info" dot>
              Activo
            </Badge>
          </Card>
        ))}

        {/* Pestañas por tributo */}
        <Segmented
          label="Tributo"
          scrollable
          value={tab}
          onChange={(v) => setParams({ tributo: v }, { replace: true })}
          options={[
            { value: 'inmuebles', label: 'Inmuebles', count: pendientes(vistas.inmuebles) },
            { value: 'vehiculos', label: 'Patentes', count: pendientes(vistas.vehiculos) },
            { value: 'comercios', label: 'Comercios', count: pendientes(vistas.comercios) },
          ]}
        />
        <p className="-mt-2 text-sm text-muted">{NOMBRE_TRIBUTO[tab]}</p>

        {cuentas.status === 'error' ? (
          <Card padding="none">
            <ErrorState onRetry={cuentas.retry} />
          </Card>
        ) : !cuentas.data ? (
          <div className="space-y-4">
            {[0, 1].map((i) => (
              <Skeleton key={i} className="h-64" rounded="rounded-3xl" />
            ))}
          </div>
        ) : vistas[tab].length === 0 ? (
          <Card padding="none">
            <EmptyState
              icon={tab === 'inmuebles' ? <Home className="h-7 w-7" /> : <Building2 className="h-7 w-7" />}
              title={`No tenés ${tab === 'inmuebles' ? 'inmuebles' : tab === 'vehiculos' ? 'vehículos' : 'comercios'} asociados`}
              description="Si sos titular, podés asociarlos desde Mi Cuenta."
              action={
                <ButtonLink to="/cuenta" variant="outline">
                  Ir a Mi Cuenta
                </ButtonLink>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 [&>*]:min-w-0">
            {vistas[tab].map((c) => (
              <CuentaCard key={c.id} cuenta={c} seleccion={seleccion} onToggle={toggle} />
            ))}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <Link to="/deudas/historial" className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 transition-colors hover:bg-surface-2 sm:hidden">
            <History className="h-5 w-5 text-primary-ink" aria-hidden />
            <span className="flex-1 text-sm font-semibold text-ink">Historial de pagos y comprobantes</span>
          </Link>
          <Link to="/deudas/consulta" className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 transition-colors hover:bg-surface-2">
            <Search className="h-5 w-5 text-primary-ink" aria-hidden />
            <span className="flex-1 text-sm font-semibold text-ink">Consultar otra partida o dominio</span>
          </Link>
        </div>
      </div>

      {/* Barra de pago */}
      <AnimatePresence>
        {seleccion.size > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 36 }}
            className="fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 px-3 pb-2 lg:bottom-0 lg:left-72 lg:px-10 lg:pb-5"
          >
            <div className="mx-auto flex max-w-4xl items-center gap-3 rounded-2xl border border-line bg-surface/95 p-3 pl-4 shadow-lift backdrop-blur-xl">
              <button type="button" onClick={() => setSeleccion(new Set())} aria-label="Quitar selección" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-2">
                <X className="h-5 w-5" />
              </button>
              <div className="min-w-0 flex-1" aria-live="polite">
                <p className="text-xs text-muted">
                  {seleccion.size} cuota{seleccion.size > 1 ? 's' : ''} seleccionada{seleccion.size > 1 ? 's' : ''}
                </p>
                <p className="tabular truncate text-lg font-extrabold text-ink">{formatMoney(totalSel)}</p>
              </div>
              <Button onClick={() => setPagando(seleccionadas)}>Pagar</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <PagoModal cuotas={pagando} dni={dni} onClose={() => setPagando(null)} onPagado={refrescar} />
      <PlanModal open={plan} onClose={() => setPlan(false)} dni={dni} vencidas={vencidas} onAdherido={refrescar} />
    </>
  )
}

function IconoCuenta({ icon }: { icon: ReactNode }) {
  return <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-muted">{icon}</span>
}

function Pill({ punto, label, valor, detalle }: { punto: string; label: string; valor: number; detalle: string }) {
  return (
    <div className="rounded-2xl bg-white/10 px-3.5 py-2.5 ring-1 ring-white/10">
      <p className="flex items-center gap-1.5 text-xs font-semibold text-white/75">
        <span className={cn('h-2 w-2 rounded-full', punto)} aria-hidden /> {label}
      </p>
      <p className="tabular mt-0.5 text-base font-bold">{formatMoney(valor)}</p>
      <p className="text-2xs text-white/60">{detalle}</p>
    </div>
  )
}

function CuentaCard({ cuenta, seleccion, onToggle }: { cuenta: CuentaVista; seleccion: Set<string>; onToggle: (ids: string[], v: boolean) => void }) {
  const [verPagadas, setVerPagadas] = useState(false)
  const pendientes = cuenta.cuotas.filter((q) => q.estado !== 'pagada')
  const pagadas = cuenta.cuotas.filter((q) => q.estado === 'pagada')
  const seleccionables = pendientes.filter((q) => q.estado === 'vencida' || q.estado === 'por-vencer')
  const marcadas = seleccionables.filter((q) => seleccion.has(q.id)).length
  const vencidas = pendientes.filter((q) => q.estado === 'vencida').length
  const deuda = pendientes.filter((q) => q.estado !== 'en-plan').reduce((a, q) => a + q.total, 0)

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="flex items-center gap-3 border-b border-line p-4 sm:p-5">
        {cuenta.icono}
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold text-ink">{cuenta.titulo}</p>
          <p className="truncate text-xs text-muted">{cuenta.subtitulo}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="tabular text-sm font-extrabold text-ink">{formatMoney(deuda)}</p>
          {vencidas > 0 ? (
            <Badge tone="danger" dot size="sm">
              {vencidas} vencida{vencidas > 1 ? 's' : ''}
            </Badge>
          ) : (
            <Badge tone="success" dot size="sm">
              Al día
            </Badge>
          )}
        </div>
      </div>

      {seleccionables.length > 0 && (
        <div className="flex items-center gap-1 border-b border-line bg-surface-2/50 py-0.5 pl-1.5 pr-4">
          <Checkbox
            checked={marcadas === seleccionables.length}
            indeterminate={marcadas > 0 && marcadas < seleccionables.length}
            onChange={(v) => onToggle(seleccionables.map((q) => q.id), v)}
            label={`Seleccionar todas las cuotas pendientes de ${cuenta.titulo}`}
          />
          <span className="text-xs font-semibold text-muted">Seleccionar todas ({seleccionables.length})</span>
        </div>
      )}

      {pendientes.length > 0 ? (
        <ul className="divide-y divide-line">
          {pendientes.map((q) => (
            <CuotaFila key={q.id} cuota={q} seleccionada={seleccion.has(q.id)} onToggle={(v) => onToggle([q.id], v)} />
          ))}
        </ul>
      ) : (
        <p className="px-5 py-6 text-center text-sm font-semibold text-emerald-700 dark:text-emerald-300">Todas las cuotas están pagas.</p>
      )}

      {pagadas.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setVerPagadas((v) => !v)}
            aria-expanded={verPagadas}
            className="flex min-h-[48px] w-full items-center justify-center gap-1.5 border-t border-line text-sm font-semibold text-primary-ink hover:bg-surface-2/60"
          >
            {verPagadas ? 'Ocultar' : 'Ver'} {pagadas.length} cuota{pagadas.length > 1 ? 's' : ''} pagada{pagadas.length > 1 ? 's' : ''}
            <ChevronDown className={cn('h-4 w-4 transition-transform', verPagadas && 'rotate-180')} aria-hidden />
          </button>
          <AnimatePresence initial={false}>
            {verPagadas && (
              <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="divide-y divide-line overflow-hidden border-t border-line">
                {pagadas.map((q) => (
                  <CuotaFila key={q.id} cuota={q} seleccionada={false} onToggle={() => {}} />
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </>
      )}
    </Card>
  )
}
