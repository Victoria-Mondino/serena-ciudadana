import { CalendarX } from 'lucide-react'
import { EmptyState, Skeleton } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { getHorarios } from '@/services/turnos'
import { capitalize, formatDate } from '@/lib/format'
import { cn } from '@/lib/cn'

const GRUPOS = [
  { titulo: 'Temprano', desde: '07:30', hasta: '09:59' },
  { titulo: 'Media mañana', desde: '10:00', hasta: '11:59' },
  { titulo: 'Mediodía', desde: '12:00', hasta: '13:00' },
]

export function Horarios({ tramiteId, fecha, value, onChange, ignorarCodigo }: { tramiteId: string; fecha: string; value: string | null; onChange: (h: string) => void; ignorarCodigo?: string }) {
  const { data } = useAsync(() => getHorarios(tramiteId, fecha, ignorarCodigo), [tramiteId, fecha])
  const libres = data?.filter((h) => h.libre).length ?? 0

  return (
    <div>
      <p className="mb-4 text-sm text-muted">
        {capitalize(formatDate(fecha, { weekday: 'long', day: 'numeric', month: 'long' }))}
        {data && (
          <>
            {' · '}
            <span className="font-semibold text-ink">
              {libres} horario{libres === 1 ? '' : 's'} disponible{libres === 1 ? '' : 's'}
            </span>
          </>
        )}
      </p>

      {!data ? (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="h-11" />
          ))}
        </div>
      ) : libres === 0 ? (
        <EmptyState compact icon={<CalendarX className="h-7 w-7" />} title="No quedan horarios este día" description="Volvé al paso anterior y elegí otra fecha." />
      ) : (
        <div className="space-y-5">
          {GRUPOS.map((g) => {
            const items = data.filter((h) => h.hora >= g.desde && h.hora <= g.hasta)
            if (!items.length) return null
            return (
              <fieldset key={g.titulo}>
                <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-subtle">{g.titulo}</legend>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {items.map((h) => {
                    const sel = value === h.hora
                    return (
                      <button
                        key={h.hora}
                        type="button"
                        disabled={!h.libre}
                        onClick={() => onChange(h.hora)}
                        aria-pressed={sel}
                        aria-label={`${h.hora} horas${h.libre ? '' : ', ocupado'}`}
                        className={cn(
                          'tabular h-11 rounded-xl text-sm font-bold transition-colors',
                          sel && 'bg-primary text-primary-fg shadow-md shadow-primary/30',
                          !sel && h.libre && 'bg-surface text-ink ring-1 ring-line hover:bg-primary-soft hover:ring-primary/40',
                          !h.libre && 'cursor-not-allowed bg-surface-2/60 text-subtle/60 line-through',
                        )}
                      >
                        {h.hora}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            )
          })}
        </div>
      )}
    </div>
  )
}
