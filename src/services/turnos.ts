import tramitesData from '@/data/tramites-turnos.json'
import feriadosData from '@/data/feriados.json'
import { municipio } from '@/config/municipio'
import { nowParts, todayISO } from '@/lib/time'
import { delay, storage } from './storage'

export type EstadoTurno = 'confirmado' | 'cancelado' | 'asistido'

export interface Subtramite {
  id: string
  nombre: string
  detalle: string
}

export interface TramiteTurno {
  id: string
  nombre: string
  descripcion: string
  icono: 'licencia' | 'rentas' | 'registro' | 'habilitaciones' | 'mascotas'
  oficina: string
  duracionMin: number
  subtramites: Subtramite[]
  requisitos: string[]
}

export interface Turno {
  codigo: string
  dni: string
  tramiteId: string
  tramite: string
  subtramite?: string
  oficina: string
  fecha: string // YYYY-MM-DD
  hora: string // HH:mm
  duracionMin: number
  estado: EstadoTurno
  nombre?: string
  apellido?: string
  email?: string
  telefono?: string
  extras?: Record<string, string>
  creado: string
}

export const TRAMITES = tramitesData as TramiteTurno[]
export const FERIADOS = feriadosData as { fecha: string; nombre: string }[]

const KEY = 'turnos'
/** Cuántos días hábiles hacia adelante se pueden reservar */
export const DIAS_RESERVABLES = 30

export function getTramite(id: string | null | undefined): TramiteTurno | undefined {
  return TRAMITES.find((t) => t.id === id)
}

// ---------- Fechas ----------

export function isoDe(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function fechaDe(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d, 12)
}

export function feriadoDe(iso: string) {
  return FERIADOS.find((f) => f.fecha === iso) ?? null
}

export function esDiaHabil(iso: string): boolean {
  const dow = fechaDe(iso).getDay()
  return dow !== 0 && dow !== 6 && !feriadoDe(iso)
}

/** Lista de los próximos días hábiles reservables (desde mañana) */
export function diasReservables(): string[] {
  const out: string[] = []
  const d = fechaDe(todayISO())
  while (out.length < DIAS_RESERVABLES) {
    d.setDate(d.getDate() + 1)
    const iso = isoDe(d)
    if (esDiaHabil(iso)) out.push(iso)
  }
  return out
}

// ---------- Horarios ----------

function hash(s: string): number {
  let h = 2166136261
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return ((h >>> 0) % 10000) / 10000
}

