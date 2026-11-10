import data from '@/data/deudas.json'
import { todayISO } from '@/lib/time'
import { parseLocalDate } from '@/lib/format'
import { delay, storage } from './storage'

export type EstadoCuota = 'pagada' | 'vencida' | 'por-vencer' | 'en-plan'
export type TipoTributo = 'inmuebles' | 'vehiculos' | 'comercios'
export type MedioPago = 'tarjeta' | 'transferencia' | 'qr'

export const NOMBRE_TRIBUTO: Record<TipoTributo, string> = {
  inmuebles: 'Tasa General de Inmuebles',
  vehiculos: 'Patente Automotor',
  comercios: 'Derecho de Registro e Inspección',
}

export interface CuotaBase {
  id: string
  periodo: string
  vencimiento: string
  monto: number
  pagada: boolean
}

export interface Cuota extends CuotaBase {
  estado: EstadoCuota
  recargo: number
  total: number
}

export interface Inmueble { id: string; partida: string; direccion: string; tipo: string; superficie: string; cuotas: CuotaBase[] }
export interface Vehiculo { id: string; dominio: string; descripcion: string; tipo: string; cuotas: CuotaBase[] }
export interface Comercio { id: string; cuit: string; nombre: string; rubro: string; direccion: string; cuotas: CuotaBase[] }

interface CuentasVecino { inmuebles: Inmueble[]; vehiculos: Vehiculo[]; comercios: Comercio[] }

const db = data as unknown as Record<string, CuentasVecino> & {
  consultaPublica: { partidas: Record<string, boolean>; dominios: Record<string, boolean> }
}

const PAGADAS_KEY = 'cuotas-pagadas'
const PAGOS_KEY = 'pagos'
const PLANES_KEY = 'planes'

/** Recargo por mora: 3% mensual, proporcional a los días de atraso */
const TASA_MORA_MENSUAL = 0.03
/** Interés de financiación del plan de pagos: 1,5% mensual sobre saldo */
export const TASA_PLAN_MENSUAL = 0.015
export const ANTICIPO_PLAN = 0.1

function cuotasEnPlan(): string[] {
  return storage.get<PlanPagos[]>(PLANES_KEY, []).flatMap((p) => p.cuotaIds)
}

export function calcularCuota(c: CuotaBase, pagadasLocal: string[] = storage.get<string[]>(PAGADAS_KEY, []), enPlan: string[] = cuotasEnPlan()): Cuota {
  const pagada = c.pagada || pagadasLocal.includes(c.id)
  const hoy = todayISO()
  if (pagada) return { ...c, pagada: true, estado: 'pagada', recargo: 0, total: c.monto }
  let recargo = 0
  if (c.vencimiento < hoy) {
    const dias = Math.max(0, Math.floor((parseLocalDate(hoy).getTime() - parseLocalDate(c.vencimiento).getTime()) / 86_400_000))
    recargo = Math.round(c.monto * TASA_MORA_MENSUAL * (dias / 30))
  }
  if (enPlan.includes(c.id)) return { ...c, estado: 'en-plan', recargo, total: c.monto + recargo }
  return { ...c, estado: c.vencimiento < hoy ? 'vencida' : 'por-vencer', recargo, total: c.monto + recargo }
}

export function getCuentas(dni: string): CuentasVecino {
  return db[dni] ?? { inmuebles: [], vehiculos: [], comercios: [] }
}

/** Cuentas con las cuotas ya calculadas (estado, recargo, total) */
export function getCuentasCalculadas(dni: string) {
  const c = getCuentas(dni)
  const pagadas = storage.get<string[]>(PAGADAS_KEY, [])
  const plan = cuotasEnPlan()
  const calc = <T extends { cuotas: CuotaBase[] }>(x: T) => ({ ...x, cuotas: x.cuotas.map((q) => calcularCuota(q, pagadas, plan)) })
  return delay({ inmuebles: c.inmuebles.map(calc), vehiculos: c.vehiculos.map(calc), comercios: c.comercios.map(calc) }, 400)
}

/** Descripción de una cuota para comprobantes: "Patente Automotor · AE384KZ" */
export function conceptoDeCuota(dni: string, cuotaId: string): { tributo: TipoTributo; concepto: string; referencia: string } | null {
  const c = getCuentas(dni)
  const i = c.inmuebles.find((x) => x.cuotas.some((q) => q.id === cuotaId))
  if (i) return { tributo: 'inmuebles', concepto: NOMBRE_TRIBUTO.inmuebles, referencia: `Partida ${i.partida}` }
  const v = c.vehiculos.find((x) => x.cuotas.some((q) => q.id === cuotaId))
  if (v) return { tributo: 'vehiculos', concepto: NOMBRE_TRIBUTO.vehiculos, referencia: `Dominio ${v.dominio}` }
  const m = c.comercios.find((x) => x.cuotas.some((q) => q.id === cuotaId))
  if (m) return { tributo: 'comercios', concepto: NOMBRE_TRIBUTO.comercios, referencia: `${m.nombre} · CUIT ${m.cuit}` }
  return null
}

