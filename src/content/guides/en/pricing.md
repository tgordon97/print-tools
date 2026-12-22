---
title: "How to Price 3D Prints for Clients: Quotes That Pay"
description: "How to quote 3D printing jobs: one-off work, cost per part, quantity tiers, markup vs margin, platform fees and lead time, with worked numbers."
h1: "How to price 3D prints for clients"
lede: "A good quote covers the work you do once, the cost of every part, your profit and the fees somebody else takes. Here is a method that gives the same answer every time, and explains it to the client too."
blurb: "One-off work, quantity tiers, markup, fees and lead time: a repeatable way to quote print jobs."
published: "2026-12-22"
updated: "2026-12-22"
faqs:
  - q: "How much should I charge per gram for 3D printing?"
    a: "A flat price per gram is quick but it ignores time and handling, so it undercharges small parts and overcharges big simple ones. If you want a per-gram figure, calculate a few typical jobs in full and divide the price by the weight. Use it only for jobs that look like those."
  - q: "What markup is normal for 3D printing services?"
    a: "There is no single figure, because it depends on what you already counted as cost. If labor, wear and failures are in the cost, the markup only has to cover overheads, risk and profit. If you only counted filament, no markup will be reliably right."
  - q: "Should I charge for design work separately?"
    a: "Yes, as its own line and its own rate. Design time does not depend on how many parts are printed, and separating it lets the client reorder later without paying for it again."
  - q: "How do I handle a client who wants a discount?"
    a: "Change the job, not only the price. A bigger quantity, a longer deadline, a coarser layer height or no post-processing all lower your cost, so the discount does not come entirely out of your profit."
  - q: "Should the client pay for failed prints?"
    a: "Your normal failure rate belongs in the price of every part. A failure caused by the client's file, or by a change of mind, is extra work and should be quoted as such. Say so in the quote."
---

Most bad quotes come from one of two habits. Either the price is a multiple of the filament, which loses money on small fiddly parts, or it is a guess that feels right on the day, which nobody can repeat or defend. A client who comes back in three months for the same part deserves the same price, and you deserve to know you made money on it.

The method below has five steps. It assumes you already know what one part costs you; if not, start with [how to calculate the real cost of a 3D print](/guides/3d-print-cost/).

## Step 1: ask before you calculate

A quote is only as good as the brief. Before opening the slicer, get answers to these:

1. What is the part for, and what load, heat or weather will it face?
2. How many, and is a reorder likely?
3. Which dimensions matter, and what does the part have to fit?
4. Colour, material and surface finish?
5. When is it needed, and how is it delivered?
6. Who made the file, and does the client have the right to have it printed?

Question 3 prevents most disputes. "It should fit" is not a specification; "it slides over a 20 mm tube" is.

## Step 2: separate one-off work from per-part work

Some work is done once per order whatever the quantity: checking and repairing the file, choosing the orientation, slicing, a test print. The rest repeats with every part. Mixing the two is what makes quantity prices look arbitrary.

**Example.** A client wants a cable guide in PETG. For each part:

| Per part | Calculation | Amount |
|---|---|---|
| Material | 40 g at 22 per kg | 0.88 |
| Electricity | 0.11 kW × 2 h × 0.20 | 0.04 |
| Printer wear and maintenance | 0.21 × 2 h | 0.42 |
| Failures at 5% | 1.34 ÷ 0.95 − 1.34 | 0.07 |
| Handling | 3 min at 20 per hour | 1.00 |
| Bag and label | | 0.25 |
| **Cost per part** | | **2.66** |

And once for the whole order: 45 minutes to check the file, slice it and run one test, at 20 per hour, which is **15.00**.

## Step 3: apply the markup

Markup is a percentage added to cost. Margin is the share of the price that is profit. They describe the same money and are easy to confuse:

| Markup on cost | Margin on price |
|---|---|
| 30% | 23.1% |
| 50% | 33.3% |
| 60% | 37.5% |
| 100% | 50% |
| 150% | 60% |