export function horariosDelDia(): string[] {
  const { desde, hasta, intervaloMinutos } = municipio.horarios.turnos
  const [hd, md] = desde.split(':').map(Number)
  const [hh, mh] = hasta.split(':').map(Number)
  const out: string[] = []
  for (let m = hd * 60 + md; m < hh * 60 + mh; m += intervaloMinutos) {
    out.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`)
  }
  return out
}

function turnosGuardados(): Turno[] {
  return storage.get<Turno[]>(KEY, [])
}

/**
 * Ocupación simulada pero estable: cada día tiene un nivel de demanda (los más cercanos, más llenos)
 * y algunos días quedan completos. También cuenta los turnos reservados en este dispositivo.
 */
export function disponibilidad(tramiteId: string, fecha: string, ignorarCodigo?: string): { hora: string; libre: boolean }[] {
  const dias = diasReservables()
  const idx = dias.indexOf(fecha)
  const cercania = idx >= 0 && idx < 3 ? 0.3 : 0
  const demanda = Math.min(0.97, 0.15 + hash(`${tramiteId}|${fecha}`) * 0.7 + cercania)
  const reservados = new Set(turnosGuardados().filter((t) => t.estado === 'confirmado' && t.tramiteId === tramiteId && t.fecha === fecha && t.codigo !== ignorarCodigo).map((t) => t.hora))
  const completo = demanda > 0.9
  return horariosDelDia().map((hora) => ({
    hora,
    libre: !completo && !reservados.has(hora) && hash(`${tramiteId}|${fecha}|${hora}`) >= demanda,
  }))
}

export function libresDelDia(tramiteId: string, fecha: string): number {
  return disponibilidad(tramiteId, fecha).filter((h) => h.libre).length
}

export function getHorarios(tramiteId: string, fecha: string, ignorarCodigo?: string) {
  return delay(disponibilidad(tramiteId, fecha, ignorarCodigo), 350)
}

// ---------- Reservas ----------

function nuevoCodigo() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return `VS-${Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')}`
}

export class TurnoNoDisponible extends Error {}

export type DatosReserva = Omit<Turno, 'codigo' | 'estado' | 'creado' | 'tramite' | 'oficina' | 'duracionMin'>

export async function reservarTurno(datos: DatosReserva): Promise<Turno> {
  await delay(null, 900)
  const tramite = getTramite(datos.tramiteId)
  if (!tramite) throw new Error('Trámite inexistente')
  const libre = disponibilidad(datos.tramiteId, datos.fecha).find((h) => h.hora === datos.hora)?.libre
  if (!libre) throw new TurnoNoDisponible('Alguien reservó ese horario recién. Elegí otro, por favor.')
  const turno: Turno = {
    ...datos,
    codigo: nuevoCodigo(),
    tramite: tramite.nombre,
    oficina: tramite.oficina,
    duracionMin: tramite.duracionMin,
    estado: 'confirmado',
    creado: new Date().toISOString(),
  }
  storage.set(KEY, [...turnosGuardados(), turno])
  return turno
}

export async function cancelarTurno(codigo: string): Promise<void> {
  await delay(null, 600)
  storage.set(
    KEY,
    turnosGuardados().map((t) => (t.codigo === codigo ? { ...t, estado: 'cancelado' as const } : t)),
  )
}

export async function reprogramarTurno(codigo: string, fecha: string, hora: string): Promise<Turno> {
  await delay(null, 800)
  const actual = turnosGuardados().find((t) => t.codigo === codigo)
  if (!actual) throw new Error('No encontramos el turno.')
  const libre = disponibilidad(actual.tramiteId, fecha, codigo).find((h) => h.hora === hora)?.libre
  if (!libre) throw new TurnoNoDisponible('Ese horario ya no está disponible. Elegí otro.')
  const nuevo = { ...actual, fecha, hora }
  storage.set(
    KEY,
    turnosGuardados().map((t) => (t.codigo === codigo ? nuevo : t)),
  )
  return nuevo
}

// ---------- Consultas ----------

function haceDiasHabiles(n: number): string {
  const d = fechaDe(todayISO())
  let c = 0
  while (c < n) {
    d.setDate(d.getDate() - 1)
    if (esDiaHabil(isoDe(d))) c++
  }
  return isoDe(d)
}

/** El usuario demo arranca con un turno próximo y dos en el historial, para que la app no se vea vacía */
function sembrarDemo(dni: string) {
  if (dni !== '30123456' || storage.get<boolean>('turnos-semilla-v2', false)) return
  const lic = getTramite('licencia')!
  const ren = getTramite('rentas')!
  const mas = getTramite('mascotas')!
  const base = { dni, nombre: 'Martina', apellido: 'Giménez', email: 'martina.gimenez@correo.com.ar', telefono: '3541 55-1234', creado: new Date().toISOString() }
  const existentes = turnosGuardados().filter((t) => t.dni === dni)
  const semilla: Turno[] = []
  if (!existentes.some((t) => t.tramiteId === 'licencia' || t.tramite === 'Licencia de conducir')) {
    semilla.push({ ...base, codigo: 'VS-7K4M2', tramiteId: lic.id, tramite: lic.nombre, subtramite: 'Renovación', oficina: lic.oficina, duracionMin: lic.duracionMin, fecha: diasReservables()[1], hora: '09:15', estado: 'confirmado' })
  }
  semilla.push(
    { ...base, codigo: 'VS-R2D8Q', tramiteId: ren.id, tramite: ren.nombre, oficina: ren.oficina, duracionMin: ren.duracionMin, fecha: haceDiasHabiles(18), hora: '10:30', estado: 'asistido' },
    { ...base, codigo: 'VS-M9P3T', tramiteId: mas.id, tramite: mas.nombre, subtramite: 'Vacuna antirrábica', oficina: mas.oficina, duracionMin: mas.duracionMin, fecha: haceDiasHabiles(9), hora: '08:45', estado: 'cancelado', extras: { mascota: 'Lola', especie: 'Perro' } },
  )
  // Migra turnos viejos sin tramiteId
  const migrados = turnosGuardados().map((t) => (t.tramiteId ? t : { ...t, tramiteId: 'licencia', duracionMin: 45 }))
  storage.set(KEY, [...migrados, ...semilla])
  storage.set('turnos-semilla-v2', true)
}

export function getTurnosDe(dni: string): Promise<Turno[]> {
  sembrarDemo(dni)
  return delay(turnosGuardados().filter((t) => t.dni === dni))
}

/** Un turno confirmado cuya fecha y hora ya pasaron se muestra como finalizado */
export function yaPaso(t: Turno): boolean {
  const hoy = todayISO()
  if (t.fecha < hoy) return true
  if (t.fecha > hoy) return false
  const { hour, minute } = nowParts()
  return t.hora < `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

export async function getProximoTurno(dni: string): Promise<Turno | null> {
  const turnos = await getTurnosDe(dni)
  return (
    turnos
      .filter((t) => t.estado === 'confirmado' && !yaPaso(t))
      .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))[0] ?? null
  )
}
