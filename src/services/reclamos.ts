import { municipio } from '@/config/municipio'
import { delay, storage } from './storage'

export type CategoriaReclamo = 'baches' | 'luminarias' | 'residuos' | 'arbolado' | 'otros'
export type EstadoReclamo = 'recibido' | 'en-proceso' | 'resuelto'

export interface InfoCategoria {
  id: CategoriaReclamo
  nombre: string
  descripcion: string
  area: string
  plazo: string
  subtipos: string[]
}

export const CATEGORIAS_RECLAMO: InfoCategoria[] = [
  { id: 'baches', nombre: 'Baches', descripcion: 'Pozos, hundimientos y veredas rotas', area: 'Obras Públicas · Bacheo', plazo: '15 días hábiles', subtipos: ['Bache en la calle', 'Hundimiento', 'Vereda rota', 'Cordón cuneta dañado'] },
  { id: 'luminarias', nombre: 'Luminarias', descripcion: 'Luces apagadas o que fallan', area: 'Servicios Públicos · Alumbrado', plazo: '72 horas', subtipos: ['Luminaria apagada', 'Enciende y apaga', 'Encendida de día', 'Poste dañado'] },
  { id: 'residuos', nombre: 'Residuos', descripcion: 'Basurales y recolección', area: 'Ambiente · Higiene Urbana', plazo: '48 horas', subtipos: ['No pasó el camión', 'Basural a cielo abierto', 'Contenedor lleno o roto', 'Restos de poda o escombros'] },
  { id: 'arbolado', nombre: 'Arbolado', descripcion: 'Poda, ramas caídas y árboles en riesgo', area: 'Espacios Verdes', plazo: '10 días hábiles', subtipos: ['Rama caída', 'Pedido de poda', 'Árbol con riesgo de caída', 'Raíces que levantan la vereda'] },
  { id: 'otros', nombre: 'Otros', descripcion: 'Señalización, ruidos, animales sueltos y más', area: 'Atención al Vecino', plazo: '5 días hábiles', subtipos: ['Señal de tránsito dañada', 'Animales sueltos', 'Ruidos molestos', 'Otro problema'] },
]

export function getCategoria(id: CategoriaReclamo): InfoCategoria {
  return CATEGORIAS_RECLAMO.find((c) => c.id === id)!
}

export interface EventoReclamo {
  estado: EstadoReclamo
  fecha: string // ISO
  titulo: string
  detalle?: string
}

export interface Reclamo {
  numero: string
  dni: string // 'invitado' si se hizo sin cuenta
  categoria: CategoriaReclamo
  subtipo: string
  descripcion: string
  direccion: string
  barrio: string
  lat: number
  lon: number
  ubicacionExacta: boolean
  foto?: string // data URL comprimida
  contacto?: { nombre?: string; email?: string; telefono?: string; avisos: boolean }
  creado: string
  eventos: EventoReclamo[]
  calificacion?: number
  /** Reclamo creado desde la app: su estado avanza solo (simulación) */
  simularAvance?: boolean
}

const KEY = 'reclamos'

/** Centro aproximado de cada barrio (para ubicar el reclamo si no hay GPS) */
const CENTROS: Record<string, [number, number]> = {
  Centro: [0, 0],
  'Malvinas Argentinas': [0.009, -0.011],
  Quilmes: [-0.01, -0.008],
  'El Mirador': [0.012, 0.01],
  'Los Molles': [-0.008, 0.013],
  'Barrio Norte': [0.018, 0.002],
  'Villa del Lago': [-0.016, 0.006],
}

export function coordsDeBarrio(barrio: string): [number, number] {
  const [dLat, dLon] = CENTROS[barrio] ?? [0, 0]
  return [municipio.clima.latitud + dLat, municipio.clima.longitud + dLon]
}

function haceDias(d: number, h = 10): string {
  const f = new Date()
  f.setDate(f.getDate() - d)
  f.setHours(h, 15, 0, 0)
  return f.toISOString()
}

