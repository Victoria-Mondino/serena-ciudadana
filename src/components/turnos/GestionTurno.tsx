import { useState } from 'react'
import { ArrowLeft, CalendarClock, CalendarPlus, Download, XCircle } from 'lucide-react'
import { Button, Modal } from '@/components/ui'
import { useToast } from '@/context/ToastContext'
import { cancelarTurno, reprogramarTurno, TurnoNoDisponible, type Turno } from '@/services/turnos'
import { descargarIcs, urlGoogleCalendar } from '@/lib/calendario'
import { capitalize, formatDate } from '@/lib/format'
import { Calendario } from './Calendario'
import { Horarios } from './Horarios'

export function AgregarCalendario({ turno }: { turno: Turno }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <a
        aria-label="Agregar a Google Calendar"
        href={urlGoogleCalendar(turno)}
        target="_blank"
        rel="noreferrer"
        className="flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-line bg-surface px-2 text-sm font-semibold text-ink hover:bg-surface-2"
      >
        <CalendarPlus className="h-4 w-4 shrink-0" aria-hidden /> Google
      </a>
      <button type="button" aria-label="Descargar para Apple Calendar u Outlook (.ics)" onClick={() => descargarIcs(turno)} className="flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-line bg-surface px-2 text-sm font-semibold text-ink hover:bg-surface-2">
        <Download className="h-4 w-4 shrink-0" aria-hidden /> Apple u Outlook
      </button>
    </div>
  )
}

/** Botones de Reprogramar y Cancelar con sus diálogos */
export function GestionTurno({ turno, onActualizado }: { turno: Turno; onActualizado: (t: Turno) => void }) {
  const toast = useToast()
  const [cancelar, setCancelar] = useState(false)
  const [reprogramar, setReprogramar] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [fecha, setFecha] = useState<string | null>(null)
  const [hora, setHora] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const confirmarCancelacion = async () => {
    setCargando(true)
    await cancelarTurno(turno.codigo)
    setCargando(false)
    setCancelar(false)
    toast({ title: 'Turno cancelado', description: 'Liberamos el horario para otro vecino.' })
    onActualizado({ ...turno, estado: 'cancelado' })
  }

  const cerrarReprogramar = () => {
    setReprogramar(false)
    setTimeout(() => {
      setFecha(null)
      setHora(null)
      setError(null)
    }, 300)
  }

  const confirmarReprogramacion = async () => {
    if (!fecha || !hora) return
    setCargando(true)
    setError(null)
    try {
      const nuevo = await reprogramarTurno(turno.codigo, fecha, hora)
      toast({ title: 'Turno reprogramado', description: `${capitalize(formatDate(fecha, { weekday: 'long', day: 'numeric', month: 'long' }))} a las ${hora} h` })
      onActualizado(nuevo)
      cerrarReprogramar()
    } catch (e) {
      setError(e instanceof TurnoNoDisponible ? e.message : 'No pudimos reprogramar el turno.')
      setHora(null)
    } finally {
      setCargando(false)
    }
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" size="sm" leftIcon={<CalendarClock className="h-4 w-4" />} onClick={() => setReprogramar(true)}>
          Reprogramar
        </Button>
        <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10" leftIcon={<XCircle className="h-4 w-4" />} onClick={() => setCancelar(true)}>
          Cancelar
        </Button>
      </div>

      <Modal
        open={cancelar}
        onClose={() => setCancelar(false)}
        size="sm"
        title="¿Cancelar el turno?"
        description={`${turno.tramite} · ${capitalize(formatDate(turno.fecha, { weekday: 'long', day: 'numeric', month: 'long' }))} a las ${turno.hora} h. El horario queda libre para otra persona.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setCancelar(false)}>
              Volver
            </Button>
            <Button variant="danger" loading={cargando} onClick={confirmarCancelacion}>
              Sí, cancelar
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">¿Preferís otro día? Podés reprogramarlo en lugar de cancelarlo.</p>
      </Modal>

      <Modal
        open={reprogramar}
        onClose={cerrarReprogramar}
        size="lg"
        title={fecha ? 'Elegí el nuevo horario' : 'Elegí la nueva fecha'}
        description={`${turno.tramite} · actualmente el ${formatDate(turno.fecha, { day: 'numeric', month: 'long' })} a las ${turno.hora} h`}
        footer={
          fecha ? (
            <>
              <Button variant="ghost" leftIcon={<ArrowLeft className="h-4 w-4" />} onClick={() => setFecha(null)}>
                Cambiar fecha
              </Button>
              <Button disabled={!hora} loading={cargando} onClick={confirmarReprogramacion}>
                Confirmar cambio
              </Button>
            </>
          ) : undefined
        }
      >
        {error && (
          <p role="alert" className="mb-3 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800 dark:bg-red-500/10 dark:text-red-200">
            {error}
          </p>
        )}
        {fecha ? (
          <Horarios tramiteId={turno.tramiteId} fecha={fecha} value={hora} onChange={setHora} ignorarCodigo={turno.codigo} />
        ) : (
          <Calendario
            tramiteId={turno.tramiteId}
            value={null}
            onChange={(f) => {
              setFecha(f)
              setHora(null)
            }}
          />
        )}
      </Modal>
    </>
  )
}
