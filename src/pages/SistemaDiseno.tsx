import { useState, type ReactNode } from 'react'
import { ArrowRight, CalendarPlus, Download, Inbox, Mail, Search, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Escudo, Logo } from '@/components/layout/Logo'
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  IconButton,
  Input,
  Modal,
  Segmented,
  Select,
  Skeleton,
  SkeletonText,
  Stepper,
  Switch,
  Textarea,
} from '@/components/ui'
import { useToast } from '@/context/ToastContext'
import { SenalVial, type TipoSenal } from '@/components/licencia/SenalVial'

function Seccion({ titulo, children, descripcion }: { titulo: string; descripcion?: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-ink">{titulo}</h2>
        {descripcion && <p className="mt-1 text-sm text-muted">{descripcion}</p>}
      </div>
      {children}
    </section>
  )
}

const colores = [
  { nombre: 'Primario', clase: 'bg-primary', token: '--primary', uso: 'Acciones principales' },
  { nombre: 'Acento celeste', clase: 'bg-accent', token: '--accent', uso: 'Foco, destacados' },
  { nombre: 'Éxito', clase: 'bg-emerald-600', token: 'emerald-600', uso: 'Pagado, confirmado' },
  { nombre: 'Alerta', clase: 'bg-amber-500', token: 'amber-500', uso: 'Por vencer, avisos' },
  { nombre: 'Peligro', clase: 'bg-red-600', token: 'red-600', uso: 'Vencido, errores' },
  { nombre: 'Superficie', clase: 'bg-surface border border-line', token: '--surface', uso: 'Tarjetas' },
  { nombre: 'Fondo', clase: 'bg-bg border border-line', token: '--bg', uso: 'Fondo general' },
  { nombre: 'Texto', clase: 'bg-ink', token: '--ink', uso: 'Títulos y cuerpo' },
]

const escala = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] as const
const brandBg: Record<(typeof escala)[number], string> = {
  '50': 'bg-brand-50', '100': 'bg-brand-100', '200': 'bg-brand-200', '300': 'bg-brand-300', '400': 'bg-brand-400', '500': 'bg-brand-500',
  '600': 'bg-brand-600', '700': 'bg-brand-700', '800': 'bg-brand-800', '900': 'bg-brand-900', '950': 'bg-brand-950',
}

