import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, Check, Eye, EyeOff } from 'lucide-react'
import { Button, Input, Select } from '@/components/ui'
import { AuthLayout } from '@/components/cuenta/AuthLayout'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { BARRIOS } from '@/services/operativos'
import { fuerzaClave, requerido, soloDigitos, validarClave, validarDni, validarEmail, validarTelefono } from '@/lib/validacion'
import { cn } from '@/lib/cn'

type Campo = 'nombre' | 'apellido' | 'dni' | 'email' | 'telefono' | 'domicilio' | 'barrio' | 'clave' | 'clave2' | 'terminos'
type Datos = Record<Exclude<Campo, 'terminos'>, string> & { terminos: boolean }

const vacio: Datos = { nombre: '', apellido: '', dni: '', email: '', telefono: '', domicilio: '', barrio: '', clave: '', clave2: '', terminos: false }

function validar(c: Campo, d: Datos): string | null {
  switch (c) {
    case 'nombre':
      return requerido(d.nombre, 'tu nombre')
    case 'apellido':
      return requerido(d.apellido, 'tu apellido')
    case 'dni':
      return validarDni(d.dni)
    case 'email':
      return validarEmail(d.email)
    case 'telefono':
      return validarTelefono(d.telefono)
    case 'domicilio':
      return requerido(d.domicilio, 'tu calle y número')
    case 'barrio':
      return d.barrio ? null : 'Elegí tu barrio.'
    case 'clave':
      return validarClave(d.clave)
    case 'clave2':
      return d.clave2 === d.clave ? null : 'Las contraseñas no coinciden.'
    case 'terminos':
      return d.terminos ? null : 'Necesitamos que aceptes los términos para crear la cuenta.'
  }
}

const CAMPOS: Campo[] = ['nombre', 'apellido', 'dni', 'email', 'telefono', 'domicilio', 'barrio', 'clave', 'clave2', 'terminos']
const etiquetasFuerza = ['', 'Débil', 'Aceptable', 'Fuerte']
const coloresFuerza = ['', 'bg-red-500', 'bg-amber-500', 'bg-emerald-500']

