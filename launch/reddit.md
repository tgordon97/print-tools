# Reddit

Check each subreddit's self-promotion rule first. Post as text, with one photo of a real print if the subreddit allows images.

## r/3Dprinting

**Title:** I made a free tolerance test generator: pick your pin size and clearances, download the STL

**Body:**

I kept re-drawing the same clearance test every time I changed filament, so I made a generator for it.

You set the pin diameter, the first clearance, the step and how many holes you want. It builds a plate with labelled holes plus the pin, shows a 3D preview and gives you the STL. Everything runs in the browser, nothing is uploaded, no account.

https://extrudekit.com/tolerance-test-generator/

The clearances are diametral and engraved next to each hole, so you read the result straight off the print: the tightest hole the pin still goes into is your number for that material and printer.

There are four more tools on the site (print cost, filament weight/length, volumetric flow and max speed, a parametric box with lid). All formulas are written out on each page and it is open source, so if a number looks wrong I would like to hear it.

What test or calculator do you still do by hand?

## r/BambuLab, r/klippers, r/prusa3d

**Title:** Free max volumetric flow calculator: what speed your hotend can actually feed

**Body:**

Small tool for a question I see here a lot: "why does my print under-extrude when I raise the speed?"

Put in line width, layer height and your hotend's max flow in mm³/s, and it gives the top speed that hotend can feed. Or put in a speed and it tells you the flow it demands and whether you are over the limit.

https://extrudekit.com/volumetric-flow-calculator/

The formula is on the page (flow = line width × layer height × speed, with the slicer's rounded-edge correction as an option). No sign-up, no ads right now, source is on GitHub.

If your slicer shows a different number for the same inputs, tell me which slicer and I will check it.

## r/functionalprint

**Title:** Parametric box with a fitted lid, straight from the browser to STL

**Body:**

Inside dimensions, wall, floor, corner radius and lid clearance in; body and lid STL out. The lid clearance is a single number per side, so once you know what your printer needs you reuse it for every box.

https://extrudekit.com/parametric-box-generator/

Free, no account, runs locally in the browser. (Add a photo of a printed box here.)

## Español — r/impresion3d

**Título:** Hice una calculadora gratis de costo de impresión 3D, sin registro

**Texto:**

Para presupuestar piezas armé una calculadora que suma filamento, electricidad, desgaste de la máquina, mano de obra, tasa de fallos y margen, y muestra cuánto pesa cada cosa en el precio final.

https://extrudekit.com/es/calculadora-costo-impresion-3d/

Funciona en el navegador, no guarda nada en ningún servidor y se puede compartir el cálculo con un enlace. Las fórmulas están escritas en la página. Si algo no les cierra con sus números, me sirve saberlo.
