# Estado del proyecto

Última actualización: 2026-12-19

## Hecho y verificado

- Esqueleto: Astro + islas Preact + TypeScript estricto + Tailwind; inglés en la raíz y español en `/es/`.
- Cinco herramientas, cada una con página en inglés y en español, versión embebible, fórmulas, ejemplo resuelto, preguntas frecuentes y datos estructurados:
  1. Calculadora de costo de impresión 3D (con presupuesto imprimible)
  2. Calculadora de filamento (peso, largo, costo, resto de bobina)
  3. Calculadora de caudal volumétrico y velocidad máxima
  4. Generador de prueba de tolerancias (STL)
  5. Generador de cajas paramétricas (STL)
- Geometría: manifold-3d (WebAssembly) y vista previa three.js, cargados solo cuando hacen falta; exportación STL binaria.
- Tests: 58 unitarios (fórmulas; malla cerrada, medidas y volumen) y 66 de navegador (escritorio y móvil), que incluyen descargar cada STL y revisar el archivo.
- Repositorio público en GitHub con Issues y Discussions activados.
- Hosting: Cloudflare Workers (archivos estáticos); se compila y publica con cada push a `main`.
- Nombre ExtrudeKit y dominio extrudekit.com (registrado en Cloudflare el 2026-12-19) conectados al sitio. La dirección sale de `src/config/site.ts`; una dirección `*.workers.dev` o `*.pages.dev` pasada por `SITE_URL` lleva `noindex`.
- Google Search Console: dominio verificado por registro TXT y sitemap enviado (2026-12-19). HTTPS forzado en la zona.
- `llms.txt`, `robots.txt`, sitemap, `CONTRIBUTING.md`, `ROADMAP.md`.

## Falta

- Bing Webmaster: agregar el sitio y enviar el sitemap (necesita el inicio de sesión del dueño).
- `www.extrudekit.com` sirve el mismo sitio (con canonical al dominio sin www); falta convertirlo en redirección 301.
- Imagen Open Graph por página.
- Página "Sugerir herramienta" alimentada desde GitHub Discussions, comentarios con giscus, perfiles JSON de impresoras y materiales con validación, página de créditos.
- Componente de anuncios, `ads.txt`, banner de consentimiento y enlaces de afiliado (todo apagado hasta la aprobación de AdSense).
- Token de Cloudflare Web Analytics.
- Borradores de lanzamiento en `/launch`.

## Sin verificar

- Datos estructurados en la prueba de resultados enriquecidos de Google.
- Una pasada con lector de pantalla real.
- El presupuesto impreso en papel.
- Lighthouse en producción para filamento, caudal y generadores.
- Una impresión física de la caja y de la prueba de tolerancias.

## 2026-12-19 (tarde)

- Página de sugerencias en inglés y español, enlazada en el pie.
- Imagen para compartir (1200 × 630) por herramienta e idioma: `npm run og` las regenera en `public/og/`.
- Anuncios preparados y apagados: `AdSlot.astro`, `ads.txt` y script de AdSense solo se activan con `ads.enabled` y el ID en `src/config/site.ts`. Falta el aviso de consentimiento (CMP), obligatorio antes de encenderlos para visitantes de Europa.
- Borradores de lanzamiento en `launch/`. Nada publicado todavía.
- `www` redirige con 301 al dominio sin www (regla en Cloudflare) y la dirección workers.dev quedó apagada (`workers_dev: false`).
- IndexNow: clave publicada y 22 URLs enviadas (respuesta 202). Tras cada despliegue con páginas nuevas: `npm run build && npm run indexnow`.
- Bing Webmaster: pendiente, necesita el inicio de sesión del dueño; después se importa el sitio desde Search Console.
