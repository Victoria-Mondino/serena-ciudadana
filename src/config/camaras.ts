/**
 * Cámaras en vivo.
 *
 * CÓMO CARGAR LA CÁMARA OFICIAL:
 * Completá `embedUrl` en `camarasOficiales` con la URL del stream de la Municipalidad.
 * En cuanto haya al menos una cámara oficial con URL, la app deja de mostrar las temporales.
 * No hace falta tocar nada más.
 *
 * Formatos aceptados para `embedUrl`:
 *  - Video de YouTube:  https://www.youtube.com/watch?v=XXXXXXXXXXX  o  https://youtu.be/XXXXXXXXXXX
 *  - En vivo de un canal de YouTube:  https://www.youtube.com/embed/live_stream?channel=UCxxxxxxxx
 *  - Cualquier otro reproductor embebible (iframe):  https://proveedor.com/embed/...
 */

export type TipoCamara = 'oficial' | 'temporal'

export interface Camara {
  id: string
  nombre: string
  ubicacion: string
  descripcion?: string
  tipo: TipoCamara
  /** Dejar vacío ('') mientras no esté disponible */
  embedUrl: string
}

export const camarasOficiales: Camara[] = [
  {
    id: 'plaza-san-martin',
    nombre: 'Plaza San Martín',
    ubicacion: 'Centro · Villa Serena',
    descripcion: 'Vista de la plaza principal y la Av. San Martín.',
    tipo: 'oficial',
    embedUrl: '', // ← pegá acá la URL de la cámara oficial
  },
]

/** Cámaras públicas de otras ciudades, provisorias hasta tener la propia */
export const camarasTemporales: Camara[] = [
  {
    id: 'bariloche-bolson',
    nombre: 'Bariloche y El Bolsón',
    ubicacion: 'Río Negro, Patagonia',
    descripcion: 'Transmisión pública 24/7 del canal "Clima Bariloche" en YouTube.',
    tipo: 'temporal',
    embedUrl: 'https://www.youtube.com/watch?v=ZXioePuiFIw',
  },
]
