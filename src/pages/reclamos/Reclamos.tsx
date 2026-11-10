import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronRight, ClipboardList, LogIn, MessageSquarePlus, Search } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, ButtonLink, Card, EmptyState, Input, Segmented, Skeleton } from '@/components/ui'
import { EstadoReclamoBadge, IconoCategoria, ProgresoReclamo } from '@/components/reclamos/Piezas'
import { useAuth } from '@/context/AuthContext'
import { useAsync } from '@/hooks/useAsync'
import { CATEGORIAS_RECLAMO, estadoActual, getReclamo, getReclamosDe, type Reclamo } from '@/services/reclamos'
import { formatRelative } from '@/lib/format'

export default function Reclamos() {
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const dni = usuario?.dni ?? 'invitado'
  const { data } = useAsync(() => getReclamosDe(dni), [dni])
  const [filtro, setFiltro] = useState<'todos' | 'abiertos' | 'resueltos'>('todos')
  const [numero, setNumero] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [errorBusqueda, setErrorBusqueda] = useState<string>()

  const buscar = async (e: FormEvent) => {
    e.preventDefault()
    if (numero.trim().length < 3) {
      setErrorBusqueda('Ingresá el número que te dimos al hacer el reclamo (ej.: R-2026-00587).')
      return
    }
    setBuscando(true)
    const r = await getReclamo(numero)
    setBuscando(false)
    if (r) navigate(`/reclamos/${r.numero}`)
    else setErrorBusqueda('No encontramos un reclamo con ese número. Revisá que esté bien escrito.')
  }

  const lista = (data ?? []).filter((r) => (filtro === 'todos' ? true : filtro === 'resueltos' ? estadoActual(r) === 'resuelto' : estadoActual(r) !== 'resuelto'))
  const abiertos = (data ?? []).filter((r) => estadoActual(r) !== 'resuelto').length

  return (
    <>
      <PageHeader title="Reclamos" subtitle="Ayudanos a cuidar la ciudad" />
      <div className="mx-auto max-w-5xl space-y-5 px-4 pb-6 pt-4 sm:px-6 lg:px-10 lg:pt-0">
        <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-orange-700 via-orange-800 to-red-900 p-5 text-white shadow-lift sm:p-7" aria-labelledby="rec-cta">
          <div className="absolute -right-16 -top-20 -z-10 h-56 w-56 rounded-full bg-yellow-300/30 blur-3xl" aria-hidden />
          <h2 id="rec-cta" className="text-xl font-extrabold sm:text-2xl">
            ¿Viste algo que hay que arreglar?
          </h2>
          <p className="mt-1 text-sm text-white/85">Contanos qué pasa y dónde. Te damos un número para seguirlo.</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {CATEGORIAS_RECLAMO.map((c) => (
              <li key={c.id}>
                <Link to={`/reclamos/nuevo?categoria=${c.id}`} className="inline-flex min-h-[40px] items-center rounded-full bg-white/15 px-4 text-sm font-semibold ring-1 ring-white/25 backdrop-blur transition-colors hover:bg-white/25">
                  {c.nombre}
                </Link>
              </li>
            ))}
          </ul>
          <ButtonLink to="/reclamos/nuevo" variant="white" className="mt-5" leftIcon={<MessageSquarePlus className="h-4 w-4" />}>
            Hacer un reclamo
          </ButtonLink>
        </section>

        <Card>
          <h2 className="font-bold text-ink">Seguí un reclamo</h2>
          <form onSubmit={buscar} noValidate className="mt-3 flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <Input
                label="Número de seguimiento"
                hideLabel
                placeholder="R-2026-00587"
                value={numero}
                onChange={(e) => {
                  setNumero(e.target.value.toUpperCase())
                  setErrorBusqueda(undefined)
                }}
                error={errorBusqueda}
                leftIcon={<Search className="h-5 w-5" />}
                className="uppercase tracking-wider"
              />
            </div>
            <Button type="submit" loading={buscando}>
              Buscar
            </Button>
          </form>
        </Card>

        <section aria-labelledby="mis-reclamos">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 id="mis-reclamos" className="text-lg font-bold text-ink">
              {usuario ? 'Mis reclamos' : 'Reclamos desde este dispositivo'}
            </h2>
            {data && data.length > 0 && (
              <Segmented
                label="Filtrar reclamos"
                scrollable
                value={filtro}
                onChange={setFiltro}
                options={[
                  { value: 'todos', label: 'Todos', count: data.length },
                  { value: 'abiertos', label: 'Abiertos', count: abiertos },
                  { value: 'resueltos', label: 'Resueltos', count: data.length - abiertos },
                ]}
              />
            )}
          </div>

          {!data ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-28" rounded="rounded-3xl" />
              ))}
            </div>
          ) : data.length === 0 ? (
            <Card padding="none">
              <EmptyState
                icon={<ClipboardList className="h-7 w-7" />}
                title="Todavía no hiciste reclamos"
                description={usuario ? 'Cuando hagas uno, vas a poder seguir su estado desde acá.' : 'Si ya hiciste reclamos con tu cuenta, ingresá para verlos.'}
                action={
                  usuario ? (
                    <ButtonLink to="/reclamos/nuevo" leftIcon={<MessageSquarePlus className="h-4 w-4" />}>
                      Hacer un reclamo
                    </ButtonLink>
                  ) : (
                    <ButtonLink to="/cuenta?volver=/reclamos" variant="outline" leftIcon={<LogIn className="h-4 w-4" />}>
                      Ingresar
                    </ButtonLink>
                  )
                }
              />
            </Card>
          ) : lista.length === 0 ? (
            <p className="rounded-2xl bg-surface-2 p-4 text-center text-sm text-muted">No hay reclamos con este filtro.</p>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {lista.map((r) => (
                <li key={r.numero}>
                  <TarjetaReclamo r={r} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}

function TarjetaReclamo({ r }: { r: Reclamo }) {
  const estado = estadoActual(r)
  return (
    <Link to={`/reclamos/${r.numero}`} className="group flex h-full flex-col gap-3 rounded-3xl border border-line/80 bg-surface p-4 shadow-card transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-start gap-3">
        <IconoCategoria categoria={r.categoria} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold text-ink">{r.subtipo}</p>
          <p className="truncate text-xs text-muted">
            {r.direccion} · {r.barrio}
          </p>
        </div>
        <EstadoReclamoBadge estado={estado} />
      </div>
      <ProgresoReclamo estado={estado} compacto />
      <div className="flex items-center justify-between text-xs text-subtle">
        <span className="tabular font-semibold">{r.numero}</span>
        <span className="flex items-center gap-1">
          {formatRelative(new Date(r.creado))}
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </span>
      </div>
    </Link>
  )
}
