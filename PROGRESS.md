# Estado del proyecto

Última actualización: 2026-12-19

## Hecho y verificado

- Proyecto Astro 7 + Preact + Tailwind 4 + TypeScript estricto. Git local con email noreply.
- **Calculadora de costos** (`/3d-print-cost-calculator/`, `/es/calculadora-costo-impresion-3d/`):
  - Fórmulas en `src/lib/cost.ts`, 12 tests unitarios en verde.
  - Interfaz con métrico/imperial, 20 monedas (solo formato), estado en URL y localStorage, presupuesto imprimible/PDF por hoja de estilos de impresión.
  - 24 tests de navegador en verde (escritorio y móvil): cálculo, enlace compartido, recarga, unidades, impuestos, validación, sin desborde horizontal ni errores de consola.
  - Contenido experto EN y ES, FAQ, JSON-LD (WebApplication, FAQPage, BreadcrumbList), canonical y hreflang verificados por test.
  - Versión embebible (`/embed/...`, noindex) y código de inserción con enlace de crédito.
- Home EN/ES, About, Contact, Privacy, Terms en los dos idiomas, sitemap, robots.txt.
- Lighthouse móvil (local, build de producción): rendimiento 96–100, accesibilidad 100, buenas prácticas 100, SEO 100, CLS 0.

## Decisiones

- Español neutro (tú) en vez de rioplatense: el público es todo el mundo hispanohablante.
- Las fallas encarecen material, electricidad y máquina, no la mano de obra ni los extras.
- Datos del presupuesto (nombre, cliente) solo en localStorage, nunca en la URL.
- En móvil: campos primero y resumen fijo abajo.

## Pendiente

- Elegir dominio. Libres por RDAP el 2026-12-19: extrudekit.com, filabench.com, hotendkit.com, fdmbench.com, slicermath.com, fdmwise.com, nozzlegauge.com, layeroven.com. Confirmar en el registrador al comprar.
- Crear repo público en GitHub y deploy en Cloudflare Pages (requiere OK de Tomás).
- Herramientas 2 a 5: filamento, caudal volumétrico, cupón de tolerancias (STL), caja paramétrica (STL).
- Imágenes Open Graph por página, llms.txt, componente de anuncios, afiliados, CMP.
- Comunidad: Suggest a tool, giscus, perfiles JSON con validación, CONTRIBUTING, créditos.
- Sin verificar todavía: JSON-LD en el validador de Google, lector de pantalla real, impresión del presupuesto en papel.
- Borradores de lanzamiento en `/launch` y `ROADMAP.md`.
