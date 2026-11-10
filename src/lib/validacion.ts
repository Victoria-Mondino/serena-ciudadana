/** Validaciones de formularios. Devuelven el mensaje de error o null si está bien. */

export const soloDigitos = (s: string) => s.replace(/\D/g, '')

export function validarDni(v: string): string | null {
  const d = soloDigitos(v)
  if (!d) return 'Ingresá tu DNI.'
  if (d.length < 7 || d.length > 8) return 'El DNI tiene 7 u 8 números, sin puntos.'
  return null
}

export function validarEmail(v: string): string | null {
  if (!v.trim()) return 'Ingresá tu correo electrónico.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())) return 'Revisá el correo: falta algo (ej.: nombre@correo.com).'
  return null
}

export function validarTelefono(v: string): string | null {
  const d = soloDigitos(v)
  if (!d) return 'Ingresá un teléfono de contacto.'
  if (d.length < 8 || d.length > 13) return 'Ingresá el número con código de área (ej.: 3541 55-1234).'
  return null
}

export function requerido(v: string, campo: string): string | null {
  return v.trim() ? null : `Completá ${campo}.`
}

export function validarClave(v: string): string | null {
  if (!v) return 'Ingresá una contraseña.'
  if (v.length < 8) return 'Usá al menos 8 caracteres.'
  if (!/\d/.test(v) || !/[a-zA-Z]/.test(v)) return 'Combiná letras y números.'
  return null
}

/** 0 = vacía, 1 = débil, 2 = aceptable, 3 = fuerte */
export function fuerzaClave(v: string): 0 | 1 | 2 | 3 {
  if (!v) return 0
  let p = 0
  if (v.length >= 8) p++
  if (/\d/.test(v) && /[a-zA-Z]/.test(v)) p++
  if (v.length >= 12 || (/[A-Z]/.test(v) && /[^a-zA-Z0-9]/.test(v))) p++
  return Math.max(1, p) as 1 | 2 | 3
}

export function formatDni(dni: string): string {
  return Number(soloDigitos(dni) || 0).toLocaleString('es-AR')
}
