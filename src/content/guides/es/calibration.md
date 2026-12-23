---
title: "Calibrar una impresora 3D: temperatura, flujo y retracción"
description: "Calibra tu impresora 3D paso a paso: E-steps, temperatura, flujo y retracción en el orden correcto, con fórmulas, ejemplos y qué mirar en cada prueba."
h1: "Cómo calibrar temperatura, flujo y retracción paso a paso"
lede: "Calibrar es rápido si se hace en orden y de a una cosa por vez. Esta guía explica la secuencia, la cuenta detrás de cada paso y cómo leer las impresiones de prueba."
blurb: "El orden correcto, las fórmulas y cómo leer cada prueba, de los E-steps a la retracción."
published: "2026-12-22"
updated: "2026-12-23"
faqs:
  - q: "¿En qué orden se calibra una impresora 3D?"
    a: "Primero la máquina: cama nivelada, correas tensas y E-steps o rotation distance correctos. Después cada filamento: temperatura, caudal máximo, pressure advance si tu firmware lo tiene, flujo y retracción. Cada prueba se apoya en las anteriores."
  - q: "¿Cada cuánto hay que calibrar?"
    a: "El extrusor, solo cuando cambian sus piezas. Temperatura, flujo y retracción, una vez por tipo y marca de filamento, guardados en su propio perfil. Repítelos si la calidad cambia con la misma bobina, después de secarla."
  - q: "¿Qué valor de flujo es normal?"
    a: "En general entre 0,9 y 1,1, y la mayoría de los filamentos queda cerca de 1. Si obtienes algo muy fuera de ese rango, antes de guardarlo revisa el diámetro de filamento en el laminador, los E-steps y si hay una obstrucción parcial."
  - q: "¿Se puede calibrar el flujo pesando una pieza?"
    a: "Es menos directo que medir una pared, porque el resultado depende de la densidad real del filamento y de que las líneas iniciales y el borde entren en el peso. Una pieza de una sola pared y un calibre exigen menos suposiciones."
  - q: "¿Por qué siguen saliendo hilos después de ajustar la retracción?"
    a: "Casi siempre por humedad o exceso de temperatura. Seca la bobina, repite la torre de temperatura y recién entonces vuelve a la retracción. Más distancia de la necesaria no cura un filamento húmedo y puede causar atascos."
sources:
  - name: "Wiki de OrcaSlicer: guía de calibración (en inglés)"
    url: "https://github.com/OrcaSlicer/OrcaSlicer/wiki/calibration_guide"
  - name: "Wiki de OrcaSlicer: calibración de retracción (en inglés)"
    url: "https://github.com/OrcaSlicer/OrcaSlicer/wiki/retraction_calib"
  - name: "Base de conocimiento de Prusa: multiplicador de extrusión (en inglés)"
    url: "https://help.prusa3d.com/article/extrusion-multiplier-calibration_2257"
---

Casi todas las calibraciones que salen mal fallan por el orden. Alguien ajusta la retracción para quitar hilos, después baja la temperatura y ese valor de retracción deja de tener sentido. Cada ajuste se apoya en los anteriores, así que la secuencia importa tanto como las pruebas.

## El orden y sus motivos

| Paso | Qué corrige | Cuándo repetirlo |
|---|---|---|
| 1. Mecánica y E-steps | la máquina | cuando cambian sus piezas |
| 2. Temperatura | cómo funde y se une el plástico | con cada filamento nuevo |
| 3. Caudal máximo | qué tan rápido puede fundir | con cada filamento o boquilla |
| 4. Flujo | cuánto plástico sale | con cada filamento nuevo |
| 5. Retracción | hilos y grumos | con cada filamento nuevo |

Es la secuencia de la guía de calibración de OrcaSlicer, que además ubica el pressure advance entre el caudal máximo y el flujo. Si tu firmware lo admite, hazlo en ese lugar. Los dos se influyen un poco, así que si el flujo termina cambiando mucho, repite una prueba rápida de pressure advance.

Antes de empezar, seca el filamento, limpia la cama y usa una boquilla en buen estado. Calibrar con una boquilla gastada solo le enseña al laminador a imitarla.

## Paso 1: que el extrusor diga la verdad

Cuando el laminador pide 100 mm de filamento, tienen que entrar 100 mm. Marca el filamento a 120 mm de la entrada del extrusor, extruye 100 mm despacio y mide cuánto queda hasta la marca.

```
largo real     = 120 − distancia que queda
E-steps nuevos = E-steps actuales × 100 ÷ largo real
```

**Ejemplo:** quedan 23 mm, así que entraron 97 mm. Con 93 pasos/mm, el valor corregido es 93 × 100 ÷ 97 = 95,88. Klipper usa la corrección inversa. La [calculadora de E-steps](/es/calculadora-e-steps/) cubre los dos firmwares y te da los comandos para guardar el resultado.

Muchas impresoras recientes salen de fábrica con este valor bien puesto. Compruébalo una vez de todos modos: son cinco minutos.

## Paso 2: temperatura

Imprime una torre de temperatura, un modelo dividido en pisos donde cada uno se imprime con 5 °C de diferencia respecto del siguiente. Casi todos los laminadores la generan. Usa como límites el rango impreso en la bobina.

Mira cada piso y compara cuatro cosas:

