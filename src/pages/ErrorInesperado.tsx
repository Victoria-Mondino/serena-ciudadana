import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { Home, RefreshCw, TriangleAlert } from 'lucide-react'
import { Escudo } from '@/components/layout/Logo'
import { municipio } from '@/config/municipio'

/**
 * Pantalla para errores inesperados (reemplaza la de React Router).
 * Va fuera del AppShell a propósito: si el error está en el layout, esta pantalla igual se ve.
 */
export default function ErrorInesperado() {
  const error = useRouteError()
  const noEncontrada = isRouteErrorResponse(error) && error.status === 404
  if (import.meta.env.DEV) console.error(error)

  return (
    <div className="grid min-h-dvh place-items-center bg-bg px-6 py-10 text-center">
      <div className="max-w-md">
        <Escudo className="mx-auto h-14 w-14" />
        <span className="mx-auto mt-6 grid h-16 w-16 place-items-center rounded-3xl bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
          <TriangleAlert className="h-8 w-8" aria-hidden />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold text-ink">{noEncontrada ? 'No encontramos esta página' : 'Algo salió mal'}</h1>
        <p className="mt-2 text-muted">
          {noEncontrada
            ? 'Puede que el enlace esté incompleto.'
            : 'Tuvimos un problema al mostrar esta pantalla. Ya quedó registrado. Probá recargar; si sigue pasando, llamanos al ' + municipio.contacto.telefono + '.'}
        </p>
        <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
          <button type="button" onClick={() => window.location.reload()} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 font-semibold text-primary-fg hover:bg-primary/90">
            <RefreshCw className="h-4 w-4" aria-hidden /> Recargar
          </button>
          <a href="/" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-5 font-semibold text-ink hover:bg-surface-2">
            <Home className="h-4 w-4" aria-hidden /> Ir al inicio
          </a>
        </div>
      </div>
    </div>
  )
}