function todasLasCuotas(dni: string): CuotaBase[] {
  const c = getCuentas(dni)
  return [...c.inmuebles, ...c.vehiculos, ...c.comercios].flatMap((x) => x.cuotas)
}

export interface ResumenDeuda {
  total: number
  vencido: number
  porVencer: number
  enPlan: number
  cuotasVencidas: number
  proximoVencimiento: Cuota | null
}

export async function getResumenDeuda(dni: string): Promise<ResumenDeuda> {
  const pagadas = storage.get<string[]>(PAGADAS_KEY, [])
  const plan = cuotasEnPlan()
  const cuotas = todasLasCuotas(dni)
    .map((c) => calcularCuota(c, pagadas, plan))
    .filter((c) => c.estado !== 'pagada')
  const vencidas = cuotas.filter((c) => c.estado === 'vencida')
  const porVencer = cuotas.filter((c) => c.estado === 'por-vencer').sort((a, b) => a.vencimiento.localeCompare(b.vencimiento))
  const suma = (l: Cuota[]) => l.reduce((acc, c) => acc + c.total, 0)
  return delay({
    total: suma(vencidas) + suma(porVencer),
    vencido: suma(vencidas),
    porVencer: suma(porVencer),
    enPlan: suma(cuotas.filter((c) => c.estado === 'en-plan')),
    cuotasVencidas: vencidas.length,
    proximoVencimiento: porVencer[0] ?? null,
  })
}

// ---------- Pagos ----------

export interface ItemPago {
  cuotaId: string
  concepto: string
  referencia: string
  periodo: string
  monto: number
  recargo: number
  total: number
}

export interface Pago {
  id: string
  numero: string
  dni: string
  fecha: string // ISO con hora
  medio: MedioPago
  detalleMedio: string
  items: ItemPago[]
  total: number
  codigoVerificacion: string
}

export class PagoRechazado extends Error {}

function codigo(n = 10) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

/** Simula el cobro. La tarjeta de prueba terminada en 0002 es rechazada, para mostrar el error. */
export async function pagar(dni: string, cuotas: Cuota[], medio: MedioPago, detalleMedio: string): Promise<Pago> {
  await delay(null, 1800)
  if (medio === 'tarjeta' && detalleMedio.endsWith('0002')) {
    throw new PagoRechazado('La tarjeta fue rechazada por el banco emisor. Probá con otra tarjeta u otro medio de pago.')
  }
  const items: ItemPago[] = cuotas.map((c) => {
    const info = conceptoDeCuota(dni, c.id)
    return { cuotaId: c.id, concepto: info?.concepto ?? 'Tributo municipal', referencia: info?.referencia ?? '', periodo: c.periodo, monto: c.monto, recargo: c.recargo, total: c.total }
  })
  const secuencia = storage.get<number>('pagos-secuencia', 1240) + 1
  storage.set('pagos-secuencia', secuencia)
  const pago: Pago = {
    id: `pg-${Date.now()}`,
    numero: `VS-${new Date().getFullYear()}-${String(secuencia).padStart(6, '0')}`,
    dni,
    fecha: new Date().toISOString(),
    medio,
    detalleMedio,
    items,
    total: items.reduce((a, i) => a + i.total, 0),
    codigoVerificacion: codigo(),
  }
  storage.set(PAGOS_KEY, [pago, ...storage.get<Pago[]>(PAGOS_KEY, [])])
  storage.set(PAGADAS_KEY, Array.from(new Set([...storage.get<string[]>(PAGADAS_KEY, []), ...cuotas.map((c) => c.id)])))
  return pago
}

/** Pagos anteriores a la app (cuotas marcadas como pagadas en el padrón), para que el historial no arranque vacío */
function pagosHistoricos(dni: string): Pago[] {
  return todasLasCuotas(dni)
    .filter((c) => c.pagada)
    .map((c, idx) => {
      const info = conceptoDeCuota(dni, c.id)
      const hoy = parseLocalDate(todayISO())
      const fecha = parseLocalDate(c.vencimiento)
      fecha.setDate(fecha.getDate() - 3)
      // Cuotas pagadas por adelantado: el pago se registra en el pasado, nunca en el futuro
      if (fecha > hoy) {
        fecha.setTime(hoy.getTime())
        fecha.setDate(fecha.getDate() - 20 - (idx % 10))
      }
      return {
        id: `hist-${c.id}`,
        numero: `VS-2026-${String(1000 + idx).padStart(6, '0')}`,
        dni,
        fecha: fecha.toISOString(),
        medio: (['tarjeta', 'transferencia', 'qr'] as const)[idx % 3],
        detalleMedio: idx % 3 === 0 ? 'Visa •••• 4242' : idx % 3 === 1 ? 'Transferencia bancaria' : 'Mercado Pago (QR)',
        items: [{ cuotaId: c.id, concepto: info?.concepto ?? '', referencia: info?.referencia ?? '', periodo: c.periodo, monto: c.monto, recargo: 0, total: c.monto }],
        total: c.monto,
        codigoVerificacion: `H${c.id.replace(/\W/g, '').slice(-9).toUpperCase()}`,
      }
    })
}

