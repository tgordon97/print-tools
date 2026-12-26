# ExtrudeKit

Free, accurate tools for FDM 3D printing. Everything runs in the browser: no backend, no accounts. English at the root, Spanish under `/es/`.

## Tools

- **3D Print Cost Calculator** — filament, electricity, printer wear, labor, failed prints, markup, tax, quantity, printable quote.
- **Filament Calculator** — weight, length, cost and what is left on a spool.
- **Volumetric Flow Calculator** — maximum speed for your hotend.
- **E-steps Calculator** — Marlin E-steps and Klipper rotation distance.
- **Tolerance Test Generator** and **Parametric Box Generator** — STL files made in the browser.

## Seller Studio

Personalized products (name keychains, signs and lamps) from one name or from a list of orders: color 3MF plates and an assembly list. The geometry runs in a Web Worker (`src/studio/`). One product is one file in `src/studio/products/`.

`SAMPLES=1 npx vitest run tests/studio/samples.test.ts` writes 3MF files and `node scripts/slice.mjs` slices them with OrcaSlicer, a development tool that is not part of the site.

## Guides

Eight guides in English and Spanish live in `src/content/guides/`. `tests/guides.test.ts` checks their links, length and worked numbers against the calculators.

## Develop

```
npm install
npm run dev        # local site
npm test           # formula unit tests (Vitest)
npm run build      # static build into dist/
npm run test:e2e   # browser tests on desktop and mobile (run the build first)
```

The site name, domain and every account ID live in `src/config/site.ts`.

## Contributing

Found a wrong result or want a new tool? Open an issue. Every formula must come with a unit test whose expected values were worked out by hand.

MIT license, except Seller Studio (`src/studio/` and `src/components/studio/`, see `src/studio/LICENSE.txt`) and the models and renders in `public/models/`, which have their own terms (see `public/models/LICENSE.txt`).
