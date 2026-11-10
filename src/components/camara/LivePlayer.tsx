import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { RefreshCw, VideoOff } from 'lucide-react'
import type { Camara } from '@/config/camaras'
import { cargarApiYouTube, fuenteDeVideo } from '@/services/camaras'
import { municipio } from '@/config/municipio'
import { useNow } from '@/hooks/useNow'
import { Spinner } from '@/components/ui'
import { cn } from '@/lib/cn'

type Estado = 'esperando' | 'cargando' | 'listo' | 'error' | 'terminado'

const fmtHora = new Intl.DateTimeFormat('es-AR', {
  timeZone: municipio.zonaHoraria,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

/** Insignia "EN VIVO" con punto que late */
export function EnVivoBadge({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-md bg-red-600 px-2 py-1 text-2xs font-extrabold uppercase tracking-wider text-white shadow-lg', className)}>
      <span className="h-1.5 w-1.5 animate-live-pulse rounded-full bg-white" aria-hidden />
      En vivo
    </span>
  )
}

function HoraEnVivo() {
  const now = useNow()
  return (
    <span className="tabular rounded-md bg-black/55 px-2 py-1 text-xs font-bold text-white backdrop-blur-sm" aria-hidden>
      {fmtHora.format(now)}
    </span>
  )
}

/**
 * Reproductor de cámara en vivo.
 * - `lazy`: no carga el video hasta que el reproductor entra en pantalla (ahorra datos en el celular).
 * - Detecta errores de YouTube y transmisiones finalizadas y muestra un mensaje diseñado.
 */
export function LivePlayer({
  camara,
  lazy = false,
  className,
  onFalla,
}: {
  camara: Camara
  lazy?: boolean
  className?: string
  /** Si se pasa, en lugar de mostrar el error se avisa para cambiar a otra cámara */
  onFalla?: () => void
}) {
  const contenedor = useRef<HTMLDivElement>(null)
  const iframe = useRef<HTMLIFrameElement>(null)
  const [visible, setVisible] = useState(!lazy)
  const [estado, setEstado] = useState<Estado>(lazy ? 'esperando' : 'cargando')
  const [intento, setIntento] = useState(0)
  const fuente = fuenteDeVideo(camara.embedUrl)

  // Carga perezosa: espera a que el reproductor sea visible
  useEffect(() => {
    if (visible || !contenedor.current) return
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true)
          setEstado('cargando')
          obs.disconnect()
        }
      },
      { rootMargin: '120px' },
    )
    obs.observe(contenedor.current)
    return () => obs.disconnect()
  }, [visible])

  // Reinicia el estado al cambiar de cámara
  useEffect(() => {
    if (visible) setEstado('cargando')
  }, [camara.id, visible])

  // Escucha al reproductor de YouTube para detectar errores o fin de la transmisión
  useEffect(() => {
    if (!visible || !iframe.current) return
    if (!navigator.onLine) {
      setEstado('error')
      return
    }
    let player: { destroy: () => void } | null = null
    let vivo = true
    const timeout = window.setTimeout(() => vivo && setEstado((e) => (e === 'cargando' ? 'error' : e)), 15000)

    if (fuente.esYouTube) {
      cargarApiYouTube()
        .then((YT) => {
          if (!vivo || !iframe.current) return
          player = new YT.Player(iframe.current, {
            events: {
              onReady: () => vivo && setEstado('listo'),
              onError: () => vivo && setEstado('error'),
              onStateChange: (e) => {
                if (!vivo) return
                if (e.data === 0) setEstado('terminado')
                else if (e.data === 1) setEstado('listo')
              },
            },
          })
        })
        .catch(() => vivo && setEstado('error'))
    }

    return () => {
      vivo = false
      window.clearTimeout(timeout)
      try {
        player?.destroy()
      } catch {
        /* el iframe ya no existe */
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, intento, camara.id])

  const reintentar = () => {
    setEstado('cargando')
    setIntento((n) => n + 1)
  }

  const fallo = estado === 'error' || estado === 'terminado'

  useEffect(() => {
    if (fallo && onFalla) onFalla()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fallo])

  return (
    <div ref={contenedor} className={cn('relative aspect-video overflow-hidden bg-brand-950', className)}>
      {visible && !fallo && (
        <iframe
          key={`${camara.id}-${intento}`}
          ref={iframe}
          src={fuente.src}
          title={`Cámara en vivo: ${camara.nombre}, ${camara.ubicacion}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => !fuente.esYouTube && setEstado('listo')}
          className={cn('absolute inset-0 h-full w-full border-0 transition-opacity duration-500', estado === 'listo' ? 'opacity-100' : 'opacity-0')}
        />
      )}

      {/* Cargando */}
      <AnimatePresence>
        {(estado === 'cargando' || estado === 'esperando') && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 grid place-items-center bg-gradient-to-br from-brand-800 via-brand-900 to-brand-950 text-white"
            role="status"
            aria-label="Conectando con la cámara"
          >
            <div className="flex flex-col items-center gap-3">
              <Spinner className="h-7 w-7 text-celeste-300" />
              <p className="text-sm font-semibold text-white/80">Conectando con la cámara…</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error o transmisión finalizada */}
      {fallo && (
        <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-brand-800 via-brand-900 to-brand-950 p-6 text-center text-white" role="alert">
          <div className="flex max-w-xs flex-col items-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/15">
              <VideoOff className="h-7 w-7 text-white/80" aria-hidden />
            </span>
            <p className="mt-4 font-bold">{estado === 'terminado' ? 'La transmisión está en pausa' : 'Ninguna cámara responde ahora'}</p>
            <p className="mt-1 text-sm text-white/70">
              {estado === 'terminado'
                ? 'La cámara dejó de transmitir por un momento. Volvé a intentar en unos minutos.'
                : 'Puede ser un problema de conexión o que la cámara esté fuera de servicio.'}
            </p>
            <button
              type="button"
              onClick={reintentar}
              className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-white/15 px-4 text-sm font-semibold hover:bg-white/25"
            >
              <RefreshCw className="h-4 w-4" aria-hidden /> Reintentar
            </button>
          </div>
        </div>
      )}

      {/* Superposiciones: no bloquean los controles del video */}
      {!fallo && (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <EnVivoBadge />
            {camara.tipo === 'oficial' && (
              <span className="rounded-md bg-white px-2 py-1 text-2xs font-extrabold uppercase tracking-wider text-brand-900 shadow-lg">Oficial</span>
            )}
          </div>
          <HoraEnVivo />
        </div>
      )}
    </div>
  )
}
