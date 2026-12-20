# Roadmap

Live now: cost calculator, filament calculator, volumetric flow and max speed calculator, E-steps and rotation distance calculator, tolerance test generator, parametric box generator.

## Next tools

Ordered by expected usefulness. Each one ships in English and Spanish, with tested formulas.

1. **Print time and electricity cost** — energy used by a print from printer power and time, with a per-country kWh price the user can edit.
2. **Spool remaining by weight** — weigh the spool, pick the empty-spool weight, get metres left and whether a job fits. Community-maintained list of empty spool weights.
3. **Flow rate (extrusion multiplier) calibration** — from a measured wall thickness to the corrected multiplier.
4. **Shrinkage compensation** — scale factors per axis from a measured test part.
5. **Gridfinity-compatible bin generator** — parametric STL, reusing the box geometry code.
6. **Threaded insert and screw hole reference with test-plate generator** — hole sizes for heat-set inserts and self-tapping screws, plus a printable test plate.
7. **Batch pricing** — cost and price per part when several parts share a build plate, including setup time spread over the batch.
8. **Belt and lead-screw steps per mm** — steps/mm and rotation distance from pulley teeth, belt pitch, lead and microstepping.
9. **Resin print cost calculator** — resin volume, FEP and LCD wear, IPA and gloves, for MSLA printers.

## Site

- Material profiles: done (src/data/materials.json, checked on every pull request). Printer profiles and a list of empty-spool weights wait for data with a source.
- Suggestions page: live at /suggest-a-tool/, with the most voted ideas refreshed daily from GitHub Discussions.
- Page comments (giscus): needs the giscus GitHub app installed on the repository by the owner.
