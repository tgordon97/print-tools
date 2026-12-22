---
title: "PLA vs PETG vs TPU vs ABS: Which Filament to Use"
description: "PLA, PETG, TPU or ABS? Compare print settings, heat, toughness, warping and cost per part, and choose with a simple decision path and real numbers."
h1: "PLA vs PETG vs TPU vs ABS: when to use each"
lede: "Four materials cover almost everything a home printer makes. The right one depends on what the part will go through, not on which is best on paper. This guide compares them and gives you a quick way to decide."
blurb: "Settings, strengths and weak points of the four common filaments, with a quick way to choose."
published: "2026-12-22"
updated: "2026-12-22"
faqs:
  - q: "Is PETG stronger than PLA?"
    a: "It depends on what you mean by strong. PLA is stiffer and resists bending, but it is brittle and snaps. PETG bends before it breaks and its layers bond well, so it survives knocks and repeated flexing better."
  - q: "Can PLA be used outdoors?"
    a: "It is a poor choice. PLA has low resistance to UV and starts to soften and deform above about 60 °C, a temperature a dark part in the sun or inside a parked car can approach. Use PETG for most outdoor parts."
  - q: "Do I need an enclosure for ABS?"
    a: "In practice yes. ABS shrinks as it cools, and a draft makes the outer layers cool first, which lifts corners and splits walls. It also gives off fumes that include styrene, so ventilation matters as much as the enclosure."
  - q: "Can I print TPU on a printer with a Bowden tube?"
    a: "Harder grades often work if you go slowly. The softer the filament, the more it compresses and buckles in a long tube, so a direct drive extruder makes life much easier."
  - q: "Which filament is best for beginners?"
    a: "PLA. It is inexpensive, warps very little and shows good detail. Learn the printer with it, then move to PETG when a part needs more toughness or heat resistance."
sources:
  - name: "Prusa Knowledge Base: PLA"
    url: "https://help.prusa3d.com/article/pla_2062"
  - name: "Prusa Knowledge Base: PETG"
    url: "https://help.prusa3d.com/article/petg_2059"
  - name: "Prusa Knowledge Base: Flexible materials"
    url: "https://help.prusa3d.com/article/flexible-materials_2057"
  - name: "Prusa Knowledge Base: ABS"
    url: "https://help.prusa3d.com/article/abs_2058"
---

Choosing a filament by asking which one is strongest leads nowhere, because each of these four wins at something different. PLA is rigid, PETG is tough, TPU bends and comes back, ABS takes heat. A better question is what will try to break the part: a steady load, a knock, heat, sunlight or constant flexing.

## The short answer

- **PLA** for models, prototypes, jigs, organizers and anything that lives indoors and stays cool.
- **PETG** for functional parts: brackets, clips, containers, things that go outside or near water.
- **TPU** for anything that must flex, grip or absorb a knock: feet, gaskets, bumpers, phone cases.
- **ABS** for parts that get hot or that you want to smooth or glue with acetone, if you have an enclosure and ventilation.

If two of them would do, print the easier one. The order from easiest to hardest is PLA, PETG, ABS and TPU, with the last two swapping places depending on whether you have an enclosure or a direct drive extruder.

## Comparison table

The temperatures come from the Prusa knowledge base pages listed at the end and are starting points. The range printed on your spool always wins.

| | PLA | PETG | TPU | ABS |
|---|---|---|---|---|
| Nozzle | 210–215 °C | 230–240 °C | 230–245 °C | 255 °C |
| Bed | 60 °C | 85–90 °C | 60–75 °C | 80–110 °C |
| Enclosure | no | no | no | yes |
| Warping | low | low | low | high |
| Stringing | low | noticeable | noticeable | low |
| Behaviour under load | stiff, brittle | tough, bends first | flexible | tough |
| Heat | softens above about 60 °C | most uses below 80 °C | see the data sheet | good |
| Sunlight | poor | suitable for most exterior use | see the data sheet | poor |
| Density | 1.24 g/cm³ | 1.27 g/cm³ | 1.21 g/cm³ | 1.04 g/cm³ |

Two cells say "see the data sheet" on purpose. TPU is a family of materials sold in many hardnesses, and one figure would be wrong for most of them.

## PLA: the default