Markup has to pay for everything that is not in the cost of the job: rent, software, unpaid quotes, slow weeks and your profit. Pick one figure for normal work and change it only for a reason you could write down, such as an urgent job or an unusually risky part.

## Step 4: build the quantity table

With the two costs separated, quantity prices calculate themselves. The one-off 15.00 is divided among the parts and the per-part cost stays the same. With a 60% markup:

| Quantity | Total cost | Total price | Price per part |
|---|---|---|---|
| 1 | 17.66 | 28.26 | 28.26 |
| 5 | 28.32 | 45.32 | 9.06 |
| 20 | 68.29 | 109.27 | 5.46 |
| 100 | 281.47 | 450.36 | 4.50 |

Send the client the whole table, not one row. It answers the question "is it cheaper if I order more?" before it is asked, and it shows that the drop is large at first and small later. From 20 to 100 parts the price falls by less than one unit, because by then the setup has almost disappeared and only real per-part cost is left.

To get the same result in the [cost calculator](/3d-print-cost-calculator/?g=40&pk=22&h=2&w=110&kwh=0.2&pp=600&life=4000&mnt=0.06&lm=5.25&lr=20&fail=5&ex=0.25&mk=60&q=20), spread the one-off minutes over the quantity: 45 ÷ 20 = 2.25 minutes, plus 3 of handling, is 5.25 minutes per part.

## Step 5: add what other people take

A marketplace or payment provider that keeps a percentage takes it from the sale price, not from your cost. So divide, do not add:

```
listed price = price you need ÷ (1 − fee)
```

**Example:** you need 109.27 and the platform keeps 12%. The listed price is 109.27 ÷ 0.88 = **124.17**. If you add 12% instead you list 122.38, the platform keeps its share, and you receive 107.70. It is a small error, and it repeats on every order.

Sales tax or VAT goes on top of the price in the same way for every client, following the rules where you live. Keep it on its own line so it never gets confused with income.

## Discounts cost more than they look

Taking 10% off the 20-part order lowers the price from 109.27 to 98.34. The cost is still 68.29. Profit goes from 40.98 to 30.05, a cut of 27%, not 10%.

So trade instead of giving. These all reduce your cost and can fund a lower price:

- a longer deadline, so the job fills gaps between others;
- a larger layer height, where the finish does not matter;
- leaving light cleanup to the client;
- a change to the shape that removes supports, as explained in [designing parts without supports](/guides/design-without-supports/).

## Promise a date you can keep

Delivery time comes from machine hours, not from optimism. Twenty parts at 2 hours each are 40 hours of printing. With 5% failures, plan for 40 ÷ 0.95 = 42.1 hours. If the printer runs 16 hours a day, that is 2.6 days for one machine, before cleanup, packing and any job already in the queue. Quote four working days and deliver in three.

## What the quote should say

A quote protects both sides when it is specific. Include:

- the file name and version, and the material, colour and layer height;
- quantity, price per part, one-off work and tax, on separate lines;
- which dimensions you guarantee, and to what tolerance;
- what counts as a visible defect and what is normal, such as layer lines;
- how long the price is valid, the deadline and when it starts counting;
- payment terms. For custom parts, an advance is reasonable, because nobody else will buy them.

The cost calculator can print a quote with your name, the client and notes. Those details stay in your browser and are never part of the shared link.

## Common mistakes

- **Pricing by weight alone.** A 5 g part that needs ten minutes of cleanup costs more than a 50 g part that falls off the plate finished.
- **Forgetting the test print.** If the part has to fit something, you will print it at least twice. Put it in the one-off work.
- **Giving the unit price of 100 for an order of 10.** Quote tiers, and apply the tier that was ordered.
- **Never checking.** After delivery, write down the real grams, hours and minutes next to the estimate. Ten jobs later you will know which figure you always get wrong.
