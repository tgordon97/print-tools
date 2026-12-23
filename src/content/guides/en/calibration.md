---
title: "3D Printer Calibration: Temperature, Flow, Retraction"
description: "Calibrate a 3D printer step by step: E-steps, temperature, flow and retraction in the right order, with formulas, worked numbers and what to look for."
h1: "How to calibrate temperature, flow and retraction, step by step"
lede: "Calibration goes quickly when it is done in order and one thing at a time. This guide covers the sequence, the arithmetic behind each step and how to read the test prints."
blurb: "The right order, the formulas and how to read each test print, from E-steps to retraction."
published: "2026-12-22"
updated: "2026-12-23"
faqs:
  - q: "In what order should I calibrate a 3D printer?"
    a: "First the machine: a level bed, tight belts and correct E-steps or rotation distance. Then each filament: temperature, maximum flow, pressure advance if your firmware has it, flow ratio and retraction. Each test relies on the ones before it."
  - q: "How often do I need to calibrate?"
    a: "The extruder only when hardware changes. Temperature, flow and retraction once per filament type and brand, saved in its own slicer profile. Repeat them if print quality changes with the same spool, after drying it."
  - q: "What is a normal flow ratio?"
    a: "Usually between 0.9 and 1.1, and most filaments land close to 1. If you get a value well outside that range, look for a wrong filament diameter in the slicer, a wrong E-steps value or a partial clog before saving it."
  - q: "Can I calibrate flow by weighing a print?"
    a: "It is less direct than measuring a wall, because the result depends on the true density of the filament and on start-up lines and brims being in the weight. A single-wall print and a caliper need fewer assumptions."
  - q: "Why does my print still string after tuning retraction?"
    a: "Moisture and excess temperature are the usual reasons. Dry the spool, repeat the temperature tower and only then go back to retraction. More distance than necessary does not cure wet filament and can cause clogs."
sources:
  - name: "OrcaSlicer wiki: calibration guide"
    url: "https://github.com/OrcaSlicer/OrcaSlicer/wiki/calibration_guide"
  - name: "OrcaSlicer wiki: retraction calibration"
    url: "https://github.com/OrcaSlicer/OrcaSlicer/wiki/retraction_calib"
  - name: "Prusa Knowledge Base: extrusion multiplier calibration"
    url: "https://help.prusa3d.com/article/extrusion-multiplier-calibration_2257"
---

Most calibration that goes wrong goes wrong because of order. Someone tunes retraction to cure stringing, later lowers the temperature, and the retraction value no longer makes sense. Each setting stands on the ones before it, so the sequence matters as much as the tests.

## The order, and why

| Step | What it corrects | Repeat when |
|---|---|---|
| 1. Mechanics and E-steps | the machine | hardware changes |
| 2. Temperature | how the plastic melts and bonds | every new filament |
| 3. Maximum flow | how fast it can melt | every new filament or nozzle |
| 4. Flow ratio | how much plastic comes out | every new filament |
| 5. Retraction | strings and blobs | every new filament |

This follows the sequence in the OrcaSlicer calibration guide, which also places pressure advance between maximum flow and flow ratio. If your firmware supports it, run it there. The two influence each other slightly, so if the flow ratio ends up changing a lot, repeat a quick pressure advance test.

Before starting, dry the filament, clean the bed and use a nozzle in good condition. Calibrating around a worn nozzle only teaches the slicer to imitate it.

## Step 1: make the extruder honest

When the slicer asks for 100 mm of filament, 100 mm should go in. Mark the filament at 120 mm from the extruder inlet, extrude 100 mm slowly, and measure what is left to the mark.

```
actual length = 120 − distance left
new E-steps   = current E-steps × 100 ÷ actual length
```

**Example:** 23 mm are left, so 97 mm went in. With 93 steps/mm, the corrected value is 93 × 100 ÷ 97 = 95.88. Klipper uses the inverse correction. The [E-steps calculator](/e-steps-calculator/) covers both firmwares and gives you the commands to save the result.

Many recent printers leave the factory with this set correctly. Test it once anyway; it takes five minutes.

## Step 2: temperature

Print a temperature tower, a model divided into floors where each one is printed 5 °C apart from the next. Most slicers can generate it. Use the range printed on the spool as the limits.

Look at each floor and compare four things:

