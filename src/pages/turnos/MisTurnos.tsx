import { useEffect, useState } from 'react'
import { CalendarPlus, CalendarX2, History } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge, ButtonLink, Card, EmptyState, Segmented, Skeleton } from '@/components/ui'
import { TicketTurno } from '@/components/turnos/TicketTurno'
import { IconoTramite } from '@/components/turnos/IconoTramite'
import { AgregarCalendario, GestionTurno } from '@/components/turnos/GestionTurno'
import { useAuth } from '@/context/AuthContext'
import { getTramite, getTurnosDe, yaPaso, type Turno } from '@/services/turnos'
import { capitalize, formatDate } from '@/lib/format'

export default function MisTurnos() {
  const { usuario } = useAuth()
  const [vista, setVista] = useState<'proximos' | 'historial'>('proximos')
  const [turnos, setTurnos] = useState<Turno[] | null>(null)

  useEffect(() => {
    getTurnosDe(usuario!.dni).then(setTurnos)
  }, [usuario])

  const actualizar = (t: Turno) => setTurnos((l) => (l ?? []).map((x) => (x.codigo === t.codigo ? t : x)))

  const proximos = (turnos ?? []).filter((t) => t.estado === 'confirmado' && !yaPaso(t)).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
  const historial = (turnos ?? []).filter((t) => t.estado !== 'confirmado' || yaPaso(t)).sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora))

  return (
    <>
      <PageHeader
        title="Mis turnos"
        back="/turnos"
        actions={
          <ButtonLink to="/turnos" size="sm" className="hidden sm:inline-flex" leftIcon={<CalendarPlus className="h-4 w-4" />}>
            Sacar turno
          </ButtonLink>
        }
      />
      <div className="mx-auto max-w-5xl space-y-5 px-4 pb-6 pt-4 sm:px-6 lg:px-10 lg:pt-0">
        <Segmented
          label="Turnos"
          value={vista}
          onChange={setVista}
          className="max-w-sm"
          options={[
            { value: 'proximos', label: 'Próximos', count: proximos.length },
            { value: 'historial', label: 'Historial', count: historial.length },
          ]}
        />

        {!turnos ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[0, 1].map((i) => (
              <Skeleton key={i} className="h-80" rounded="rounded-3xl" />
            ))}
          </div>
        ) : vista === 'proximos' ? (
          proximos.length === 0 ? (
            <Card padding="none">
              <EmptyState
                icon={<CalendarX2 className="h-7 w-7" />}
                title="No tenés turnos próximos"
                description="Sacá un turno en menos de un minuto y evitá la fila."
                action={
                  <ButtonLink to="/turnos" leftIcon={<CalendarPlus className="h-4 w-4" />}>
                    Sacar turno
                  </ButtonLink>
                }
              />
            </Card>
          ) : (
            <div className="grid items-start gap-4 md:grid-cols-2">
              {proximos.map((t) => (
                <TicketTurno key={t.codigo} turno={t}>
                  <div className="space-y-2">
                    <AgregarCalendario turno={t} />
                    <GestionTurno turno={t} onActualizado={actualizar} />
                  </div>
                </TicketTurno>
              ))}
            </div>
          )
        ) : historial.length === 0 ? (
          <Card padding="none">
            <EmptyState icon={<History className="h-7 w-7" />} title="Todavía no hay turnos anteriores" description="Acá vas a ver los turnos a los que fuiste y los que cancelaste." />
          </Card>
        ) : (
          <Card padding="none" className="overflow-hidden">
            <ul className="divide-y divide-line">
              {historial.map((t) => {
                const tramite = getTramite(t.tramiteId)
                return (
                  <li key={t.codigo} className="flex items-center gap-3 px-4 py-4 sm:px-5">
                    {tramite && <IconoTramite icono={tramite.icono} size="sm" className="opacity-80" />}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-ink">
                        {t.tramite}
                        {t.subtramite && <span className="font-semibold text-muted"> · {t.subtramite}</span>}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {capitalize(formatDate(t.fecha, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).replace(/\./g, ''))} · {t.hora} h · {t.codigo}
                      </p>
                    </div>
                    {t.estado === 'cancelado' ? (
                      <Badge tone="danger" dot size="sm">
                        Cancelado
                      </Badge>
                    ) : (
                      <Badge tone="success" dot size="sm">
                        Asistido
                      </Badge>
                    )}
                  </li>
                )
              })}
            </ul>
          </Card>
        )}
      </div>
    </>
  )
}
