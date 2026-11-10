import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { diasReservables, esDiaHabil, feriadoDe, fechaDe, isoDe, libresDelDia } from '@/services/turnos'
import { todayISO } from '@/lib/time'
import { capitalize, formatDate } from '@/lib/format'
import { cn } from '@/lib/cn'

const SEMANA = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do']

/** Calendario mensual de días reservables. Fines de semana, feriados y días completos quedan deshabilitados. */
export function Calendario({ tramiteId, value, onChange }: { tramiteId: string; value: string | null; onChange: (iso: string) => void }) {
  const reservables = useMemo(() => diasReservables(), [])
  const setReservables = useMemo(() => new Set(reservables), [reservables])
  const hoy = todayISO()
  const primero = fechaDe(reservables[0])
  const ultimo = fechaDe(reservables[reservables.length - 1])
  const [mes, setMes] = useState(() => {
    const base = value ? fechaDe(value) : primero
    return new Date(base.getFullYear(), base.getMonth(), 1, 12)
  })

  const puedeAtras = mes > new Date(primero.getFullYear(), primero.getMonth(), 1, 12)
  const puedeAdelante = mes < new Date(ultimo.getFullYear(), ultimo.getMonth(), 1, 12)

  const celdas = useMemo(() => {
    const offset = (mes.getDay() + 6) % 7 // lunes primero
    const diasMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate()
    const out: (string | null)[] = Array(offset).fill(null)
    for (let d = 1; d <= diasMes; d++) out.push(isoDe(new Date(mes.getFullYear(), mes.getMonth(), d, 12)))
    return out
  }, [mes])

  const feriadosMes = celdas.filter((c): c is string => !!c && !!feriadoDe(c)).map((c) => ({ iso: c, ...feriadoDe(c)! }))

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button type="button" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() - 1, 1, 12))} disabled={!puedeAtras} aria-label="Mes anterior" className="grid h-11 w-11 place-items-center rounded-full text-ink hover:bg-surface-2 disabled:opacity-30">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <p className="text-base font-bold text-ink" aria-live="polite">
          {capitalize(formatDate(mes, { month: 'long', year: 'numeric' }))}
        </p>
        <button type="button" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() + 1, 1, 12))} disabled={!puedeAdelante} aria-label="Mes siguiente" className="grid h-11 w-11 place-items-center rounded-full text-ink hover:bg-surface-2 disabled:opacity-30">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center" role="group" aria-label="Días del mes">
        {SEMANA.map((d) => (
          <span key={d} className="pb-1 text-2xs font-bold uppercase tracking-wider text-subtle" aria-hidden>
            {d}
          </span>
        ))}
        {celdas.map((iso, i) => {
          if (!iso) return <span key={`v${i}`} aria-hidden />
          const dia = fechaDe(iso).getDate()
          const feriado = feriadoDe(iso)
          const enRango = setReservables.has(iso)
          const libres = enRango ? libresDelDia(tramiteId, iso) : 0
          const habil = esDiaHabil(iso)
          const seleccionado = value === iso
          const disponible = enRango && libres > 0
          const etiqueta = capitalize(formatDate(iso, { weekday: 'long', day: 'numeric', month: 'long' }))
          const motivo = feriado ? `feriado: ${feriado.nombre}` : !habil ? 'no hay atención los fines de semana' : !enRango ? 'fuera del período de reserva' : libres === 0 ? 'sin turnos disponibles' : `${libres} horarios libres`

          return (
            <button
              key={iso}
              type="button"
              disabled={!disponible}
              onClick={() => onChange(iso)}
              aria-pressed={seleccionado}
              aria-label={`${etiqueta}, ${motivo}`}
              title={feriado?.nombre ?? (enRango && libres === 0 ? 'Sin turnos' : undefined)}
              className={cn(
                'relative flex aspect-square min-h-[44px] flex-col items-center justify-center rounded-xl text-sm font-semibold transition-colors',
                seleccionado && 'bg-primary text-primary-fg shadow-md shadow-primary/30',
                !seleccionado && disponible && 'bg-surface text-ink ring-1 ring-line hover:bg-primary-soft hover:ring-primary/40',
                !disponible && 'cursor-not-allowed text-subtle/60',
                feriado && !seleccionado && 'bg-amber-50 text-amber-800/80 dark:bg-amber-500/10 dark:text-amber-300/80',
                iso === hoy && !seleccionado && 'ring-2 ring-accent',
              )}
            >
              <span className={cn(!disponible && enRango && !feriado && 'line-through')}>{dia}</span>
              {enRango && !feriado && (
                <span
                  aria-hidden
                  className={cn(
                    'absolute bottom-1.5 h-1 w-1 rounded-full',
                    seleccionado ? 'bg-white' : libres === 0 ? 'bg-red-400' : libres <= 8 ? 'bg-amber-500' : 'bg-emerald-500',
                  )}
                />
              )}
              {feriado && <span aria-hidden className="absolute bottom-1.5 h-1 w-3 rounded-full bg-amber-400" />}
            </button>
          )
        })}
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted" aria-label="Referencias">
        <li className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden /> Muchos horarios
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden /> Pocos horarios
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-red-400" aria-hidden /> Completo
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-1 w-3 rounded-full bg-amber-400" aria-hidden /> Feriado
        </li>
      </ul>

      {feriadosMes.length > 0 && (
        <div className="mt-3 rounded-2xl bg-amber-50/70 p-3 text-xs text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
          <p className="font-bold">Feriados de este mes (sin atención):</p>
          <ul className="mt-1 space-y-0.5">
            {feriadosMes.map((f) => (
              <li key={f.iso}>
                {capitalize(formatDate(f.iso, { weekday: 'long', day: 'numeric' }))}: {f.nombre}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
