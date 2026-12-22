---
title: "How to Calculate the Real Cost of a 3D Print"
description: "Work out what a 3D print really costs: filament, electricity, printer wear, failed prints and your time, with formulas and a full worked example."
h1: "How to calculate the real cost of a 3D print"
lede: "Filament is the number everyone looks at and rarely the one that decides the cost. This guide adds up every part of the bill, one line at a time, with a complete example you can redo with your own figures."
blurb: "Filament, electricity, printer wear, failures and labor, added up line by line with a full example."
published: "2026-12-22"
updated: "2026-12-22"
faqs:
  - q: "What is the biggest cost in 3D printing?"
    a: "For one-off parts it is usually hands-on time. In the example in this guide, 12 minutes of work is 49% of the cost and the filament is 28%. On long prints with little handling, or in batches, material and machine time take over."
  - q: "How much electricity does a 3D printer use?"
    a: "It depends on the printer, the bed temperature and the room, so measure it with a plug-in energy meter over a whole print. A printer that averages 110 W uses 0.11 kWh per hour, which at 0.20 per kWh is about 0.02 per hour."
  - q: "How do I estimate the lifetime of a printer?"
    a: "Think in printing hours, not years. Multiply the hours per day you expect to print by the days per year and by the years you plan to keep the machine. Four hours a day, 250 days a year, for four years is 4,000 hours."
  - q: "Should a hobbyist count labor?"
    a: "Not if the question is what the part costs you out of pocket. Yes if you sell it, or if you are deciding between printing a part and buying one, because that time comes from somewhere."
  - q: "Do supports count as part of the cost?"
    a: "Yes. Supports, brim, skirt and purge are filament you paid for and time the printer spent. Use the total weight your slicer reports, not the weight of the finished part."
---

Ask what a print cost and most people weigh it, multiply by the price of the spool and stop there. That answer is fine for a keychain you made for yourself. It is badly wrong if you sell parts, compare printing against buying, or want to know whether a second printer would pay for itself.

A print has six costs. Four of them happen while the machine runs, and two happen because a person is involved.

## The six lines of the bill

| Line | What drives it | Where the number comes from |
|---|---|---|
| Material | grams | the slicer |
| Electricity | hours and average power | an energy meter and your bill |
| Printer wear | hours | what you paid and how long it will last |
| Failed prints | your failure rate | your own print log |
| Labor | minutes of hands-on work | a stopwatch |
| Extras | per part | packaging, screws, inserts |

The formulas are short:

```
material     = grams ÷ 1000 × price per kg
electricity  = watts ÷ 1000 × hours × price per kWh
printer wear = (printer price ÷ lifetime hours + maintenance per hour) × hours
failures     = printing cost ÷ (1 − failure rate) − printing cost
labor        = minutes ÷ 60 × hourly rate
```

"Printing cost" is the sum of the first three lines: what the machine consumes on each attempt, whether the part comes out or not.

## Step 1: material

Slice the model with the profile you will really use and read the total weight. That total has to include supports, brim and purge, because you pay for them too. If your slicer only gives you metres, the [filament calculator](/filament-calculator/) converts length to grams for each material.

Then use the price you actually paid per kilogram, with shipping included. A spool of 750 g sold for 18 costs 24 per kilogram, not 18.

**Example:** a wall bracket uses 85 g of filament at 24 per kg. Material is 85 ÷ 1000 × 24 = **2.04**.

## Step 2: electricity

The rating on the power supply tells you the maximum the printer could ever draw. The average is far lower, because the bed heater switches off for much of the print. The reliable way to know is to plug the printer into an energy meter, run a complete print and divide:

```
average watts = kWh on the meter ÷ hours × 1000
```

**Example:** the meter reads 0.495 kWh after a 4.5-hour print. The average is 0.495 ÷ 4.5 × 1000 = 110 W. At 0.20 per kWh, the print used 0.11 × 4.5 × 0.20 = **0.10** of electricity.

Take the price per kWh from the total of your bill divided by the units used, so that fixed charges and taxes are in it.

## Step 3: printer wear

