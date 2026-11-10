import { Video, VideoOff } from 'lucide-react'
import type { Camara } from '@/config/camaras'
import { estaCaida, miniatura } from '@/services/camaras'
import { SmartImage } from '@/components/ui'
import { cn } from '@/lib/cn'

/** Tarjeta de cámara con miniatura en vivo, para galerías y tiras */
export function MiniaturaCamara({ camara, activa, onClick, compacta }: { camara: Camara; activa?: boolean; onClick: () => void; compacta?: boolean }) {
  const thumb = miniatura(camara)
  const caida = estaCaida(camara.id)
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activa}
      aria-label={`${camara.nombre}, ${camara.ubicacion}${activa ? ' (viendo ahora)' : ''}${caida ? ' (sin señal)' : ''}`}
      className={cn(
        'group relative block w-full overflow-hidden rounded-2xl text-left ring-offset-2 ring-offset-bg transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lift',
        activa ? 'ring-[3px] ring-primary' : 'ring-1 ring-line',
      )}
    >
      {thumb ? (
        <SmartImage src={thumb} alt="" className={cn('aspect-video transition-transform duration-500 group-hover:scale-105', caida && 'grayscale')} fallbackIcon={<Video className="h-6 w-6" />} />
      ) : (
        <div className="grid aspect-video place-items-center bg-gradient-to-br from-brand-700 to-brand-950 text-white/60">
          <Video className="h-6 w-6" aria-hidden />
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" aria-hidden />
      <span className={cn('absolute inline-flex items-center gap-1 rounded-md font-extrabold uppercase tracking-wider text-white shadow', compacta ? 'left-1.5 top-1.5 px-1 py-0.5 text-[0.5625rem]' : 'left-2 top-2 px-1.5 py-0.5 text-[0.625rem]', caida ? 'bg-slate-600' : 'bg-red-600')}>
        {caida ? <VideoOff className="h-3 w-3" aria-hidden /> : <span className="h-1.5 w-1.5 animate-live-pulse rounded-full bg-white" aria-hidden />}
        {caida ? 'Sin señal' : 'Vivo'}
      </span>
      {activa && <span className="absolute right-2 top-2 rounded-md bg-primary px-1.5 py-0.5 text-[0.625rem] font-extrabold uppercase tracking-wider text-primary-fg shadow">Viendo</span>}
      <span className={cn('absolute inset-x-0 bottom-0 text-white', compacta ? 'p-2' : 'p-3')}>
        <span className={cn('block truncate font-bold leading-tight', compacta ? 'text-xs' : 'text-sm')}>{camara.nombre}</span>
        {!compacta && <span className="block truncate text-xs text-white/75">{camara.ubicacion}</span>}
      </span>
    </button>
  )
}
