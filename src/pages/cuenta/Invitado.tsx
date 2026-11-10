import { CalendarClock, Camera, LogIn, MessageSquareWarning, Newspaper, Receipt, UserPlus, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, ButtonLink, Card } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'

const disponibles = [
  { to: '/noticias', label: 'Noticias de la ciudad', icon: Newspaper },
  { to: '/camara', label: 'Cámara en vivo', icon: Camera },
  { to: '/deudas/consulta', label: 'Consulta rápida de deuda', icon: Receipt },
  { to: '/reclamos', label: 'Hacer un reclamo', icon: MessageSquareWarning },
]

export default function Invitado() {
  const { logout } = useAuth()
  return (
    <>
      <PageHeader title="Mi Cuenta" />
      <div className="mx-auto max-w-3xl space-y-5 px-4 pb-6 pt-4 sm:px-6 lg:pt-0">
        <Card className="text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-surface-2 text-muted">
            <UserRound className="h-8 w-8" aria-hidden />
          </span>
          <h2 className="mt-4 text-xl font-extrabold text-ink">Estás navegando como invitado</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted">Para pagar tasas, sacar turnos con tus datos y seguir tus reclamos, ingresá con tu DNI.</p>
          <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
            <Button leftIcon={<LogIn className="h-4 w-4" />} onClick={logout}>
              Ingresar con DNI
            </Button>
            <ButtonLink to="/cuenta/registro" variant="secondary" leftIcon={<UserPlus className="h-4 w-4" />}>
              Crear cuenta
            </ButtonLink>
          </div>
        </Card>

        <div>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-subtle">Sin ingresar podés</h2>
          <ul className="grid grid-cols-2 gap-3">
            {disponibles.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Link to={to} className="flex h-full items-center gap-3 rounded-2xl border border-line bg-surface p-4 text-sm font-semibold text-ink transition-colors hover:bg-surface-2">
                  <Icon className="h-5 w-5 shrink-0 text-primary-ink" aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted">
            <CalendarClock className="h-4 w-4 shrink-0" aria-hidden /> Sacar turnos y ver tus pagos requiere ingresar.
          </p>
        </div>
      </div>
    </>
  )
}
