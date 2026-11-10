import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Bell,
  Building2,
  CalendarClock,
  ChevronRight,
  Home,
  LogOut,
  Mail,
  MapPin,
  MessageSquareWarning,
  Moon,
  Pencil,
  Phone,
  Plus,
  Receipt,
  Store,
  Type,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge, Button, Card, Input, Modal, Select, Switch } from '@/components/ui'
import { Patente } from '@/components/cuenta/Patente'
import { useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import { useToast } from '@/context/ToastContext'
import { calcularCuota, getCuentas, type CuotaBase } from '@/services/deudas'
import { BARRIOS } from '@/services/operativos'
import { storage } from '@/services/storage'
import type { Usuario } from '@/services/auth'
import { formatDate } from '@/lib/format'
import { formatDni, requerido, validarEmail, validarTelefono } from '@/lib/validacion'
import { cn } from '@/lib/cn'

function vencidas(cuotas: CuotaBase[]) {
  return cuotas.map((c) => calcularCuota(c)).filter((c) => c.estado === 'vencida').length
}

function EstadoCuenta({ cuotas }: { cuotas: CuotaBase[] }) {
  const n = vencidas(cuotas)
  return n > 0 ? (
    <Badge tone="danger" dot size="sm">
      {n} vencida{n > 1 ? 's' : ''}
    </Badge>
  ) : (
    <Badge tone="success" dot size="sm">
      Al día
    </Badge>
  )
}

function Seccion({ titulo, icon, accion, children }: { titulo: string; icon: ReactNode; accion?: ReactNode; children: ReactNode }) {
  return (
    <Card padding="none" className="overflow-hidden">
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-soft text-primary-ink">{icon}</span>
        <h2 className="flex-1 font-bold text-ink">{titulo}</h2>
        {accion}
      </div>
      {children}
    </Card>
  )
}

export default function Perfil({ usuario }: { usuario: Usuario }) {
  const { logout } = useAuth()
  const { esOscuro, setTema, textoGrande, setTextoGrande } = useTheme()
  const toast = useToast()
  const [editar, setEditar] = useState(false)
  const [salir, setSalir] = useState(false)
  const [asociar, setAsociar] = useState<null | 'inmueble' | 'vehiculo'>(null)
  const [avisosEmail, setAvisosEmail] = useState(() => storage.get('pref-avisos-email', true))
  const [avisosPush, setAvisosPush] = useState(() => storage.get('pref-avisos-push', true))
  const cuentas = getCuentas(usuario.dni)

  const accesos = [
    { to: '/turnos/mis-turnos', label: 'Mis turnos', icon: CalendarClock },
    { to: '/deudas', label: 'Mis deudas', icon: Receipt },
    { to: '/reclamos', label: 'Mis reclamos', icon: MessageSquareWarning },
    { to: '/notificaciones', label: 'Avisos', icon: Bell },
  ]

  return (
    <>
      <PageHeader title="Mi Cuenta" />
      <div className="mx-auto max-w-6xl space-y-5 px-4 pb-6 pt-4 sm:px-6 lg:px-10 lg:pt-0">
        {/* Encabezado del perfil */}
        <Card padding="none" className="overflow-hidden">
          <div className="relative isolate overflow-hidden bg-gradient-to-br from-brand-700 via-brand-900 to-brand-950 px-5 pb-5 pt-6 text-white sm:px-7">
            <div className="absolute -right-16 -top-20 -z-10 h-56 w-56 rounded-full bg-celeste-400/25 blur-3xl" aria-hidden />
            <div className="flex items-center gap-4">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-celeste-400 to-brand-500 text-xl font-extrabold shadow-lg ring-2 ring-white/20 sm:h-20 sm:w-20 sm:text-2xl">
                {usuario.nombre[0]}
                {usuario.apellido[0]}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xl font-extrabold tracking-tight sm:text-2xl">
                  {usuario.nombre} {usuario.apellido}
                </p>
                <p className="mt-0.5 text-sm text-white/75">DNI {formatDni(usuario.dni)}</p>
                <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-white/70">
                  {usuario.barrio && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/12 px-2 py-0.5 font-semibold text-white ring-1 ring-white/20">
                      <MapPin className="h-3 w-3" aria-hidden /> {usuario.barrio}
                    </span>
                  )}
                  Vecina/o desde {formatDate(usuario.fechaAlta, { month: 'long', year: 'numeric' })}
                </p>
              </div>
              <Button variant="glass" size="sm" className="hidden sm:inline-flex" leftIcon={<Pencil className="h-4 w-4" />} onClick={() => setEditar(true)}>
                Editar datos
              </Button>
            </div>
          </div>
          <ul className="grid grid-cols-4 divide-x divide-line">
            {accesos.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Link to={to} className="flex min-h-[72px] flex-col items-center justify-center gap-1.5 px-1 py-3 text-center text-xs font-semibold text-ink transition-colors hover:bg-surface-2">
                  <Icon className="h-5 w-5 text-primary-ink" aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 [&>*]:min-w-0">
          <div className="space-y-5">
            {/* Datos personales */}
            <Seccion
              titulo="Datos personales"
              icon={<Pencil className="h-4 w-4" />}
              accion={
                <Button variant="ghost" size="sm" className="-mr-2 text-primary-ink" onClick={() => setEditar(true)}>
                  Editar
                </Button>
              }
            >
              <dl className="divide-y divide-line">
                {[
                  { icon: Mail, label: 'Correo', valor: usuario.email },
                  { icon: Phone, label: 'Teléfono', valor: usuario.telefono },
                  { icon: Home, label: 'Domicilio', valor: usuario.domicilio },
                  { icon: MapPin, label: 'Barrio', valor: usuario.barrio || '—' },
                ].map(({ icon: Icon, label, valor }) => (
                  <div key={label} className="flex items-center gap-3 px-5 py-3.5">
                    <Icon className="h-4 w-4 shrink-0 text-subtle" aria-hidden />
                    <dt className="w-20 shrink-0 text-sm text-muted">{label}</dt>
                    <dd className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{valor}</dd>
                  </div>
                ))}
              </dl>
            </Seccion>

            {/* Preferencias */}
            <Seccion titulo="Preferencias" icon={<Bell className="h-4 w-4" />}>
              <div className="divide-y divide-line px-5">
                <div className="py-2">
                  <Switch
                    checked={avisosPush}
                    onChange={(v) => {
                      setAvisosPush(v)
                      storage.set('pref-avisos-push', v)
                    }}
                    label="Avisos en la app"
                    description="Turnos, vencimientos y reclamos"
                  />
                </div>
                <div className="py-2">
                  <Switch
                    checked={avisosEmail}
                    onChange={(v) => {
                      setAvisosEmail(v)
                      storage.set('pref-avisos-email', v)
                    }}
                    label="Avisos por correo"
                    description="Te avisamos 3 días antes de cada vencimiento"
                  />
                </div>
                <div className="flex items-center gap-3 py-2">
                  <Moon className="h-5 w-5 shrink-0 text-subtle" aria-hidden />
                  <Switch checked={esOscuro} onChange={(v) => setTema(v ? 'oscuro' : 'claro')} label="Modo oscuro" />
                </div>
                <div className="flex items-center gap-3 py-2">
                  <Type className="h-5 w-5 shrink-0 text-subtle" aria-hidden />
                  <Switch checked={textoGrande} onChange={setTextoGrande} label="Texto grande" description="Agranda toda la interfaz" />
                </div>
              </div>
            </Seccion>
          </div>

          <div className="space-y-5">
            {/* Inmuebles */}
            <Seccion
              titulo="Mis inmuebles"
              icon={<Home className="h-4 w-4" />}
              accion={
                <Button variant="ghost" size="sm" className="-mr-2 text-primary-ink" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setAsociar('inmueble')}>
                  Asociar
                </Button>
              }
            >
              {cuentas.inmuebles.length ? (
                <ul className="divide-y divide-line">
                  {cuentas.inmuebles.map((i) => (
                    <li key={i.id}>
                      <Link to="/deudas?tributo=inmuebles" className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-surface-2/60">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-muted">
                          <Home className="h-5 w-5" aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-ink">{i.direccion}</span>
                          <span className="block text-xs text-muted">
                            Partida {i.partida} · {i.tipo} · {i.superficie}
                          </span>
                        </span>
                        <EstadoCuenta cuotas={i.cuotas} />
                        <ChevronRight className="h-4 w-4 shrink-0 text-subtle" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <Vacio texto="No tenés inmuebles asociados. Si sos titular, asocialos con el número de partida." />
              )}
            </Seccion>

            {/* Vehículos */}
            <Seccion
              titulo="Mis vehículos"
              icon={<Receipt className="h-4 w-4" />}
              accion={
                <Button variant="ghost" size="sm" className="-mr-2 text-primary-ink" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setAsociar('vehiculo')}>
                  Asociar
                </Button>
              }
            >
              {cuentas.vehiculos.length ? (
                <ul className="divide-y divide-line">
                  {cuentas.vehiculos.map((v) => (
                    <li key={v.id}>
                      <Link to="/deudas?tributo=vehiculos" className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-surface-2/60">
                        <Patente dominio={v.dominio} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-ink">{v.descripcion}</span>
                          <span className="block text-xs text-muted">{v.tipo}</span>
                        </span>
                        <EstadoCuenta cuotas={v.cuotas} />
                        <ChevronRight className="h-4 w-4 shrink-0 text-subtle" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <Vacio texto="No tenés vehículos asociados. Asocialos con el dominio para pagar la patente desde acá." />
              )}
            </Seccion>

            {/* Comercios */}
            {cuentas.comercios.length > 0 && (
              <Seccion titulo="Mis comercios" icon={<Store className="h-4 w-4" />}>
                <ul className="divide-y divide-line">
                  {cuentas.comercios.map((c) => (
                    <li key={c.id}>
                      <Link to="/deudas?tributo=comercios" className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-surface-2/60">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-muted">
                          <Building2 className="h-5 w-5" aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-ink">{c.nombre}</span>
                          <span className="block truncate text-xs text-muted">
                            {c.rubro} · {c.direccion} · CUIT {c.cuit}
                          </span>
                        </span>
                        <EstadoCuenta cuotas={c.cuotas} />
                        <ChevronRight className="h-4 w-4 shrink-0 text-subtle" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Seccion>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 pt-2">
          <Button variant="outline" className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10" leftIcon={<LogOut className="h-4 w-4" />} onClick={() => setSalir(true)}>
            Cerrar sesión
          </Button>
        </div>
      </div>

      <EditarPerfil open={editar} onClose={() => setEditar(false)} usuario={usuario} />

      <Modal
        open={salir}
        onClose={() => setSalir(false)}
        title="¿Cerrar sesión?"
        description="Vas a tener que ingresar de nuevo con tu DNI para ver tus deudas y turnos."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setSalir(false)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setSalir(false)
                logout()
                toast({ tone: 'info', title: 'Cerraste sesión', description: '¡Hasta pronto!' })
              }}
            >
              Cerrar sesión
            </Button>
          </>
        }
      />

      <AsociarModal tipo={asociar} onClose={() => setAsociar(null)} />
    </>
  )
}

function Vacio({ texto }: { texto: string }) {
  return <p className="px-5 py-6 text-center text-sm text-muted">{texto}</p>
}

function EditarPerfil({ open, onClose, usuario }: { open: boolean; onClose: () => void; usuario: Usuario }) {
  const { actualizar } = useAuth()
  const toast = useToast()
  const [d, setD] = useState(usuario)
  const [errores, setErrores] = useState<Record<string, string | undefined>>({})
  const [cargando, setCargando] = useState(false)

  const set = (k: keyof Usuario, v: string) => {
    setD((p) => ({ ...p, [k]: v }))
    setErrores((e) => ({ ...e, [k]: undefined }))
  }

  const guardar = async (e: FormEvent) => {
    e.preventDefault()
    const errs = {
      nombre: requerido(d.nombre, 'tu nombre') ?? undefined,
      apellido: requerido(d.apellido, 'tu apellido') ?? undefined,
      email: validarEmail(d.email) ?? undefined,
      telefono: validarTelefono(d.telefono) ?? undefined,
      domicilio: requerido(d.domicilio, 'tu domicilio') ?? undefined,
    }
    setErrores(errs)
    if (Object.values(errs).some(Boolean)) return
    setCargando(true)
    try {
      await actualizar({ nombre: d.nombre.trim(), apellido: d.apellido.trim(), email: d.email.trim(), telefono: d.telefono.trim(), domicilio: d.domicilio.trim(), barrio: d.barrio })
      toast({ title: 'Datos actualizados' })
      onClose()
    } catch (err) {
      toast({ tone: 'error', title: 'No pudimos guardar los cambios', description: (err as Error).message })
    } finally {
      setCargando(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Editar datos"
      description="El DNI no se puede modificar. Si hay un error, acercate a Atención al Vecino."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="form-perfil" loading={cargando}>
            Guardar cambios
          </Button>
        </>
      }
    >
      <form id="form-perfil" onSubmit={guardar} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Nombre" value={d.nombre} onChange={(e) => set('nombre', e.target.value)} error={errores.nombre} />
          <Input label="Apellido" value={d.apellido} onChange={(e) => set('apellido', e.target.value)} error={errores.apellido} />
        </div>
        <Input label="DNI" value={formatDni(d.dni)} disabled />
        <Input label="Correo electrónico" type="email" value={d.email} onChange={(e) => set('email', e.target.value)} error={errores.email} />
        <Input label="Teléfono" type="tel" value={d.telefono} onChange={(e) => set('telefono', e.target.value)} error={errores.telefono} />
        <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
          <Input label="Calle y número" value={d.domicilio} onChange={(e) => set('domicilio', e.target.value)} error={errores.domicilio} />
          <Select label="Barrio" value={d.barrio ?? ''} onChange={(e) => set('barrio', e.target.value)} options={[...BARRIOS.map((b) => ({ value: b, label: b })), { value: 'Otro', label: 'Otro / zona rural' }]} />
        </div>
      </form>
    </Modal>
  )
}

function AsociarModal({ tipo, onClose }: { tipo: null | 'inmueble' | 'vehiculo'; onClose: () => void }) {
  const toast = useToast()
  const [valor, setValor] = useState('')
  const [error, setError] = useState<string>()
  const [cargando, setCargando] = useState(false)
  const esInmueble = tipo === 'inmueble'

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    if (!valor.trim()) {
      setError(esInmueble ? 'Ingresá el número de partida.' : 'Ingresá el dominio.')
      return
    }
    setCargando(true)
    await new Promise((r) => setTimeout(r, 700))
    setCargando(false)
    toast({ title: 'Solicitud enviada', description: 'Verificamos la titularidad y te avisamos en 48 h hábiles.' })
    setValor('')
    onClose()
  }

  return (
    <Modal
      open={!!tipo}
      onClose={onClose}
      size="sm"
      title={esInmueble ? 'Asociar un inmueble' : 'Asociar un vehículo'}
      description={esInmueble ? 'Encontrás el número de partida en tu boleta de la Tasa General de Inmuebles.' : 'Ingresá el dominio tal como figura en la cédula del vehículo.'}
    >
      <form onSubmit={enviar} noValidate className="space-y-4">
        <Input
          label={esInmueble ? 'Número de partida' : 'Dominio'}
          placeholder={esInmueble ? '23-0145-7' : 'AE 384 KZ'}
          value={valor}
          onChange={(e) => {
            setValor(esInmueble ? e.target.value : e.target.value.toUpperCase())
            setError(undefined)
          }}
          error={error}
          className={cn(!esInmueble && 'uppercase tracking-wider')}
        />
        <Button type="submit" fullWidth loading={cargando}>
          Enviar solicitud
        </Button>
      </form>
    </Modal>
  )
}
