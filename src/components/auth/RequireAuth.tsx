import type { ReactNode } from 'react'
import { useAuth } from '@/context/AuthContext'
import Ingresar from '@/pages/cuenta/Ingresar'

/**
 * Protege una pantalla: si no hay sesión, muestra el ingreso en el mismo lugar
 * (sin cambiar la URL) y, al ingresar, aparece la pantalla pedida.
 */
export function RequireAuth({ children, motivo }: { children: ReactNode; motivo: string }) {
  const { usuario } = useAuth()
  if (!usuario) return <Ingresar motivo={motivo} />
  return <>{children}</>
}
