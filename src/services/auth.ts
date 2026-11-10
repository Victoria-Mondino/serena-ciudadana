import semilla from '@/data/usuarios.json'
import { delay, storage } from './storage'

export interface Usuario {
  dni: string
  nombre: string
  apellido: string
  email: string
  telefono: string
  domicilio: string
  barrio: string
  fechaAlta: string
}

interface UsuarioConClave extends Usuario {
  password: string
}

const USUARIOS_KEY = 'usuarios'
const SESION_KEY = 'sesion'

export const USUARIO_DEMO = { dni: '30123456', password: 'demo1234' }

function todos(): UsuarioConClave[] {
  const guardados = storage.get<UsuarioConClave[]>(USUARIOS_KEY, [])
  const dnisGuardados = new Set(guardados.map((u) => u.dni))
  return [...guardados, ...(semilla as UsuarioConClave[]).filter((u) => !dnisGuardados.has(u.dni))]
}

function sinClave({ password: _p, ...u }: UsuarioConClave): Usuario {
  return u
}

export class AuthError extends Error {}

export function getSesion(): Usuario | null {
  const dni = storage.get<string | null>(SESION_KEY, null)
  if (!dni) return null
  const u = todos().find((x) => x.dni === dni)
  return u ? sinClave(u) : null
}

/** Simula el envío de un correo para restablecer la contraseña. Devuelve el correo enmascarado. */
export async function recuperarClave(dni: string): Promise<string> {
  const u = todos().find((x) => x.dni === dni.replace(/\D/g, ''))
  await delay(null, 700)
  if (!u) throw new AuthError('No encontramos una cuenta con ese DNI.')
  const [nombre, dominio] = u.email.split('@')
  return `${nombre.slice(0, 2)}${'•'.repeat(Math.max(3, nombre.length - 2))}@${dominio}`
}

export async function login(dni: string, password: string): Promise<Usuario> {
  const limpio = dni.replace(/\D/g, '')
  const u = todos().find((x) => x.dni === limpio)
  await delay(null, 650)
  if (!u || u.password !== password) throw new AuthError('El DNI o la contraseña no son correctos.')
  storage.set(SESION_KEY, u.dni)
  return sinClave(u)
}

export function logout() {
  storage.remove(SESION_KEY)
}

export async function registrar(datos: Omit<Usuario, 'fechaAlta'> & { password: string }): Promise<Usuario> {
  const dni = datos.dni.replace(/\D/g, '')
  await delay(null, 800)
  if (todos().some((u) => u.dni === dni)) throw new AuthError('Ya existe una cuenta con ese DNI. Probá ingresar.')
  const nuevo: UsuarioConClave = { ...datos, dni, fechaAlta: new Date().toISOString().slice(0, 10) }
  storage.set(USUARIOS_KEY, [...storage.get<UsuarioConClave[]>(USUARIOS_KEY, []), nuevo])
  storage.set(SESION_KEY, dni)
  return sinClave(nuevo)
}

export async function actualizarPerfil(dni: string, cambios: Partial<Omit<Usuario, 'dni' | 'fechaAlta'>>): Promise<Usuario> {
  const lista = todos()
  const idx = lista.findIndex((u) => u.dni === dni)
  if (idx === -1) throw new AuthError('No encontramos tu cuenta.')
  const actualizado = { ...lista[idx], ...cambios }
  const guardados = storage.get<UsuarioConClave[]>(USUARIOS_KEY, []).filter((u) => u.dni !== dni)
  storage.set(USUARIOS_KEY, [...guardados, actualizado])
  await delay(null, 500)
  return sinClave(actualizado)
}
