import avisosData from '@/data/avisos.json'
import type { Usuario } from './auth'
import { getCuentasCalculadas } from './deudas'
import { getProximoTurno } from './turnos'
import { estadoActual, getReclamosDe } from './reclamos'
import { storage } from './storage'
import { todayISO } from '@/lib/time'
import { formatDate, formatMoney, parseLocalDate } from '@/lib/format'

export type TipoNotificacion = 'turno' | 'vencimiento' | 'deuda' | 'reclamo' | 'aviso'

export interface Notificacion {
  id: string
  tipo: TipoNotificacion
  titulo: string
  detalle: string
  fecha: string // ISO
  enlace?: string
  importante?: boolean
}

const LEIDAS_KEY = 'notificaciones-leidas'
export const EVENTO_NOTIFICACIONES = 'serena:notificaciones'

function diasHasta(iso: string): number {
  return Math.round((parseLocalDate(iso).getTime() - parseLocalDate(todayISO()).getTime()) / 86_400_000)
}

function cuando(iso: string): string {
  const d = diasHasta(iso)
  if (d === 0) return 'hoy'
  if (d === 1) return 'mañana'
  return `el ${formatDate(iso, { weekday: 'long', day: 'numeric', month: 'long' })}`
}

/**
 * Arma las notificaciones a partir de los datos del vecino: turnos cercanos, vencimientos,
 * deuda vencida y novedades de reclamos. Se suman los avisos municipales vigentes.
 * Con un backend real, esto vendría de un endpoint de notificaciones (o push).
 */
export async function getNotificaciones(usuario: Usuario | null): Promise<Notificacion[]> {
  const hoy = todayISO()
  const ahora = new Date().toISOString()
  const lista: Notificacion[] = []

  if (usuario) {
    const [turno, cuentas, reclamos] = await Promise.all([getProximoTurno(usuario.dni), getCuentasCalculadas(usuario.dni), getReclamosDe(usuario.dni)])

    if (turno) {
      const d = diasHasta(turno.fecha)
      if (d <= 3) {
        lista.push({
          id: `turno-${turno.codigo}-${turno.fecha}-${turno.hora}`,
          tipo: 'turno',
          titulo: d <= 1 ? `${d === 0 ? 'Hoy' : 'Mañana'} tenés turno` : 'Se acerca tu turno',
          detalle: `${turno.tramite}${turno.subtramite ? ` (${turno.subtramite})` : ''} ${cuando(turno.fecha)} a las ${turno.hora} h en ${turno.oficina.split(' · ')[0]}. Llevá tu DNI.`,
          fecha: ahora,
          enlace: '/turnos/mis-turnos',
          importante: d <= 1,
        })
      }
    }

    const cuotas = [...cuentas.inmuebles, ...cuentas.vehiculos, ...cuentas.comercios].flatMap((c) => c.cuotas)
    const vencidas = cuotas.filter((c) => c.estado === 'vencida')
    if (vencidas.length) {
      const total = vencidas.reduce((a, c) => a + c.total, 0)
      lista.push({
        id: `deuda-${hoy}-${vencidas.length}`,
        tipo: 'deuda',
        titulo: `Tenés ${vencidas.length} cuota${vencidas.length > 1 ? 's' : ''} vencida${vencidas.length > 1 ? 's' : ''}`,
        detalle: `Suman ${formatMoney(total)} con recargos. Podés pagarlas o adherir a un plan de pagos.`,
        fecha: ahora,
        enlace: '/deudas',
        importante: true,
      })
    }
    cuotas
      .filter((c) => c.estado === 'por-vencer' && diasHasta(c.vencimiento) <= 10)
      .forEach((c) => {
        lista.push({
          id: `venc-${c.id}`,
          tipo: 'vencimiento',
          titulo: `Vence ${cuando(c.vencimiento)}`,
          detalle: `${c.periodo} · ${formatMoney(c.total)}. Pagala desde la app y evitá recargos.`,
          fecha: ahora,
          enlace: '/deudas',
        })
      })

    reclamos.forEach((r) => {
      const ultimo = r.eventos[r.eventos.length - 1]
      const dias = (Date.now() - new Date(ultimo.fecha).getTime()) / 86_400_000
      if (dias > 20) return
      const estado = estadoActual(r)
      lista.push({
        id: `reclamo-${r.numero}-${r.eventos.length}`,
        tipo: 'reclamo',
        titulo: estado === 'resuelto' ? 'Resolvimos tu reclamo' : estado === 'en-proceso' ? 'Tu reclamo avanzó' : 'Recibimos tu reclamo',
        detalle: `${r.subtipo} en ${r.direccion} (${r.numero}): ${ultimo.titulo.toLowerCase()}.`,
        fecha: ultimo.fecha,
        enlace: `/reclamos/${r.numero}`,
      })
    })
  }

  ;(avisosData as { id: string; titulo: string; detalle: string; desde: string; hasta: string; enlace?: string }[])
    .filter((a) => a.desde <= hoy && a.hasta >= hoy)
    .forEach((a) => {
      lista.push({ id: `aviso-${a.id}`, tipo: 'aviso', titulo: a.titulo, detalle: a.detalle, fecha: `${a.desde}T09:00:00-03:00`, enlace: a.enlace })
    })

  return lista.sort((a, b) => Number(!!b.importante) - Number(!!a.importante) || b.fecha.localeCompare(a.fecha))
}

export function getLeidas(): string[] {
  return storage.get<string[]>(LEIDAS_KEY, [])
}

export function marcarLeidas(ids: string[]) {
  storage.set(LEIDAS_KEY, Array.from(new Set([...getLeidas(), ...ids])).slice(-300))
  window.dispatchEvent(new Event(EVENTO_NOTIFICACIONES))
}
