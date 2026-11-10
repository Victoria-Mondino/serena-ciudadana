/**
 * Cámaras en vivo.
 *
 * CÓMO CARGAR LA CÁMARA OFICIAL:
 * Completá `embedUrl` en `camarasOficiales` con la URL del stream de la Municipalidad.
 * En cuanto haya al menos una cámara oficial con URL, se muestra primero; las públicas quedan como alternativa.
 *
 * Formatos aceptados para `embedUrl`:
 *  - Video de YouTube:  https://www.youtube.com/watch?v=XXXXXXXXXXX  o  https://youtu.be/XXXXXXXXXXX
 *  - En vivo de un canal de YouTube:  https://www.youtube.com/embed/live_stream?channel=UCxxxxxxxx
 *  - Cualquier otro reproductor embebible (iframe):  https://proveedor.com/embed/...
 *
 * SIEMPRE HAY UNA EN VIVO: si una transmisión se corta o deja de existir, la app pasa sola a la siguiente
 * de la lista. Conviene tener varias cargadas y revisar cada tanto que sigan activas.
 */

export type TipoCamara = 'oficial' | 'publica'
export type RegionCamara = 'Córdoba' | 'Buenos Aires' | 'Litoral' | 'Patagonia' | 'Tierra del Fuego' | 'Todo el país'

export interface Camara {
  id: string
  nombre: string
  ubicacion: string
  region: RegionCamara
  descripcion?: string
  /** Quién transmite (se muestra como crédito) */
  fuente?: string
  tipo: TipoCamara
  /** Dejar vacío ('') mientras no esté disponible */
  embedUrl: string
}

export const camarasOficiales: Camara[] = [
  {
    id: 'plaza-san-martin',
    nombre: 'Plaza San Martín',
    ubicacion: 'Centro · Villa Serena',
    region: 'Córdoba',
    descripcion: 'Vista de la plaza principal y la Av. San Martín.',
    tipo: 'oficial',
    embedUrl: '', // ← pegá acá la URL de la cámara oficial
  },
]

/** Cámaras públicas de Argentina (transmisiones de YouTube de terceros), en orden de preferencia */
export const camarasPublicas: Camara[] = [
  { id: 'uritorco', nombre: 'Cerro Uritorco', ubicacion: 'Capilla del Monte, Córdoba', region: 'Córdoba', fuente: 'Magia del Monte', tipo: 'publica', embedUrl: 'https://www.youtube.com/watch?v=0xYhx5fxdwE', descripcion: 'El cerro más alto de las Sierras Chicas, las 24 horas.' },
  { id: 'bariloche', nombre: 'Bariloche y El Bolsón', ubicacion: 'Río Negro', region: 'Patagonia', fuente: 'Clima Bariloche', tipo: 'publica', embedUrl: 'https://www.youtube.com/watch?v=ZXioePuiFIw', descripcion: 'Lago Nahuel Huapi, Ruta 40 y la cordillera.' },
  { id: 'calafate', nombre: 'Glaciar Perito Moreno', ubicacion: 'El Calafate, Santa Cruz', region: 'Patagonia', fuente: 'Titin Calafate', tipo: 'publica', embedUrl: 'https://www.youtube.com/watch?v=CxSTBkujS10', descripcion: 'El Calafate, el glaciar y El Chaltén.' },
  { id: 'ushuaia', nombre: 'Ushuaia', ubicacion: 'Tierra del Fuego', region: 'Tierra del Fuego', fuente: 'Tierra del Fuego Live', tipo: 'publica', embedUrl: 'https://www.youtube.com/watch?v=FKu3uOfk3qY', descripcion: 'La ciudad más austral del mundo y el canal Beagle.' },
  { id: 'villa-gesell', nombre: 'Villa Gesell y Pinamar', ubicacion: 'Costa Atlántica, Buenos Aires', region: 'Buenos Aires', fuente: 'RameTV', tipo: 'publica', embedUrl: 'https://www.youtube.com/watch?v=H-ejbo2GH5w', descripcion: 'Playas de Villa Gesell, Pinamar, Ostende y Cariló.' },
  { id: 'puente-belgrano', nombre: 'Puente General Belgrano', ubicacion: 'Chaco – Corrientes', region: 'Litoral', fuente: 'SISE Argentina', tipo: 'publica', embedUrl: 'https://www.youtube.com/watch?v=72Lo2rXqAEo', descripcion: 'El puente sobre el río Paraná que une Resistencia y Corrientes.' },
  { id: 'necochea', nombre: 'Necochea', ubicacion: 'Costa Atlántica, Buenos Aires', region: 'Buenos Aires', fuente: 'Nahuel Valentini', tipo: 'publica', embedUrl: 'https://www.youtube.com/watch?v=FqgTC1hW2TE', descripcion: 'La playa de Necochea en 4K.' },
  { id: 'chascomus', nombre: 'Chascomús', ubicacion: 'Buenos Aires', region: 'Buenos Aires', fuente: 'Chascomús en Vivo', tipo: 'publica', embedUrl: 'https://www.youtube.com/watch?v=70pLDrt5EOM', descripcion: 'La ciudad y la laguna durante todo el día.' },
  { id: 'santa-fe', nombre: 'Santa Fe', ubicacion: 'Provincia de Santa Fe', region: 'Litoral', fuente: 'El Litoral', tipo: 'publica', embedUrl: 'https://www.youtube.com/watch?v=4SOIWEaN-Gc', descripcion: 'Cámaras en distintos puntos de la provincia.' },
  { id: 'cipolletti', nombre: 'Cipolletti', ubicacion: 'Río Negro', region: 'Patagonia', fuente: 'Innovación Cipolletti', tipo: 'publica', embedUrl: 'https://www.youtube.com/watch?v=Rb3OLErsqLI', descripcion: 'El centro de la ciudad en el Alto Valle.' },
  { id: 'claromeco', nombre: 'Claromecó', ubicacion: 'Tres Arroyos, Buenos Aires', region: 'Buenos Aires', fuente: 'Parador Samoa', tipo: 'publica', embedUrl: 'https://www.youtube.com/watch?v=B3sUnp8KOUs', descripcion: 'La playa de Claromecó.' },
  { id: 'tolhuin', nombre: 'Tolhuin', ubicacion: 'Tierra del Fuego', region: 'Tierra del Fuego', fuente: 'Tierra del Fuego Live', tipo: 'publica', embedUrl: 'https://www.youtube.com/watch?v=BZCkK1pRO3k', descripcion: 'El corazón de la isla, junto al lago Fagnano.' },
  { id: 'rio-grande', nombre: 'Río Grande', ubicacion: 'Tierra del Fuego', region: 'Tierra del Fuego', fuente: 'Tierra del Fuego Live', tipo: 'publica', embedUrl: 'https://www.youtube.com/watch?v=dSOWER6MtKo' },
  { id: 'patagonia', nombre: 'Patagonia en vivo', ubicacion: 'Varias ciudades patagónicas', region: 'Patagonia', fuente: 'Clima Bariloche', tipo: 'publica', embedUrl: 'https://www.youtube.com/watch?v=8MhY4vTPzzk', descripcion: 'Bariloche, Ruta 40, Las Grutas, Comodoro y Neuquén.' },
  { id: 'argentina-247', nombre: 'Argentina 24/7', ubicacion: 'CABA, Rosario, Mar del Plata y más', region: 'Todo el país', fuente: 'Argentina 247', tipo: 'publica', embedUrl: 'https://www.youtube.com/watch?v=AsPNlN60FCc', descripcion: 'Un recorrido por cámaras de todo el país.' },
]