1. **Overhangs and bridges:** cooler floors usually look cleaner.
2. **Stringing:** hotter floors string more.
3. **Surface:** too cold looks matte and rough, too hot looks glossy and loses its corners.
4. **Layer bonding:** snap each floor by hand. The one that breaks along the layers too easily is too cold.

Several floors usually look acceptable. The OrcaSlicer guide suggests taking the middle of the good range, and the hotter end if you print fast. For parts that carry load, let the bonding test decide, not the looks.

**Example:** floors from 225 to 240 °C look good and the 225 floor snaps easily. Discard it, and pick 235 °C from the 230 to 240 °C range that remains.

## Step 3: maximum flow

This is the fastest rate at which the hotend can melt this filament properly. A flow test raises the speed as the print grows, until the wall turns thin, matte or full of gaps. Note the flow where that starts and step back 10 to 20%.

**Example:** defects begin at 16 mm³/s. Backing off 15% leaves 13.6 mm³/s. With 0.45 mm lines and 0.2 mm layers, that allows:

```
max speed = 13.6 ÷ (0.45 × 0.2) = 151 mm/s
```

Enter the limit in the filament profile and the slicer will respect it whatever speed you ask for. The [flow calculator](/volumetric-flow-calculator/) gives the maximum speed for every layer height at once.

## Step 4: flow ratio

Now that the extruder and the temperature are right, check that the walls come out as thick as the slicer thinks. The method Prusa documents uses a cube printed in vase mode, which has a single wall that you can measure:

1. Slice a 40 mm cube in spiral or vase mode with your normal layer height.
2. Note the line width the slicer uses, for example 0.45 mm.
3. Measure the wall with a caliper in at least three places, away from the corners and the base.
4. Average the readings and correct:

```
new flow ratio = current flow ratio × expected width ÷ measured width
```

**Example:** readings of 0.47, 0.48, 0.47 and 0.48 mm average 0.475 mm. Starting from 1.00, the new ratio is 1.00 × 0.45 ÷ 0.475 = **0.947**. Print it again. If the wall now measures 0.452 mm, a second pass gives 0.947 × 0.45 ÷ 0.452 = 0.943, and you can stop: the remaining difference is smaller than a caliper can show. The [flow rate calculator](/flow-rate-calculator/) averages the readings for you and also covers the OrcaSlicer tests.

If you do not trust your caliper on thin walls, use the visual method. Print small flat patches with flow changing by 1% between them and choose the one whose top surface is smooth, without gaps between lines and without ridges.

## Step 5: retraction

Retraction pulls the filament back before a travel move so that it does not drip. The goal is the shortest distance that works. Extra retraction grinds the filament and can pull soft plastic into the cold part of the hotend, where it jams.

Print a retraction tower, which increases the distance with height. OrcaSlicer's defaults are good starting ranges:

| Extruder | Start | End | Step |
|---|---|---|---|
| Direct drive | 0 mm | 2 mm | 0.1 mm |
| Bowden | 1 mm | 6 mm | 0.2 mm |

Find the lowest point from which the tower is clean, and read the distance used at that height in the slicer's preview. If the distance grows by one step per millimetre of height:

```
retraction = start + height in mm × step
```

**Example:** on a direct drive printer the strings disappear 6 mm up. The setting is 0 + 6 × 0.1 = 0.6 mm. According to the same guide, 0.2 to 0.4 mm may be enough for materials that ooze little, such as PLA.

If the tower strings from bottom to top, retraction is not the problem. Dry the spool, or go back to step 2.

## Step 6: save it and prove it

Save the values in a filament profile named with the brand, material and nozzle size. Write the date in the notes. Then print a real part, not another test cube, because real parts combine short moves, small holes and long travel.

If you design parts that fit together, finish with a clearance test. The [tolerance test generator](/tolerance-test-generator/) makes one for your own pin size, and the guide on [tolerances](/guides/3d-print-tolerances/) explains how to use the result. Do it last: changing flow moves every clearance.

## Common mistakes

- **Changing two things between prints.** If it improves, you will not know why. If it gets worse, neither.
- **Fixing flow with E-steps.** E-steps describe the machine. Using them to correct one filament spoils all the others.
- **Copying someone's numbers.** A shared profile is a starting point. The same filament prints differently on another hotend.
- **Chasing perfection.** When the next correction is under 1%, the spool itself varies more than that. Go and print something useful.
