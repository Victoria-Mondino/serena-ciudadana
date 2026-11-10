import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { iconoMas, navInferior, navMas } from '@/config/navegacion'
import { cn } from '@/lib/cn'

export function BottomNav({ onMas, masAbierto }: { onMas: () => void; masAbierto: boolean }) {
  const { pathname } = useLocation()
  const enMas = navMas.some((i) => pathname.startsWith(i.to))
  const MasIcon = iconoMas

  const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to))

  return (
    <nav
      aria-label="Navegación principal"
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 print:hidden border-t border-line/70 bg-surface/90 shadow-nav backdrop-blur-xl lg:hidden"
    >
      <ul className="mx-auto grid h-[4.25rem] max-w-lg grid-cols-5 px-1">
        {navInferior.map(({ to, label, icon: Icon }) => {
          const active = isActive(to)
          return (
            <li key={to} className="flex">
              <NavLink
                to={to}
                end={to === '/'}
                className={cn(
                  'relative flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-2xs font-semibold transition-colors',
                  active ? 'text-primary-ink' : 'text-muted hover:text-ink',
                )}
              >
                <span className="relative grid h-8 w-14 place-items-center">
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-primary-soft"
                      transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                    />
                  )}
                  <Icon className="relative h-[1.35rem] w-[1.35rem]" strokeWidth={active ? 2.4 : 2} />
                </span>
                {label}
              </NavLink>
            </li>
          )
        })}
        <li className="flex">
          <button
            type="button"
            onClick={onMas}
            aria-haspopup="dialog"
            aria-expanded={masAbierto}
            className={cn(
              'relative flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-2xs font-semibold transition-colors',
              enMas || masAbierto ? 'text-primary-ink' : 'text-muted hover:text-ink',
            )}
          >
            <span className="relative grid h-8 w-14 place-items-center">
              {enMas && (
                <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-primary-soft" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />
              )}
              <MasIcon className="relative h-[1.35rem] w-[1.35rem]" strokeWidth={enMas ? 2.4 : 2} />
            </span>
            Más
          </button>
        </li>
      </ul>
    </nav>
  )
}
