import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSnow, CloudSun, CloudSunRain, Moon, Sun, type LucideIcon } from 'lucide-react'
import { describirCodigo, type CondicionClima } from '@/services/clima'
import { cn } from '@/lib/cn'

const dia: Record<CondicionClima, LucideIcon> = {
  despejado: Sun,
  'poco-nublado': CloudSun,
  parcial: CloudSun,
  nublado: Cloud,
  niebla: CloudFog,
  llovizna: CloudDrizzle,
  lluvia: CloudRain,
  nieve: CloudSnow,
  chaparrones: CloudSunRain,
  tormenta: CloudLightning,
}

const noche: Partial<Record<CondicionClima, LucideIcon>> = { despejado: Moon, 'poco-nublado': CloudMoon, parcial: CloudMoon }

const color: Record<CondicionClima, string> = {
  despejado: 'text-amber-300',
  'poco-nublado': 'text-amber-200',
  parcial: 'text-sky-100',
  nublado: 'text-slate-200',
  niebla: 'text-slate-300',
  llovizna: 'text-sky-200',
  lluvia: 'text-sky-300',
  nieve: 'text-white',
  chaparrones: 'text-sky-200',
  tormenta: 'text-amber-200',
}

export function WeatherIcon({ codigo, esDeDia = true, className }: { codigo: number; esDeDia?: boolean; className?: string }) {
  const { condicion } = describirCodigo(codigo)
  const Icon = (!esDeDia && noche[condicion]) || dia[condicion]
  return <Icon className={cn(color[condicion], !esDeDia && condicion === 'despejado' && 'text-sky-100', className)} aria-hidden />
}
