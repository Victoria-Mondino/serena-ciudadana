# Cómo publicar Serena Ciudadana

Esta guía tiene dos partes: **qué falta antes de abrirla a los vecinos** y **cómo subirla a un hosting**.

> Hoy la app funciona completa, pero con **datos de ejemplo** y servicios **simulados** (pagos, turnos, reclamos, sesión) que se guardan solo en el navegador. Se puede publicar tal cual como **demostración** (por ejemplo, para mostrarla internamente); para uso real hay que completar la Parte 1.

---

## Parte 1 · Antes de abrirla a los vecinos

### 1. Datos del municipio (sin programar)

| Qué | Archivo | Estado |
|---|---|---|
| Nombre, dirección, teléfono, mail, WhatsApp, redes | `src/config/municipio.ts` | ⚠️ inventados |
| **Coordenadas del clima y del mapa** (hoy apuntan a Villa Carlos Paz) | `src/config/municipio.ts` → `clima` | ⚠️ cambiar |
| Dirección pública de la app | `.env` → `VITE_URL_PUBLICA` | ⚠️ cambiar por la real |
| URL de la cámara oficial | `src/config/camaras.ts` → `camarasOficiales` | ⚠️ vacía (se usa una provisoria de Bariloche) |
| Barrios y cronograma de recolección, poda, bacheo | `src/data/operativos.json` | ⚠️ inventados |
| Teléfonos útiles | `src/data/telefonos.json` | ⚠️ inventados (salvo emergencias 911, 100, 107, 103, 144, 102) |
| Guía de trámites (requisitos, costos, demoras) | `src/data/tramites-guia.json` | ⚠️ revisar con cada área |
| Licencia: costos, requisitos, preguntas frecuentes | `src/data/licencia.json` | ⚠️ costos de referencia |
| Preguntas del examen teórico | `src/data/examen.json` | Revisar con Tránsito |
| Trámites con turno y oficinas | `src/data/tramites-turnos.json` | ⚠️ revisar |
| Feriados (incluye el aniversario local) | `src/data/feriados.json` | Actualizar cada año |
| Horario de turnos e intervalo | `src/config/municipio.ts` → `horarios.turnos` | Revisar |
| Noticias y avisos | `src/data/noticias.json`, `src/data/avisos.json` | ⚠️ de ejemplo; fotos de Unsplash |
| Logo / escudo | `src/components/layout/Logo.tsx`, `diseno/icono-app.svg`, `public/*.png` | Reemplazar si hay escudo oficial |
| Imagen al compartir | `public/og-image.jpg` (fuente: `diseno/imagen-compartir.svg`) | Revisar |

### 2. Apagar el modo demostración

En `src/config/municipio.ts`, poné `modoDemo: false`. Eso oculta:

- el usuario de prueba y el botón "Probar demo",
- las tarjetas de prueba y el aviso de "simulación" en los pagos,
- las partidas y dominios de ejemplo en la consulta rápida,
- la etiqueta "Demostración" del menú y del pie de página.

### 3. Conectar los servicios reales (necesita un backend)

Las pantallas no leen los datos directamente: todo pasa por `src/services/`. Para pasar a datos reales, se reemplaza el interior de cada función por una llamada a la API manteniendo la misma firma.

| Servicio | Archivo | Qué hay que conectar |
|---|---|---|
| Sesión | `services/auth.ts` | Login real (idealmente con Mi Argentina / CiDi Córdoba), registro, recuperar contraseña |
| Deudas y pagos | `services/deudas.ts` | Padrón de Rentas, **pasarela de pago** (`pagar()`), comprobantes, planes de pago |
| Turnos | `services/turnos.ts` | Agenda real de cada oficina (`disponibilidad()`, reservar, cancelar, reprogramar) |
| Reclamos | `services/reclamos.ts` | Sistema de reclamos del municipio y subida de fotos |
| Noticias y avisos | `services/noticias.ts`, `services/avisos.ts` | CMS o web municipal |
| Notificaciones | `services/notificaciones.ts` | Endpoint propio o notificaciones push |

