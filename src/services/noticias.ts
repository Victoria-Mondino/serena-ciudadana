import data from '@/data/noticias.json'
import { delay } from './storage'

export const CATEGORIAS_NOTICIAS = ['Obras', 'Cultura', 'Salud', 'Deportes', 'Servicios', 'Educación'] as const
export type CategoriaNoticia = (typeof CATEGORIAS_NOTICIAS)[number]

export interface Noticia {
  id: string
  titulo: string
  bajada: string
  categoria: CategoriaNoticia
  /** Barrio o zona de la ciudad donde ocurre ("Toda la ciudad" si es general) */
  zona: string
  fecha: string
  imagen: string
  galeria: string[]
  destacada: boolean
  lectura: number
  cuerpo: string[]
}

const noticias = (data as Noticia[]).slice().sort((a, b) => b.fecha.localeCompare(a.fecha))

export function getNoticias(): Promise<Noticia[]> {
  return delay(noticias)
}

export function getDestacadas(): Promise<Noticia[]> {
  return delay(noticias.filter((n) => n.destacada))
}

export function getNoticia(id: string): Promise<Noticia | null> {
  return delay(noticias.find((n) => n.id === id) ?? null, 300)
}

export function getRelacionadas(noticia: Noticia, cantidad = 3): Promise<Noticia[]> {
  const misma = noticias.filter((n) => n.id !== noticia.id && n.categoria === noticia.categoria)
  const otras = noticias.filter((n) => n.id !== noticia.id && n.categoria !== noticia.categoria)
  return delay([...misma, ...otras].slice(0, cantidad), 250)
}
