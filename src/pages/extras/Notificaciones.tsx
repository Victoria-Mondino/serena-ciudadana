import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, BellOff, CalendarClock, CheckCheck, LogIn, Megaphone, MessageSquareWarning, Receipt, type LucideIcon } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, ButtonLink, Card, EmptyState, IconButton, Segmented, Skeleton } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useNotificaciones } from '@/hooks/useNotificaciones'
import type { Notificacion, TipoNotificacion } from '@/services/notificaciones'
import { formatRelative } from '@/lib/format'
import { cn } from '@/lib/cn'

const estilo: Record<TipoNotificacion, { icon: LucideIcon; color: string; etiqueta: string }> = {
  turno: { icon: CalendarClock, color: 'bg-primary-soft text-primary-ink', etiqueta: 'Turno' },
  vencimiento: { icon: Receipt, color: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300', etiqueta: 'Vencimiento' },
  deuda: { icon: AlertTriangle, color: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300', etiqueta: 'Deuda' },
  reclamo: { icon: MessageSquareWarning, color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300', etiqueta: 'Reclamo' },
  aviso: { icon: Megaphone, color: 'bg-accent-soft text-accent-ink', etiqueta: 'Aviso municipal' },
}

function grupo(n: Notificacion): string {
  const dias = (Date.now() - new Date(n.fecha).getTime()) / 86_400_000
  if (dias < 1) return 'Hoy'
  if (dias < 7) return 'Esta semana'
  return 'Anteriores'
}

export default function Notificaciones() {
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const { lista, leidas, noLeidas, marcar } = useNotificaciones()
  const [filtro, setFiltro] = useState<'todas' | 'no-leidas'>('todas')

  const visibles = (lista ?? []).filter((n) => filtro === 'todas' || !leidas.includes(n.id))
  const grupos = ['Hoy', 'Esta semana', 'Anteriores'].map((g) => ({ g, items: visibles.filter((n) => grupo(n) === g) })).filter((x) => x.items.length)

  const abrir = (n: Notificacion) => {
    marcar([n.id])
    if (n.enlace) navigate(n.enlace)
  }

  return (
    <>
      <PageHeader
        title="Notificaciones"
        subtitle={noLeidas ? `${noLeidas} sin leer` : 'Estás al día'}
        back
        actions={
          noLeidas > 0 && (
            <>
              <Button variant="ghost" size="sm" className="hidden text-primary-ink sm:inline-flex" leftIcon={<CheckCheck className="h-4 w-4" />} onClick={() => marcar((lista ?? []).map((n) => n.id))}>
                Marcar todas como leídas
              </Button>
              <IconButton label="Marcar todas como leídas" className="text-primary-ink sm:hidden" onClick={() => marcar((lista ?? []).map((n) => n.id))}>
                <CheckCheck className="h-5 w-5" />
              </IconButton>
            </>
          )
        }
      />
      <div className="mx-auto max-w-3xl space-y-5 px-4 pb-6 pt-4 sm:px-6 lg:pt-0">
        {!usuario && (
          <Card padding="sm" className="flex items-center gap-3">
            <LogIn className="h-5 w-5 shrink-0 text-primary-ink" aria-hidden />
            <p className="min-w-0 flex-1 text-sm text-muted">Ingresá para recibir avisos de tus turnos, vencimientos y reclamos.</p>
            <ButtonLink to="/cuenta?volver=/notificaciones" size="sm" variant="secondary">
              Ingresar
            </ButtonLink>
          </Card>
        )}

        <Segmented
          label="Filtrar notificaciones"
          value={filtro}
          onChange={setFiltro}
          className="max-w-xs"
          options={[
            { value: 'todas', label: 'Todas', count: lista?.length },
            { value: 'no-leidas', label: 'Sin leer', count: noLeidas },
          ]}
        />

        {!lista ? (
          <div className="space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24" rounded="rounded-3xl" />
            ))}
          </div>
        ) : visibles.length === 0 ? (
          <Card padding="none">
            <EmptyState
              icon={<BellOff className="h-7 w-7" />}
              title={filtro === 'no-leidas' ? 'No tenés notificaciones sin leer' : 'No hay notificaciones'}
              description="Te avisamos acá cuando se acerque un turno, venza una cuota o avance un reclamo."
            />
          </Card>
        ) : (
          grupos.map(({ g, items }) => (
            <section key={g} aria-label={g}>
              <h2 className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-subtle">{g}</h2>
              <Card padding="none" className="overflow-hidden">
                <ul className="divide-y divide-line">
                  <AnimatePresence initial={false}>
                    {items.map((n) => {
                      const e = estilo[n.tipo]
                      const Icon = e.icon
                      const leida = leidas.includes(n.id)
                      return (
                        <motion.li key={n.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }}>
                          <button type="button" onClick={() => abrir(n)} className={cn('flex w-full gap-3 px-4 py-4 text-left transition-colors hover:bg-surface-2/60 sm:px-5', !leida && 'bg-primary-soft/30')}>
                            <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl', e.color)}>
                              <Icon className="h-5 w-5" aria-hidden />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center gap-2">
                                <span className={cn('text-sm text-ink', leida ? 'font-semibold' : 'font-bold')}>{n.titulo}</span>
                                {!leida && <span className="h-2 w-2 shrink-0 rounded-full bg-primary-ink" aria-label="Sin leer" />}
                              </span>
                              <span className="mt-0.5 block text-sm leading-snug text-muted">{n.detalle}</span>
                              <span className="mt-1.5 block text-xs text-subtle">
                                {e.etiqueta} · {n.tipo === 'aviso' || n.tipo === 'reclamo' ? formatRelative(new Date(n.fecha)) : 'hoy'}
                              </span>
                            </span>
                          </button>
                        </motion.li>
                      )
                    })}
                  </AnimatePresence>
                </ul>
              </Card>
            </section>
          ))
        )}
      </div>
    </>
  )
}
