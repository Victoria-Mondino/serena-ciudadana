import { Link } from 'react-router-dom'
import { ChevronRight, Moon, Type } from 'lucide-react'
import { Modal, Switch } from '@/components/ui'
import { navMas } from '@/config/navegacion'
import { useTheme } from '@/context/ThemeContext'

export function MoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { esOscuro, setTema, textoGrande, setTextoGrande } = useTheme()
  return (
    <Modal open={open} onClose={onClose} title="Más servicios" description="Todo lo que podés hacer desde Serena Ciudadana.">
      <ul className="grid grid-cols-2 gap-2.5">
        {navMas.map(({ to, label, icon: Icon, descripcion }) => (
          <li key={to}>
            <Link
              to={to}
              onClick={onClose}
              className="group flex h-full flex-col gap-3 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-primary/30 hover:bg-primary-soft/40 active:scale-[0.98]"
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary-ink">
                <Icon className="h-5 w-5" />
              </span>
              <span>
                <span className="flex items-center justify-between text-sm font-bold text-ink">
                  {label}
                  <ChevronRight className="h-4 w-4 text-subtle transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-muted">{descripcion}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-5 space-y-1 rounded-2xl border border-line bg-surface-2/60 px-4 py-2">
        <div className="flex items-center gap-3">
          <Moon className="h-5 w-5 shrink-0 text-muted" aria-hidden />
          <Switch checked={esOscuro} onChange={(v) => setTema(v ? 'oscuro' : 'claro')} label="Modo oscuro" />
        </div>
        <div className="flex items-center gap-3 border-t border-line pt-1">
          <Type className="h-5 w-5 shrink-0 text-muted" aria-hidden />
          <Switch checked={textoGrande} onChange={setTextoGrande} label="Texto grande" description="Agranda toda la interfaz" />
        </div>
      </div>
    </Modal>
  )
}
