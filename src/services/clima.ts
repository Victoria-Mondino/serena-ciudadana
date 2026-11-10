import { municipio } from '@/config/municipio'
import { storage } from './storage'

export interface ClimaActual {
  temperatura: number
  sensacion: number
  humedad: number
  viento: number
  rafagas: number
  codigo: number
  esDeDia: boolean
}

export interface ClimaDia {
  fecha: string
  codigo: number
  maxima: number
  minima: number
  probLluvia: number
}

export interface Clima {
  actual: ClimaActual
  hoy: ClimaDia
  proximos: ClimaDia[]
  actualizado: number
}

const CACHE_KEY = 'clima'

interface OpenMeteoResponse {
  current: {
    temperature_2m: number
    apparent_temperature: number
    relative_humidity_2m: number
    wind_speed_10m: number
    wind_gusts_10m: number
    weather_code: number
    is_day: number
  }
  daily: {
    time: string[]
    weather_code: number[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    precipitation_probability_max: (number | null)[]
  }
}

function buildUrl() {
  const { latitud, longitud } = municipio.clima
  const params = new URLSearchParams({
    latitude: String(latitud),
    longitude: String(longitud),
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,weather_code,is_day',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: municipio.zonaHoraria,
    forecast_days: '6',
    wind_speed_unit: 'kmh',
  })
  return `https://api.open-meteo.com/v1/forecast?${params}`
}

export function getClimaEnCache(): Clima | null {
  return storage.get<Clima | null>(CACHE_KEY, null)
}

/** Devuelve el clima. Usa la caché si es reciente; si la red falla, devuelve la última copia guardada. */
export async function getClima({ forzar = false } = {}): Promise<{ clima: Clima; desdeCache: boolean }> {
  const cache = getClimaEnCache()
  const vigente = cache && Date.now() - cache.actualizado < municipio.clima.cacheMinutos * 60_000
  if (cache && vigente && !forzar) return { clima: cache, desdeCache: false }

  try {
    const res = await fetch(buildUrl())
    if (!res.ok) throw new Error(`Open-Meteo respondió ${res.status}`)
    const data = (await res.json()) as OpenMeteoResponse
    const dias: ClimaDia[] = data.daily.time.map((fecha, i) => ({
      fecha,
      codigo: data.daily.weather_code[i],
      maxima: Math.round(data.daily.temperature_2m_max[i]),
      minima: Math.round(data.daily.temperature_2m_min[i]),
      probLluvia: data.daily.precipitation_probability_max[i] ?? 0,
    }))
    const clima: Clima = {
      actual: {
        temperatura: Math.round(data.current.temperature_2m),
        sensacion: Math.round(data.current.apparent_temperature),
        humedad: Math.round(data.current.relative_humidity_2m),
        viento: Math.round(data.current.wind_speed_10m),
        rafagas: Math.round(data.current.wind_gusts_10m),
        codigo: data.current.weather_code,
        esDeDia: data.current.is_day === 1,
      },
      hoy: dias[0],
      proximos: dias.slice(1, 6),
      actualizado: Date.now(),
    }
    storage.set(CACHE_KEY, clima)
    return { clima, desdeCache: false }
  } catch (err) {
    if (cache) return { clima: cache, desdeCache: true }
    throw err
  }
}

export type CondicionClima =
  | 'despejado'
  | 'poco-nublado'
  | 'parcial'
  | 'nublado'
  | 'niebla'
  | 'llovizna'
  | 'lluvia'
  | 'nieve'
  | 'chaparrones'
  | 'tormenta'

/** Traduce los códigos WMO de Open-Meteo a una condición y descripción en español */
export function describirCodigo(codigo: number): { condicion: CondicionClima; texto: string } {
  if (codigo === 0) return { condicion: 'despejado', texto: 'Despejado' }
  if (codigo === 1) return { condicion: 'poco-nublado', texto: 'Mayormente despejado' }
  if (codigo === 2) return { condicion: 'parcial', texto: 'Parcialmente nublado' }
  if (codigo === 3) return { condicion: 'nublado', texto: 'Nublado' }
  if (codigo === 45 || codigo === 48) return { condicion: 'niebla', texto: 'Niebla' }
  if (codigo >= 51 && codigo <= 57) return { condicion: 'llovizna', texto: 'Llovizna' }
  if (codigo >= 61 && codigo <= 67) return { condicion: 'lluvia', texto: codigo >= 65 ? 'Lluvia intensa' : 'Lluvia' }
  if ((codigo >= 71 && codigo <= 77) || codigo === 85 || codigo === 86) return { condicion: 'nieve', texto: 'Nieve' }
  if (codigo >= 80 && codigo <= 82) return { condicion: 'chaparrones', texto: 'Chaparrones' }
  if (codigo >= 95) return { condicion: 'tormenta', texto: codigo > 95 ? 'Tormenta con granizo' : 'Tormenta' }
  return { condicion: 'nublado', texto: 'Sin datos' }
}

/** Si el pronóstico lo justifica, genera un aviso meteorológico automático */
export function alertaMeteorologica(clima: Clima): { titulo: string; detalle: string } | null {
  const dias = [clima.hoy, ...clima.proximos.slice(0, 1)]
  const tormenta = dias.find((d) => d.codigo >= 95)
  if (tormenta) {
    return {
      titulo: 'Alerta por tormentas',
      detalle: `Se esperan tormentas ${tormenta.fecha === clima.hoy.fecha ? 'hoy' : 'mañana'}. Evitá circular por vados y asegurá objetos sueltos.`,
    }
  }
  if (clima.actual.rafagas >= 60) {
    return {
      titulo: 'Alerta por viento fuerte',
      detalle: `Ráfagas de hasta ${clima.actual.rafagas} km/h. Precaución con el arbolado y el tendido eléctrico.`,
    }
  }
  if (clima.hoy.maxima >= 38) {
    return {
      titulo: 'Alerta por calor extremo',
      detalle: `Máxima de ${clima.hoy.maxima}°. Hidratate, evitá el sol entre las 11 y las 17 y cuidá a las personas mayores.`,
    }
  }
  return null
}
