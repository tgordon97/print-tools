# Roadmap

Live now: cost calculator, filament calculator, volumetric flow and max speed calculator, tolerance test generator, parametric box generator.

## Next ten tools

Ordered by expected usefulness. Each one ships in English and Spanish, with tested formulas.

1. **Print time and electricity cost** — energy used by a print from printer power and time, with a per-country kWh price the user can edit.
2. **Spool remaining by weight** — weigh the spool, pick the empty-spool weight, get metres left and whether a job fits. Community-maintained list of empty spool weights.
3. **Extruder E-steps / rotation distance calibration** — from a measured extrusion to the corrected value, for Marlin and Klipper.
4. **Flow rate (extrusion multiplier) calibration** — from a measured wall thickness to the corrected multiplier.
5. **Shrinkage compensation** — scale factors per axis from a measured test part.
6. **Gridfinity-compatible bin generator** — parametric STL, reusing the box geometry code.
7. **Threaded insert and screw hole reference with test-plate generator** — hole sizes for heat-set inserts and self-tapping screws, plus a printable test plate.
8. **Batch pricing** — cost and price per part when several parts share a build plate, including setup time spread over the batch.
9. **Belt and lead-screw steps per mm** — steps/mm and rotation distance from pulley teeth, belt pitch, lead and microstepping.
10. **Resin print cost calculator** — resin volume, FEP and LCD wear, IPA and gloves, for MSLA printers.

## Site

- Printer and material profiles as JSON files with a schema, validated on pull requests.
- Suggestions page: live at /suggest-a-tool/; still to do, list the most voted ideas from GitHub Discussions automatically.
