---
title: "Problemas comunes de impresión 3D y cómo solucionarlos"
description: "Soluciona warping, hilos, capas que se separan, subextrusión y malas primeras capas: cómo reconocer cada falla, qué probar primero y los números detrás."
h1: "Problemas comunes de impresión 3D y cómo solucionarlos"
lede: "La mayoría de las impresiones fallidas sale de una lista corta de causas. Esta guía te ayuda a reconocer cada una, te dice qué probar primero y por qué funciona, para que la próxima falla te lleve minutos y no un fin de semana."
blurb: "Warping, hilos, capas que se abren, falta de extrusión y mala primera capa: causas y arreglos en orden."
published: "2026-12-22"
updated: "2026-12-22"
faqs:
  - q: "¿Por qué la pieza se despega de la cama a mitad de la impresión?"
    a: "O la primera capa nunca agarró bien, o la pieza se está deformando y se levanta sola. Limpia la cama, revisa la altura de la primera capa y agrega un borde. Si las esquinas se curvan antes de que se suelte, trátalo como warping."
  - q: "¿Cómo sé si mi filamento está húmedo?"
    a: "Escucha y mira. El filamento húmedo chisporrotea en la boquilla, deja burbujas o una superficie áspera y suelta más hilos que cuando era nuevo. Sécalo a la temperatura que indica la bobina e imprime otra vez el mismo modelo."
  - q: "¿Qué reviso primero cuando falla una impresión?"
    a: "La primera capa, después si la cama está limpia y después si el filamento está seco. Esas tres cosas explican buena parte de las fallas y ninguna exige cambiar un ajuste."
  - q: "¿Por qué dejó de funcionar un perfil que anduvo bien durante meses?"
    a: "Cambió algo físico. Antes de tocar el perfil, busca una boquilla gastada, una bobina húmeda, una correa o un prisionero flojo, polvo en el engranaje del extrusor o un ambiente con otra temperatura."
  - q: "¿Se puede salvar una impresión que está fallando?"
    a: "A veces. Si una esquina se levanta un poco, corta las corrientes de aire y deja que termine si la pieza lo permite. Si el extrusor hace clic, pausa y resuelve la causa. Si la pieza se soltó, detén todo, porque puede enrollarse en la boquilla."
sources:
  - name: "Base de conocimiento de Prusa: ABS (en inglés)"
    url: "https://help.prusa3d.com/article/abs_2058"
  - name: "Base de conocimiento de Prusa: PETG (en inglés)"
    url: "https://help.prusa3d.com/article/petg_2059"
---

Cuando una impresión sale mal, la tentación es cambiar cinco ajustes a la vez. Si la siguiente sale bien, no aprendiste nada; si sale peor, tienes cinco sospechosos. Arreglar impresiones es trabajo de detective: ponle nombre al síntoma, elige la causa más probable, cambia una sola cosa y vuelve a mirar.

## Empieza aquí: encuentra tu síntoma

| Lo que ves | Causa más probable | Ve a |
|---|---|---|
| Las esquinas se levantan de la cama | contracción al enfriarse | Warping |
| Pelos finos entre partes | filamento húmedo o exceso de calor | Hilos |
| La pieza se abre por una capa | poca temperatura o mucho ventilador | Capas que se separan |
| Huecos, paredes finas, extrusor que hace clic | llega poco plástico a la boquilla | Subextrusión |
| La pieza no se pega o la base queda áspera | distancia de la primera capa o cama sucia | Primera capa |
| Una capa aparece corrida hacia un lado | correas, poleas o un choque | Capas corridas |
| La base es más ancha que el resto | primera capa aplastada o muy caliente | Pata de elefante |

Antes de tocar un ajuste, haz tres comprobaciones gratis: limpia la cama con alcohol isopropílico, fíjate que la boquilla no tenga plástico pegado y piensa cuánto hace que esa bobina está fuera de su bolsa.

## Warping

El plástico se contrae al enfriarse. Las capas de arriba tiran hacia adentro mientras la cama sujeta las de abajo, y las esquinas, donde se suma la fuerza, se sueltan primero.

El tamaño de la pieza importa más que nada. El ABS se contrae alrededor de un 1 a 2 %, así que una pieza de 120 mm quiere acortarse entre 1,2 y 2,4 mm. Una de 20 mm del mismo material solo quiere hacerlo entre 0,2 y 0,4 mm, y por lo general se queda en su lugar.

**Prueba en este orden:**

1. Limpia la cama y ponla dentro del rango de temperatura del material.
2. Corta las corrientes de aire. Una ventana o un aire acondicionado alcanzan para levantar una esquina.
3. Agrega un borde de 5 a 10 mm. Le da a cada esquina más superficie de agarre.
4. Usa un gabinete con ABS y materiales similares.
5. Cambia la pieza: redondea las esquinas de la base y evita los bloques macizos grandes; usa paredes y relleno.

Si una pieza se levanta hagas lo que hagas, piensa en el material. El PLA y el PETG se deforman muy poco, y la [comparación de materiales](/es/guias/pla-petg-tpu-abs/) te ayuda a decidir si de verdad necesitas ABS.

## Hilos

La boquilla gotea mientras viaja de un punto a otro y deja un hilo detrás. El PETG y el TPU lo hacen más que el PLA.

**Prueba en este orden:**

