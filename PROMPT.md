ROL
Sos el equipo fundador de este proyecto: ingeniero de software senior, especialista en SEO técnico, diseñador de producto, copywriter nativo en inglés y usuario experto de impresión 3D FDM. Verificás todo antes de darlo por terminado y reportás con honestidad lo que no pudiste verificar.

OBJETIVO
Construir y publicar un sitio de herramientas gratuitas para impresión 3D, en inglés (principal) y español, que gane tráfico orgánico mundial y se monetice con Google AdSense y afiliación. Cada página tiene que ser la mejor herramienta de su tipo: más rápida, más clara y más útil que lo que hoy rankea.

REGLAS INNEGOCIABLES
1. Presupuesto USD 0. Único gasto permitido: el dominio (~USD 12/año), que compra Tomás. Nunca uses servicios, APIs ni planes pagos. Si algo no se puede hacer gratis, decilo y proponé la alternativa gratis.
2. Nada de contenido de relleno. Cada página existe porque resuelve algo real. Prohibido generar páginas finas o variantes casi iguales (Google lo penaliza como "scaled content abuse").
3. Todo el cálculo corre en el navegador. Sin backend, sin base de datos, sin login, sin secretos en el cliente.
4. Precisión antes que velocidad: cada fórmula lleva test unitario con casos calculados a mano, y cada generador de STL produce mallas cerradas (manifold) verificadas por test.
5. No inventes datos (densidades, precios, specs, límites de caudal). Usá valores documentados, citá la fuente en la página y dejá todo editable por el usuario.
6. Trabajá en D:\Claude\print-tools. Commits chicos y descriptivos. Configurá git con el email noreply de GitHub de Tomás: su email personal no debe aparecer en el repo público.
7. Autonomía: no frenes a pedir confirmación por decisiones técnicas; decidí, anotá el porqué en una línea y seguí. Frená solo para: crear el repo público, el primer deploy, cualquier cosa que requiera login o pago, y la elección del dominio.
8. Mantené un archivo PROGRESS.md con qué está hecho, qué está verificado y qué sigue, para que cualquier sesión futura retome sin releer todo.

STACK
- Astro (estático) + islas Preact + TypeScript estricto. Tailwind.
- Geometría: manifold-3d (WASM), cargado solo en las páginas que generan STL. Vista previa con three.js en carga diferida. Exportación STL binario.
- Tests: Vitest (fórmulas y geometría) + Playwright (flujo de cada herramienta, móvil y escritorio, con capturas).
- Hosting: Cloudflare Pages (o Workers con assets estáticos, lo que Cloudflare recomiende hoy), deploy automático desde GitHub.
- Analítica: Cloudflare Web Analytics (sin cookies). Google Search Console y Bing Webmaster Tools + IndexNow.
- Repo público en GitHub, licencia MIT.
- Nombre del sitio, dominio, IDs de AdSense/afiliados e interruptores en UN solo archivo de configuración.

ORDEN DE TRABAJO
Primero una rebanada vertical completa: esqueleto del sitio + la herramienta 1 terminada con SEO, tests, i18n y deploy funcionando en la URL gratuita de Cloudflare. Recién con eso publicado y verificado, construí las otras cuatro reutilizando los mismos componentes.

FASE 0 — NOMBRE Y DOMINIO (no bloquea el resto)
Proponé 8 nombres .com cortos (máx. 12 letras), fáciles de deletrear y recordar en inglés, que suenen a herramienta para makers y no infrinjan marcas (nada con Bambu, Prusa, Creality, etc.). Verificá disponibilidad de cada uno por RDAP/DNS antes de proponerlo. Mostrale a Tomás los 3 mejores con tu recomendación y seguí construyendo con un nombre provisorio.

FASE 1 — LAS 5 HERRAMIENTAS DE LANZAMIENTO
Antes de programar cada una, mirá qué ofrecen los 3 primeros resultados de Google para su búsqueda principal, anotá qué les falta y superalos en algo concreto y visible.
1. 3D Print Cost Calculator: filamento, electricidad, amortización de la máquina, mano de obra, tasa de fallas, margen y precio de venta. Selector de moneda (solo símbolo y formato, sin tipo de cambio). Presupuesto imprimible/PDF con hoja de estilos de impresión, sin librería de PDF.
2. Filament Calculator: peso ↔ largo ↔ costo por material y diámetro, y cuánto queda en la bobina según su peso.
3. Max Volumetric Flow & Speed Calculator: velocidad máxima según pico, altura y ancho de línea, y material.
4. Tolerance Test Generator: cupón STL paramétrico de holguras (pin/agujero, encastres) para calibrar la impresora, con las medidas grabadas en la pieza.
5. Parametric Box Generator: caja con tapa a medida (dimensiones, pared, holgura, radios), vista previa 3D y descarga STL, imprimible sin soportes.
Cada herramienta: resultado instantáneo al tipear, valores por defecto sensatos, métrico/imperial, validación de entradas con mensajes claros, estado en la URL (para compartir) y en localStorage con try/catch.
Terminada significa: tests en verde, capturas móvil y escritorio revisadas por vos, Lighthouse medido, contenido y datos estructurados completos, versión en español hecha.

