import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import * as auth from '@/services/auth'
import type { Usuario } from '@/services/auth'

interface AuthValue {
  usuario: Usuario | null
  invitado: boolean
  login: (dni: string, password: string) => Promise<Usuario>
  loginDemo: () => Promise<Usuario>
  registrar: typeof auth.registrar
  actualizar: (cambios: Parameters<typeof auth.actualizarPerfil>[1]) => Promise<Usuario>
  entrarComoInvitado: () => void
  logout: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(() => auth.getSesion())
  const [invitado, setInvitado] = useState(false)

  const login = useCallback(async (dni: string, password: string) => {
    const u = await auth.login(dni, password)
    setUsuario(u)
    setInvitado(false)
    return u
  }, [])

  const loginDemo = useCallback(() => login(auth.USUARIO_DEMO.dni, auth.USUARIO_DEMO.password), [login])

  const registrar = useCallback<typeof auth.registrar>(async (datos) => {
    const u = await auth.registrar(datos)
    setUsuario(u)
    setInvitado(false)
    return u
  }, [])

  const actualizar = useCallback<AuthValue['actualizar']>(
    async (cambios) => {
      if (!usuario) throw new auth.AuthError('No hay sesión iniciada.')
      const u = await auth.actualizarPerfil(usuario.dni, cambios)
      setUsuario(u)
      return u
    },
    [usuario],
  )

  const logout = useCallback(() => {
    auth.logout()
    setUsuario(null)
    setInvitado(false)
  }, [])

  const value = useMemo<AuthValue>(
    () => ({ usuario, invitado, login, loginDemo, registrar, actualizar, entrarComoInvitado: () => setInvitado(true), logout }),
    [usuario, invitado, login, loginDemo, registrar, actualizar, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
