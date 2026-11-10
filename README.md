# Serena Ciudadana

App web (PWA instalable) de la **Municipalidad de Villa Serena**: turnos, deudas, reclamos, noticias, clima y servicios para vecinos.

React + Vite + TypeScript + Tailwind CSS · React Router · Framer Motion · Lucide · vite-plugin-pwa

## Cómo correrla

```bash
npm install
npm run dev        # http://localhost:5180
npm run build      # build de producción + service worker en /dist
npm run preview    # sirve /dist en http://localhost:4180, con la misma política de seguridad que el hosting
```

> **Para publicar:** seguí [PUBLICAR.md](PUBLICAR.md) (datos a reemplazar, modo demostración, servicios a conectar y configuración de cada hosting).

## Usuario demo

| DNI | Contraseña |
|---|---|
| `30123456` | `demo1234` |

En el Inicio también está el botón **"Probar demo"**, que ingresa directo con ese usuario. Tiene inmuebles, vehículos, un comercio con cuotas vencidas y un turno ya reservado.

## Dónde cambiar cada cosa

| Qué | Dónde |
|---|---|
| Nombre del municipio, contacto, horarios, redes, coordenadas del clima, **modo demostración** | `src/config/municipio.ts` |
| Dirección pública de la app (vista previa al compartir) | `.env` → `VITE_URL_PUBLICA` |
| Colores de la interfaz (modo claro y oscuro) | tokens en `src/index.css` (`:root` y `.dark`) |
| Colores del manifest / barra del navegador | `vite.config.ts` (manifest) y `src/config/municipio.ts` |
| Menús (barra inferior, "Más", sidebar) | `src/config/navegacion.ts` |
| Cámaras en vivo (oficial y provisorias) | `src/config/camaras.ts` |
| Noticias, avisos, usuarios, deudas (mock) | `src/data/*.json` |
| Licencia: categorías, documentación, costos, pasos y preguntas frecuentes | `src/data/licencia.json` |
| Preguntas del simulador de examen (con explicación y señal opcional) | `src/data/examen.json` · reglas del examen en `EXAMEN` (`src/services/licencia.ts`) |
| Teléfonos útiles y emergencias | `src/data/telefonos.json` |
| Guía de trámites | `src/data/tramites-guia.json` |
| Avisos municipales (banner del Inicio y notificaciones) | `src/data/avisos.json` |
| Trámites con turno (oficina, duración, subtipos, requisitos) | `src/data/tramites-turnos.json` |
| Feriados (sin atención) | `src/data/feriados.json` |
| Horario de atención e intervalo de turnos | `src/config/municipio.ts` → `horarios.turnos` |
| Barrios y cronograma de servicios (residuos, pasto y ramas, bacheo, poda…) | `src/data/operativos.json` (`dias`: 0 = domingo … 6 = sábado) |
| Lógica de datos (para conectar una API real) | `src/services/*.ts` |
| Ícono de la app | `diseno/icono-app.svg` → exportar a `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` |

### Cargar la cámara oficial

En `src/config/camaras.ts`, completá `embedUrl` de la cámara en `camarasOficiales` (acepta un link de YouTube, el en vivo de un canal o cualquier iframe embebible). Apenas haya una cámara oficial con URL, la app deja de mostrar la provisoria (hoy, una cámara pública de Bariloche) en el Inicio y en la sección Cámara. No hace falta tocar nada más.

### Turnos

- Se reserva desde mañana y hasta 30 días hábiles (`DIAS_RESERVABLES` en `src/services/turnos.ts`).
- La ocupación es simulada pero estable (siempre igual para el mismo día y trámite) y los días más cercanos están más llenos; algunos días aparecen completos. Al conectar una API, reemplazá `disponibilidad()` por la consulta real.
- Para abrir el flujo con un trámite elegido: `/turnos?tramite=licencia&sub=renovacion`.

### Reclamos

- Categorías, áreas responsables y plazos: `CATEGORIAS_RECLAMO` en `src/services/reclamos.ts`.
- El mapa es el embebido gratuito de OpenStreetMap (sin API key). Si el vecino no usa el GPS, se muestra la zona aproximada del barrio (`CENTROS` en el mismo archivo).
- Las fotos se achican a 1024 px en JPEG antes de guardarse.
- Simulación: un reclamo nuevo pasa solo a "En proceso" a los 2 minutos. Al conectar una API, el estado lo devuelve el backend.
- Para probar el seguimiento sin cuenta: R-2026-00587 (en proceso) o R-2026-00412 (resuelto). También acepta el número corto (00587).

### Notificaciones

Se arman a partir de los datos del vecino (`src/services/notificaciones.ts`): turno en los próximos 3 días, cuotas vencidas, cuotas que vencen en 10 días, novedades de reclamos y avisos municipales vigentes. Las leídas se guardan en el dispositivo. Con un backend, reemplazá `getNotificaciones()` por el endpoint (o por notificaciones push del service worker).

