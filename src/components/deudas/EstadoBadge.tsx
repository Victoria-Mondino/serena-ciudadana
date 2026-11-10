import { Badge } from '@/components/ui'
import type { EstadoCuota } from '@/services/deudas'

const cfg: Record<EstadoCuota, { tone: 'success' | 'danger' | 'warning' | 'info'; label: string }> = {
  pagada: { tone: 'success', label: 'Pagada' },
  vencida: { tone: 'danger', label: 'Vencida' },
  'por-vencer': { tone: 'warning', label: 'Por vencer' },
  'en-plan': { tone: 'info', label: 'En plan' },
}

export function EstadoBadge({ estado }: { estado: EstadoCuota }) {
  const c = cfg[estado]
  return (
    <Badge tone={c.tone} dot size="sm">
      {c.label}
    </Badge>
  )
}