export default function Registro() {
  const { registrar } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [d, setD] = useState<Datos>(vacio)
  const [errores, setErrores] = useState<Partial<Record<Campo, string>>>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [verClave, setVerClave] = useState(false)
  const [cargando, setCargando] = useState(false)

  const set = <K extends keyof Datos>(k: K, v: Datos[K]) => {
    setD((prev) => ({ ...prev, [k]: v }))
    if (errores[k]) setErrores((e) => ({ ...e, [k]: undefined }))
  }
  const alSalir = (c: Campo) => () => {
    const msg = validar(c, d)
    setErrores((e) => ({ ...e, [c]: msg ?? undefined }))
  }

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    setErrorGeneral(null)
    const errs: Partial<Record<Campo, string>> = {}
    CAMPOS.forEach((c) => {
      const m = validar(c, d)
      if (m) errs[c] = m
    })
    setErrores(errs)
    const primero = CAMPOS.find((c) => errs[c])
    if (primero) {
      document.getElementById(`reg-${primero}`)?.focus()
      return
    }
    setCargando(true)
    try {
      const u = await registrar({
        nombre: d.nombre.trim(),
        apellido: d.apellido.trim(),
        dni: d.dni,
        email: d.email.trim(),
        telefono: d.telefono.trim(),
        domicilio: d.domicilio.trim(),
        barrio: d.barrio,
        password: d.clave,
      })
      toast({ title: `¡Bienvenida/o, ${u.nombre}!`, description: 'Tu cuenta quedó creada.' })
      navigate('/cuenta', { replace: true })
    } catch (err) {
      setErrorGeneral((err as Error).message)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setCargando(false)
    }
  }

  const fuerza = fuerzaClave(d.clave)

  return (
    <AuthLayout volver titulo="Creá tu cuenta" subtitulo="Con tus datos, la app completa sola tus turnos, reclamos y pagos.">
      <form onSubmit={enviar} noValidate className="space-y-5">
        {errorGeneral && (
          <div role="alert" className="flex gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
            <AlertCircle className="mt-px h-5 w-5 shrink-0" aria-hidden />
            <span>
              {errorGeneral}{' '}
              <Link to="/cuenta" className="font-bold underline">
                Ir a ingresar
              </Link>
            </span>
          </div>
        )}

        <fieldset className="space-y-4">
          <legend className="mb-3 text-xs font-bold uppercase tracking-wider text-subtle">Tus datos</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input id="reg-nombre" label="Nombre" autoComplete="given-name" required value={d.nombre} onChange={(e) => set('nombre', e.target.value)} onBlur={alSalir('nombre')} error={errores.nombre} />
            <Input id="reg-apellido" label="Apellido" autoComplete="family-name" required value={d.apellido} onChange={(e) => set('apellido', e.target.value)} onBlur={alSalir('apellido')} error={errores.apellido} />
          </div>
          <Input
            id="reg-dni"
            label="DNI"
            inputMode="numeric"
            required
            hint="Sin puntos ni espacios"
            value={d.dni}
            onChange={(e) => set('dni', soloDigitos(e.target.value).slice(0, 8))}
            onBlur={alSalir('dni')}
            error={errores.dni}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input id="reg-email" label="Correo electrónico" type="email" autoComplete="email" required value={d.email} onChange={(e) => set('email', e.target.value)} onBlur={alSalir('email')} error={errores.email} />
            <Input id="reg-telefono" label="Teléfono" type="tel" autoComplete="tel" required placeholder="3541 55-1234" value={d.telefono} onChange={(e) => set('telefono', e.target.value)} onBlur={alSalir('telefono')} error={errores.telefono} />
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="mb-3 text-xs font-bold uppercase tracking-wider text-subtle">Domicilio</legend>
          <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
            <Input id="reg-domicilio" label="Calle y número" autoComplete="street-address" required value={d.domicilio} onChange={(e) => set('domicilio', e.target.value)} onBlur={alSalir('domicilio')} error={errores.domicilio} />
            <Select
              id="reg-barrio"
              label="Barrio"
              required
              placeholder="Elegí tu barrio"
              value={d.barrio}
              onChange={(e) => set('barrio', e.target.value)}
              onBlur={alSalir('barrio')}
              error={errores.barrio}
              options={[...BARRIOS.map((b) => ({ value: b, label: b })), { value: 'Otro', label: 'Otro / zona rural' }]}
            />
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="mb-3 text-xs font-bold uppercase tracking-wider text-subtle">Seguridad</legend>
          <div>
            <Input
              id="reg-clave"
              label="Contraseña"
              type={verClave ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={d.clave}
              onChange={(e) => set('clave', e.target.value)}
              onBlur={alSalir('clave')}
              error={errores.clave}
              hint="Mínimo 8 caracteres, con letras y números"
              rightSlot={
                <button type="button" onClick={() => setVerClave((v) => !v)} aria-label={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={verClave} className="grid h-10 w-10 place-items-center rounded-lg text-subtle hover:text-ink">
                  {verClave ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              }
            />
            {fuerza > 0 && (
              <div className="mt-2 flex items-center gap-2" aria-live="polite">
                <div className="flex flex-1 gap-1" aria-hidden>
                  {[1, 2, 3].map((n) => (
                    <span key={n} className={cn('h-1.5 flex-1 rounded-full transition-colors', n <= fuerza ? coloresFuerza[fuerza] : 'bg-line')} />
                  ))}
                </div>
                <span className="w-20 text-right text-xs font-semibold text-muted">{etiquetasFuerza[fuerza]}</span>
              </div>
            )}
          </div>
          <Input
            id="reg-clave2"
            label="Repetí la contraseña"
            type={verClave ? 'text' : 'password'}
            autoComplete="new-password"
            required
            value={d.clave2}
            onChange={(e) => set('clave2', e.target.value)}
            onBlur={alSalir('clave2')}
            error={errores.clave2}
          />
        </fieldset>

        <div>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl py-1">
            <span className="relative mt-0.5 grid h-6 w-6 shrink-0 place-items-center">
              <input
                id="reg-terminos"
                type="checkbox"
                checked={d.terminos}
                onChange={(e) => set('terminos', e.target.checked)}
                aria-invalid={!!errores.terminos || undefined}
                aria-label="Acepto los términos y condiciones y la política de privacidad"
                className="peer h-6 w-6 cursor-pointer appearance-none rounded-md border-2 border-line bg-surface checked:border-primary checked:bg-primary"
              />
              <Check className="pointer-events-none absolute h-4 w-4 text-white opacity-0 peer-checked:opacity-100" strokeWidth={3} aria-hidden />
            </span>
            <span className="text-sm text-muted">
              Acepto los <span className="font-semibold text-ink underline">términos y condiciones</span> y la{' '}
              <span className="font-semibold text-ink underline">política de privacidad</span> de la Municipalidad.
            </span>
          </label>
          {errores.terminos && (
            <p className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-red-600 dark:text-red-400" role="alert">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
              {errores.terminos}
            </p>
          )}
        </div>

        <Button type="submit" size="lg" fullWidth loading={cargando}>
          {cargando ? 'Creando tu cuenta…' : 'Crear cuenta'}
        </Button>
        <p className="text-center text-sm text-muted">
          ¿Ya tenés cuenta?{' '}
          <Link to="/cuenta" className="font-bold text-primary-ink hover:underline">
            Ingresá
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
