import { Bell, Moon, Sun } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { IconButton } from '@/components/ui'
import { useTheme } from '@/context/ThemeContext'
import { useNotificaciones } from '@/hooks/useNotificaciones'
import { storage } from '@/services/storage'

/** Campana de notificaciones + cambio de tema. Se usa en el héroe del inicio y en los encabezados. */
export function HeaderActions({ variant = 'ghost' }: { variant?: 'ghost' | 'glass' }) {
  const { esOscuro, alternar } = useTheme()
  const { noLeidas } = useNotificaciones()
  const conAvisos = storage.get('pref-avisos-push', true)
  const badge = conAvisos && noLeidas > 0 ? noLeidas : undefined
  const navigate = useNavigate()
  return (
    <div className="flex items-center gap-1">
      <IconButton label={esOscuro ? 'Activar modo claro' : 'Activar modo oscuro'} variant={variant} onClick={alternar}>
        {esOscuro ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </IconButton>
      <IconButton
        label={badge ? `Notificaciones, ${badge} sin leer` : 'Notificaciones'}
        variant={variant}
        badge={badge}
        onClick={() => navigate('/notificaciones')}
      >
        <Bell className="h-5 w-5" />
      </IconButton>
    </div>
  )
}
