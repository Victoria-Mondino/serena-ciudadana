/**
 * Configuración general del municipio.
 * Todo lo que es "dato institucional" vive acá: nombre, contacto, clima, redes.
 * Los colores de la interfaz se definen como tokens en src/index.css;
 * los de este archivo se usan para metadatos (manifest, barra del navegador).
 */
export const municipio = {
  nombre: 'Villa Serena',
  nombreCompleto: 'Municipalidad de Villa Serena',
  nombreApp: 'Serena Ciudadana',
  provincia: 'Córdoba',
  pais: 'Argentina',
  zonaHoraria: 'America/Argentina/Cordoba',
  locale: 'es-AR',

  /**
   * Modo demostración: muestra el usuario de prueba, el botón "Probar demo", las tarjetas de prueba
   * y una etiqueta "Demostración". Ponelo en false antes de publicar para los vecinos
   * (y conectá los servicios de src/services a la API real).
   */
  modoDemo: true,

  /** Dirección pública de la app. Se define en el archivo .env (VITE_URL_PUBLICA) */
  urlPublica: (import.meta.env.VITE_URL_PUBLICA as string | undefined) ?? 'https://app.villaserena.gob.ar',

  colores: {
    primario: '#1B3A9C',
    primarioOscuro: '#172C66',
    acento: '#0EA5E9',
    exito: '#059669',
    alerta: '#D97706',
    peligro: '#DC2626',
  },

  /** Coordenadas usadas para el clima (Open-Meteo, sin API key) */
  clima: {
    latitud: -31.4241,
    longitud: -64.4978,
    ubicacion: 'Villa Serena, Córdoba',
    /** Minutos que se reutiliza el último pronóstico antes de volver a pedirlo */
    cacheMinutos: 15,
  },

  contacto: {
    direccion: 'Av. San Martín 450, Villa Serena (X5152)',
    telefono: '0800-555-7373',
    telefonoHref: 'tel:08005557373',
    whatsapp: '+54 9 3541 55-0000',
    whatsappHref: 'https://wa.me/5493541550000',
    email: 'atencion@villaserena.gob.ar',
    web: 'https://villaserena.gob.ar',
  },

  horarios: {
    atencion: 'Lunes a viernes de 7:30 a 13:00',
    turnos: { desde: '07:30', hasta: '13:00', intervaloMinutos: 15 },
  },

  redes: [
    { red: 'instagram', etiqueta: 'Instagram', usuario: '@villaserenamuni', url: 'https://instagram.com/villaserenamuni' },
    { red: 'facebook', etiqueta: 'Facebook', usuario: 'Municipalidad de Villa Serena', url: 'https://facebook.com/villaserenamuni' },
    { red: 'youtube', etiqueta: 'YouTube', usuario: 'Villa Serena TV', url: 'https://youtube.com/@villaserenamuni' },
    { red: 'x', etiqueta: 'X', usuario: '@villaserenamuni', url: 'https://x.com/villaserenamuni' },
  ],
} as const

export type Municipio = typeof municipio
