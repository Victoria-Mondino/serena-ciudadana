import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CalendarCheck, CalendarDays, Check, CheckCircle2, ClipboardList, Clock, FileText, ListChecks, MapPin, Pencil, UserRound } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, ButtonLink, Card, Checkbox, Input, Select, Stepper, Textarea } from '@/components/ui'
import { Calendario } from '@/components/turnos/Calendario'
import { Horarios } from '@/components/turnos/Horarios'
import { IconoTramite } from '@/components/turnos/IconoTramite'
import { TicketTurno } from '@/components/turnos/TicketTurno'
import { AgregarCalendario, GestionTurno } from '@/components/turnos/GestionTurno'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useAsync } from '@/hooks/useAsync'
import { getProximoTurno, getTramite, reservarTurno, TRAMITES, TurnoNoDisponible, type Turno } from '@/services/turnos'
import { capitalize, formatDate } from '@/lib/format'
import { requerido, soloDigitos, validarDni, validarEmail, validarTelefono } from '@/lib/validacion'
import { cn } from '@/lib/cn'
import { useBarraAccion } from '@/hooks/useBarraAccion'

const PASOS = ['Trámite', 'Fecha', 'Horario', 'Datos', 'Confirmación']

interface Datos {
  nombre: string
  apellido: string
  dni: string
  email: string
  telefono: string
  observaciones: string
  recordatorio: boolean
  extras: Record<string, string>
}

