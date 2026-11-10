import { Checkbox } from '@/components/ui'
import type { Cuota } from '@/services/deudas'
import { formatDate, formatMoney } from '@/lib/format'
import { cn } from '@/lib/cn'
import { EstadoBadge } from './EstadoBadge'

export function CuotaFila({ cuota: c, seleccionada, onToggle }: { cuota: Cuota; seleccionada: boolean; onToggle: (v: boolean) => void }) {
  const seleccionable = c.estado === 'vencida' || c.estado === 'por-vencer'
  const venc = formatDate(c.vencimiento, { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '')
  return (
    <li
      className={cn(
        'flex items-center gap-1 py-2 pl-1.5 pr-4 transition-colors sm:pr-5',
        seleccionada && 'bg-primary-soft/50',
        c.estado === 'pagada' && 'opacity-75',
      )}
    >
      {seleccionable ? (
        <Checkbox checked={seleccionada} onChange={onToggle} label={`Seleccionar ${c.periodo}, ${formatMoney(c.total)}`} />
      ) : (
        <span className="w-11 shrink-0" aria-hidden />
      )}
      <div className="min-w-0 flex-1 py-1">
        <p className="truncate text-sm font-semibold text-ink">{c.periodo}</p>
        <p className={cn('text-xs', c.estado === 'vencida' ? 'font-semibold text-red-600 dark:text-red-400' : 'text-muted')}>
          {c.estado === 'pagada' ? 'Venció' : c.estado === 'vencida' ? 'Venció' : 'Vence'} el {venc}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1 py-1 text-right">
        <p className="tabular text-sm font-bold text-ink">{formatMoney(c.total)}</p>
        {c.recargo > 0 && c.estado !== 'pagada' ? (
          <p className="tabular text-2xs font-semibold text-red-600 dark:text-red-400">+{formatMoney(c.recargo)} recargo</p>
        ) : null}
        <EstadoBadge estado={c.estado} />
      </div>
    </li>
  )
}