function semilla(): Reclamo[] {
  const dni = '30123456'
  const [la1, lo1] = coordsDeBarrio('El Mirador')
  const [la2, lo2] = coordsDeBarrio('Quilmes')
  const [la3, lo3] = coordsDeBarrio('El Mirador')
  return [
    {
      numero: 'R-2026-00633',
      dni,
      categoria: 'arbolado',
      subtipo: 'Pedido de poda',
      descripcion: 'Las ramas del árbol de la vereda tapan la luminaria y tocan los cables. De noche la cuadra queda muy oscura.',
      direccion: 'Los Aromos 1280',
      barrio: 'El Mirador',
      lat: la3 + 0.0006,
      lon: lo3 - 0.0004,
      ubicacionExacta: true,
      contacto: { avisos: true },
      creado: haceDias(1, 18),
      eventos: [{ estado: 'recibido', fecha: haceDias(1, 18), titulo: 'Reclamo recibido', detalle: 'Lo derivamos a Espacios Verdes.' }],
    },
    {
      numero: 'R-2026-00587',
      dni,
      categoria: 'baches',
      subtipo: 'Bache en la calle',
      descripcion: 'Bache profundo justo en la esquina, ya rompió dos cubiertas. Cuando llueve se llena de agua y no se ve.',
      direccion: 'Las Heras y San Juan',
      barrio: 'Quilmes',
      lat: la2,
      lon: lo2,
      ubicacionExacta: true,
      contacto: { avisos: true },
      creado: haceDias(5, 9),
      eventos: [
        { estado: 'recibido', fecha: haceDias(5, 9), titulo: 'Reclamo recibido', detalle: 'Lo derivamos a Obras Públicas.' },
        { estado: 'en-proceso', fecha: haceDias(3, 11), titulo: 'Inspección realizada', detalle: 'Una inspectora relevó el bache. Está incluido en el plan de bacheo de la semana próxima.' },
      ],
    },
    {
      numero: 'R-2026-00412',
      dni,
      categoria: 'luminarias',
      subtipo: 'Luminaria apagada',
      descripcion: 'La luminaria de la esquina está apagada hace una semana.',
      direccion: 'Los Aromos y Las Acacias',
      barrio: 'El Mirador',
      lat: la1,
      lon: lo1,
      ubicacionExacta: true,
      contacto: { avisos: true },
      creado: haceDias(14, 20),
      eventos: [
        { estado: 'recibido', fecha: haceDias(14, 20), titulo: 'Reclamo recibido', detalle: 'Lo derivamos a Alumbrado Público.' },
        { estado: 'en-proceso', fecha: haceDias(13, 8), titulo: 'Asignado a una cuadrilla', detalle: 'La cuadrilla de alumbrado lo tiene en su recorrido.' },
        { estado: 'resuelto', fecha: haceDias(12, 15), titulo: 'Reclamo resuelto', detalle: 'Se reemplazó la lámpara por una nueva luminaria LED.' },
      ],
      calificacion: 5,
    },
  ]
}

function todos(): Reclamo[] {
  if (!storage.get<boolean>('reclamos-semilla', false)) {
    storage.set(KEY, [...storage.get<Reclamo[]>(KEY, []), ...semilla()])
    storage.set('reclamos-semilla', true)
  }
  return storage.get<Reclamo[]>(KEY, []).map(avanzar)
}

/**
 * Simula el trabajo del área: a los 2 minutos de recibido, un reclamo nuevo pasa a "en proceso".
 * Al conectar una API real, esto lo resuelve el backend.
 */
function avanzar(r: Reclamo): Reclamo {
  if (!r.simularAvance || r.eventos.length > 1) return r
  const pasaron = Date.now() - new Date(r.creado).getTime()
  if (pasaron < 2 * 60_000) return r
  const fecha = new Date(new Date(r.creado).getTime() + 2 * 60_000).toISOString()
  return { ...r, eventos: [...r.eventos, { estado: 'en-proceso', fecha, titulo: 'En revisión', detalle: `${getCategoria(r.categoria).area} está revisando el reclamo.` }] }
}

export function estadoActual(r: Reclamo): EstadoReclamo {
  return r.eventos[r.eventos.length - 1].estado
}

export function getReclamosDe(dni: string): Promise<Reclamo[]> {
  return delay(
    todos()
      .filter((r) => r.dni === dni)
      .sort((a, b) => b.creado.localeCompare(a.creado)),
  )
}

/** Busca por número de seguimiento (no requiere sesión) */
export function getReclamo(numero: string): Promise<Reclamo | null> {
  const n = numero.trim().toUpperCase()
  return delay(todos().find((r) => r.numero === n || r.numero.endsWith(`-${n.padStart(5, '0')}`)) ?? null, 400)
}

export type NuevoReclamo = Omit<Reclamo, 'numero' | 'creado' | 'eventos'>

export async function crearReclamo(datos: NuevoReclamo): Promise<Reclamo> {
  await delay(null, 1100)
  const sec = storage.get<number>('reclamos-secuencia', 870) + 1
  storage.set('reclamos-secuencia', sec)
  const ahora = new Date().toISOString()
  const r: Reclamo = {
    ...datos,
    numero: `R-${new Date().getFullYear()}-${String(sec).padStart(5, '0')}`,
    creado: ahora,
    simularAvance: true,
    eventos: [{ estado: 'recibido', fecha: ahora, titulo: 'Reclamo recibido', detalle: `Lo derivamos a ${getCategoria(datos.categoria).area}.` }],
  }
  try {
    storage.set(KEY, [r, ...storage.get<Reclamo[]>(KEY, [])])
  } catch {
    /* sin espacio: se guarda sin foto */
    storage.set(KEY, [{ ...r, foto: undefined }, ...storage.get<Reclamo[]>(KEY, [])])
  }
  return r
}

export async function calificarReclamo(numero: string, estrellas: number): Promise<void> {
  await delay(null, 300)
  storage.set(
    KEY,
    storage.get<Reclamo[]>(KEY, []).map((r) => (r.numero === numero ? { ...r, calificacion: estrellas } : r)),
  )
}

/** Reduce la foto antes de guardarla (máx. 1024 px, JPEG) para no llenar el almacenamiento */
export function comprimirFoto(file: File, max = 1024, calidad = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const escala = Math.min(1, max / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * escala)
      canvas.height = Math.round(img.height * escala)
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', calidad))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('No pudimos leer la imagen.'))
    }
    img.src = url
  })
}