A printer is a consumable that lasts a long time. Divide the price by the printing hours you expect from it and every hour carries its share. Add a second figure for the things you replace along the way: nozzles, build plates, belts, fans.

**Example:** a printer that cost 600 and should last 4,000 hours costs 0.15 per hour. Add 0.06 per hour for maintenance. For 4.5 hours that is 0.21 × 4.5 = **0.95**, more than nine times the electricity.

If you do not know the lifetime, build it from your habits. Printing 4 hours a day, 250 days a year, for 4 years is 4,000 hours. Being off by a thousand hours changes this example by a few tenths, so a reasonable guess is good enough to start.

## Step 4: failed prints

If 6 of every 100 prints end up in the bin, the 94 good ones pay for all 100. That is why the formula divides by one minus the failure rate instead of adding 6%.

**Example:** the printing cost so far is 2.04 + 0.10 + 0.95 = 3.08. Divided by 0.94 it becomes 3.28, so failures add **0.20** to every good part.

Count failures from your own log. A tall, thin part or a material you have never used will fail more often than your average, and it is fair to use a higher rate for that job.

## Step 5: labor and extras

Labor is the time you work, not the time the printer works. Loading the file, checking the first layer, removing the part, cleaning up supports and packing it all count. The hours in between do not.

**Example:** 12 minutes at 18 per hour is 12 ÷ 60 × 18 = **3.60**. A box and two screws add **0.40** of extras.

## The full example

| Line | Calculation | Amount | Share |
|---|---|---|---|
| Material | 85 ÷ 1000 × 24 | 2.04 | 28% |
| Electricity | 0.11 × 4.5 × 0.20 | 0.10 | 1% |
| Printer wear | 0.21 × 4.5 | 0.95 | 13% |
| Failed prints | 3.08 ÷ 0.94 − 3.08 | 0.20 | 3% |
| Labor | 12 ÷ 60 × 18 | 3.60 | 49% |
| Extras | box and screws | 0.40 | 5% |
| **Total** | | **7.28** | |

The amounts are rounded to two decimals, so adding the rows by hand can differ by a cent. You can [open this exact example in the cost calculator](/3d-print-cost-calculator/?g=85&pk=24&h=4.5&w=110&kwh=0.2&pp=600&life=4000&mnt=0.06&lm=12&lr=18&fail=6&ex=0.4) and swap in your numbers.

## What is worth improving

Knowing the shape of the bill tells you where effort pays off. Starting from the 7.28 above, change one thing at a time:

| Change | New cost | Difference |
|---|---|---|
| Filament 20% cheaper | 6.85 | −0.43 |
| Hands-on time from 12 to 8 minutes | 6.08 | −1.20 |
| Electricity price doubles | 7.39 | +0.11 |
| Failure rate from 6% to 15% | 7.63 | +0.35 |

Four minutes of work are worth almost three times as much as a 20% discount on filament. For a one-off part, a design that needs no support cleanup saves more than cheap material ever will. The guide on [designing parts without supports](/guides/design-without-supports/) is a good place to start.

The picture changes in a batch. Print eight brackets on one plate, with 8 minutes of setup for the whole plate and 4 minutes of handling per part, and each bracket needs 5 minutes instead of 12. Labor drops from 3.60 to 1.50 and the cost per part from 7.28 to 5.18. Nothing about the printing got cheaper; the same setup was simply shared by eight parts.

## Common mistakes

- **Counting print time as labor.** You are not standing next to the machine for four and a half hours. Machine time is already paid for in printer wear.
- **Using the price of a spool as the price of a kilogram.** Spools come in 500 g, 750 g and 1 kg. Always convert.
- **Weighing the finished part.** What you threw away cost the same per gram as what you kept.
- **Stopping at cost.** Cost tells you the point where you neither win nor lose. A price needs profit, taxes and fees on top, and the guide on [how to price 3D prints for clients](/guides/how-to-price-3d-prints/) continues from here.

Once a month, compare the calculation with reality: the energy meter, the number of empty spools and your failure log. If the estimates stay close to those three, you can trust the number at the bottom of the table.
