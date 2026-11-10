import { CarFront, PawPrint, Receipt, ScrollText, Store, type LucideIcon } from 'lucide-react'
import type { TramiteTurno } from '@/services/turnos'
import { cn } from '@/lib/cn'

const iconos: Record<TramiteTurno['icono'], { icon: LucideIcon; tono: string }> = {
  licencia: { icon: CarFront, tono: 'from-celeste-500 to-celeste-700' },
  rentas: { icon: Receipt, tono: 'from-emerald-500 to-emerald-700' },
  registro: { icon: ScrollText, tono: 'from-brand-500 to-brand-700' },
  habilitaciones: { icon: Store, tono: 'from-amber-500 to-orange-600' },
  mascotas: { icon: PawPrint, tono: 'from-fuchsia-500 to-pink-600' },
}

export function IconoTramite({ icono, className, size = 'md' }: { icono: TramiteTurno['icono']; className?: string; size?: 'sm' | 'md' }) {
  const { icon: Icon, tono } = iconos[icono] ?? iconos.rentas
  return (
    <span className={cn('grid shrink-0 place-items-center bg-gradient-to-br text-white shadow-md', tono, size === 'sm' ? 'h-10 w-10 rounded-xl' : 'h-12 w-12 rounded-2xl', className)}>
      <Icon className={size === 'sm' ? 'h-5 w-5' : 'h-6 w-6'} aria-hidden />
    </span>
  )
}
