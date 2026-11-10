import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, Eye, EyeOff, IdCard, KeyRound, Lock, MailCheck, Sparkles, UserRound } from 'lucide-react'
import { Button, Input, Modal } from '@/components/ui'
import { AuthLayout } from '@/components/cuenta/AuthLayout'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { recuperarClave, USUARIO_DEMO } from '@/services/auth'
import { soloDigitos, validarDni } from '@/lib/validacion'
import { municipio } from '@/config/municipio'

export default function Ingresar({ motivo }: { motivo?: string }) {
  const { login, entrarComoInvitado } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [dni, setDni] = useState('')
  const [clave, setClave] = useState('')
  const [verClave, setVerClave] = useState(false)
  const [errores, setErrores] = useState<{ dni?: string; clave?: string }>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)
  const [recuperar, setRecuperar] = useState(false)

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    const errs = { dni: validarDni(dni) ?? undefined, clave: clave ? undefined : 'Ingresá tu contraseña.' }
    setErrores(errs)
    setErrorGeneral(null)
    if (errs.dni || errs.clave) return
    setCargando(true)
    try {
      const u = await login(dni, clave)
      toast({ title: `¡Hola, ${u.nombre}!`, description: 'Ingresaste a tu cuenta.' })
      const volver = params.get('volver')
      if (volver) navigate(volver, { replace: true })
    } catch (err) {
      setErrorGeneral((err as Error).message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <AuthLayout
      volver={!!motivo}
      titulo={motivo ? 'Ingresá para continuar' : 'Ingresá a tu cuenta'}
      subtitulo={motivo ?? 'Con tu DNI accedés a todos los servicios de la Municipalidad.'}
    >
      <form onSubmit={enviar} noValidate className="space-y-4">
        <AnimatePresence>
          {errorGeneral && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              role="alert"
              className="flex gap-2.5 overflow-hidden rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200"
            >
              <AlertCircle className="mt-px h-5 w-5 shrink-0" aria-hidden />
              {errorGeneral}
            </motion.div>
          )}
        </AnimatePresence>

        <Input
          label="DNI"
          inputMode="numeric"
          autoComplete="username"
          placeholder="Sin puntos ni espacios"
          leftIcon={<IdCard className="h-5 w-5" />}
          value={dni}
          onChange={(e) => setDni(soloDigitos(e.target.value).slice(0, 8))}
          error={errores.dni}
        />
        <Input
          label="Contraseña"
          type={verClave ? 'text' : 'password'}
          autoComplete="current-password"
          leftIcon={<Lock className="h-5 w-5" />}
          value={clave}
          onChange={(e) => setClave(e.target.value)}
          error={errores.clave}
          rightSlot={
            <button
              type="button"
              onClick={() => setVerClave((v) => !v)}
              aria-label={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              aria-pressed={verClave}
              className="grid h-10 w-10 place-items-center rounded-lg text-subtle hover:text-ink"
            >
              {verClave ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          }
        />
        <div className="-mt-1 flex justify-end">
          <button type="button" onClick={() => setRecuperar(true)} className="min-h-[44px] px-1 text-sm font-semibold text-primary-ink hover:underline">
            ¿Olvidaste tu contraseña?
          </button>
        </div>

        <Button type="submit" size="lg" fullWidth loading={cargando}>
          {cargando ? 'Ingresando…' : 'Ingresar'}
        </Button>

        {!motivo && (
          <>
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-subtle" aria-hidden>
              <span className="h-px flex-1 bg-line" /> o <span className="h-px flex-1 bg-line" />
            </div>
            <Button
              variant="outline"
              size="lg"
              fullWidth
              leftIcon={<UserRound className="h-5 w-5" />}
              onClick={() => {
                entrarComoInvitado()
                toast({ tone: 'info', title: 'Estás navegando como invitado', description: 'Podés ingresar cuando quieras desde Mi Cuenta.' })
              }}
            >
              Ingresar como invitado
            </Button>
          </>
        )}

        {motivo?.includes('deudas') && (
          <Link to="/deudas/consulta" className="flex min-h-[48px] items-center justify-center rounded-xl border border-line text-sm font-semibold text-ink hover:bg-surface-2">
            ¿Solo querés saber si hay deuda? Consulta rápida
          </Link>
        )}

        <p className="pt-1 text-center text-sm text-muted">
          ¿No tenés cuenta?{' '}
          <Link to="/cuenta/registro" className="font-bold text-primary-ink hover:underline">
            Creá una en 1 minuto
          </Link>
        </p>

        {municipio.modoDemo && (
        <div className="flex items-center gap-3 rounded-2xl border border-dashed border-accent/50 bg-accent-soft/50 p-3.5">
          <Sparkles className="h-5 w-5 shrink-0 text-accent-ink" aria-hidden />
          <p className="min-w-0 flex-1 text-xs leading-snug text-ink">
            <span className="font-bold">Usuario de prueba:</span> DNI {USUARIO_DEMO.dni} · clave {USUARIO_DEMO.password}
          </p>
          <button
            type="button"
            onClick={() => {
              setDni(USUARIO_DEMO.dni)
              setClave(USUARIO_DEMO.password)
              setErrores({})
              setErrorGeneral(null)
            }}
            className="min-h-[40px] shrink-0 rounded-lg bg-surface px-3 text-xs font-bold text-accent-ink ring-1 ring-accent/30 hover:bg-accent-soft"
          >
            Completar
          </button>
        </div>
        )}
      </form>

      <RecuperarClave open={recuperar} onClose={() => setRecuperar(false)} dniInicial={dni} />
    </AuthLayout>
  )
}

function RecuperarClave({ open, onClose, dniInicial }: { open: boolean; onClose: () => void; dniInicial: string }) {
  const [dni, setDni] = useState(dniInicial)
  const [error, setError] = useState<string>()
  const [enviado, setEnviado] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)

  const cerrar = () => {
    onClose()
    setTimeout(() => {
      setEnviado(null)
      setError(undefined)
    }, 300)
  }

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    const err = validarDni(dni)
    setError(err ?? undefined)
    if (err) return
    setCargando(true)
    try {
      setEnviado(await recuperarClave(dni))
    } catch (er) {
      setError((er as Error).message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={cerrar}
      title={enviado ? 'Revisá tu correo' : 'Recuperar contraseña'}
      description={enviado ? undefined : 'Te enviamos un enlace para crear una nueva contraseña.'}
      size="sm"
    >
      {enviado ? (
        <div className="flex flex-col items-center py-2 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <MailCheck className="h-7 w-7" aria-hidden />
          </span>
          <p className="mt-4 text-sm text-muted">
            Enviamos las instrucciones a <span className="font-bold text-ink">{enviado}</span>. El enlace vence en 30 minutos.
          </p>
          <Button className="mt-5" fullWidth onClick={cerrar}>
            Entendido
          </Button>
        </div>
      ) : (
        <form onSubmit={enviar} noValidate className="space-y-4">
          <Input label="DNI" inputMode="numeric" leftIcon={<KeyRound className="h-5 w-5" />} value={dni} onChange={(e) => setDni(soloDigitos(e.target.value).slice(0, 8))} error={error} />
          <Button type="submit" fullWidth loading={cargando}>
            Enviar instrucciones
          </Button>
        </form>
      )}
    </Modal>
  )
}
