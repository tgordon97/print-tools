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
- Cloudflare Web Analytics: activo con instalación automática (comprobado el 2026-12-22); no hace falta token.
- Lanzamiento: textos, STL y capturas listos en `launch/` (2026-12-22). Se publica con renders, sin imprimir (decisión de Tomás). Falta iniciar sesión en Printables para subir los dos modelos. MakerWorld en pausa: pide fotos reales.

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

## 2026-12-19 (noche)

- Herramienta nueva: calculadora de E-steps y rotation distance (Marlin y Klipper), en inglés y español, con versión para insertar, pruebas e imagen para compartir.
- Materiales en `src/data/materials.json` con fuente por dato y esquema; `tests/data.test.ts` valida el archivo.
- GitHub Actions: `ci.yml` corre tipos, pruebas, build y pruebas de navegador en cada pull request y push; `community.yml` actualiza una vez al día `src/data/community.json` (ideas con 2 o más votos y colaboradores) y solo hace commit si cambió.
- Página de créditos (`/credits/`, `/es/creditos/`): colaboradores, bibliotecas y fuentes de los materiales.
- Corregido: una selección hecha justo al cargar la página ya no se pierde al restaurar el estado guardado (`useToolState`).
- Aviso de consentimiento: no se construye uno propio. Google exige una plataforma certificada para Europa; se usa la de AdSense ("Privacidad y mensajes"), gratis, que se activa desde la cuenta de AdSense cuando se aprueben los anuncios.
- Pendiente del dueño: instalar la app de giscus en el repositorio si se quieren comentarios; token de Cloudflare Web Analytics; Bing Webmaster.

## 2026-12-22 (publicado)

- Ocho guías en inglés y español con índice, tabla de contenidos, preguntas frecuentes y datos estructurados; sus números se comprueban contra las calculadoras.
- Dibujos de líneas en las tarjetas de herramientas y guías.
- Sección "cómo usar" en todas las herramientas.
- `_redirects` generado en cada build: 301 de cada dirección sin barra final y de `/sitemap.xml`.
- Páginas legales, contacto y acerca de reescritas para AdSense, sin nombres personales. Anuncios apagados; `ads.txt` y etiqueta de verificación activos con el ID de AdSense.
- Enlace "Sugerir una mejora" con plantilla de issue.
- `contact@extrudekit.com` activo desde el 2026-12-22 con Email Routing de Cloudflare (gratis, reenvía al dueño). Entrega comprobada con un correo real.
- AdSense: extrudekit.com verificado (por `ads.txt`) y revisión pedida el 2026-12-22. Al aprobarse: crear los bloques, cargar `ads.slots`, activar el mensaje de consentimiento en AdSense y recién entonces `ads.enabled: true`, con el OK de Tomás.
- ExtrudeKit Pro: encendido y publicado el 2026-12-22 con el OK de Tomás (`SITE.pro.enabled: true`; en `false` desaparece del sitio); `npm run build:pro && npm run preview:pro` lo muestra en http://localhost:4322. Precio inicial: USD 29 por año (reemplazado el 2026-12-23 por USD 5 por mes, ver abajo). El 2026-12-22 se creó en Polar el producto anual (clave de licencia, 3 activaciones) y el enlace de pago, y se probó una clave real con un pedido de USD 0: activar, cuarto equipo rechazado, control diario, liberar equipo y clave dada de baja. Probado el 2026-12-22 con archivos reales de Bambu Studio 2.9.1 y OrcaSlicer (`.gcode` y `.gcode.3mf`): tiempo y peso iguales a los del laminador; los 3MF sin laminar se reconocen. No probado con archivos reales: PrusaSlicer (incluido `.bgcode`) y Cura. Identidad verificada en Polar (Tomás, 2026-12-22). Cuenta de Polar aprobada el 2026-12-22. Sin compra de prueba, por decisión de Tomás: el primer cobro real será el de un cliente.

## 2026-12-23 (lanzamiento)

- Printables, prueba de tolerancia: publicada. https://www.printables.com/model/1973442-tolerance-test-8-mm-pin-010-to-035-mm-clearance
- Printables, caja con tapa: publicada. https://www.printables.com/model/1973449-box-with-fitted-lid-80-x-50-x-30-mm-inside
- Publicadas el 2026-12-23 con el OK de Tomás: dos herramientas nuevas en inglés y español, con versión embebible: calculadora de flujo y multiplicador de extrusión (`/flow-rate-calculator/`, `/es/calculadora-de-flujo/`) y pasos por mm para correas y husillos (`/steps-per-mm-calculator/`, `/es/calculadora-pasos-por-mm/`). Fórmulas contrastadas con Klipper, Marlin, OrcaSlicer y Prusa. Con ellas son 8 herramientas. Sin medir: Lighthouse de las páginas nuevas.
- Product Hunt: textos, logo y 8 capturas listos en `launch/product-hunt.md`, con los límites actuales. Programado para el 2026-12-29 a las 5:01 de Argentina, con su OK.

## 2026-12-23 (sección Models)

