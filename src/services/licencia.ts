import data from '@/data/licencia.json'
import preguntasData from '@/data/examen.json'
import type { TipoSenal } from '@/components/licencia/SenalVial'
import { storage } from './storage'

export interface Categoria {
  id: 'A' | 'B' | 'C' | 'D' | 'E'
  nombre: string
  descripcion: string
  subclases: string[]
  edadMinima: string
  vigencia: string
  requisitos: string[]
}

export interface Pregunta {
  id: number
  tema: string
  pregunta: string
  opciones: string[]
  correcta: number
  explicacion: string
  senal?: TipoSenal
}

export const CATEGORIAS = data.categorias as Categoria[]
export const DOCUMENTACION = data.documentacion
export const COSTOS = data.costos
export const PASOS = data.pasos
export const FAQ = data.faq

export const EXAMEN = { preguntas: 15, minutos: 20, aprobarCon: 12 }

function mezclar<T>(arr: T[]): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Elige preguntas al azar y mezcla el orden de las opciones (recalculando la correcta) */
export function armarExamen(cantidad = EXAMEN.preguntas): Pregunta[] {
  return mezclar(preguntasData as Pregunta[])
    .slice(0, cantidad)
    .map((p) => {
      const orden = mezclar(p.opciones.map((_, i) => i))
      return { ...p, opciones: orden.map((i) => p.opciones[i]), correcta: orden.indexOf(p.correcta) }
    })
}

export interface ResultadoExamen {
  correctas: number
  total: number
  fecha: string
  segundos: number
}

export function getMejorResultado(): ResultadoExamen | null {
  return storage.get<ResultadoExamen | null>('examen-mejor', null)
}

export function guardarResultado(r: ResultadoExamen) {
  const mejor = getMejorResultado()
  if (!mejor || r.correctas > mejor.correctas) storage.set('examen-mejor', r)
  storage.set('examen-intentos', storage.get<number>('examen-intentos', 0) + 1)
}

export function getIntentos(): number {
  return storage.get<number>('examen-intentos', 0)
}