export default function SistemaDiseno() {
  const toast = useToast()
  const [modal, setModal] = useState(false)
  const [paso, setPaso] = useState(1)
  const [seg, setSeg] = useState<'todas' | 'vencidas' | 'pagadas'>('todas')
  const [sw, setSw] = useState(true)
  const [cargando, setCargando] = useState(false)

  return (
    <>
      <PageHeader title="Sistema de diseño" subtitle="Componentes base de Serena Ciudadana" back />
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-6 sm:px-6 lg:px-10">
        <Seccion titulo="Marca" descripcion="Escudo minimalista: sol naciente sobre las sierras de Villa Serena.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="flex items-center justify-center gap-6 py-10">
              <Escudo className="h-20 w-20" />
              <Logo />
            </Card>
            <Card className="flex items-center justify-center gap-6 border-0 bg-gradient-to-br from-brand-700 to-brand-950 py-10">
              <Escudo className="h-20 w-20" tono="blanco" />
              <Logo tono="blanco" />
            </Card>
          </div>
        </Seccion>

        <Seccion titulo="Color" descripcion="Tokens semánticos que cambian solos en modo oscuro. Todas las combinaciones de texto cumplen contraste AA.">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {colores.map((c) => (
              <Card key={c.nombre} padding="sm">
                <div className={`h-14 rounded-xl ${c.clase}`} />
                <p className="mt-3 text-sm font-bold text-ink">{c.nombre}</p>
                <p className="text-xs text-muted">{c.uso}</p>
                <code className="mt-1 block text-2xs text-subtle">{c.token}</code>
              </Card>
            ))}
          </div>
          <div className="flex overflow-hidden rounded-2xl border border-line">
            {escala.map((n) => (
              <div key={n} className={`flex h-16 flex-1 items-end p-1.5 ${brandBg[n]}`}>
                <span className={`text-2xs font-bold ${Number(n) >= 500 ? 'text-white' : 'text-brand-950'}`}>{n}</span>
              </div>
            ))}
          </div>
        </Seccion>

        <Seccion titulo="Tipografía" descripcion="Plus Jakarta Sans. Jerarquía clara y cifras tabulares para montos y horarios.">
          <Card className="space-y-4">
            <p className="text-4xl font-extrabold tracking-tight text-ink">Título principal 36</p>
            <p className="text-2xl font-bold tracking-tight text-ink">Título de sección 24</p>
            <p className="text-lg font-bold text-ink">Título de tarjeta 18</p>
            <p className="text-base text-ink">Cuerpo 16 — Sacá tu turno para la licencia de conducir sin hacer fila.</p>
            <p className="text-sm text-muted">Secundario 14 — Lunes a viernes de 7:30 a 13:00.</p>
            <p className="tabular text-3xl font-extrabold text-ink">$ 128.450,00</p>
          </Card>
        </Seccion>

        <Seccion titulo="Botones" descripcion="Mínimo 44px de alto, con respuesta al toque y estado de carga.">
          <Card className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <Button>Primario</Button>
              <Button variant="secondary">Secundario</Button>
              <Button variant="outline">Contorno</Button>
              <Button variant="ghost">Fantasma</Button>
              <Button variant="success">Confirmar</Button>
              <Button variant="danger" leftIcon={<Trash2 className="h-4 w-4" />}>
                Cancelar turno
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm">Chico</Button>
              <Button size="md">Mediano</Button>
              <Button size="lg" rightIcon={<ArrowRight className="h-5 w-5" />}>
                Grande
              </Button>
              <Button
                loading={cargando}
                onClick={() => {
                  setCargando(true)
                  setTimeout(() => setCargando(false), 1500)
                }}
              >
                {cargando ? 'Procesando…' : 'Probar carga'}
              </Button>
              <Button disabled>Deshabilitado</Button>
              <IconButton label="Descargar" variant="outline">
                <Download className="h-5 w-5" />
              </IconButton>
            </div>
          </Card>
        </Seccion>

        <Seccion titulo="Estados (badges)">
          <Card className="flex flex-wrap gap-2">
            <Badge tone="success" dot>
              Pagada
            </Badge>
            <Badge tone="danger" dot>
              Vencida
            </Badge>
            <Badge tone="warning" dot>
              Por vencer
            </Badge>
            <Badge tone="info">En proceso</Badge>
            <Badge tone="primary">Recibido</Badge>
            <Badge>Neutral</Badge>
          </Card>
        </Seccion>

        <Seccion titulo="Formularios">
          <Card className="grid gap-5 sm:grid-cols-2">
            <Input label="DNI" inputMode="numeric" placeholder="30123456" hint="Sin puntos ni espacios" required />
            <Input label="Correo electrónico" type="email" leftIcon={<Mail className="h-5 w-5" />} defaultValue="martina@" error="Ingresá un correo válido" />
            <Select
              label="Categoría"
              placeholder="Elegí una opción"
              defaultValue=""
              options={[
                { value: 'baches', label: 'Baches' },
                { value: 'luminarias', label: 'Luminarias' },
              ]}
            />
            <Input label="Buscar" hideLabel placeholder="Buscar trámites…" leftIcon={<Search className="h-5 w-5" />} />
            <div className="sm:col-span-2">
              <Textarea label="Descripción" placeholder="Contanos qué pasa y dónde…" />
            </div>
            <div className="sm:col-span-2">
              <Switch checked={sw} onChange={setSw} label="Recibir avisos de vencimiento" description="Te avisamos 3 días antes" />
            </div>
          </Card>
        </Seccion>

        <Seccion titulo="Navegación y progreso">
          <Card className="space-y-6">
            <Stepper steps={['Trámite', 'Fecha', 'Horario', 'Datos', 'Confirmación']} current={paso} onStepClick={setPaso} />
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setPaso((p) => Math.max(0, p - 1))}>
                Anterior
              </Button>
              <Button size="sm" onClick={() => setPaso((p) => Math.min(4, p + 1))}>
                Siguiente
              </Button>
            </div>
            <Segmented
              label="Filtrar cuotas"
              value={seg}
              onChange={setSeg}
              options={[
                { value: 'todas', label: 'Todas', count: 12 },
                { value: 'vencidas', label: 'Vencidas', count: 3 },
                { value: 'pagadas', label: 'Pagadas' },
              ]}
            />
          </Card>
        </Seccion>

        <Seccion titulo="Modal y toasts" descripcion="En celular el modal es una hoja inferior que se puede deslizar para cerrar.">
          <Card className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => setModal(true)}>
              Abrir modal
            </Button>
            <Button variant="outline" onClick={() => toast({ title: 'Turno confirmado', description: 'Te esperamos el jueves 12 a las 9:15.' })}>
              Toast de éxito
            </Button>
            <Button variant="outline" onClick={() => toast({ tone: 'error', title: 'No pudimos procesar el pago', description: 'Probá con otro medio.' })}>
              Toast de error
            </Button>
            <Button variant="outline" onClick={() => toast({ tone: 'warning', title: 'Tu cuota vence mañana' })}>
              Toast de alerta
            </Button>
          </Card>
          <Modal
            open={modal}
            onClose={() => setModal(false)}
            title="¿Cancelar el turno?"
            description="Vas a liberar el horario del jueves 12 a las 9:15. Esta acción no se puede deshacer."
            footer={
              <>
                <Button variant="ghost" onClick={() => setModal(false)}>
                  Volver
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    setModal(false)
                    toast({ title: 'Turno cancelado' })
                  }}
                >
                  Sí, cancelar
                </Button>
              </>
            }
          >
            <p className="text-sm text-muted">Si querés, en lugar de cancelar podés reprogramarlo para otro día.</p>
          </Modal>
        </Seccion>

        <Seccion titulo="Señales viales" descripcion="Dibujadas en SVG para el simulador del examen de licencia.">
          <Card className="flex flex-wrap items-center justify-center gap-6">
            {(['pare', 'ceda', 'max40', 'noestacionar', 'contramano', 'noizquierda', 'escuela'] as TipoSenal[]).map((t) => (
              <SenalVial key={t} tipo={t} size={88} />
            ))}
          </Card>
        </Seccion>

        <Seccion titulo="Carga, vacío y error">
          <div className="grid gap-4 lg:grid-cols-3">
            <Card>
              <CardHeader title="Cargando" subtitle="Skeleton loader" />
              <div className="flex gap-3">
                <Skeleton className="h-14 w-14" rounded="rounded-2xl" />
                <SkeletonText className="flex-1" />
              </div>
            </Card>
            <Card padding="none">
              <EmptyState
                compact
                icon={<Inbox className="h-7 w-7" />}
                title="Todavía no tenés turnos"
                description="Cuando reserves uno, lo vas a ver acá."
                action={
                  <Button size="sm" leftIcon={<CalendarPlus className="h-4 w-4" />}>
                    Sacar turno
                  </Button>
                }
              />
            </Card>
            <Card padding="none">
              <ErrorState compact onRetry={() => toast({ tone: 'info', title: 'Reintentando…' })} />
            </Card>
          </div>
        </Seccion>
      </div>
    </>
  )
}
