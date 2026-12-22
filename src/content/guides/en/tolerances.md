---
title: "3D Print Tolerances: Clearances for Parts That Fit"
description: "Design 3D printed parts that fit together: how to measure your printer's clearance, press, sliding and loose fits, holes, lids and snap-fits, with examples."
h1: "3D print tolerances: how to design parts that fit together"
lede: "Two parts drawn at the same size never fit. How much room they need depends on your printer, so measure it once and use that number in every design. Here is how to do both."
blurb: "Measure your printer's clearance once, then use it for shafts, lids, joints and snap-fits."
published: "2026-12-22"
updated: "2026-12-22"
faqs:
  - q: "What clearance should I use for 3D printed parts?"
    a: "The one your own test gives you. If you need a first guess before testing, try 0.2 mm on the diameter for a snug fit and 0.4 mm for an easy one, print a small sample and adjust. Printers, materials and profiles differ too much for a universal figure."
  - q: "What is the difference between tolerance and clearance?"
    a: "Clearance is the gap you design between two parts. Tolerance is how much each printed part may differ from the drawing. Clearance has to be larger than the combined tolerance of both parts, or some pairs will not go together."
  - q: "Why are my printed holes too small?"
    a: "The slicer turns the circle into straight segments, the plastic is pulled inwards on tight curves, and it shrinks as it cools. Small holes suffer most because the error is a bigger share of the diameter."
  - q: "Should I use horizontal expansion or hole compensation in the slicer?"
    a: "It works, but pick one place to correct. If the clearance is in the model, leave compensation at zero. Using both makes the fit loose, and anyone else who prints your file gets a different result."
  - q: "How do I fit a printed part to a metal shaft or bearing?"
    a: "Measure the real object with a caliper instead of trusting its nominal size, then add the clearance of the fit you want. Only the hole is printed, so only one part brings printing error."
---

A 10 mm shaft does not go into a 10 mm hole, not even in a machine shop. In a 3D printer it is harder still: the line of plastic is wider than the error you want to control, the material shrinks, and circles are made of straight segments. The solution is not a better printer but a known gap, applied on purpose.

## Clearance, tolerance and the number on the drawing

Three words get mixed up:

- **Nominal size** is what you draw: a 10 mm shaft.
- **Tolerance** is how far the printed part may be from that: 10 ± 0.1 mm.
- **Clearance** is the gap you leave so that the parts fit in spite of it: a 10.3 mm hole.

Clearance can be given on the diameter or per side, and confusing the two doubles or halves the gap. In this guide, and in the tools on this site, a round fit is given **on the diameter** and a flat one **per side**:

```
clearance on the diameter = hole diameter − shaft diameter
gap per side              = clearance on the diameter ÷ 2
```

## Measure your printer once

General advice such as "leave 0.2 mm" is an average of other people's machines. Fifteen minutes give you your own figure:

1. Open the [tolerance test generator](/tolerance-test-generator/) and set a pin close to the sizes you use. The default is 8 mm.
2. Print the plate and the pin with your normal profile and material. Let them cool completely.
3. Try the pin in every hole by hand, from the largest to the smallest.
4. Write down three numbers: where it enters with firm pressure, where it slides without play, and where it drops in freely.

**Example of a result** for one printer with PETG. Yours will be different:

| Fit | Engraved clearance | What it is for |
|---|---|---|
| Press | 0.15 mm | parts that go together once and stay |
| Sliding | 0.25 mm | lids, drawers, hinges |
| Loose | 0.35 mm | parts assembled often or with cold hands |

Keep that table next to your slicer profile. It is valid for that material and that profile only.

## Applying it: shafts and holes

Choose which part to change and leave the other at its nominal size. As a rule, change the hole, because shafts are often bought: a bolt, a tube, a bearing.

**Example:** a 12 mm printed shaft that has to turn inside a printed hole. With the sliding fit in the table, the hole is 12 + 0.25 = **12.25 mm**.

