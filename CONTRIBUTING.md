# Contributing

Thanks for helping. This site is a set of free 3D-printing tools that run entirely in the browser.

## Ways to help

- **Report a wrong number or a broken page.** Every tool page has a "Report a problem" link that opens a prefilled issue. Say what you typed, what you got and what you expected.
- **Suggest a tool.** Open a discussion in the *Ideas* category. Describe the problem you want solved, not only the tool.
- **Add or correct a material.** Edit `src/data/materials.json`: id, name, density in g/cm³ and where the number comes from (the maker's data sheet is best). Tests check the file on every pull request.
- **Fix or add something.** Pull requests are welcome; see below.

## Running it

```
npm install
npm run dev        # local site
npx vitest run     # formula and mesh tests
npx astro build && npx playwright test   # browser tests against the built site
```

## Rules that keep the tools trustworthy

1. **Every formula has a unit test with a case worked out by hand.** Put the arithmetic in a comment next to the expected value.
2. **STL generators must output closed meshes.** Tests check that the result is manifold, sits on the bed, and has the requested bounding box and volume.
3. **No invented data.** Defaults and material properties need a source, and the user can always edit them.
4. **Everything runs client-side.** No backend, no accounts, no trackers, no secrets in the code.
5. **English and Spanish together.** A tool ships with both pages. Spanish is neutral (tú, no regional words).
6. **No filler pages.** A page exists only if it does something useful.

## Where things live

- `src/lib/` — pure calculation and geometry code (no DOM). Tests in `tests/`.
- `src/components/` — the interactive parts (Preact islands).
- `src/pages/` — one page per tool and language, with the explanation and FAQ.
- `src/i18n/` — tool registry and interface text.
- `src/data/` — data files anyone can correct (materials), plus the planned-tools list.
- `src/config/site.ts` — site name, address and IDs, in one place.
- `e2e/` — browser tests.

By contributing you agree that your work is released under the MIT license of this repository.
