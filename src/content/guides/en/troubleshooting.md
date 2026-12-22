---
title: "Common 3D Printing Problems and How to Fix Them"
description: "Fix warping, stringing, layer separation, under-extrusion and bad first layers: how to tell them apart, what to try first and the numbers behind each fix."
h1: "Common 3D printing problems and how to fix them"
lede: "Most failed prints come from a short list of causes. This guide helps you recognise each one, tells you what to try first, and explains why it works, so the next failure takes minutes instead of a weekend."
blurb: "Warping, stringing, layers that split, weak extrusion and bad first layers: causes and fixes in order."
published: "2026-12-22"
updated: "2026-12-22"
faqs:
  - q: "Why does my print come off the bed halfway through?"
    a: "Either the first layer never held well or the part is warping and lifting itself off. Clean the bed, check the first-layer height and add a brim. If the corners curl before it comes loose, treat it as warping."
  - q: "How do I know if my filament is wet?"
    a: "Listen and look. Wet filament hisses or pops at the nozzle, leaves small bubbles or a rough surface, and strings more than it did when new. Dry it following the temperature on the spool and print the same model again."
  - q: "What should I check first when a print fails?"
    a: "The first layer, then whether the bed is clean, then whether the filament is dry. Those three explain a large share of failures and none of them requires changing a setting."
  - q: "Why did a profile that worked for months stop working?"
    a: "Something physical changed. Look for a worn nozzle, a damp spool, a loose belt or grub screw, dust on the drive gear or a different room temperature before touching the profile."
  - q: "Can I save a print that is failing?"
    a: "Sometimes. If a corner is lifting slightly, reduce drafts and let it finish if the part allows it. If the extruder is clicking, pause and clear the cause. If the part has come loose, stop, because it can wrap around the nozzle."
sources:
  - name: "Prusa Knowledge Base: ABS"
    url: "https://help.prusa3d.com/article/abs_2058"
  - name: "Prusa Knowledge Base: PETG"
    url: "https://help.prusa3d.com/article/petg_2059"
---

When a print goes wrong, the temptation is to change five settings at once. If the next one comes out right, you have learned nothing, and if it comes out worse, you have five suspects. Fixing prints is detective work: name the symptom, pick the most likely cause, change one thing and look again.

## Start here: find your symptom

| What you see | Most likely cause | Go to |
|---|---|---|
| Corners lift from the bed | shrinkage while cooling | Warping |
| Fine hairs between parts | wet filament or too much heat | Stringing |
| The part splits along a layer | too cold, or too much fan | Layer separation |
| Gaps, thin walls, clicking extruder | not enough plastic reaching the nozzle | Under-extrusion |
| The part does not stick, or the base is rough | first-layer distance or a dirty bed | First layer |
| A layer is displaced to one side | belts, pulleys or a collision | Layer shift |
| The base is wider than the rest | first layer squashed or too hot | Elephant foot |

Before you touch any setting, do three free checks: wipe the bed with isopropyl alcohol, make sure the nozzle has no plastic stuck to it, and ask yourself how long that spool has been out of its bag.

## Warping

Plastic shrinks as it cools. The upper layers pull inwards while the bed holds the lower ones, and the corners, where the pull adds up, come loose first.

The size of the part matters more than anything. ABS shrinks about 1 to 2%, so a 120 mm part wants to shorten by 1.2 to 2.4 mm. A 20 mm part of the same material wants only 0.2 to 0.4 mm, and it usually stays put.

**Try in this order:**

1. Clean the bed and set its temperature within the range for the material.
2. Block drafts. A window or an air conditioner is enough to lift a corner.
3. Add a brim of 5 to 10 mm. It gives each corner more surface to hold on to.
4. Use an enclosure for ABS and similar materials.
5. Change the part: round the corners of the base, and avoid large solid blocks in favour of walls and infill.

If a part keeps lifting whatever you do, consider the material. PLA and PETG warp very little, and the [material comparison](/guides/pla-vs-petg-vs-tpu-vs-abs/) helps you decide whether you really need ABS.

## Stringing

The nozzle drips while it travels from one point to another and leaves a thread behind. PETG and TPU do it more than PLA.

**Try in this order:**

