import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AlertCircle, Camera, Check, CheckCircle2, Copy, ImagePlus, LocateFixed, Send, X } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, ButtonLink, Card, Checkbox, Input, Select, Spinner, Textarea } from '@/components/ui'
import { IconoCategoria, MapaUbicacion } from '@/components/reclamos/Piezas'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { CATEGORIAS_RECLAMO, comprimirFoto, coordsDeBarrio, crearReclamo, getCategoria, type CategoriaReclamo, type Reclamo } from '@/services/reclamos'
import { BARRIOS } from '@/services/operativos'
import { cn } from '@/lib/cn'
import { useBarraAccion } from '@/hooks/useBarraAccion'

const MIN_DESC = 15
const MAX_DESC = 500

export default function NuevoReclamo() {
  const { usuario } = useAuth()
  const toast = useToast()
  const [params] = useSearchParams()
  const pre = CATEGORIAS_RECLAMO.find((c) => c.id === params.get('categoria'))?.id ?? null

  const [categoria, setCategoria] = useState<CategoriaReclamo | null>(pre)
  const [subtipo, setSubtipo] = useState('')
  const [direccion, setDireccion] = useState('')
  const [barrio, setBarrio] = useState(usuario?.barrio && BARRIOS.includes(usuario.barrio) ? usuario.barrio : '')
  const [gps, setGps] = useState<[number, number] | null>(null)
  const [buscandoGps, setBuscandoGps] = useState(false)
  const [descripcion, setDescripcion] = useState('')
  const [foto, setFoto] = useState<string | null>(null)
  const [procesandoFoto, setProcesandoFoto] = useState(false)
  const [email, setEmail] = useState(usuario?.email ?? '')
  const [avisos, setAvisos] = useState(true)
  const [errores, setErrores] = useState<Record<string, string | undefined>>({})
  const [enviando, setEnviando] = useState(false)
  const [creado, setCreado] = useState<Reclamo | null>(null)
  const inputFoto = useRef<HTMLInputElement>(null)

  useBarraAccion(!creado)
  const info = categoria ? getCategoria(categoria) : null
  const coords: [number, number] | null = gps ?? (barrio ? coordsDeBarrio(barrio) : null)

  const usarUbicacion = () => {
    if (!navigator.geolocation) {
      toast({ tone: 'error', title: 'Tu navegador no permite obtener la ubicación' })
      return
    }
    setBuscandoGps(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGps([pos.coords.latitude, pos.coords.longitude])
        if (!direccion) setDireccion('Ubicación marcada con GPS')
        setErrores((e) => ({ ...e, direccion: undefined }))
        setBuscandoGps(false)
        toast({ title: 'Ubicación marcada', description: 'Podés completar la dirección para ayudar a la cuadrilla.' })
      },
      () => {
        setBuscandoGps(false)
        toast({ tone: 'warning', title: 'No pudimos obtener tu ubicación', description: 'Revisá los permisos o escribí la dirección.' })
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  const elegirFoto = async (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast({ tone: 'error', title: 'El archivo tiene que ser una imagen' })
      return
    }
    setProcesandoFoto(true)
    try {
      setFoto(await comprimirFoto(file))
    } catch {
      toast({ tone: 'error', title: 'No pudimos cargar la foto', description: 'Probá con otra imagen.' })
    } finally {
      setProcesandoFoto(false)
    }
  }

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string | undefined> = {
      categoria: categoria ? undefined : 'Elegí qué tipo de problema es.',
      subtipo: categoria && !subtipo ? 'Elegí una opción.' : undefined,
      direccion: direccion.trim().length < 4 ? 'Escribí la calle y altura, o una esquina.' : undefined,
      barrio: barrio ? undefined : 'Elegí el barrio.',
      descripcion: descripcion.trim().length < MIN_DESC ? `Contanos un poco más (mínimo ${MIN_DESC} caracteres).` : undefined,
    }
    setErrores(errs)
    const primero = Object.keys(errs).find((k) => errs[k])
    if (primero) {
      document.getElementById(`rec-${primero}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setEnviando(true)
    try {
      const [lat, lon] = coords!
      const r = await crearReclamo({
        dni: usuario?.dni ?? 'invitado',
        categoria: categoria!,
        subtipo,
        descripcion: descripcion.trim(),
        direccion: direccion.trim(),
        barrio,
        lat,
        lon,
        ubicacionExacta: !!gps,
        foto: foto ?? undefined,
        contacto: { nombre: usuario ? `${usuario.nombre} ${usuario.apellido}` : undefined, email: email || undefined, avisos },
      })
      setCreado(r)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      toast({ tone: 'error', title: 'No pudimos enviar el reclamo', description: 'Probá de nuevo en unos segundos.' })
    } finally {
      setEnviando(false)
    }
  }

  if (creado) {
    const c = getCategoria(creado.categoria)
    return (
      <>
        <PageHeader title="Reclamo enviado" />
        <div className="mx-auto max-w-xl px-4 pb-8 pt-4 text-center sm:px-6 lg:pt-0">
          <motion.span initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 15 }} className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <CheckCircle2 className="h-9 w-9" aria-hidden />
          </motion.span>
          <h2 className="mt-4 text-2xl font-extrabold text-ink">¡Gracias por avisarnos!</h2>
          <p className="mt-1 text-sm text-muted">Tu reclamo ya está en manos de {c.area}.</p>

          <Card className="mt-6 text-left">
            <p className="text-xs text-muted">Número de seguimiento</p>
            <div className="mt-1 flex items-center gap-2">
              <p className="tabular flex-1 text-2xl font-extrabold tracking-wider text-ink">{creado.numero}</p>
              <button
                type="button"
                aria-label="Copiar número de seguimiento"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(creado.numero)
                    toast({ title: 'Número copiado' })
                  } catch {
                    toast({ tone: 'error', title: 'No pudimos copiar' })
                  }
                }}
                className="grid h-11 w-11 place-items-center rounded-xl border border-line text-muted hover:bg-surface-2 hover:text-ink"
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
              <div>
                <dt className="text-xs text-muted">Tipo</dt>
                <dd className="font-semibold text-ink">{creado.subtipo}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Plazo estimado</dt>
                <dd className="font-semibold text-ink">{c.plazo}</dd>
              </div>
            </dl>
            {creado.contacto?.avisos && creado.contacto.email && <p className="mt-3 text-xs text-muted">Te avisamos a {creado.contacto.email} cada vez que cambie el estado.</p>}
          </Card>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <ButtonLink to={`/reclamos/${creado.numero}`} fullWidth>
              Ver seguimiento
            </ButtonLink>
            <ButtonLink to="/reclamos" variant="outline" fullWidth>
              {usuario ? 'Mis reclamos' : 'Volver a Reclamos'}
            </ButtonLink>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader title="Hacer un reclamo" subtitle="Te lleva menos de un minuto" back="/reclamos" />
      <form onSubmit={enviar} noValidate className="mx-auto max-w-3xl space-y-4 px-4 pb-32 pt-4 sm:px-6 lg:pb-8 lg:pt-0">
        {/* 1. Categoría */}
        <Bloque n={1} titulo="¿Qué problema querés reportar?" id="rec-categoria" error={errores.categoria}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5" role="radiogroup" aria-label="Categoría">
            {CATEGORIAS_RECLAMO.map((c) => {
              const activo = categoria === c.id
              return (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={activo}
                  onClick={() => {
                    setCategoria(c.id)
                    setSubtipo('')
                    setErrores((e) => ({ ...e, categoria: undefined }))
                  }}
                  className={cn(
                    'relative flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition-colors last:col-span-2 sm:last:col-span-1',
                    activo ? 'border-primary bg-primary-soft/60 ring-1 ring-primary' : 'border-line hover:bg-surface-2',
                  )}
                >
                  {activo && (
                    <span className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-primary text-white" aria-hidden>
                      <Check className="h-3 w-3" strokeWidth={4} />
                    </span>
                  )}
                  <IconoCategoria categoria={c.id} />
                  <span className="text-sm font-bold text-ink">{c.nombre}</span>
                  <span className="hidden text-2xs leading-tight text-muted sm:block">{c.descripcion}</span>
                </button>
              )
            })}
          </div>

          {info && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4" id="rec-subtipo">
              <p className="mb-2 text-sm font-semibold text-ink">¿Qué pasa exactamente?</p>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Tipo de problema">
                {info.subtipos.map((s) => {
                  const activo = subtipo === s
                  return (
                    <button
                      key={s}
                      type="button"
                      role="radio"
                      aria-checked={activo}
                      onClick={() => {
                        setSubtipo(s)
                        setErrores((e) => ({ ...e, subtipo: undefined }))
                      }}
                      className={cn('min-h-[40px] rounded-full border px-4 text-sm font-semibold transition-colors', activo ? 'border-primary bg-primary text-primary-fg' : 'border-line bg-surface text-ink hover:bg-surface-2')}
                    >
                      {s}
                    </button>
                  )
                })}
              </div>
              {errores.subtipo && <ErrorCampo>{errores.subtipo}</ErrorCampo>}
              <p className="mt-3 text-xs text-muted">
                Lo atiende <span className="font-semibold text-ink">{info.area}</span> · plazo estimado: {info.plazo}
              </p>
            </motion.div>
          )}
        </Bloque>

        {/* 2. Ubicación */}
        <Bloque n={2} titulo="¿Dónde es?">
          <div className="space-y-4">
            <Button variant="secondary" fullWidth loading={buscandoGps} leftIcon={<LocateFixed className="h-4 w-4" />} onClick={usarUbicacion}>
              {gps ? 'Actualizar mi ubicación' : 'Usar mi ubicación actual'}
            </Button>
            <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
              <Input
                id="rec-direccion"
                label="Calle y altura, o esquina"
                placeholder="Ej.: Las Heras 450 o Las Heras y San Juan"
                value={direccion}
                onChange={(e) => {
                  setDireccion(e.target.value)
                  setErrores((er) => ({ ...er, direccion: undefined }))
                }}
                error={errores.direccion}
              />
              <Select
                id="rec-barrio"
                label="Barrio"
                placeholder="Elegí el barrio"
                value={barrio}
                onChange={(e) => {
                  setBarrio(e.target.value)
                  setErrores((er) => ({ ...er, barrio: undefined }))
                }}
                error={errores.barrio}
                options={BARRIOS.map((b) => ({ value: b, label: b }))}
              />
            </div>
            {coords && <MapaUbicacion lat={coords[0]} lon={coords[1]} exacta={!!gps} className="h-48 sm:h-56" />}
          </div>
        </Bloque>

        {/* 3. Detalle y foto */}
        <Bloque n={3} titulo="Contanos qué pasa">
          <div className="space-y-4">
            <div>
              <Textarea
                id="rec-descripcion"
                label="Descripción"
                rows={4}
                maxLength={MAX_DESC}
                placeholder="Ej.: El bache está en la mano que va al centro, frente al kiosco. Tiene como medio metro y ya rompió varias cubiertas."
                value={descripcion}
                onChange={(e) => {
                  setDescripcion(e.target.value)
                  setErrores((er) => ({ ...er, descripcion: undefined }))
                }}
                error={errores.descripcion}
              />
              <p className={cn('mt-1 text-right text-xs', descripcion.length >= MAX_DESC ? 'text-red-600' : 'text-subtle')} aria-live="polite">
                {descripcion.length}/{MAX_DESC}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-ink">
                Foto <span className="font-normal text-muted">(opcional, ayuda mucho)</span>
              </p>
              <input ref={inputFoto} type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => elegirFoto(e.target.files?.[0])} aria-label="Elegir foto del problema" />
              {foto ? (
                <div className="relative w-full max-w-xs overflow-hidden rounded-2xl border border-line">
                  <img src={foto} alt="Foto adjunta al reclamo" className="aspect-[4/3] w-full object-cover" />
                  <button type="button" onClick={() => setFoto(null)} aria-label="Quitar foto" className="absolute right-2 top-2 grid h-10 w-10 place-items-center rounded-full bg-black/60 text-white hover:bg-black/75">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => inputFoto.current?.click()}
                  className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-line bg-surface-2/40 px-4 py-8 text-center transition-colors hover:border-primary/40 hover:bg-primary-soft/30"
                >
                  {procesandoFoto ? <Spinner className="h-7 w-7 text-primary-ink" /> : <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-primary-ink"><ImagePlus className="h-6 w-6" aria-hidden /></span>}
                  <span className="text-sm font-bold text-ink">
                    <Camera className="mr-1 inline h-4 w-4" aria-hidden />
                    Sacar o subir una foto
                  </span>
                  <span className="text-xs text-muted">JPG o PNG. La achicamos para que se envíe rápido.</span>
                </button>
              )}
            </div>
          </div>
        </Bloque>

        {/* 4. Contacto */}
        <Bloque n={4} titulo="¿Cómo te avisamos?">
          {usuario ? (
            <p className="text-sm text-muted">
              Lo vas a ver en <span className="font-semibold text-ink">Mis reclamos</span> y te avisamos a <span className="font-semibold text-ink">{usuario.email}</span>.
            </p>
          ) : (
            <div className="space-y-3">
              <Input label="Correo electrónico (opcional)" type="email" value={email} onChange={(e) => setEmail(e.target.value)} hint="Si lo dejás, te avisamos cuando cambie el estado. Si no, guardá el número de seguimiento." />
              <p className="text-xs text-muted">
                ¿Tenés cuenta? <Link to="/cuenta?volver=/reclamos/nuevo" className="font-semibold text-primary-ink underline">Ingresá</Link> para ver todos tus reclamos juntos.
              </p>
            </div>
          )}
          <div className="mt-3 flex items-center gap-1">
            <Checkbox checked={avisos} onChange={setAvisos} label="Quiero recibir avisos sobre este reclamo" className="-ml-2.5" />
            <span className="text-sm text-muted">Quiero recibir avisos sobre este reclamo</span>
          </div>
        </Bloque>

        <div className="hidden lg:block">
          <Button type="submit" size="lg" fullWidth loading={enviando} leftIcon={<Send className="h-4 w-4" />}>
            Enviar reclamo
          </Button>
        </div>

        <div className="fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur-xl lg:hidden">
          <div className="mx-auto max-w-xl">
            <Button type="submit" fullWidth loading={enviando} leftIcon={<Send className="h-4 w-4" />}>
              Enviar reclamo
            </Button>
          </div>
        </div>
      </form>
    </>
  )
}

function Bloque({ n, titulo, children, id, error }: { n: number; titulo: string; children: ReactNode; id?: string; error?: string }) {
  return (
    <Card id={id} className={cn(error && 'ring-2 ring-red-500/40')}>
      <h2 className="mb-4 flex items-center gap-3 font-bold text-ink">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-xs font-extrabold text-primary-fg">{n}</span>
        {titulo}
      </h2>
      {error && <ErrorCampo>{error}</ErrorCampo>}
      {children}
    </Card>
  )
}

function ErrorCampo({ children }: { children: ReactNode }) {
  return (
    <p className="mb-3 mt-2 flex items-center gap-1.5 text-sm font-medium text-red-600 dark:text-red-400" role="alert">
      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
      {children}
    </p>
  )
}
