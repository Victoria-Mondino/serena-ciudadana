import { municipio } from '@/config/municipio'

const { locale, zonaHoraria } = municipio

const moneda = new Intl.NumberFormat(locale, { style: 'currency', currency: 'ARS', maximumFractionDigits: 2 })
const monedaEntera = new Intl.NumberFormat(locale, { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })

export function formatMoney(value: number, { decimals = true } = {}): string {
  return (decimals ? moneda : monedaEntera).format(value)
}

export function formatDate(iso: string | Date, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }): string {
  const d = typeof iso === 'string' ? parseLocalDate(iso) : iso
  return new Intl.DateTimeFormat(locale, { timeZone: zonaHoraria, ...opts }).format(d)
}

export function formatShortDate(iso: string | Date): string {
  return formatDate(iso, { day: 'numeric', month: 'short' }).replace('.', '')
}

/** "2026-11-10" se interpreta como mediodía local para evitar corrimientos de zona horaria */
export function parseLocalDate(iso: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return new Date(`${iso}T12:00:00-03:00`)
  return new Date(iso)
}

const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })

export function formatRelative(iso: string | Date): string {
  const d = typeof iso === 'string' ? parseLocalDate(iso) : iso
  const diffMs = d.getTime() - Date.now()
  const abs = Math.abs(diffMs)
  const min = 60_000
  const hour = 60 * min
  const day = 24 * hour
  if (abs < hour) return rtf.format(Math.round(diffMs / min), 'minute')
  if (abs < day) return rtf.format(Math.round(diffMs / hour), 'hour')
  if (abs < 7 * day) return rtf.format(Math.round(diffMs / day), 'day')
  return formatDate(d, { day: 'numeric', month: 'long' })
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
