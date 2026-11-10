import type { ReactNode } from 'react'
import { Clock, MapPin } from 'lucide-react'
import { QrSimulado } from '@/components/deudas/QrSimulado'
import { getTramite, type Turno } from '@/services/turnos'
import { capitalize, formatDate } from '@/lib/format'
import { cn } from '@/lib/cn'
import { IconoTramite } from './IconoTramite'

/** Turno con forma de ticket: encabezado institucional, fecha grande, código y QR */
export function TicketTurno({ turno: t, children, apagado }: { turno: Turno; children?: ReactNode; apagado?: boolean }) {
  const tramite = getTramite(t.tramiteId)
  const d = new Date(`${t.fecha}T12:00:00-03:00`)
  return (
    <div className={cn('overflow-hidden rounded-3xl border border-line bg-surface shadow-card', apagado && 'opacity-70')}>
      <div className="relative isolate flex items-center gap-3 overflow-hidden bg-gradient-to-br from-brand-700 via-brand-900 to-brand-950 p-4 text-white sm:p-5">
        <div className="absolute -right-12 -top-16 -z-10 h-40 w-40 rounded-full bg-celeste-400/25 blur-2xl" aria-hidden />
        {tramite && <IconoTramite icono={tramite.icono} size="sm" />}
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{t.tramite}</p>
          {t.subtramite && <p className="truncate text-sm text-white/75">{t.subtramite}</p>}
        </div>
      </div>

      <div className="flex items-center gap-4 p-4 sm:p-5">
        <div className="flex w-16 shrink-0 flex-col items-center overflow-hidden rounded-2xl border border-line text-center">
          <span className="w-full bg-primary py-0.5 text-2xs font-bold uppercase text-primary-fg">{formatDate(t.fecha, { month: 'short' }).replace('.', '')}</span>
          <span className="tabular py-1 text-3xl font-extrabold leading-none text-ink">{d.getDate()}</span>
          <span className="pb-1 text-2xs font-semibold uppercase text-muted">{formatDate(t.fecha, { weekday: 'short' }).replace('.', '')}</span>
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm font-semibold text-ink">{capitalize(formatDate(t.fecha, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</p>
          <p className="tabular flex items-center gap-1.5 text-lg font-extrabold text-ink">
            <Clock className="h-4 w-4 text-primary-ink" aria-hidden /> {t.hora} h
          </p>
          <p className="flex items-start gap-1.5 text-xs text-muted">
            <MapPin className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden /> {t.oficina}
          </p>
        </div>
      </div>

      {/* Separador con muescas de ticket */}
      <div className="relative flex items-center" aria-hidden>
        <span className="absolute -left-3 h-6 w-6 rounded-full border border-line bg-bg" />
        <span className="mx-5 w-full border-t-2 border-dashed border-line" />
        <span className="absolute -right-3 h-6 w-6 rounded-full border border-line bg-bg" />
      </div>

      <div className="flex items-center gap-4 p-4 sm:p-5">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted">Código de turno</p>
          <p className="tabular text-2xl font-extrabold tracking-widest text-ink">{t.codigo}</p>
          <p className="mt-1 text-xs text-muted">Mostralo en la entrada o decilo en la ventanilla.</p>
        </div>
        <div className="rounded-xl border border-line bg-white p-1.5">
          <QrSimulado valor={t.codigo} size={72} />
        </div>
      </div>
      {children && <div className="border-t border-line p-4 sm:p-5">{children}</div>}
    </div>
  )
}
