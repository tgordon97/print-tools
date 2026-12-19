# Show HN

**Title:** Show HN: ExtrudeKit – 3D printing calculators and STL generators that run in the browser

**URL:** https://extrudekit.com/

**First comment (post it yourself right after submitting):**

I print functional parts and got tired of two things: calculators buried under ads that hide the formula, and opening CAD to redraw the same test piece.

ExtrudeKit is five tools so far: print cost, filament weight/length, volumetric flow and max speed, a tolerance test generator and a parametric box with a fitted lid.

How it is built:

- Static site (Astro), small Preact islands for the tools. No backend, no accounts, no database. Inputs live in the URL so a calculation can be shared as a link.
- The STL generators use Manifold compiled to WebAssembly for the booleans, and every generated mesh is checked in tests to be a closed manifold with the expected volume.
- The 3D preview (three.js) and the WASM only load when the preview scrolls into view, which took the mobile Lighthouse score from the 70s to the high 90s.
- Every formula is on the page and has unit tests with hand-computed cases.

It is MIT licensed: https://github.com/tgordon97/print-tools

What I would like feedback on: numbers that do not match your slicer, and which tool you would want next.

**Notes for posting**

- Do not ask anyone to upvote.
- Be around for the first two hours to answer.
- If someone finds a wrong result, fix it and reply with the commit.