1. Dry the filament. It is the most common cause and the least suspected one.
2. Lower the nozzle temperature by 5 °C, and by another 5 °C if it helps, staying within the range on the spool.
3. Tune retraction with a tower, as described in the [calibration guide](/guides/3d-printer-calibration/). Look for the shortest distance that prints clean.
4. Turn on the option that avoids crossing outer walls, so that the threads stay inside the part.

A few fine hairs are not a failure. A quick pass with a heat gun or a lighter kept at a distance removes them.

## Layer separation

The part looks fine but opens like a deck of cards when you load it. The new layer did not melt the previous one enough to join it.

**Try in this order:**

1. Raise the nozzle temperature by 5 to 10 °C.
2. Reduce the fan. ABS prefers very little or none, and PETG less than PLA.
3. Check the layer height. Above 80% of the nozzle diameter, 0.32 mm for a 0.4 mm nozzle, the line is hardly pressed against the one below.
4. Slow down, in case the hotend cannot heat the plastic in time.
5. Turn the part so that the load does not pull the layers apart. No setting makes a print as strong between layers as it is along them.

If tall ABS walls split on their own while printing, that is warping happening higher up. An enclosure fixes it.

## Under-extrusion

Thin walls, gaps between lines, a rough top surface or an extruder that clicks all say the same thing: less plastic is coming out than the slicer asked for.

First find out whether it happens **always or only when printing fast**. If it is only at speed, the hotend has reached its limit.

**Example:** a profile with a 0.45 mm line, 0.28 mm layers and 150 mm/s.

```
flow needed = 0.45 × 0.28 × 150 = 18.9 mm³/s
```

If that hotend manages 12 mm³/s, the maximum speed with those lines is 12 ÷ (0.45 × 0.28) = 95 mm/s. No other setting will solve it. Check your own numbers in the [flow calculator](/volumetric-flow-calculator/).

If it happens at any speed, look in this order:

1. A partly clogged nozzle. Clean it with a cold pull or replace it; nozzles are consumables.
2. Dust in the drive gear, or the wrong tension on the lever.
3. A spool that is tangled or hard to turn.
4. A wrong value in the machine. Test it with the [E-steps calculator](/e-steps-calculator/).
5. A flow ratio that was set for a different filament.

## First layer

Almost everything that fails at hour three was decided in the first five minutes. Look at the lines:

- **Round, separate lines that peel off:** the nozzle is too far away. Lower it in steps of 0.02 mm.
- **Transparent, rough or torn lines:** too close. Raise it by the same amount.
- **Flat lines, joined to each other, with a smooth surface:** correct.
- **Good in one corner and bad in another:** the bed is not level, or its mesh is out of date.

If the height is right and it still does not stick, the bed is greasy. Wash it with hot water and dish soap, dry it and avoid touching the surface.

The opposite also happens. PETG can stick so strongly to a smooth PEI sheet that it damages it. Prusa recommends a textured or satin sheet, or glue stick as a separator.

## Layer shift

From one height upwards, the whole print is displaced. The printer lost its position and does not know it.

1. Check that belts are tight and that the grub screws on the motor pulleys are tight too.
2. Move the axes by hand with the printer off. They should run smoothly along their whole length.
3. Look for a collision: a curled overhang that the nozzle hit. If the shift always happens at the same height of the same model, this is the cause.
4. Lower acceleration if it only happens on fast prints.

## Elephant foot

The first millimetre is wider than the rest because the weight of the part and a hot bed squash it. It matters when the part has to fit somewhere.

Raise the nozzle slightly on the first layer, lower the bed by 5 °C, or use the elephant foot compensation in your slicer. When you design the part yourself, a chamfer of 0.4 to 0.5 mm on the bottom edge solves it for good, and it helps every fit described in the [tolerances guide](/guides/3d-print-tolerances/).

## Keep a log

Write down the date, the model, the material, what failed and what fixed it. One line per failure is enough. After a few months it does two things for you: it shows the pattern, such as one spool or one corner of the bed, and it gives you the real failure rate, which you need to work out [what a print really costs](/guides/3d-print-cost/).

## Common mistakes

- **Copying a stranger's fix without the same symptom.** "Raise the temperature" cures separation and worsens stringing.
- **Skipping the simple causes.** Cleaning the bed takes a minute. Rewriting a profile takes an evening.
- **Testing on the big part.** Reproduce the failure on something small. A 20 minute test teaches as much as a 9 hour one.
- **Leaving a bad print running.** If the first layer is wrong, cancel. It will not improve on its own.