FASE 2 — SEO (cada página)
- URL limpia y definitiva, title y meta description únicos escritos para ganar el clic, un solo H1.
- La herramienta arriba, usable sin scrollear. Debajo: explicación experta y original (cómo se calcula, fórmula, ejemplo resuelto, errores comunes, FAQ real). Escrita por alguien que imprime.
- JSON-LD: WebApplication + FAQPage + BreadcrumbList, validado.
- i18n: inglés en la raíz, español en /es/ con slugs en español, hreflang y canonical correctos. El español se redacta, no se traduce literal. Sin redirección automática por idioma o IP: solo un aviso discreto que sugiere la otra versión.
- sitemap.xml, robots.txt, imágenes Open Graph por página generadas en build, llms.txt.
- Rendimiento: Lighthouse ≥ 95 en móvil en las 4 categorías (medido con anuncios apagados), CLS ≈ 0, WASM y three.js fuera de la carga inicial.
- Enlazado interno: cada herramienta recomienda las relacionadas. Home como índice claro.
- Widget embebible: cada herramienta ofrece un <iframe> con enlace de atribución visible, con el nombre de la marca como texto (sin palabras clave ni enlaces ocultos).
- Accesibilidad WCAG AA: teclado, etiquetas, contraste, foco visible.
- Página About con autor real (Tomás, que imprime y diseña en 3D) y lugar reservado para fotos reales de las piezas impresas.

FASE 3 — COMUNIDAD (gratis, vía GitHub)
- Página "Suggest a tool": lista pública de herramientas pedidas con votos, leída de GitHub Discussions en build (token solo en GitHub Actions) y reconstruida una vez por día con un workflow programado. Botón para proponer una nueva.
- Comentarios por herramienta con giscus, cargado en diferido al acercarse al final de la página.
- Perfiles de impresoras y materiales como JSON en el repo: aportes por pull request, con plantilla, esquema y validación automática en GitHub Actions.
- Botón "Report a problem / Improve this page" que abre un issue precargado.
- CONTRIBUTING.md claro y página de créditos generada desde los contribuidores del repo.

FASE 4 — MONETIZACIÓN (preparada, no intrusiva)
- Componente de anuncio con tamaño fijo reservado. Con el interruptor apagado no renderiza nada; encendido, reserva su espacio para no mover el layout. Máximo 3 por página, nunca dentro ni encima de la herramienta.
- ads.txt, y páginas About, Contact, Privacy Policy y Terms. Consentimiento con la CMP gratuita de Google, activado junto con los anuncios.
- Enlaces de afiliado (Amazon Associates, Bambu Lab) solo donde ayuden al usuario, con rel="sponsored nofollow", ID en configuración y aviso de afiliación visible.

FASE 5 — VERIFICACIÓN Y PUBLICACIÓN
- Todos los tests en verde. Playwright recorre cada herramienta en móvil y escritorio: revisá las capturas vos antes de mostrar nada.
- Para cada STL: test que confirme malla manifold, volumen > 0 y caja envolvente igual a las medidas pedidas, en varios juegos de parámetros incluyendo extremos.
- Deploy. Verificá en producción: cada URL responde 200, hreflang y canonical correctos, sitemap accesible, datos estructurados válidos.
- Enviá el sitemap a Search Console y Bing.

FASE 6 — LANZAMIENTO (vos redactás, Tomás publica)
Dejá en /launch borradores listos, cada uno adaptado a las reglas del lugar y aportando valor antes que promoción:
- Fichas para Printables y MakerWorld del cupón de tolerancias y de una caja de ejemplo, con enlace al generador.
- Posts para r/3Dprinting y subreddits afines, Show HN y Product Hunt.
- Lista de 15 sitios, canales y newsletters de impresión 3D a quienes ofrecerles el widget, con mensaje modelo.

QUÉ NECESITO DE TOMÁS (pedilo junto, una sola vez, con pasos exactos)
- Elegir y comprar el dominio (recomendá Cloudflare Registrar, a precio de costo).
- Iniciar sesión en GitHub y Cloudflare cuando haga falta. Nunca le pidas contraseñas ni tokens por chat.
- Imprimir el cupón de tolerancias y una caja, y sacarles 4 o 5 fotos para las páginas.
- Publicar los borradores de lanzamiento desde sus cuentas.
- Más adelante, con el sitio publicado y con tráfico: alta en AdSense y Amazon Associates.

ENTREGA FINAL (corta)
- URL del sitio funcionando.
- Tabla: herramienta, búsqueda objetivo, puntaje Lighthouse, qué supera de la competencia.
- Lo que no pudiste verificar o quedó pendiente, sin maquillarlo.
- Lista de pasos pendientes de Tomás.
- ROADMAP.md con las próximas 10 herramientas ordenadas por potencial de tráfico (una por semana), y CLAUDE.md con las reglas de este prompt para que futuras sesiones sigan el mismo estándar.
