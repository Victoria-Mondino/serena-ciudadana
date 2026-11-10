import { municipio } from '@/config/municipio'

/** Partes de la fecha/hora actual en la zona horaria del municipio */
export function nowParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: municipio.zonaHoraria,
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
  }).formatToParts(date)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return {
    hour: Number(get('hour')),
    minute: Number(get('minute')),
    second: Number(get('second')),
    isoDate: `${get('year')}-${get('month')}-${get('day')}`,
  }
}

export function greetingFor(hour: number): string {
  if (hour >= 5 && hour < 12) return 'Buen día'
  if (hour >= 12 && hour < 20) return 'Buenas tardes'
  return 'Buenas noches'
}

/** Fecha de hoy (YYYY-MM-DD) en la zona del municipio */
export function todayISO(): string {
  return nowParts().isoDate
}
