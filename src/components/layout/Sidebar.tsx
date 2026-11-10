import { Link, NavLink } from 'react-router-dom'
import { LogIn, LogOut, Moon, Sun, Type } from 'lucide-react'
import { navLateral } from '@/config/navegacion'
import { useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import { useNotificaciones } from '@/hooks/useNotificaciones'
import { cn } from '@/lib/cn'
import { municipio } from '@/config/municipio'
import { Logo } from './Logo'

export function Sidebar() {
  const { usuario, logout } = useAuth()
  const { esOscuro, alternar, textoGrande, setTextoGrande } = useTheme()
  const { noLeidas } = useNotificaciones()

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 print:!hidden flex-col border-r border-line/70 bg-surface lg:flex" aria-label="Menú lateral">
      <div className="px-6 pb-4 pt-7">
        <Link to="/" aria-label="Ir al inicio">
          <Logo />
        </Link>
        {municipio.modoDemo && (
          <p className="mt-3 inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-2xs font-bold uppercase tracking-wider text-amber-900 dark:bg-amber-500/15 dark:text-amber-200">Demostración</p>
        )}
      </div>

      <nav className="no-scrollbar flex-1 overflow-y-auto px-4 pb-4" aria-label="Secciones">
        {navLateral.map((grupo) => (
          <div key={grupo.titulo} className="mt-5 first:mt-2">
            <p className="px-3 pb-2 text-2xs font-bold uppercase tracking-[0.14em] text-subtle">{grupo.titulo}</p>
            <ul className="space-y-0.5">
              {grupo.items.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={to === '/'}
                    className={({ isActive }) =>
                      cn(
                        'group flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-[0.9375rem] font-semibold transition-colors',
                        isActive ? 'bg-primary-soft text-primary-ink' : 'text-muted hover:bg-surface-2 hover:text-ink',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon className="h-5 w-5 shrink-0" strokeWidth={isActive ? 2.4 : 2} />
                        {label}
                        {to === '/notificaciones' && noLeidas > 0 ? (
                          <span className="ml-auto grid min-w-[1.375rem] place-items-center rounded-full bg-red-600 px-1.5 text-2xs font-bold leading-[1.375rem] text-white" aria-label={`${noLeidas} sin leer`}>
                            {noLeidas > 9 ? '9+' : noLeidas}
                          </span>
                        ) : (
                          isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary-ink" aria-hidden />
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-3 border-t border-line/70 p-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={alternar}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold text-muted hover:bg-surface-2 hover:text-ink"
          >
            {esOscuro ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {esOscuro ? 'Modo claro' : 'Modo oscuro'}
          </button>
          <button
            type="button"
            onClick={() => setTextoGrande(!textoGrande)}
            aria-pressed={textoGrande}
            aria-label="Texto grande"
            title="Texto grande"
            className={cn(
              'grid h-11 w-11 place-items-center rounded-xl border text-sm font-semibold',
              textoGrande ? 'border-primary/40 bg-primary-soft text-primary-ink' : 'border-line text-muted hover:bg-surface-2 hover:text-ink',
            )}
          >
            <Type className="h-4 w-4" />
          </button>
        </div>

        {usuario ? (
          <div className="flex items-center gap-3 rounded-2xl bg-surface-2 p-3">
            <Link to="/cuenta" className="flex min-w-0 flex-1 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-600 to-celeste-500 text-sm font-bold text-white">
                {usuario.nombre[0]}
                {usuario.apellido[0]}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold text-ink">
                  {usuario.nombre} {usuario.apellido}
                </span>
                <span className="block truncate text-xs text-muted">DNI {Number(usuario.dni).toLocaleString('es-AR')}</span>
              </span>
            </Link>
            <button
              type="button"
              onClick={logout}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-surface hover:text-ink"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <Link
            to="/cuenta"
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-fg hover:bg-primary/90"
          >
            <LogIn className="h-4 w-4" />
            Ingresar con DNI
          </Link>
        )}
      </div>
    </aside>
  )
}