export function getPagos(dni: string): Promise<Pago[]> {
  const propios = storage.get<Pago[]>(PAGOS_KEY, []).filter((p) => p.dni === dni)
  const todos = [...propios, ...pagosHistoricos(dni)].sort((a, b) => b.fecha.localeCompare(a.fecha))
  return delay(todos, 350)
}

export async function getPago(dni: string, id: string): Promise<Pago | null> {
  const lista = await getPagos(dni)
  return lista.find((p) => p.id === id) ?? null
}

// ---------- Plan de pagos ----------

export interface SimulacionPlan {
  cuotas: number
  deuda: number
  anticipo: number
  saldo: number
  interes: number
  valorCuota: number
  totalFinanciado: number
  primerVencimiento: string
}

export function simularPlan(deuda: number, cuotas: number): SimulacionPlan {
  const anticipo = Math.round(deuda * ANTICIPO_PLAN)
  const saldo = deuda - anticipo
  const interes = Math.round(saldo * TASA_PLAN_MENSUAL * cuotas)
  const valorCuota = Math.round((saldo + interes) / cuotas)
  const hoy = parseLocalDate(todayISO())
  const primer = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 10, 12)
  return {
    cuotas,
    deuda,
    anticipo,
    saldo,
    interes,
    valorCuota,
    totalFinanciado: anticipo + valorCuota * cuotas,
    primerVencimiento: `${primer.getFullYear()}-${String(primer.getMonth() + 1).padStart(2, '0')}-10`,
  }
}

export interface PlanPagos extends SimulacionPlan {
  id: string
  numero: string
  dni: string
  cuotaIds: string[]
  fecha: string
}

export async function adherirPlan(dni: string, cuotasVencidas: Cuota[], cantidad: number): Promise<PlanPagos> {
  await delay(null, 1200)
  const sim = simularPlan(cuotasVencidas.reduce((a, c) => a + c.total, 0), cantidad)
  const plan: PlanPagos = { ...sim, id: `plan-${Date.now()}`, numero: `PP-${codigo(6)}`, dni, cuotaIds: cuotasVencidas.map((c) => c.id), fecha: new Date().toISOString() }
  storage.set(PLANES_KEY, [plan, ...storage.get<PlanPagos[]>(PLANES_KEY, [])])
  return plan
}

export function getPlanes(dni: string): PlanPagos[] {
  return storage.get<PlanPagos[]>(PLANES_KEY, []).filter((p) => p.dni === dni)
}

// ---------- Consulta pública (sin login) ----------

export type ResultadoConsulta = { encontrado: false } | { encontrado: true; tieneDeuda: boolean; referencia: string }

const normalizar = (s: string) => s.replace(/[\s-]/g, '').toUpperCase()

export async function consultarDeudaPublica(tipo: 'partida' | 'dominio', valor: string): Promise<ResultadoConsulta> {
  await delay(null, 900)
  const v = normalizar(valor)
  // 1) Cuentas del padrón con detalle
  for (const cuentas of Object.entries(db)) {
    if (cuentas[0] === 'consultaPublica') continue
    const c = cuentas[1] as CuentasVecino
    const lista = tipo === 'partida' ? c.inmuebles.map((i) => ({ ref: i.partida, cuotas: i.cuotas })) : c.vehiculos.map((x) => ({ ref: x.dominio, cuotas: x.cuotas }))
    const hit = lista.find((x) => normalizar(x.ref) === v)
    if (hit) {
      const tiene = hit.cuotas.map((q) => calcularCuota(q)).some((q) => q.estado === 'vencida')
      return { encontrado: true, tieneDeuda: tiene, referencia: hit.ref }
    }
  }
  // 2) Padrón público sin detalle
  const tabla = tipo === 'partida' ? db.consultaPublica.partidas : db.consultaPublica.dominios
  const clave = Object.keys(tabla).find((k) => normalizar(k) === v)
  if (clave) return { encontrado: true, tieneDeuda: tabla[clave], referencia: clave }
  return { encontrado: false }
}
