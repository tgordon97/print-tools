---
title: "Design 3D Prints Without Supports: Basic DFAM Rules"
description: "Design parts that print without supports: the 45° rule with numbers, bridges, teardrop holes, chamfers, splitting parts and choosing the orientation."
h1: "How to design parts that print without supports"
lede: "Supports cost filament, hours and cleanup, and they leave the worst surface on the part. Most of them can be removed at the drawing stage with a handful of shapes. These are the basics of design for additive manufacturing, with numbers."
blurb: "The 45° rule, bridges, teardrop holes, chamfers and splitting: the shapes that make supports unnecessary."
published: "2026-12-22"
updated: "2026-12-22"
faqs:
  - q: "What is the maximum overhang angle without supports?"
    a: "45° from the vertical is the safe rule for most printers. With good cooling and thin layers many reach 55 to 60° with acceptable quality. Print an overhang test to find where your own printer starts to droop."
  - q: "How long can a bridge be without supports?"
    a: "It depends on material, cooling and speed. Short bridges of 10 to 20 mm are usually easy in PLA, and PETG and TPU sag sooner. Test the length you need before relying on it for a visible face."
  - q: "Are tree supports a good alternative?"
    a: "They use less material and touch the part in fewer places, so they are a good second option when the shape cannot change. They still take time and leave marks, so removing the need for them is better."
  - q: "Do chamfers print better than fillets?"
    a: "On edges facing the bed, yes. A 45° chamfer never exceeds the angle limit, while a fillet starts almost horizontal and droops. On vertical edges and top faces a fillet prints perfectly well."
  - q: "Does splitting a part make it weaker?"
    a: "Not necessarily. Splitting lets each half print in its strongest direction, and a glued or screwed joint can be stronger than a part whose layers cross the load. Place the joint away from the point of greatest stress."
---

A support is a second object you print, pay for and throw away. When a part needs many, the usual reaction is to look for better support settings. The better reaction is to go back to the drawing, because the printer is telling you that the shape was designed for another process.

## What supports really cost

Take a part whose supports add 35 g of filament, 1.5 hours of printing and 10 minutes of cleanup. With filament at 20 per kg, the example values of the cost calculator for the machine, and work at 20 per hour:

| Item | Calculation | Amount |
|---|---|---|
| Filament | 35 ÷ 1000 × 20 | 0.70 |
| Machine and electricity | 1.5 h × 0.15 | 0.23 |
| Failures at 5% | 0.93 ÷ 0.95 − 0.93 | 0.05 |
| Cleanup | 10 ÷ 60 × 20 | 3.33 |
| **Total** | | **4.31** |

That is more than half of what the whole 100 g example part on the [cost calculator](/3d-print-cost-calculator/) costs, and three quarters of it is your time. Cleanup is also the step most likely to break a thin feature.

## The 45° rule, with numbers

Every layer needs something underneath. When a wall leans outwards, each layer sticks out a little past the one below:

```
step out per layer = layer height × tan(angle from vertical)
supported share    = 1 − step out ÷ line width
```

For a 0.45 mm line:

| Angle from vertical | Step out, 0.2 mm layers | Line supported | Line supported, 0.1 mm layers |
|---|---|---|---|
| 30° | 0.12 mm | 74% | 87% |
| 45° | 0.20 mm | 56% | 78% |
| 60° | 0.35 mm | 23% | 62% |

At 45° more than half of the line still rests on the previous one. At 60° less than a quarter does, and it curls. The last column shows the way out when the angle cannot change: with layers half as thick, a 60° slope is better supported than a 45° one was.

## Choose the orientation first

Before changing the shape, turn the part in your head through its six faces and ask three questions:

1. Which face is flat and large enough to sit on the bed?
2. Which orientation leaves the fewest faces looking down?
3. Which way will the load pull? Layers separate more easily than lines break, so the force should run along the layers, not peel them apart.

When questions 2 and 3 disagree, strength wins for parts that work and looks win for parts that do not. An L-shaped bracket is the classic case. Standing up, it needs support under the arm and breaks at the corner. Lying on its side, it needs no support and the lines run continuously around the corner.

## Six shapes that remove supports

### 1. Chamfer instead of fillet underneath

A fillet on the lower edge starts parallel to the bed, the worst possible angle. A 45° chamfer in the same place prints clean. Keep fillets for vertical edges and for the top.

### 2. Triangular ribs under shelves

A shelf that sticks out 20 mm from a wall needs support along its whole length. A 45° gusset under it, 20 mm high, turns the overhang into a slope, and it makes the shelf much stiffer. You swap throwaway material for useful material.

### 3. Teardrop holes

The top of a horizontal hole is an overhang that gets worse until it is flat. Replace the upper arc with two 45° lines that meet in a point:

```
tip height above centre = radius × 1.414
```

For a 10 mm hole the tip is 7.07 mm above the centre, 2.07 mm above where the circle ended. If that much room is not available, cut the tip flat and let the printer bridge the short distance. A shaft still rests on the round lower part.

### 4. Bridges instead of overhangs

A line fixed at both ends can cross a gap that would be impossible with one free end. If a flat ceiling is unavoidable, give it two walls to rest on. Straight, short bridges work; a bridge with a hole in the middle does not, because the lines around the hole have nowhere to hold on to.

### 5. The sacrificial layer

A counterbore for a screw head printed face down has a ring with a hole in the middle, exactly the case that fails. Close the hole with one single layer, 0.2 mm thick. The printer bridges the whole circle without trouble, and you open it afterwards with the screw or a drill bit.

### 6. Diamond and arch openings

Windows, vents and lightening holes do not have to be rectangles. A square turned 45° or an arch with a pointed top prints without support at any size.

## Split it, and join it well

Some shapes need supports in every orientation. A sphere is one: cut it in half, print both halves on their flat faces and glue them. The seam sits in a predictable place, and both surfaces are clean.

To make the joint line up:

- add two pins with holes, using the clearance you measured for your printer, as in the guide on [tolerances](/guides/3d-print-tolerances/);
- make one hole a short slot, so that small errors do not block the assembly;
- place the cut where the eye expects a line: an edge, a change of colour or a groove.

Splitting also saves money when something fails. A failed half is half the loss.

## A worked redesign

A tool holder consists of a wall plate, a shelf 40 mm deep and three horizontal holes of 8 mm. Drawn directly, it prints upright with supports under the shelf and inside the holes.

1. **Orientation:** the plate stays upright, because lying on its back would leave the shelf as a tall column whose layers cross the load.
2. **Shelf:** two 45° gussets, one at each end, and between them the underside is left as a bridge.
3. **Holes:** teardrops, with the tip 5.66 mm above the centre, which is 4 × 1.414.
4. **Lower edges:** 1 mm chamfers instead of fillets.

No support remains. The gussets add a few grams, the part is stiffer and there is nothing to clean.

## When supports are the right choice

Do not bend a design out of shape just to avoid them. Supports make sense when the part is a one-off and redrawing takes longer than cleaning, when an external shape is fixed, as in a replica or a replacement part, or when the only orientation without supports leaves the part weak. In that case put the supported face where nobody looks.

## Common mistakes

- **Trusting the slicer's automatic supports.** They respond to an angle, not to whether the area matters. Check the preview and block the ones that hold up a tiny edge.
- **Designing with the printer's record angle.** If a test reaches 65°, design at 50°. Corners, small features and a hot day all take some of it away.
- **Forgetting the first layer.** A part with no supports but a tiny footprint falls over. Add a brim or a wider base.
- **Leaving wall thickness to chance.** Thin gussets of less than two lines wide print badly. Use at least 0.9 mm with a 0.45 mm line.