export default function SacarTurno() {
  const { usuario } = useAuth()
  const toast = useToast()
  const [params] = useSearchParams()
  const pre = getTramite(params.get('tramite'))
  const preSub = pre?.subtramites.find((s) => s.id === params.get('sub'))

  const [paso, setPaso] = useState(pre && (preSub || pre.subtramites.length === 0) ? 1 : 0)
  const [tramiteId, setTramiteId] = useState<string | null>(pre?.id ?? null)
  const [subId, setSubId] = useState<string | null>(preSub?.id ?? null)
  const [fecha, setFecha] = useState<string | null>(null)
  const [hora, setHora] = useState<string | null>(null)
  const [datos, setDatos] = useState<Datos>(() => ({
    nombre: usuario?.nombre ?? '',
    apellido: usuario?.apellido ?? '',
    dni: usuario?.dni ?? '',
    email: usuario?.email ?? '',
    telefono: usuario?.telefono ?? '',
    observaciones: '',
    recordatorio: true,
    extras: {},
  }))
  const [errores, setErrores] = useState<Record<string, string | undefined>>({})
  const [confirmando, setConfirmando] = useState(false)
  const [errorReserva, setErrorReserva] = useState<string | null>(null)
  const [turno, setTurno] = useState<Turno | null>(null)

  useBarraAccion(!turno)
  const proximo = useAsync(() => (usuario ? getProximoTurno(usuario.dni) : Promise.resolve(null)), [usuario?.dni])
  const tramite = getTramite(tramiteId)
  const sub = tramite?.subtramites.find((s) => s.id === subId)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [paso, turno])

  const puedeSeguir = useMemo(() => {
    if (paso === 0) return !!tramite && (tramite.subtramites.length === 0 || !!sub)
    if (paso === 1) return !!fecha
    if (paso === 2) return !!hora
    return true
  }, [paso, tramite, sub, fecha, hora])

  const camposExtra = (): { id: string; label: string; tipo?: 'select'; opciones?: string[]; requerido?: boolean }[] => {
    if (tramiteId === 'mascotas')
      return [
        { id: 'mascota', label: 'Nombre de la mascota', requerido: true },
        { id: 'especie', label: 'Especie', tipo: 'select', opciones: ['Perro', 'Gato'], requerido: true },
        { id: 'edad', label: 'Edad aproximada' },
      ]
    if (tramiteId === 'licencia') return [{ id: 'categoria', label: 'Categoría', tipo: 'select', opciones: ['A (motos)', 'B (autos y camionetas)', 'C (camiones)', 'D (transporte de pasajeros)', 'E (maquinaria y acoplados)'], requerido: true }]
    if (tramiteId === 'habilitaciones')
      return [
        { id: 'rubro', label: 'Rubro del comercio', requerido: true },
        { id: 'local', label: 'Dirección del local', requerido: true },
      ]
    return []
  }

  const validarDatos = () => {
    const errs: Record<string, string | undefined> = {
      nombre: requerido(datos.nombre, 'tu nombre') ?? undefined,
      apellido: requerido(datos.apellido, 'tu apellido') ?? undefined,
      dni: validarDni(datos.dni) ?? undefined,
      email: validarEmail(datos.email) ?? undefined,
      telefono: validarTelefono(datos.telefono) ?? undefined,
    }
    camposExtra().forEach((c) => {
      if (c.requerido && !datos.extras[c.id]?.trim()) errs[`x-${c.id}`] = `Completá: ${c.label.toLowerCase()}.`
    })
    setErrores(errs)
    const primero = Object.keys(errs).find((k) => errs[k])
    if (primero) document.getElementById(`dato-${primero}`)?.focus()
    return !primero
  }

  const siguiente = (e?: FormEvent) => {
    e?.preventDefault()
    if (paso === 3 && !validarDatos()) return
    if (puedeSeguir) setPaso((p) => Math.min(4, p + 1))
  }

  const confirmar = async () => {
    if (!tramite || !fecha || !hora) return
    setConfirmando(true)
    setErrorReserva(null)
    try {
      const t = await reservarTurno({
        dni: soloDigitos(datos.dni),
        tramiteId: tramite.id,
        subtramite: sub?.nombre,
        fecha,
        hora,
        nombre: datos.nombre.trim(),
        apellido: datos.apellido.trim(),
        email: datos.email.trim(),
        telefono: datos.telefono.trim(),
        extras: { ...datos.extras, ...(datos.observaciones ? { observaciones: datos.observaciones } : {}) },
      })
      setTurno(t)
      toast({ title: '¡Turno confirmado!', description: `Código ${t.codigo}` })
    } catch (e) {
      if (e instanceof TurnoNoDisponible) {
        setErrorReserva(e.message)
        setHora(null)
        setPaso(2)
      } else setErrorReserva('No pudimos reservar el turno. Probá de nuevo.')
    } finally {
      setConfirmando(false)
    }
  }

  const reiniciar = () => {
    setTurno(null)
    setPaso(0)
    setTramiteId(null)
    setSubId(null)
    setFecha(null)
    setHora(null)
  }

  const setD = (k: keyof Datos, v: string | boolean) => {
    setDatos((d) => ({ ...d, [k]: v }))
    setErrores((e) => ({ ...e, [k]: undefined }))
  }

  // ---------- Turno confirmado ----------
  if (turno) {
    return (
      <>
        <PageHeader title="Turno confirmado" />
        <div className="mx-auto max-w-xl px-4 pb-8 pt-4 sm:px-6 lg:pt-0">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <motion.span initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 15 }} className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <CheckCircle2 className="h-9 w-9" aria-hidden />
            </motion.span>
            <h2 className="mt-4 text-2xl font-extrabold text-ink">¡Listo, {turno.nombre}!</h2>
            <p className="mt-1 text-sm text-muted">
              Tu turno quedó reservado.{datos.recordatorio && <> Te mandamos la confirmación a <span className="font-semibold text-ink">{turno.email}</span>.</>}
            </p>
          </motion.div>

          <div className="mt-6">
            <TicketTurno turno={turno} apagado={turno.estado === 'cancelado'}>
              {turno.estado === 'cancelado' ? (
                <p className="text-center text-sm font-semibold text-red-600 dark:text-red-400">Este turno fue cancelado.</p>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-subtle">Agregalo a tu calendario</p>
                  <AgregarCalendario turno={turno} />
                  <GestionTurno turno={turno} onActualizado={setTurno} />
                </div>
              )}
            </TicketTurno>
          </div>

          {tramite && (
            <Card padding="sm" className="mt-4">
              <p className="flex items-center gap-2 text-sm font-bold text-ink">
                <ListChecks className="h-4 w-4 text-primary-ink" aria-hidden /> Qué tenés que llevar
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-muted">
                {tramite.requisitos.map((r) => (
                  <li key={r} className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden /> {r}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            {usuario ? (
              <ButtonLink to="/turnos/mis-turnos" fullWidth>
                Ver mis turnos
              </ButtonLink>
            ) : (
              <p className="rounded-2xl bg-surface-2 p-3 text-center text-sm text-muted sm:flex-1">
                Guardá tu código. Para ver todos tus turnos, <Link to="/cuenta" className="font-semibold text-primary-ink underline">ingresá con tu DNI</Link>.
              </p>
            )}
            <Button variant="outline" fullWidth onClick={reiniciar}>
              Sacar otro turno
            </Button>
          </div>
        </div>
      </>
    )
  }

  // ---------- Flujo ----------
  return (
    <>
      <PageHeader
        title="Sacar turno"
        subtitle="Lunes a viernes de 7:30 a 13:00"
        actions={
          usuario && (
            <ButtonLink to="/turnos/mis-turnos" variant="ghost" size="sm" className="text-primary-ink" leftIcon={<ClipboardList className="h-4 w-4" />}>
              <span className="hidden sm:inline">Mis turnos</span>
              <span className="sm:hidden">Míos</span>
            </ButtonLink>
          )
        }
      />
      <div className="mx-auto max-w-6xl px-4 pb-32 pt-4 sm:px-6 lg:px-10 lg:pb-8 lg:pt-0">
        {paso === 0 && proximo.data && (
          <Link to="/turnos/mis-turnos" className="mb-4 flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary-soft/50 p-3.5 transition-colors hover:bg-primary-soft">
            <CalendarCheck className="h-5 w-5 shrink-0 text-primary-ink" aria-hidden />
            <p className="min-w-0 flex-1 text-sm text-ink">
              Ya tenés turno: <span className="font-bold">{proximo.data.tramite}</span>, {formatDate(proximo.data.fecha, { weekday: 'long', day: 'numeric' })} a las {proximo.data.hora} h
            </p>
            <ArrowRight className="h-4 w-4 shrink-0 text-primary-ink" aria-hidden />
          </Link>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <Card className="min-w-0">
            <Stepper steps={PASOS} current={paso} onStepClick={(i) => setPaso(i)} />

            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={paso} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="mt-6">
                {paso === 0 && (
                  <div className="space-y-5">
                    <h2 className="text-lg font-bold text-ink">¿Qué trámite querés hacer?</h2>
                    <div className="grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Trámites">
                      {TRAMITES.map((t) => {
                        const activo = t.id === tramiteId
                        return (
                          <button
                            key={t.id}
                            type="button"
                            role="radio"
                            aria-checked={activo}
                            onClick={() => {
                              setTramiteId(t.id)
                              setSubId(null)
                              setFecha(null)
                              setHora(null)
                            }}
                            className={cn('flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors', activo ? 'border-primary bg-primary-soft/60 ring-1 ring-primary' : 'border-line hover:bg-surface-2')}
                          >
                            <IconoTramite icono={t.icono} />
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-bold text-ink">{t.nombre}</span>
                              <span className="block text-xs leading-snug text-muted">{t.descripcion}</span>
                            </span>
                            {activo && <Check className="h-5 w-5 shrink-0 text-primary-ink" strokeWidth={3} aria-hidden />}
                          </button>
                        )
                      })}
                    </div>

                    {tramite && tramite.subtramites.length > 0 && (
                      <motion.fieldset initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                        <legend className="mb-2 text-sm font-bold text-ink">¿Qué tipo de trámite?</legend>
                        <div className="grid gap-2 sm:grid-cols-3" role="radiogroup">
                          {tramite.subtramites.map((s) => {
                            const activo = s.id === subId
                            return (
                              <button
                                key={s.id}
                                type="button"
                                role="radio"
                                aria-checked={activo}
                                onClick={() => setSubId(s.id)}
                                className={cn('rounded-2xl border p-3 text-left transition-colors', activo ? 'border-primary bg-primary-soft/60 ring-1 ring-primary' : 'border-line hover:bg-surface-2')}
                              >
                                <span className="flex items-center justify-between text-sm font-bold text-ink">
                                  {s.nombre}
                                  <span className={cn('grid h-5 w-5 place-items-center rounded-full border-2', activo ? 'border-primary bg-primary' : 'border-line')} aria-hidden>
                                    {activo && <Check className="h-3 w-3 text-white" strokeWidth={4} />}
                                  </span>
                                </span>
                                <span className="mt-1 block text-xs leading-snug text-muted">{s.detalle}</span>
                              </button>
                            )
                          })}
                        </div>
                      </motion.fieldset>
                    )}
                  </div>
                )}

                {paso === 1 && tramite && (
                  <div>
                    <h2 className="mb-4 text-lg font-bold text-ink">Elegí el día</h2>
                    <div className="mx-auto max-w-md">
                      <Calendario
                        tramiteId={tramite.id}
                        value={fecha}
                        onChange={(f) => {
                          setFecha(f)
                          setHora(null)
                        }}
                      />
                    </div>
                  </div>
                )}

                {paso === 2 && tramite && fecha && (
                  <div>
                    <h2 className="mb-1 text-lg font-bold text-ink">Elegí el horario</h2>
                    {errorReserva && (
                      <p role="alert" className="my-3 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800 dark:bg-red-500/10 dark:text-red-200">
                        {errorReserva}
                      </p>
                    )}
                    <Horarios tramiteId={tramite.id} fecha={fecha} value={hora} onChange={setHora} />
                  </div>
                )}

                {paso === 3 && (
                  <form id="form-datos" onSubmit={siguiente} noValidate className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="text-lg font-bold text-ink">Tus datos</h2>
                      {usuario && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">Completados con tu cuenta</span>}
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input id="dato-nombre" label="Nombre" required value={datos.nombre} onChange={(e) => setD('nombre', e.target.value)} error={errores.nombre} />
                      <Input id="dato-apellido" label="Apellido" required value={datos.apellido} onChange={(e) => setD('apellido', e.target.value)} error={errores.apellido} />
                      <Input id="dato-dni" label="DNI" inputMode="numeric" required value={datos.dni} onChange={(e) => setD('dni', soloDigitos(e.target.value).slice(0, 8))} error={errores.dni} disabled={!!usuario} />
                      <Input id="dato-telefono" label="Teléfono" type="tel" required value={datos.telefono} onChange={(e) => setD('telefono', e.target.value)} error={errores.telefono} />
                      <div className="sm:col-span-2">
                        <Input id="dato-email" label="Correo electrónico" type="email" required value={datos.email} onChange={(e) => setD('email', e.target.value)} error={errores.email} hint="Te enviamos la confirmación y un recordatorio el día anterior." />
                      </div>
                      {camposExtra().map((c) =>
                        c.tipo === 'select' ? (
                          <Select
                            key={c.id}
                            id={`dato-x-${c.id}`}
                            label={c.label}
                            required={c.requerido}
                            placeholder="Elegí una opción"
                            value={datos.extras[c.id] ?? ''}
                            onChange={(e) => {
                              setDatos((d) => ({ ...d, extras: { ...d.extras, [c.id]: e.target.value } }))
                              setErrores((er) => ({ ...er, [`x-${c.id}`]: undefined }))
                            }}
                            error={errores[`x-${c.id}`]}
                            options={(c.opciones ?? []).map((o) => ({ value: o, label: o }))}
                          />
                        ) : (
                          <Input
                            key={c.id}
                            id={`dato-x-${c.id}`}
                            label={c.label}
                            required={c.requerido}
                            value={datos.extras[c.id] ?? ''}
                            onChange={(e) => {
                              setDatos((d) => ({ ...d, extras: { ...d.extras, [c.id]: e.target.value } }))
                              setErrores((er) => ({ ...er, [`x-${c.id}`]: undefined }))
                            }}
                            error={errores[`x-${c.id}`]}
                          />
                        ),
                      )}
                      <div className="sm:col-span-2">
                        <Textarea label="Observaciones (opcional)" rows={3} placeholder="Ej.: necesito asistencia por movilidad reducida" value={datos.observaciones} onChange={(e) => setD('observaciones', e.target.value)} />
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Checkbox checked={datos.recordatorio} onChange={(v) => setD('recordatorio', v)} label="Recibir recordatorio por correo el día anterior" className="-ml-2.5" />
                      <span className="text-sm text-muted">Recibir recordatorio por correo el día anterior</span>
                    </div>
                  </form>
                )}

                {paso === 4 && tramite && fecha && hora && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-bold text-ink">Revisá y confirmá</h2>
                    {errorReserva && (
                      <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800 dark:bg-red-500/10 dark:text-red-200">
                        {errorReserva}
                      </p>
                    )}
                    <dl className="divide-y divide-line rounded-2xl border border-line">
                      <FilaResumen icon={<FileText className="h-4 w-4" />} label="Trámite" valor={`${tramite.nombre}${sub ? ` · ${sub.nombre}` : ''}`} onEditar={() => setPaso(0)} />
                      <FilaResumen icon={<CalendarDays className="h-4 w-4" />} label="Día" valor={capitalize(formatDate(fecha, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))} onEditar={() => setPaso(1)} />
                      <FilaResumen icon={<Clock className="h-4 w-4" />} label="Horario" valor={`${hora} h · duración aprox. ${tramite.duracionMin} min`} onEditar={() => setPaso(2)} />
                      <FilaResumen icon={<MapPin className="h-4 w-4" />} label="Lugar" valor={tramite.oficina} />
                      <FilaResumen
                        icon={<UserRound className="h-4 w-4" />}
                        label="A nombre de"
                        valor={`${datos.nombre} ${datos.apellido} · DNI ${Number(soloDigitos(datos.dni)).toLocaleString('es-AR')}${Object.values(datos.extras).filter(Boolean).length ? ` · ${Object.values(datos.extras).filter(Boolean).join(', ')}` : ''}`}
                        onEditar={() => setPaso(3)}
                      />
                    </dl>
                    <div className="rounded-2xl bg-surface-2/70 p-4">
                      <p className="flex items-center gap-2 text-sm font-bold text-ink">
                        <ListChecks className="h-4 w-4 text-primary-ink" aria-hidden /> Qué tenés que llevar
                      </p>
                      <ul className="mt-2 space-y-1 text-sm text-muted">
                        {tramite.requisitos.map((r) => (
                          <li key={r} className="flex gap-2">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden /> {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Navegación del paso (en escritorio, dentro de la tarjeta) */}
            <div className="mt-8 hidden items-center justify-between gap-3 border-t border-line pt-5 lg:flex">
              <Button variant="ghost" leftIcon={<ArrowLeft className="h-4 w-4" />} onClick={() => setPaso((p) => Math.max(0, p - 1))} disabled={paso === 0}>
                Volver
              </Button>
              {paso < 4 ? (
                <Button type={paso === 3 ? 'submit' : 'button'} form={paso === 3 ? 'form-datos' : undefined} onClick={paso === 3 ? undefined : () => siguiente()} disabled={!puedeSeguir} rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Continuar
                </Button>
              ) : (
                <Button variant="success" loading={confirmando} onClick={confirmar} leftIcon={<CalendarCheck className="h-4 w-4" />}>
                  Confirmar turno
                </Button>
              )}
            </div>
          </Card>

          {/* Resumen lateral (escritorio) */}
          <aside className="hidden lg:block" aria-label="Resumen del turno">
            <Card className="sticky top-6">
              <p className="text-xs font-bold uppercase tracking-wider text-subtle">Tu turno</p>
              {tramite ? (
                <div className="mt-3 flex items-center gap-3">
                  <IconoTramite icono={tramite.icono} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">{tramite.nombre}</p>
                    <p className="truncate text-xs text-muted">{sub?.nombre ?? (tramite.subtramites.length ? 'Elegí el tipo' : tramite.descripcion)}</p>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted">Elegí un trámite para empezar.</p>
              )}
              <dl className="mt-4 space-y-3 border-t border-line pt-4 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Día</dt>
                  <dd className="text-right font-semibold text-ink">{fecha ? capitalize(formatDate(fecha, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '')) : '—'}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Horario</dt>
                  <dd className="tabular font-semibold text-ink">{hora ? `${hora} h` : '—'}</dd>
                </div>
                {tramite && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Lugar</dt>
                    <dd className="text-right text-xs font-semibold text-ink">{tramite.oficina.split(' · ')[0]}</dd>
                  </div>
                )}
              </dl>
            </Card>
          </aside>
        </div>
      </div>

      {/* Navegación del paso (celular): fija sobre la barra inferior */}
      <div className="fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-xl gap-2">
          {paso > 0 && (
            <Button variant="outline" onClick={() => setPaso((p) => Math.max(0, p - 1))} aria-label="Volver al paso anterior" className="px-4">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
          {paso < 4 ? (
            <Button
              fullWidth
              type={paso === 3 ? 'submit' : 'button'}
              form={paso === 3 ? 'form-datos' : undefined}
              onClick={paso === 3 ? undefined : () => siguiente()}
              disabled={!puedeSeguir}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Continuar
            </Button>
          ) : (
            <Button fullWidth variant="success" loading={confirmando} onClick={confirmar} leftIcon={<CalendarCheck className="h-4 w-4" />}>
              Confirmar turno
            </Button>
          )}
        </div>
      </div>
    </>
  )
}

function FilaResumen({ icon, label, valor, onEditar }: { icon: React.ReactNode; label: string; valor: string; onEditar?: () => void }) {
  return (
    <div className="flex items-start gap-3 px-4 py-3">
      <span className="mt-0.5 text-subtle" aria-hidden>
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <dt className="text-xs text-muted">{label}</dt>
        <dd className="text-sm font-semibold text-ink">{valor}</dd>
      </div>
      {onEditar && (
        <button type="button" onClick={onEditar} aria-label={`Editar ${label.toLowerCase()}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-primary-ink hover:bg-primary-soft">
          <Pencil className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