- Sección "Models" en inglés y español, publicada: grilla (`/models/`, `/es/modelos/`), una página por modelo, licencia, sección en la página de Pro y enlace a la calculadora de costos con gramos y tiempo cargados. Se ve con `npm run build:models && npm run preview:models` en http://localhost:4323.
- Interruptor: `SITE.models.enabled` en `src/config/site.ts`, en `true`. Apagado, el build no genera las páginas y borra `dist/models/` (imágenes y archivo gratis). Se prendió sin prueba de impresión: decisión de Tomás, alcanza con el modelado 3D y los renders.
- Polar (reemplazado por el plan mensual, ver abajo): producto "Market Set 01", USD 12, pago único, con los seis 3MF en el beneficio "Market Set 01 (3MF + commercial license)". El mismo beneficio está sumado a ExtrudeKit Pro, que conserva su clave. Enlace de pago en `SITE.models.checkoutUrl`. Cada set nuevo lleva su propio beneficio: lo que se agrega a uno existente llega a todos sus compradores.
- Regla crítica: ningún archivo de los modelos pagos en el repo. La controla `src/lib/modelFiles.ts` en tres lugares: los tests (archivos de git, `public/` y los builds), el propio build, que falla si encuentra uno, y la huella del archivo gratis. Comprobado poniendo un archivo falso.
- Modelo nuevo: ver "Modelos semanales", abajo.
- Pesos, tiempos, medidas y alturas de cambio contrastados con los 3MF y el laminado de Bambu Studio 2.9.1.
- Lighthouse móvil, mediana de tres mediciones con otros programas abiertos: 99 en la grilla y 97 en una página de modelo; accesibilidad, buenas prácticas y SEO, 100. Repetir con la máquina libre antes de publicar.
- Control de los archivos en lugar de imprimir: siete piezas de muestra con la malla cerrada y 0,45 mm libres en cada unión del koi (0,77 mm en la primera capa). La etiqueta "Render" queda y no se escribe "tested" ni "probado".
- Sin compra de prueba, por decisión de Tomás: el primer cobro real será el de un cliente.

## 2026-12-23 (suscripciones mensuales)

- Decisión de Tomás: vender suscripciones mensuales baratas en lugar del pago único y del plan anual. ExtrudeKit Models, USD 3 por mes (todos los modelos y licencia comercial mientras dure). ExtrudeKit Pro, USD 5 por mes (lo mismo más Pro en la calculadora). Lo gratis no cambia.
- Comisión de Polar: 5 % + USD 0,50 por cobro, más 1,5 % con tarjetas de fuera de EE. UU. De USD 3 quedan unos 2,30 y de USD 5 unos 4,17, antes del costo de retiro. Por eso no conviene bajar de USD 3.
- El período de cobro de un producto de Polar no se puede cambiar: se crearon dos productos nuevos y los viejos (Pro anual y Market Set 01) se archivan. No tenían clientes.
- Promesa pública desde el 2026-12-23, pedida por Tomás: al menos un modelo nuevo por semana, para los dos planes. Los modelos se hacen en otro chat y llegan a `D:\Claude\ExtrudeKit\Modelos nuevos\`; desde acá se cargan en el sitio y en Polar. Primer modelo nuevo: hasta el 2026-12-30.

## Modelos semanales

- Cargar uno: `npm run models:add -- "<carpeta del modelo>"`. Exige `LISTO.txt`, compara peso y tiempo con el laminado, copia los datos de `model.json` y genera las imágenes. El 3MF no entra al repo.
- El 3MF se suma en Polar al beneficio "All models (3MF + commercial license)", que comparten los dos planes: alcanza con subirlo una vez. Después, sumar el nombre a la descripción de ExtrudeKit Models.
- 2026-12-23: Tulip Trio.
- Programar uno para una fecha: `npm run models:schedule -- "<carpeta del modelo>" AAAA-MM-DD`, commit y push. Queda cifrado en `scheduled/<fecha>.enc` (el repo es público) y `.github/workflows/release.yml` lo publica ese día a las 11:07 de Argentina, después de los tests, sin que la PC esté prendida. El 3MF se sube antes a Polar y se deja apagado; el mismo proceso lo enciende y actualiza la descripción del plan. Sin argumentos, el comando muestra lo que está en espera. Si la carpeta trae `<id>.mp4` y `<id>.webp`, la página muestra el video (menos de 700 KB, no se descarga hasta tocarlo).
- Los secretos `SCHEDULE_KEY` y `POLAR_TOKEN` viven en GitHub, nunca en el repo. No escribir acá los nombres ni las fechas de los modelos en espera.

## 2026-12-26 (Seller Studio)

- Productos personalizados desde un nombre o una lista: llavero, cartel y lámpara. Motor en `src/studio/` (Web Worker), un archivo por producto en `src/studio/products/`. Páginas en inglés y español, sección en el inicio, enlace en el pie y en Pro.
- Gratis: una pieza por vez, uso personal, y ver el lote completo. Pro (el mismo plan, sin cambios de precio ni de cobro): bajar el lote con la lista de armado y licencia comercial.
- El repo es público y el control de Pro corre en el navegador, así que alguien con conocimientos puede saltearlo. Sin servidor no hay forma de impedirlo. `src/studio/` y `src/components/studio/` tienen licencia propia (`src/studio/LICENSE.txt`): se puede leer, no publicar ni reutilizar.
- Control: tests de geometría, pedidos, placas y 3MF; laminado con OrcaSlicer 2.5.1 (71 archivos en Bambu Lab A1, 4 placas de 220 mm en Ender-3 V3 KE, 4 de 180 mm en A1 mini). Nada impreso: en la web dice "Checked in a slicer".
- Para repetirlo: `SAMPLES=1 npx vitest run tests/studio/samples.test.ts` y `node scripts/slice.mjs --printer a1`. Imágenes de todas las variantes: `LOOK=1 npx vitest run tests/studio/look-`.
- Medición: pedidos a `/count/studio-*.txt` (visita, pieza, lista, clic en Pro, clave activada), que se ven en Cloudflare, en el tráfico de la zona, filtrando por ruta. Las compras, en Polar.
- Lighthouse móvil: 95 a 97 en las páginas nuevas y 100 en el inicio.
- Volver atrás: `git revert -m 1 <commit de unión "Merge seller-studio">` y push a `main`. La versión anterior es la etiqueta `antes-de-seller-studio`.