Mientras no estén conectados, **la app no debe abrirse al público con `modoDemo: false`**: los vecinos verían deudas, turnos y pagos que no existen.

### 4. Legales y privacidad

- Textos de **términos y condiciones** y **política de privacidad** (el registro los menciona). Ley 25.326 de Protección de Datos Personales.
- Si se usa la pasarela de pago real, sus requisitos (PCI) quedan del lado del proveedor: la app no debe guardar datos de tarjetas.

---

## Parte 2 · Subirla a un hosting

### Generar la versión de producción

```bash
npm install
npm run build
```

Se genera la carpeta `dist/`: eso es lo que se sube. Para probarla en tu computadora tal como va a quedar (con la misma política de seguridad):

```bash
npm run preview
```

y abrí http://localhost:4180.

### Requisitos del hosting

- **HTTPS obligatorio** (sin HTTPS no se puede instalar la app ni usar el GPS).
- Que todas las rutas (por ejemplo `/deudas`) devuelvan `index.html`.
- Que `index.html`, `sw.js` y `manifest.webmanifest` **no se guarden en caché**, así las actualizaciones llegan a todos.

Los archivos de configuración ya están listos:

| Hosting | Archivo | Qué hacer |
|---|---|---|
| **Netlify** o **Cloudflare Pages** | `public/_redirects` y `public/_headers` (se copian solos a `dist/`) | Comando de build `npm run build`, carpeta `dist` |
| **Vercel** | `vercel.json` | Importar el proyecto; detecta Vite solo |
| **Apache** (hosting compartido o servidor del municipio) | `public/.htaccess` | Subir el contenido de `dist/` (incluido `.htaccess`) |
| **Nginx** | ver abajo | Copiar la configuración |

#### Nginx

```nginx
server {
  listen 443 ssl http2;
  server_name app.villaserena.gob.ar;
  root /var/www/serena-ciudadana/dist;

  location / {
    try_files $uri /index.html;
  }
  location ~* ^/(index\.html|sw\.js|manifest\.webmanifest)$ {
    add_header Cache-Control "no-cache";
  }
  location /assets/ {
    add_header Cache-Control "public, max-age=31536000, immutable";
  }

  add_header Content-Security-Policy "default-src 'self'; script-src 'self' https://www.youtube.com https://s.ytimg.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://images.unsplash.com https://i.ytimg.com; font-src 'self'; connect-src 'self' https://api.open-meteo.com https://images.unsplash.com; frame-src https://www.youtube.com https://www.youtube-nocookie.com https://www.openstreetmap.org; worker-src 'self'; manifest-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'" always;
  add_header Referrer-Policy "strict-origin-when-cross-origin" always;
  add_header X-Content-Type-Options "nosniff" always;
  add_header X-Frame-Options "DENY" always;
  add_header Permissions-Policy "geolocation=(self), camera=(), microphone=(), payment=()" always;
  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
}
```

### Política de seguridad de contenido

La app solo permite conectarse con estos servicios externos:

- **Open-Meteo** (clima)
- **YouTube** (cámara en vivo)
- **OpenStreetMap** (mapa de reclamos)
- **Unsplash** (fotos de las noticias de ejemplo)

Ojo: las imágenes que guarda el modo sin conexión (el service worker) se descargan como conexiones, así que su dominio tiene que estar también en `connect-src`, no solo en `img-src`.

Si se suma otro (por ejemplo, la API del municipio, una cámara de otro proveedor o la pasarela de pago), hay que agregarlo en los **cuatro** lugares donde está la política: `vite.config.ts`, `public/_headers`, `public/.htaccess` y `vercel.json` (y en Nginx si se usa). Si no, el navegador lo bloquea.

### Después de publicar

- Abrí la dirección desde un celular y probá **Agregar a la pantalla de inicio**.
- Compartí el enlace por WhatsApp y verificá la vista previa (imagen y texto).
- Probá Lighthouse en Chrome (pestaña *Lighthouse*): Rendimiento, Accesibilidad, Buenas prácticas y PWA.
