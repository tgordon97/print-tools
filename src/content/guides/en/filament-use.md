---
title: "How Much Filament Does a 3D Print Use? Estimate It"
description: "Estimate how much filament a 3D print uses before slicing: walls, top and bottom, infill and supports, with formulas, a worked box and spool checks."
h1: "How much filament does a print use, and how to estimate it"
lede: "Your slicer gives the exact figure once the model exists. This guide explains where that figure comes from, how to estimate it before you have a model, and how to know whether the spool on the shelf is enough."
blurb: "Where the grams go, how to estimate them without a slicer, and how to check if the spool is enough."
published: "2026-12-22"
updated: "2026-12-22"
faqs:
  - q: "How many grams does an average 3D print use?"
    a: "There is no useful average, because a keychain and a helmet are both prints. As a reference, the 80 × 50 × 30 mm block in this guide uses about 41 g in PLA with three walls and 15% infill, against 149 g if it were solid."
  - q: "How many prints can I get from a 1 kg spool?"
    a: "Divide 1,000 by the total grams per print, and take off your failure rate. With 41 g per print and 5% failures, that is 1,000 × 0.95 ÷ 41, about 23 prints."
  - q: "Does more infill make a part much stronger?"
    a: "Usually less than extra walls do. Bending loads the outside of a part, where the walls are. In the example here, a fourth wall costs 3 g, while going from 15% to 30% infill costs 19 g."
  - q: "Why does the real weight differ from the slicer's estimate?"
    a: "The slicer uses the density and diameter in the filament profile. If the filament is denser, thicker or runs with a different flow ratio, the real weight changes. A few percent of difference is normal."
  - q: "How do I estimate filament for a multicolor print?"
    a: "Add the purge. Multiply the number of colour changes by the volume purged each time and by the density. On small objects with many changes, the purge can weigh more than the model."
---

"How much filament will it use?" comes up in three situations: before buying a spool, before quoting a job and before starting a long print with half a spool left. The slicer answers the last one in seconds. For the other two it helps to know how to estimate, and even with a slicer it helps to know which setting moves the number.

## Where the grams go

A print is almost never solid. The plastic is spread over five places:

1. **Walls:** the vertical shell, made of two to four lines.
2. **Top and bottom:** a few solid layers.
3. **Infill:** a sparse pattern in what is left.
4. **Supports, brim and skirt:** thrown away, but paid for.
5. **Purge:** what comes out at the start and on every colour change.

In small and medium parts, the first two together often weigh more than the infill. That is why changing the infill disappoints so many people who want to save plastic.

## From volume to grams

Weight is volume times density, and length is weight divided by what one metre weighs:

```
grams  = volume in cm³ × density
metres = grams ÷ grams per metre
```

| Material | Density | Grams per metre (1.75 mm) |
|---|---|---|
| PLA | 1.24 g/cm³ | 2.98 |
| PETG | 1.27 g/cm³ | 3.05 |
| TPU | 1.21 g/cm³ | 2.91 |
| ABS | 1.04 g/cm³ | 2.50 |

These are typical values; the exact density is on the maker's data sheet. The [filament calculator](/filament-calculator/) makes the conversion in both directions, for other materials and diameters too.

## Estimating without a slicer

For box-like parts, a pencil is enough. **Example:** a block of 80 × 50 × 30 mm in PLA with three walls of 0.45 mm, five solid layers of 0.2 mm above and below, and 15% infill.

**Shell thickness.** Walls: 3 × 0.45 = 1.35 mm. Top and bottom: 5 × 0.2 = 1 mm each.

**Walls.** The outline is 80 × 50 = 4,000 mm². Inside the walls, 77.3 × 47.3 = 3,656 mm² remain. The difference, 344 mm², times 30 mm of height gives 10.3 cm³.

**Top and bottom.** 3,656 mm² × 2 mm = 7.3 cm³.

**Infill.** 3,656 mm² × 28 mm × 15% = 15.4 cm³.

| Part of the print | Volume | Weight in PLA | Share |
|---|---|---|---|
| Walls | 10.3 cm³ | 12.8 g | 31% |
| Top and bottom | 7.3 cm³ | 9.1 g | 22% |
| Infill | 15.4 cm³ | 19.0 g | 47% |
| **Total** | **33.0 cm³** | **40.9 g** | |

The same block completely solid would be 120 cm³ and 148.8 g. The print uses 27% of that. At 20 per kg, those 40.9 g are 0.82 of material, and 13.7 m of filament.

For irregular shapes, break the part into two or three boxes and cylinders, and add them up. An estimate within 20% is enough to decide on a purchase. For a quote, slice it.

## What changes the number

Starting from the same block:

| Change | Weight | Difference |
|---|---|---|
| Base case | 40.9 g | |
| A fourth wall | 44.2 g | +3.3 g |
| Infill from 15% to 30% | 59.9 g | +19.0 g |
| Everything 1.5 times larger | 117.8 g | +76.9 g |

Two lessons come out of this table. If you need strength, add walls before infill: they cost less and work where the stress is. And size rules over everything. At 1.5 times the size the volume grows 3.375 times, but the weight only 2.88 times, because the shell keeps its thickness. Even so, a "slightly bigger" version almost triples the bill.

## Do not forget what gets thrown away

**Supports** can add anything from nothing to half the weight of the part, and only the slicer can tell you. If the figure looks high, turn the part or change the shape: the guide on [designing without supports](/guides/design-without-supports/) shows how.

**Purge** decides the weight of small multicolour prints.

```
purge in grams = colour changes × purge volume in mm³ ÷ 1000 × density
```

**Example:** 200 changes with 150 mm³ each are 30 cm³, 37.2 g of PLA that end up in the bin. Printing several copies at once shares that purge, because the number of changes depends on the layers and not on the number of objects.

**Failures** count too. If 5% of your prints fail, buy 5% more.

## Is the spool on the shelf enough?

Weigh it, subtract the empty spool and compare. **Example:** the scale reads 640 g and an identical empty spool weighs 190 g, so 450 g remain, which in PLA is 151 m.

If the job needs 400 g, it fits with 50 g to spare. Leave a margin of about 5% anyway, 20 g in this case, for three reasons: the slicer's estimate is not perfect, kitchen scales are not either, and the last metres are often bent or held by the spool.

If you do not have an identical empty spool, look for the weight printed on the side or on the maker's website. Guessing can cost you more than 50 g of error, because plastic and cardboard spools weigh very different amounts. Weigh yours whenever you finish one and write it on the label of the next.

If the filament will not be enough, you have options before cancelling. Most printers have a runout sensor or a pause at a chosen layer. Plan the change at a height where a seam does not matter.

## From grams to money

Material is one line of the total. In a typical one-off part it is a quarter to a third of the real cost, with your time far ahead. Once you have the grams, take them to the [cost calculator](/3d-print-cost-calculator/) or read the guide on [what a 3D print really costs](/guides/3d-print-cost/).

## Common mistakes

- **Estimating with the solid volume.** The volume shown by your CAD program assumes a solid part. In the example it gives three and a half times too much.
- **Lowering infill to save.** Going from 15% to 10% in the block saves 6.3 g. Changing the orientation to remove supports often saves more.
- **Mixing up diameters.** A metre of 2.85 mm filament weighs 2.65 times as much as one of 1.75 mm. Check the profile before converting.
- **Ignoring density when changing material.** The same part in ABS weighs 16% less than in PLA with exactly the same volume. A lighter part does not mean that something is missing.
