import { camarasOficiales, camarasPublicas, type Camara } from '@/config/camaras'

/** Cámaras que fallaron en esta visita: se mandan al final de la lista */
const caidas = new Set<string>()

export function marcarCaida(id: string) {
  caidas.add(id)
}

export function estaCaida(id: string) {
  return caidas.has(id)
}

/** Primero las oficiales con URL, después las públicas; las que fallaron en esta visita, al final */
export function getCamarasActivas(): Camara[] {
  const todas = [...camarasOficiales.filter((c) => c.embedUrl.trim()), ...camarasPublicas.filter((c) => c.embedUrl.trim())]
  return [...todas.filter((c) => !caidas.has(c.id)), ...todas.filter((c) => caidas.has(c.id))]
}

/** Cámaras oficiales todavía sin URL (para mostrarlas como "próximamente") */
export function getCamarasPendientes(): Camara[] {
  return camarasOficiales.filter((c) => !c.embedUrl.trim())
}

/** Miniatura de la transmisión (solo YouTube) */
export function miniatura(c: Camara): string | null {
  const id = fuenteDeVideo(c.embedUrl, { autoplay: false }).videoId
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault_live.jpg` : null
}

export interface FuenteVideo {
  src: string
  esYouTube: boolean
  videoId?: string
}

function youtubeId(url: URL): string | null {
  if (url.hostname === 'youtu.be') return url.pathname.slice(1) || null
  if (!url.hostname.endsWith('youtube.com') && !url.hostname.endsWith('youtube-nocookie.com')) return null
  if (url.searchParams.get('v')) return url.searchParams.get('v')
  const m = url.pathname.match(/^\/(?:embed|live|shorts)\/([\w-]{11})/)
  return m ? m[1] : null
}

/** Convierte la URL del config en una URL de iframe lista para reproducir (silenciada y en autoplay) */
export function fuenteDeVideo(embedUrl: string, { autoplay = true } = {}): FuenteVideo {
  let url: URL
  try {
    url = new URL(embedUrl)
  } catch {
    return { src: embedUrl, esYouTube: false }
  }
  const esYouTube = /(^|\.)youtube(-nocookie)?\.com$|^youtu\.be$/.test(url.hostname)
  if (!esYouTube) return { src: embedUrl, esYouTube: false }

  const params = new URLSearchParams({
    autoplay: autoplay ? '1' : '0',
    mute: '1',
    playsinline: '1',
    rel: '0',
    modestbranding: '1',
    enablejsapi: '1',
    origin: window.location.origin,
  })
  const id = youtubeId(url)
  if (id) return { src: `https://www.youtube.com/embed/${id}?${params}`, esYouTube: true, videoId: id }

  // En vivo de un canal: /embed/live_stream?channel=...
  const canal = url.searchParams.get('channel')
  if (canal) {
    params.set('channel', canal)
    return { src: `https://www.youtube.com/embed/live_stream?${params}`, esYouTube: true }
  }
  return { src: embedUrl, esYouTube: true }
}

// --- API de YouTube (para detectar errores o fin de la transmisión) ---

interface YTPlayer {
  destroy: () => void
}
interface YTNamespace {
  Player: new (
    el: HTMLIFrameElement,
    opts: { events: { onReady?: () => void; onError?: (e: { data: number }) => void; onStateChange?: (e: { data: number }) => void } },
  ) => YTPlayer
}

declare global {
  interface Window {
    YT?: YTNamespace
    onYouTubeIframeAPIReady?: () => void
  }
}

let cargaApi: Promise<YTNamespace> | null = null

export function cargarApiYouTube(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (!cargaApi) {
    cargaApi = new Promise((resolve, reject) => {
      const previo = window.onYouTubeIframeAPIReady
      window.onYouTubeIframeAPIReady = () => {
        previo?.()
        if (window.YT) resolve(window.YT)
      }
      const s = document.createElement('script')
      s.src = 'https://www.youtube.com/iframe_api'
      s.async = true
      s.onerror = () => {
        cargaApi = null
        reject(new Error('No se pudo cargar YouTube'))
      }
      document.head.appendChild(s)
    })
  }
  return cargaApi
}
