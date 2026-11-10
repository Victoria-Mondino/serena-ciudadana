import { motion } from 'framer-motion'
import { ArrowRight, CalendarPlus, CheckCircle2, Clock, LogIn, MapPin, Receipt, ShieldCheck, Sparkles } from 'lucide-react'
import { Badge, Button, ButtonLink, Card, Skeleton } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useAsync } from '@/hooks/useAsync'
import { getResumenDeuda } from '@/services/deudas'
import { getProximoTurno } from '@/services/turnos'
import { capitalize, formatDate, formatMoney, formatShortDate, parseLocalDate } from '@/lib/format'
import { municipio } from '@/config/municipio'
import { useState } from 'react'

export function ResumenCuenta() {
  const { usuario } = useAuth()
  return usuario ? <ResumenLogueado dni={usuario.dni} /> : <InvitacionIngreso />
}

function InvitacionIngreso() {
  const { loginDemo } = useAuth()
  const toast = useToast()
  const [cargando, setCargando] = useState(false)

  const probarDemo = async () => {
    setCargando(true)
    try {
      const u = await loginDemo()
      toast({ title: `¡Hola, ${u.nombre}!`, description: 'Ingresaste con el usuario de demostración.' })
    } finally {
      setCargando(false)
    }
  }

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/10 blur-2xl" aria-hidden />
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-celeste-500 text-white shadow-lg shadow-brand-600/25">
          <ShieldCheck className="h-7 w-7" aria-hidden />
        </div>
        <div className="relative min-w-0 flex-1">
          <h2 className="text-lg font-bold text-ink">Ingresá con tu DNI</h2>
          <p className="mt-1 text-sm text-muted">Mirá tus deudas, pagá tus tasas y gestioná tus turnos desde un solo lugar.</p>
        </div>
        <div className="relative flex flex-col gap-2 sm:w-auto sm:flex-row">
          <ButtonLink to="/cuenta" leftIcon={<LogIn className="h-4 w-4" />}>
            Ingresar
          </ButtonLink>
          {municipio.modoDemo && (
            <Button variant="secondary" onClick={probarDemo} loading={cargando} leftIcon={<Sparkles className="h-4 w-4" />}>
              Probar demo
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}

function ResumenLogueado({ dni }: { dni: string }) {
  const deuda = useAsync(() => getResumenDeuda(dni), [dni])
  const turno = useAsync(() => getProximoTurno(dni), [dni])

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 [&>*]:min-w-0">
      {/* Deuda */}
      <Card className="flex flex-col">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-sm font-semibold text-muted">
            <Receipt className="h-4 w-4" aria-hidden /> Tus deudas
          </p>
          {deuda.data && deuda.data.cuotasVencidas > 0 && (
            <Badge tone="danger" dot size="sm">
              {deuda.data.cuotasVencidas} vencida{deuda.data.cuotasVencidas > 1 ? 's' : ''}
            </Badge>
          )}
        </div>
        {deuda.status === 'cargando' && !deuda.data ? (
          <div className="mt-3 space-y-2">
            <Skeleton className="h-9 w-40" />
            <Skeleton className="h-4 w-56" />
          </div>
        ) : deuda.data && deuda.data.total > 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2">
            <p className="text-sm text-ink">Tenés</p>
            <p className="tabular text-3xl font-extrabold tracking-tight text-ink">{formatMoney(deuda.data.total)}</p>
            <p className="mt-1 text-sm text-muted">
              {deuda.data.vencido > 0 && (
                <span className="font-semibold text-red-600 dark:text-red-400">{formatMoney(deuda.data.vencido)} vencido</span>
              )}
              {deuda.data.vencido > 0 && deuda.data.proximoVencimiento && ' · '}
              {deuda.data.proximoVencimiento && <>próximo vencimiento {formatShortDate(deuda.data.proximoVencimiento.vencimiento)}</>}
            </p>
          </motion.div>
        ) : (
          <div className="mt-3 flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-6 w-6" aria-hidden />
            <p className="font-bold">Estás al día. ¡Gracias!</p>
          </div>
        )}
        <div className="mt-auto pt-4">
          <ButtonLink to="/deudas" variant={deuda.data && deuda.data.vencido > 0 ? 'primary' : 'outline'} size="sm" fullWidth rightIcon={<ArrowRight className="h-4 w-4" />}>
            Ver y pagar
          </ButtonLink>
        </div>
      </Card>

      {/* Turno */}
      <Card className="flex flex-col">
        <p className="flex items-center gap-2 text-sm font-semibold text-muted">
          <Clock className="h-4 w-4" aria-hidden /> Próximo turno
        </p>
        {turno.status === 'cargando' && !turno.data ? (
          <div className="mt-3 flex gap-3">
            <Skeleton className="h-16 w-14" rounded="rounded-2xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        ) : turno.data ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 flex gap-3.5">
            <div className="flex w-14 shrink-0 flex-col items-center overflow-hidden rounded-2xl border border-line text-center">
              <span className="w-full bg-primary py-0.5 text-2xs font-bold uppercase text-primary-fg">
                {formatDate(turno.data.fecha, { month: 'short' }).replace('.', '')}
              </span>
              <span className="tabular py-1.5 text-2xl font-extrabold leading-none text-ink">{parseLocalDate(turno.data.fecha).getDate()}</span>
            </div>
            <div className="min-w-0">
              <p className="font-bold leading-snug text-ink">
                {turno.data.tramite}
                {turno.data.subtramite && <span className="font-semibold text-muted"> · {turno.data.subtramite}</span>}
              </p>
              <p className="mt-0.5 text-sm text-muted">
                {capitalize(formatDate(turno.data.fecha, { weekday: 'long', day: 'numeric', month: 'long' }))} · {turno.data.hora} h
              </p>
              <p className="mt-1 flex items-center gap-1 truncate text-xs text-subtle">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
                {turno.data.oficina}
              </p>
            </div>
          </motion.div>
        ) : (
          <p className="mt-3 text-sm text-muted">No tenés turnos reservados. Sacá uno en menos de un minuto, sin hacer fila.</p>
        )}
        <div className="mt-auto pt-4">
          {turno.data ? (
            <ButtonLink to="/turnos/mis-turnos" variant="outline" size="sm" fullWidth rightIcon={<ArrowRight className="h-4 w-4" />}>
              Ver mis turnos
            </ButtonLink>
          ) : (
            <ButtonLink to="/turnos" variant="secondary" size="sm" fullWidth leftIcon={<CalendarPlus className="h-4 w-4" />}>
              Sacar turno
            </ButtonLink>
          )}
        </div>
      </Card>
      <p className="sr-only">Horario de atención: {municipio.horarios.atencion}</p>
    </div>
  )
}