1. **Voladizos y puentes:** los pisos más fríos suelen verse más limpios.
2. **Hilos:** los pisos más calientes dejan más.
3. **Superficie:** si está fría se ve mate y áspera; si está muy caliente, brillante y con esquinas perdidas.
4. **Unión entre capas:** quiebra cada piso con la mano. El que se parte por las capas con demasiada facilidad está frío.

Suele haber varios pisos aceptables. La guía de OrcaSlicer sugiere tomar el medio del rango bueno, o el extremo caliente si imprimes rápido. En piezas que soportan carga, que decida la prueba de unión y no el aspecto.

**Ejemplo:** los pisos de 225 a 240 °C se ven bien y el de 225 se quiebra fácil. Descártalo y elige 235 °C, dentro del rango de 230 a 240 °C que queda.

## Paso 3: caudal máximo

Es el ritmo más alto al que el hotend funde bien este filamento. Una prueba de caudal sube la velocidad a medida que crece la pieza, hasta que la pared se pone fina, mate o con huecos. Anota el caudal donde empieza y baja entre un 10 y un 20 %.

**Ejemplo:** los defectos empiezan en 16 mm³/s. Con un 15 % menos quedan 13,6 mm³/s. Con líneas de 0,45 mm y capas de 0,2 mm, eso permite:

```
velocidad máxima = 13,6 ÷ (0,45 × 0,2) = 151 mm/s
```

Carga el límite en el perfil del filamento y el laminador lo va a respetar, pidas la velocidad que pidas. La [calculadora de caudal](/es/calculadora-caudal-volumetrico/) muestra la velocidad máxima para todas las alturas de capa a la vez.

## Paso 4: flujo

Con el extrusor y la temperatura en su lugar, comprueba que las paredes salgan del espesor que el laminador cree. El método que documenta Prusa usa un cubo en modo vaso, que tiene una sola pared y se puede medir:

1. Lamina un cubo de 40 mm en modo espiral o vaso con tu altura de capa normal.
2. Anota el ancho de línea que usa el laminador, por ejemplo 0,45 mm.
3. Mide la pared con un calibre en al menos tres lugares, lejos de las esquinas y de la base.
4. Promedia las lecturas y corrige:

```
flujo nuevo = flujo actual × ancho esperado ÷ ancho medido
```

**Ejemplo:** lecturas de 0,47, 0,48, 0,47 y 0,48 mm promedian 0,475 mm. Partiendo de 1,00, el flujo nuevo es 1,00 × 0,45 ÷ 0,475 = **0,947**. Imprime otra vez. Si ahora la pared mide 0,452 mm, una segunda pasada da 0,947 × 0,45 ÷ 0,452 = 0,943 y puedes parar: la diferencia que queda es menor que lo que muestra un calibre. La [calculadora de flujo](/es/calculadora-de-flujo/) promedia las lecturas por ti y también cubre las pruebas de OrcaSlicer.

Si no confías en tu calibre con paredes finas, usa el método visual. Imprime cuadrados planos con un 1 % de diferencia de flujo entre uno y otro, y elige el que tenga la cara superior lisa, sin huecos entre líneas y sin crestas.

## Paso 5: retracción

La retracción tira del filamento hacia atrás antes de un desplazamiento para que no gotee. El objetivo es la distancia más corta que funcione. Si sobra, desgasta el filamento y puede llevar plástico blando a la zona fría del hotend, donde se atasca.

Imprime una torre de retracción, que aumenta la distancia con la altura. Los valores por defecto de OrcaSlicer son buenos rangos de partida:

| Extrusor | Inicio | Fin | Paso |
|---|---|---|---|
| Directo | 0 mm | 2 mm | 0,1 mm |
| Bowden | 1 mm | 6 mm | 0,2 mm |

Busca el punto más bajo a partir del cual la torre está limpia y lee en la vista previa del laminador la distancia usada a esa altura. Si la distancia crece un paso por cada milímetro de altura:

```
retracción = inicio + altura en mm × paso
```

**Ejemplo:** en una impresora de extrusor directo los hilos desaparecen a los 6 mm. El ajuste es 0 + 6 × 0,1 = 0,6 mm. Según la misma guía, de 0,2 a 0,4 mm pueden alcanzar en materiales que gotean poco, como el PLA.

Si la torre tiene hilos de abajo hasta arriba, el problema no es la retracción. Seca la bobina o vuelve al paso 2.

## Paso 6: guárdalo y ponlo a prueba

Guarda los valores en un perfil de filamento con marca, material y boquilla en el nombre. Anota la fecha. Después imprime una pieza de verdad, no otro cubo, porque las piezas reales combinan movimientos cortos, agujeros chicos y desplazamientos largos.

Si diseñas piezas que encajan entre sí, termina con una prueba de holguras. El [generador de prueba de tolerancias](/es/generador-prueba-de-tolerancias/) hace una con tu diámetro, y la guía de [tolerancias](/es/guias/tolerancias-impresion-3d/) explica cómo usar el resultado. Déjala para el final: cambiar el flujo mueve todas las holguras.

## Errores comunes

- **Cambiar dos cosas entre impresiones.** Si mejora, no vas a saber por qué. Si empeora, tampoco.
- **Corregir el flujo con los E-steps.** Los E-steps describen la máquina. Usarlos para corregir un filamento arruina todos los demás.
- **Copiar los números de otra persona.** Un perfil compartido es un punto de partida. El mismo filamento se comporta distinto en otro hotend.
- **Perseguir la perfección.** Cuando la próxima corrección es menor que el 1 %, la propia bobina varía más que eso. Ve a imprimir algo útil.
