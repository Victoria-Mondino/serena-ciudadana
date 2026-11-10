import data from '@/data/operativos.json'
import { municipio } from '@/config/municipio'
import { delay } from './storage'

export type TipoOperativo = 'residuos' | 'reciclables' | 'verdes' | 'bacheo' | 'poda' | 'descacharrado' | 'barrido'

export interface Operativo {
  id: string
  tipo: TipoOperativo
  barrio: string
  dias: number[] // 0 = domingo … 6 = sábado
  horario: string
  detalle: string
}

export const TODA_LA_CIUDAD = 'Toda la ciudad'

export const NOMBRES_OPERATIVO: Record<TipoOperativo, string> = {
  residuos: 'Recolección de residuos',
  reciclables: 'Recolección de secos',
  verdes: 'Retiro de pasto y ramas',
  bacheo: 'Bacheo y obras viales',
  poda: 'Poda de arbolado',
  descacharrado: 'Descacharrado',
  barrido: 'Barrido de calles',
}

const cronograma = data.cronograma as Operativo[]
export const BARRIOS: string[] = data.barrios

/** Día de la semana (0–6) en la zona horaria del municipio, desplazado `offset` días */
export function diaSemana(offset = 0): number {
  const d = new Date(Date.now() + offset * 86_400_000)
  const corto = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: municipio.zonaHoraria }).format(d)
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(corto)
}

export interface OperativosDelDia {
  generales: Operativo[]
  porBarrio: { barrio: string; operativos: Operativo[] }[]
}

/** Operativos de hoy (offset 0) o mañana (offset 1), agrupados por barrio */
export function getOperativos(offset = 0): Promise<OperativosDelDia> {
  const dia = diaSemana(offset)
  const delDia = cronograma.filter((o) => o.dias.includes(dia))
  const generales = delDia.filter((o) => o.barrio === TODA_LA_CIUDAD)
  const porBarrio = BARRIOS.map((barrio) => ({ barrio, operativos: delDia.filter((o) => o.barrio === barrio) })).filter((g) => g.operativos.length)
  return delay({ generales, porBarrio }, 250)
}

/** Intenta reconocer el barrio del vecino a partir de su domicilio */
export function barrioDeDomicilio(domicilio: string | undefined, barrio?: string): string | null {
  if (barrio && BARRIOS.includes(barrio)) return barrio
  if (!domicilio) return null
  const d = domicilio.toLowerCase()
  return BARRIOS.find((b) => d.includes(b.toLowerCase())) ?? null
}
