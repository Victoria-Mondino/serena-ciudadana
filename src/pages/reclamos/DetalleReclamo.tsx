import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { ArrowLeft, Building2, Clock, MapPin, Phone, SearchX, Star } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { ButtonLink, Card, EmptyState, Skeleton } from '@/components/ui'
import { EstadoReclamoBadge, IconoCategoria, LineaTiempo, MapaUbicacion, ProgresoReclamo } from '@/components/reclamos/Piezas'
import { useToast } from '@/context/ToastContext'
import { useAsync } from '@/hooks/useAsync'
import { calificarReclamo, estadoActual, getCategoria, getReclamo } from '@/services/reclamos'
import { municipio } from '@/config/municipio'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/cn'

export default function DetalleReclamo() {
  const { numero = '' } = useParams()
  const toast = useToast()
  const { data: r, status } = useAsync(() => getReclamo(numero), [numero])
  const [estrellas, setEstrellas] = useState<number | null>(null)

  if (status === 'cargando') {
    return (
      <>
        <PageHeader title="Seguimiento" back="/reclamos" />
        <div className="mx-auto max-w-5xl space-y-4 px-4 pt-4 sm:px-6 lg:px-10">
          <Skeleton className="h-40" rounded="rounded-3xl" />
          <Skeleton className="h-72" rounded="rounded-3xl" />
        </div>
      </>
    )
  }

  if (!r) {
    return (
      <>
        <PageHeader title="Seguimiento" back="/reclamos" />
        <div className="mx-auto max-w-3xl px-4 pt-4 sm:px-6">
          <Card padding="none">
            <EmptyState
              icon={<SearchX className="h-7 w-7" />}
              title="No encontramos ese reclamo"
              description={`No hay ningún reclamo con el número ${numero}. Revisá que esté bien escrito.`}
              action={
                <ButtonLink to="/reclamos" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                  Volver a Reclamos
                </ButtonLink>
              }
            />
          </Card>
        </div>
      </>
    )
  }

  const estado = estadoActual(r)
  const cat = getCategoria(r.categoria)
  const calificacion = estrellas ?? r.calificacion ?? 0

  return (
    <>
      <PageHeader title="Seguimiento" subtitle={r.numero} back="/reclamos" />
      <div className="mx-auto max-w-5xl space-y-5 px-4 pb-6 pt-4 sm:px-6 lg:px-10 lg:pt-0">
        <Card>
          <div className="flex items-start gap-4">
            <IconoCategoria categoria={r.categoria} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-extrabold text-ink">{r.subtipo}</h2>
                <EstadoReclamoBadge estado={estado} />
              </div>
              <p className="mt-0.5 text-sm text-muted">
                {cat.nombre} · <span className="tabular font-semibold text-ink">{r.numero}</span>
              </p>
              <p className="text-xs text-subtle">Hecho el {formatDate(new Date(r.creado), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            </div>
          </div>
          <div className="mt-5">
            <ProgresoReclamo estado={estado} />
          </div>
        </Card>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-5">
            <Card>
              <h3 className="mb-4 font-bold text-ink">Novedades</h3>
              <LineaTiempo eventos={r.eventos} />
            </Card>

            <Card>
              <h3 className="font-bold text-ink">Lo que nos contaste</h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">{r.descripcion}</p>
              {r.foto && <img src={r.foto} alt="Foto enviada con el reclamo" className="mt-4 w-full max-w-sm rounded-2xl border border-line object-cover" />}
            </Card>

            {estado === 'resuelto' && (
              <Card className="text-center">
                <h3 className="font-bold text-ink">¿Cómo resolvimos tu reclamo?</h3>
                <div className="mt-3 flex justify-center gap-1" role="radiogroup" aria-label="Calificación del 1 al 5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={calificacion === n}
                      aria-label={`${n} estrella${n > 1 ? 's' : ''}`}
                      onClick={async () => {
                        setEstrellas(n)
                        await calificarReclamo(r.numero, n)
                        toast({ title: '¡Gracias por tu opinión!' })
                      }}
                      className="grid h-11 w-11 place-items-center rounded-full hover:bg-surface-2"
                    >
                      <Star className={cn('h-7 w-7 transition-colors', n <= calificacion ? 'fill-amber-400 text-amber-400' : 'text-line')} />
                    </button>
                  ))}
                </div>
                <p className="mt-1 text-xs text-muted">{calificacion ? 'Tu calificación quedó registrada.' : 'Tu opinión nos ayuda a mejorar.'}</p>
              </Card>
            )}
          </div>

          <div className="min-w-0 space-y-5">
            <Card>
              <h3 className="flex items-center gap-2 font-bold text-ink">
                <MapPin className="h-4 w-4 text-primary-ink" aria-hidden /> Ubicación
              </h3>
              <p className="mt-1 text-sm text-muted">
                {r.direccion} · {r.barrio}
              </p>
              <MapaUbicacion lat={r.lat} lon={r.lon} exacta={r.ubicacionExacta} className="mt-3 h-56" />
            </Card>
            <Card>
              <dl className="space-y-3 text-sm">
                <div className="flex gap-3">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-subtle" aria-hidden />
                  <div>
                    <dt className="text-xs text-muted">Área responsable</dt>
                    <dd className="font-semibold text-ink">{cat.area}</dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-subtle" aria-hidden />
                  <div>
                    <dt className="text-xs text-muted">Plazo estimado</dt>
                    <dd className="font-semibold text-ink">{cat.plazo}</dd>
                  </div>
                </div>
              </dl>
              {estado !== 'resuelto' && (
                <a href={municipio.contacto.telefonoHref} className="mt-4 flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold text-ink hover:bg-surface-2">
                  <Phone className="h-4 w-4" aria-hidden /> ¿Querés agregar información? Llamá al {municipio.contacto.telefono}
                </a>
              )}
            </Card>
          </div>
        </div>
      </div>
    </>
  )
}