If the shaft is a metal rod, measure it. A "12 mm" rod that reads 11.96 mm needs a hole of 11.96 + 0.25 = 12.21 mm.

## Flat faces: lids, drawers and boxes

A lid has two sides, and each one takes half of the clearance. With the same sliding fit, that is 0.25 ÷ 2 = 0.125 mm per side.

**Example:** the opening of a box measures 80 × 50 mm. The lip of the lid should measure:

```
length = 80 − 2 × 0.125 = 79.75 mm
width  = 50 − 2 × 0.125 = 49.75 mm
```

Long faces are less forgiving than round pins. A wall 150 mm long can bow slightly, so add a little to the gap for large lids. The [box generator](/parametric-box-generator/) asks for the clearance per side and applies it for you.

## Why holes come out small

One of the causes can be calculated. Many programs export circles as polygons whose corners lie on the circle, so the flat sides cut inside it. The distance across the flats is what the shaft meets:

```
size across flats = diameter × cos(180° ÷ number of segments)
```

| Segments in an 8 mm hole | Real size across flats | Lost |
|---|---|---|
| 16 | 7.85 mm | 0.15 mm |
| 32 | 7.96 mm | 0.04 mm |
| 64 | 7.99 mm | 0.01 mm |

With 16 segments you lose as much as a whole press fit before the printer even starts. Export with a finer resolution and this cause disappears, leaving only the ones that belong to the printer.

## Orientation changes the fit

A hole printed standing up, with its axis vertical, is drawn as a ring on each layer and comes out round. The same hole lying down is built as a stack of steps, its top sags, and its height ends up smaller than its width. If a horizontal hole has to be accurate:

- turn the part so that the hole is vertical, if strength allows;
- use a teardrop shape, which needs no support, as described in [designing parts without supports](/guides/design-without-supports/);
- or print it slightly undersized and finish it with a drill bit.

The first layer causes trouble too. It gets squashed against the bed and spreads outwards, an effect called elephant foot. A chamfer of 0.4 to 0.5 mm on every edge that touches the bed takes it out of the fit.

## When several parts add up

Errors accumulate. Five printed spacers in a row, each up to 0.1 mm too thick, can be 0.5 mm longer than the drawing. If they go between two fixed points, one clearance of 0.2 mm will not save you. Either leave the gap for the worst case, or make one of the parts adjustable, with a slot instead of a hole.

The same thing happens with two pins and two holes. If the distance between the pins is off by 0.2 mm, neither goes in, however good each hole is. Make one hole round, to locate the part, and the other a slot, to forgive.

## Snap-fits: let the plastic bend

A clip is a small beam that bends while it goes in and springs back. What breaks it is strain, which for a straight clip of constant thickness is approximately:

```
strain = 1.5 × thickness × deflection ÷ length²
```

**Example:** a clip 2 mm thick that has to move 1 mm.

| Length | Strain |
|---|---|
| 10 mm | 3.0% |
| 15 mm | 1.3% |
| 20 mm | 0.75% |

Doubling the length divides the strain by four, so when a clip breaks, make it longer before making it thicker. Compare the result with the strain at yield in your filament's data sheet and stay well below it. Print the clip lying flat, so that the layers run along the beam and not across it, and put a radius at its root. PETG forgives far more than PLA here, as the [material comparison](/guides/pla-vs-petg-vs-tpu-vs-abs/) explains.

## Common mistakes

- **Applying the clearance twice.** Making the hole bigger and the shaft smaller doubles the gap. Pick one.
- **Testing with one material and printing with another.** ABS shrinks 1 to 2%, enough to turn a sliding fit into a stuck one.
- **Scaling the whole part to loosen it.** A 1% increase adds 0.1 mm to a 10 mm hole and 1 mm to a 100 mm one. Change the clearance, not the scale.
- **Forcing a warm part.** Plastic straight off the bed is larger and softer. Wait until it is at room temperature before judging the fit.