PLA prints cleanly, holds fine detail and barely warps, so it suits large flat parts and first projects. It does not even need a heated bed, though a warm one helps.

Its two limits are clear. It is brittle: a thin PLA clip works a few times and then snaps without warning. And it gives in to heat, softening and deforming above about 60 °C. A phone holder on a dashboard, a part near a radiator or a bracket under constant load in a warm room will slowly change shape.

**Choose it when** the part is decorative, has to be rigid, or is a prototype you will print three times before the final version.

## PETG: the everyday functional material

PETG gives up some stiffness and gains toughness. Its layers bond well, it resists water and humidity, and it copes with most outdoor use below 80 °C. When a PLA part broke and you do not know what to try next, PETG is usually the answer.

It asks for a little more care:

- It strings more than PLA, so dry the filament and tune retraction.
- Bridges and overhangs sag more, and supports are hard to remove. Design around them when you can.
- It bonds strongly to smooth surfaces. Prusa warns against printing it on a smooth PEI sheet without a separator, because it can stick too well; a textured sheet or a layer of glue stick avoids damage.

**Choose it when** the part does a job: holds, clamps, hangs, contains or lives outside.

## TPU: when it has to flex

TPU has good layer adhesion and low shrinkage, and it survives abuse that would crack the others. The price is speed. Prusa suggests about 20 mm/s, with a maximum of 30 to 40 mm/s.

You can see what that means with the numbers of a normal line, 0.45 mm wide and 0.2 mm high:

```
flow at 20 mm/s = 0.45 × 0.2 × 20 = 1.8 mm³/s
flow at 30 mm/s = 0.45 × 0.2 × 30 = 2.7 mm³/s
```

A part with 50 cm³ of plastic needs at least 7.7 hours at the first speed and 5.1 hours at the second, before counting travel moves. Use the [flow calculator](/volumetric-flow-calculator/) to check what your line and speed ask for.

TPU also absorbs moisture easily, and wet TPU bubbles and strings. Keep it in a sealed box with desiccant, and expect poor bridges and stubborn supports.

**Choose it when** the part must bend, grip, seal or cushion. How flexible it feels depends as much on wall count and infill as on the hardness on the label.

## ABS: heat and finishing

ABS is tough, handles heat well and is easy to sand, drill and glue. Acetone smooths its surface, something none of the other three allow.

The problem is shrinkage, about 1 to 2%. On a part 150 mm long that is 1.5 to 3 mm of movement trying to happen while the bed holds the bottom still. Corners lift and tall walls split between layers. An enclosure keeps the air around the part warm and even, and it is the difference between ABS that works and ABS that does not. Ventilate the room as well, because the fumes contain styrene. ABS also ages badly in the sun; ASA is the related material made for that.

**Choose it when** the part gets hot, or needs an acetone finish, and you have the enclosure for it.

## What each one costs per part

Price per kilogram is only half of the comparison, because spools are sold by weight and parts are made by volume. A lighter plastic goes further:

| Material | Weight of a 50 cm³ part | Length of a 1 kg spool (1.75 mm) |
|---|---|---|
| PLA | 62.0 g | 335 m |
| PETG | 63.5 g | 327 m |
| TPU | 60.5 g | 344 m |
| ABS | 52.0 g | 400 m |

At the same price per kilogram, an ABS part costs 16% less in material than the same part in PLA. The [filament calculator](/filament-calculator/) does this for any weight, length and price.

## A quick decision path

1. Does it have to bend and recover? **TPU.**
2. Will it get hotter than 80 °C, or need acetone smoothing? **ABS**, with an enclosure.
3. Will it be outdoors, get wet, take knocks or go above about 60 °C? **PETG.**
4. None of the above? **PLA.**

## Common mistakes

- **Changing material to fix a design problem.** A clip that breaks at a sharp inner corner will break in any material. Add a radius first.
- **Reusing the PLA profile.** Temperature, flow, retraction and clearances all move with the material. Follow the [calibration guide](/guides/3d-printer-calibration/) for each new one.
- **Ignoring layer direction.** Every printed part is weakest between layers. Turning the part 90° can matter more than switching filament.
- **Blaming the brand before drying the spool.** Moisture imitates many other faults, mostly in PETG and TPU.