### Pagos simulados

- Tarjeta de prueba aprobada: `4242 4242 4242 4242`, cualquier nombre, vencimiento futuro, CVV `123` (botón "Tarjeta de prueba").
- Tarjeta que simula un rechazo: `4000 0000 0000 0002` (botón "Probar un rechazo").
- Consulta rápida sin login: partidas `23-0145-7` (con deuda) y `23-0500-1` (sin deuda); dominios `AC555XY` y `OKL123`.
- Recargo por mora (3% mensual), anticipo e interés del plan de pagos: constantes al principio de `src/services/deudas.ts`.
- Para conectar una pasarela real, reemplazá `pagar()` en `src/services/deudas.ts` y el componente `QrSimulado` por el QR que entregue el proveedor.

### Rutas protegidas

Para exigir sesión en una pantalla, envolvela con `<RequireAuth motivo="…">` (ver `src/App.tsx`). Si no hay sesión, se muestra el ingreso en el mismo lugar y, al ingresar, aparece la pantalla pedida.

### Pasar a una API real

Las pantallas nunca leen los JSON directamente: todo pasa por `src/services/`. Para conectar un backend, reemplazá el cuerpo de cada función del servicio por un `fetch` y mantené la misma firma. `services/storage.ts` centraliza la persistencia local (prefijo `serena:` en localStorage).

## Estructura

```
src/
  config/        datos institucionales y menús
  data/          JSON mock
  services/      capa de datos (clima, noticias, auth, deudas, turnos, avisos)
  context/       tema, sesión, toasts
  hooks/         useAsync, useClima, useNow, useMediaQuery
  components/
    ui/          Button, Card, Badge, Input, Select, Textarea, Modal, Stepper, Segmented, Switch, Skeleton, Empty/ErrorState, SmartImage
    layout/      AppShell, BottomNav, Sidebar, MoreSheet, PageHeader, Footer, Logo
    home/        bloques del Inicio
  pages/         pantallas
```

La página **/sistema-de-diseno** (enlace en el footer) muestra todos los componentes base.

## Accesibilidad

- Contraste AA en ambos temas, foco visible en todos los controles
- Áreas táctiles de 44 px como mínimo
- Opción **Texto grande** (menú "Más" o sidebar) que escala toda la interfaz
- Respeta `prefers-reduced-motion`
- Enlace "Saltar al contenido", modales con foco atrapado y cierre con Esc
- Al cambiar de pantalla, el foco pasa al contenido y el título de la pestaña cambia (útil para lectores de pantalla)
- Contraste verificado automáticamente en todas las pantallas, en modo claro y oscuro

## Rendimiento y PWA

- Cada sección se descarga recién al entrar (carga diferida); React, las animaciones y los íconos van en archivos aparte que el navegador reutiliza entre versiones.
- El service worker guarda todas las secciones: la app abre sin conexión y muestra una franja "Sin conexión".
- Accesos directos al mantener apretado el ícono: Sacar turno, Mis deudas y Hacer un reclamo (`vite.config.ts` → `shortcuts`).
- Si una pantalla falla, se muestra una pantalla de error propia (`src/pages/ErrorInesperado.tsx`) con opciones para recargar o volver al inicio.

## Estado del desarrollo

- [x] Design system y componentes base
- [x] Inicio (reloj, clima Open-Meteo, avisos, resumen de cuenta, accesos rápidos, hoy/mañana en los barrios, cámara en vivo, grilla de 4 noticias con barrio)
- [x] Noticias (buscador sin tildes, filtros por categoría y barrio, detalle con galería, compartir, relacionadas)
- [x] Login / Mi Cuenta (ingreso con DNI, invitado, registro validado, recuperar clave, perfil editable, inmuebles/vehículos/comercios, rutas protegidas)
- [x] Deudas e impuestos (panel, pestañas por tributo, selección de cuotas, pago con tarjeta/transferencia/QR, comprobante imprimible, historial, plan de pagos, consulta rápida sin login)
- [x] Turnos (5 pasos con barra de progreso, días hábiles y feriados, horarios cada 15 min con ocupados, datos precargados, ticket con código y QR, Google Calendar / .ics, Mis turnos con reprogramar y cancelar)
- [x] Licencia de conducir (requisitos por clase A–E, documentación, pasos, costos, simulador de examen con señales viales, preguntas frecuentes, accesos directos al turno)
- [x] Cámara en vivo (reproductor, selector, cámara provisoria, error diseñado)
- [x] Reclamos (categoría y subtipo, ubicación con GPS y mapa OpenStreetMap, foto comprimida, número de seguimiento, línea de tiempo recibido → en proceso → resuelto, calificación, Mis reclamos)
- [x] Extras: teléfonos útiles con botón de llamar, guía de trámites con buscador, centro de notificaciones (turnos, vencimientos, deuda, reclamos y avisos) con contador en la campana, footer con contacto, horarios y redes
