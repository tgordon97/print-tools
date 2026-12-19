# PrintTools (provisional name)

Free, accurate tools for FDM 3D printing. Everything runs in the browser: no backend, no accounts, no tracking cookies. English at the root, Spanish under `/es/`.

## Tools

- **3D Print Cost Calculator** — filament, electricity, printer wear, labor, failed prints, markup, tax, quantity, printable quote.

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

MIT license.
