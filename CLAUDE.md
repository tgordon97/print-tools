# Reglas del proyecto

Sitio de herramientas gratis para impresión 3D FDM. Inglés en la raíz, español en `/es/`. Objetivo: tráfico orgánico, monetizado con AdSense y afiliación. El encargo completo está en `PROMPT.md`; el estado, en `PROGRESS.md` (leelo primero y actualizalo al terminar).

## Innegociables

1. Presupuesto USD 0. Nada de servicios, APIs ni planes pagos. El único gasto es el dominio, que compra Tomás.
2. Sin contenido de relleno ni páginas casi iguales. Cada página resuelve algo real.
3. Todo corre en el navegador: sin backend, base de datos, login ni secretos en el cliente.
4. Cada fórmula lleva test unitario con valores calculados a mano. Cada generador de STL se testea: malla manifold, volumen > 0 y caja envolvente igual a lo pedido.
5. No inventar datos. Los valores iniciales son ejemplos editables y se presentan como tales; cualquier dato técnico lleva fuente.
6. El email personal de Tomás no va en el repo: git usa su dirección noreply de GitHub.
7. Frenar solo para: crear el repo público, el primer deploy, logins o pagos, y elegir el dominio.

## Convenciones

- Nombre, dominio e IDs de cuentas: solo en `src/config/site.ts`.
- Lógica pura en `src/lib/` (sin DOM), interfaz en `src/components/`, textos de interfaz en `src/i18n/`.
- Herramienta nueva: registrarla en `TOOLS` (`src/i18n/index.ts`), página EN y ES con `ToolPage.astro`, página embebible con `EmbedPage.astro`, tests en `tests/` y `e2e/`.
- Guía nueva: registrarla en `src/data/guides.ts`, texto en `src/content/guides/{en,es}/`, dibujo `guide-<id>` en `Art.astro`, sus números en `tests/guides.test.ts` y luego `npm run build && npm run og`.
- Cada herramienta y guía lleva un dibujo de líneas en `src/components/Art.astro` (tablero de 160 × 80).
- Español neutro (tú, sin voseo), redactado, no traducido literal.
- Cada herramienta: resultado al tipear, estado en la URL y en localStorage con try/catch, métrico e imperial, validación con `aria-invalid`.
- Anuncios: apagados no renderizan nada; máximo 3 por página y nunca sobre la herramienta.
- Terminado significa: `npm test`, `npm run check`, `npm run build` y `npm run test:e2e` en verde, capturas de `screenshots/` revisadas y Lighthouse móvil ≥ 95 medido con la máquina sin otra carga.