1. Seca el filamento. Es la causa más común y la menos sospechada.
2. Baja la temperatura de la boquilla 5 °C, y otros 5 °C si mejora, siempre dentro del rango de la bobina.
3. Ajusta la retracción con una torre, como explica la [guía de calibración](/es/guias/calibrar-impresora-3d/). Busca la distancia más corta que salga limpia.
4. Activa la opción que evita cruzar las paredes exteriores, para que los hilos queden dentro de la pieza.

Unos pocos pelos finos no son una falla. Una pasada rápida con pistola de calor, o con un encendedor a distancia, los elimina.

## Capas que se separan

La pieza se ve bien, pero al cargarla se abre como un mazo de cartas. La capa nueva no fundió lo suficiente a la anterior como para unirse.

**Prueba en este orden:**

1. Sube la temperatura de la boquilla de 5 a 10 °C.
2. Reduce el ventilador. El ABS prefiere muy poco o nada, y el PETG menos que el PLA.
3. Revisa la altura de capa. Por encima del 80 % del diámetro de la boquilla, 0,32 mm con una de 0,4 mm, la línea casi no se aplasta contra la de abajo.
4. Baja la velocidad, por si el hotend no llega a calentar el plástico a tiempo.
5. Gira la pieza para que la carga no tire de las capas. Ningún ajuste logra que una impresión sea tan fuerte entre capas como a lo largo de ellas.

Si las paredes altas de ABS se abren solas mientras se imprimen, es warping que ocurre más arriba. Lo resuelve un gabinete.

## Subextrusión

Paredes finas, huecos entre líneas, cara superior áspera o un extrusor que hace clic dicen lo mismo: sale menos plástico del que pidió el laminador.

Primero averigua si pasa **siempre o solo al imprimir rápido**. Si es solo a velocidad, el hotend llegó a su límite.

**Ejemplo:** un perfil con línea de 0,45 mm, capas de 0,28 mm y 150 mm/s.

```
caudal necesario = 0,45 × 0,28 × 150 = 18,9 mm³/s
```

Si ese hotend llega a 12 mm³/s, la velocidad máxima con esas líneas es 12 ÷ (0,45 × 0,28) = 95 mm/s. Ningún otro ajuste lo va a resolver. Comprueba tus números en la [calculadora de caudal](/es/calculadora-caudal-volumetrico/).

Si pasa a cualquier velocidad, busca en este orden:

1. Una boquilla parcialmente tapada. Límpiala con una extracción en frío o cámbiala; es un consumible.
2. Polvo en el engranaje del extrusor, o mala tensión de la palanca.
3. Una bobina enredada o que gira con dificultad.
4. Un valor incorrecto en la máquina. Compruébalo con la [calculadora de E-steps](/es/calculadora-e-steps/).
5. Un flujo ajustado para otro filamento.

## Primera capa

Casi todo lo que falla en la tercera hora se decidió en los primeros cinco minutos. Mira las líneas:

- **Redondas, separadas y fáciles de despegar:** la boquilla está lejos. Bájala de a 0,02 mm.
- **Transparentes, ásperas o rasgadas:** está muy cerca. Súbela en la misma medida.
- **Planas, unidas entre sí y con superficie lisa:** está bien.
- **Bien en una esquina y mal en otra:** la cama no está nivelada o su malla quedó desactualizada.

Si la altura está bien y aun así no se pega, la cama tiene grasa. Lávala con agua caliente y detergente, sécala y evita tocar la superficie.

También ocurre lo contrario. El PETG puede pegarse tanto a una placa de PEI liso que la daña. Prusa recomienda una placa texturada o satinada, o adhesivo en barra como separador.

## Capas corridas

Desde cierta altura, toda la impresión aparece desplazada. La impresora perdió su posición y no lo sabe.

1. Comprueba que las correas estén tensas y los prisioneros de las poleas, ajustados.
2. Mueve los ejes a mano con la impresora apagada. Tienen que correr suaves en todo su recorrido.
3. Busca un choque: un voladizo levantado que golpeó la boquilla. Si se corre siempre a la misma altura del mismo modelo, es esto.
4. Baja la aceleración si solo pasa en impresiones rápidas.

## Pata de elefante

El primer milímetro es más ancho que el resto porque el peso de la pieza y la cama caliente lo aplastan. Importa cuando la pieza tiene que entrar en algún lado.

Sube un poco la boquilla en la primera capa, baja la cama 5 °C o usa la compensación de pata de elefante del laminador. Si la pieza la diseñas tú, un chaflán de 0,4 a 0,5 mm en el borde inferior lo resuelve para siempre y ayuda en todos los ajustes de la [guía de tolerancias](/es/guias/tolerancias-impresion-3d/).

## Lleva un registro

Anota la fecha, el modelo, el material, qué falló y qué lo arregló. Alcanza con una línea por falla. Después de unos meses te sirve para dos cosas: muestra el patrón, como una bobina o una esquina de la cama, y te da la tasa real de fallas, que necesitas para saber [cuánto cuesta de verdad una impresión](/es/guias/costo-impresion-3d/).

## Errores comunes

- **Copiar el arreglo de otro sin tener el mismo síntoma.** "Sube la temperatura" cura la separación y empeora los hilos.
- **Saltarse las causas simples.** Limpiar la cama lleva un minuto. Rehacer un perfil, una tarde.
- **Probar con la pieza grande.** Reproduce la falla en algo chico. Una prueba de 20 minutos enseña lo mismo que una de 9 horas.
- **Dejar correr una mala impresión.** Si la primera capa está mal, cancela. No va a mejorar sola.
