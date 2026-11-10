import data from '@/data/avisos.json'
import { todayISO } from '@/lib/time'
import { delay, storage } from './storage'

export type TipoAviso = 'corte' | 'salud' | 'servicio' | 'meteo'

export interface Aviso {
  id: string
  tipo: TipoAviso
  titulo: string
  detalle: string
  desde: string
  hasta: string
  enlace?: string
}

const DESCARTADOS_KEY = 'avisos-descartados'

export function getAvisosVigentes(): Promise<Aviso[]> {
  const hoy = todayISO()
  const descartados = storage.get<string[]>(DESCARTADOS_KEY, [])
  const vigentes = (data as Aviso[]).filter((a) => a.desde <= hoy && a.hasta >= hoy && !descartados.includes(a.id))
  return delay(vigentes, 200)
}

export function descartarAviso(id: string) {
  const actuales = storage.get<string[]>(DESCARTADOS_KEY, [])
  storage.set(DESCARTADOS_KEY, Array.from(new Set([...actuales, id])))
}
