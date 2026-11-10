import { municipio } from '@/config/municipio'
import type { Turno } from '@/services/turnos'

// Argentina no tiene horario de verano: la hora local es UTC-3 todo el año
function aUtc(fecha: string, hora: string, sumarMin = 0): string {
  const [y, m, d] = fecha.split('-').map(Number)
  const [hh, mm] = hora.split(':').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d, hh + 3, mm + sumarMin))
  return dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

function titulo(t: Turno) {
  return `Turno: ${t.tramite}${t.subtramite ? ` (${t.subtramite})` : ''}`
}

function detalle(t: Turno) {
  return `Código de turno: ${t.codigo}\nLlegá 10 minutos antes con tu DNI.\n${municipio.nombreCompleto} · ${municipio.contacto.telefono}`
}

export function urlGoogleCalendar(t: Turno): string {
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: titulo(t),
    dates: `${aUtc(t.fecha, t.hora)}/${aUtc(t.fecha, t.hora, t.duracionMin)}`,
    details: detalle(t),
    location: t.oficina,
  })
  return `https://calendar.google.com/calendar/render?${p}`
}

/** Descarga un archivo .ics compatible con Apple Calendar, Outlook y Google */
export function descargarIcs(t: Turno) {
  const esc = (s: string) => s.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n')
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Municipalidad de Villa Serena//Serena Ciudadana//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${t.codigo}@villaserena.gob.ar`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
    `DTSTART:${aUtc(t.fecha, t.hora)}`,
    `DTEND:${aUtc(t.fecha, t.hora, t.duracionMin)}`,
    `SUMMARY:${esc(titulo(t))}`,
    `DESCRIPTION:${esc(detalle(t))}`,
    `LOCATION:${esc(t.oficina)}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc(`Mañana tenés turno: ${t.tramite}`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `turno-${t.codigo}.ics`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
