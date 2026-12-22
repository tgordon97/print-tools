---
title: "Tolerancias en impresión 3D: holguras para que encajen"
description: "Diseña piezas impresas en 3D que encajen: mide la holgura de tu impresora y úsala en ajustes a presión, deslizantes, agujeros, tapas y clips, con ejemplos."
h1: "Tolerancias en impresión 3D: cómo diseñar piezas que encajan"
lede: "Dos piezas dibujadas a la misma medida nunca encajan. El espacio que necesitan depende de tu impresora, así que mídelo una vez y usa ese número en cada diseño. Aquí tienes cómo hacer las dos cosas."
blurb: "Mide una vez la holgura de tu impresora y úsala en ejes, tapas, uniones y clips."
published: "2026-12-22"
updated: "2026-12-22"
faqs:
  - q: "¿Qué holgura uso en piezas impresas en 3D?"
    a: "La que te dé tu propia prueba. Si necesitas un primer valor antes de probar, empieza con 0,2 mm en el diámetro para un ajuste firme y 0,4 mm para uno fácil, imprime una muestra chica y corrige. Las impresoras, los materiales y los perfiles varían demasiado para dar una cifra universal."
  - q: "¿Qué diferencia hay entre tolerancia y holgura?"
    a: "La holgura es el espacio que diseñas entre dos piezas. La tolerancia es cuánto puede apartarse cada pieza impresa del plano. La holgura tiene que ser mayor que la tolerancia sumada de las dos piezas; si no, algunos pares no van a entrar."
  - q: "¿Por qué los agujeros salen más chicos?"
    a: "El laminador convierte el círculo en tramos rectos, el plástico tira hacia adentro en las curvas cerradas y se contrae al enfriarse. Los agujeros chicos sufren más, porque el error es una parte mayor del diámetro."
  - q: "¿Conviene usar la compensación de agujeros del laminador?"
    a: "Funciona, pero corrige en un solo lugar. Si la holgura está en el modelo, deja la compensación en cero. Usar las dos afloja el ajuste, y quien imprima tu archivo va a obtener otro resultado."
  - q: "¿Cómo ajusto una pieza impresa a un eje metálico o un rodamiento?"
    a: "Mide el objeto real con un calibre en vez de confiar en su medida nominal y suma la holgura del ajuste que quieres. Solo se imprime el agujero, así que una sola de las piezas aporta error de impresión."
---

Un eje de 10 mm no entra en un agujero de 10 mm, ni siquiera en un taller de mecanizado. En una impresora 3D es más difícil todavía: la línea de plástico es más ancha que el error que quieres controlar, el material se contrae y los círculos están hechos de tramos rectos. La solución no es una impresora mejor, sino un espacio conocido y puesto a propósito.

## Holgura, tolerancia y el número del plano

Hay tres conceptos que se confunden:

- **Medida nominal** es lo que dibujas: un eje de 10 mm.
- **Tolerancia** es cuánto puede apartarse la pieza impresa: 10 ± 0,1 mm.
- **Holgura** es el espacio que dejas para que las piezas entren a pesar de eso: un agujero de 10,3 mm.

La holgura se puede dar en el diámetro o por lado, y confundirlos duplica o reduce a la mitad el espacio. En esta guía, y en las herramientas del sitio, un ajuste redondo se da **en el diámetro** y uno plano, **por lado**:

```
holgura en el diámetro = diámetro del agujero − diámetro del eje
espacio por lado       = holgura en el diámetro ÷ 2
```

## Mide tu impresora una vez

Los consejos generales, como "deja 0,2 mm", son un promedio de máquinas ajenas. En quince minutos tienes tu propia cifra:

1. Abre el [generador de prueba de tolerancias](/es/generador-prueba-de-tolerancias/) y elige un perno parecido a las medidas que usas. Por defecto es de 8 mm.
2. Imprime la placa y el perno con tu perfil y material habituales. Deja que se enfríen por completo.
3. Prueba el perno a mano en cada agujero, del más grande al más chico.
4. Anota tres números: dónde entra con presión firme, dónde se desliza sin juego y dónde cae libre.

**Ejemplo de resultado** de una impresora con PETG. El tuyo va a ser distinto:

| Ajuste | Holgura grabada | Para qué sirve |
|---|---|---|
| A presión | 0,15 mm | piezas que se unen una vez y quedan así |
| Deslizante | 0,25 mm | tapas, cajones, bisagras |
| Suelto | 0,35 mm | piezas que se arman y desarman seguido |

Guarda esa tabla junto a tu perfil. Solo vale para ese material y ese perfil.

## Cómo aplicarla: ejes y agujeros

Elige qué pieza modificar y deja la otra en su medida nominal. Como regla, modifica el agujero, porque el eje muchas veces es comprado: un tornillo, un tubo, un rodamiento.

**Ejemplo:** un eje impreso de 12 mm que tiene que girar en un agujero impreso. Con el ajuste deslizante de la tabla, el agujero mide 12 + 0,25 = **12,25 mm**.

Si el eje es una varilla metálica, mídela. Una varilla "de 12 mm" que marca 11,96 mm necesita un agujero de 11,96 + 0,25 = 12,21 mm.

## Caras planas: tapas, cajones y cajas

Una tapa tiene dos lados y cada uno se lleva la mitad de la holgura. Con el mismo ajuste deslizante son 0,25 ÷ 2 = 0,125 mm por lado.

**Ejemplo:** la abertura de una caja mide 80 × 50 mm. El reborde de la tapa debería medir:

```
largo = 80 − 2 × 0,125 = 79,75 mm
ancho = 50 − 2 × 0,125 = 49,75 mm
```

Las caras largas perdonan menos que los pernos redondos. Una pared de 150 mm puede curvarse un poco, así que en tapas grandes agrega algo más de espacio. El [generador de cajas](/es/generador-de-cajas-parametricas/) pide la holgura por lado y la aplica por ti.

## Por qué los agujeros salen chicos

Una de las causas se puede calcular. Muchos programas exportan los círculos como polígonos con las esquinas sobre la circunferencia, de modo que los lados rectos quedan por dentro. Lo que encuentra el eje es la distancia entre lados:

```
medida entre lados = diámetro × cos(180° ÷ cantidad de segmentos)
```

| Segmentos en un agujero de 8 mm | Medida real entre lados | Se pierde |
|---|---|---|
| 16 | 7,85 mm | 0,15 mm |
| 32 | 7,96 mm | 0,04 mm |
| 64 | 7,99 mm | 0,01 mm |

Con 16 segmentos pierdes tanto como un ajuste a presión entero antes de que la impresora arranque. Exporta con más resolución y esta causa desaparece; quedan solo las de la impresora.

## La orientación cambia el ajuste

Un agujero impreso de pie, con el eje vertical, se dibuja como un anillo en cada capa y sale redondo. El mismo agujero acostado se arma como una pila de escalones, su parte superior se cae y termina más bajo que ancho. Si un agujero horizontal tiene que ser preciso:

- gira la pieza para que quede vertical, si la resistencia lo permite;
- usa forma de gota, que no necesita soporte, como explica la guía para [diseñar piezas sin soportes](/es/guias/disenar-sin-soportes/);
- o imprímelo un poco más chico y termínalo con una broca.

La primera capa también complica. Se aplasta contra la cama y se expande hacia afuera, el efecto llamado pata de elefante. Un chaflán de 0,4 a 0,5 mm en cada borde que toca la cama lo saca del ajuste.

## Cuando se suman varias piezas

Los errores se acumulan. Cinco separadores impresos en fila, cada uno hasta 0,1 mm más grueso, pueden medir 0,5 mm más que el plano. Si van entre dos puntos fijos, una holgura de 0,2 mm no te salva. O dejas espacio para el peor caso, o haces ajustable una de las piezas, con una ranura en lugar de un agujero.

Lo mismo pasa con dos pernos y dos agujeros. Si la distancia entre pernos falla por 0,2 mm, no entra ninguno, por bueno que sea cada agujero. Haz uno redondo, que ubica la pieza, y el otro alargado, que perdona.

## Clips: deja que el plástico se doble

Un clip es una pequeña viga que se dobla al entrar y vuelve a su lugar. Lo que la rompe es la deformación, que en un clip recto de espesor constante es aproximadamente:

```
deformación = 1,5 × espesor × desplazamiento ÷ largo²
```

**Ejemplo:** un clip de 2 mm de espesor que tiene que moverse 1 mm.

| Largo | Deformación |
|---|---|
| 10 mm | 3,0 % |
| 15 mm | 1,3 % |
| 20 mm | 0,75 % |

Duplicar el largo divide la deformación por cuatro, así que cuando un clip se rompe, alárgalo antes de engrosarlo. Compara el resultado con la deformación en el límite elástico que figura en la ficha técnica de tu filamento y quédate bastante por debajo. Imprime el clip acostado, para que las capas corran a lo largo y no lo crucen, y pon un radio en la base. El PETG perdona mucho más que el PLA, como explica la [comparación de materiales](/es/guias/pla-petg-tpu-abs/).

## Errores comunes

- **Aplicar la holgura dos veces.** Agrandar el agujero y achicar el eje duplica el espacio. Elige uno.
- **Probar con un material e imprimir con otro.** El ABS se contrae entre un 1 y un 2 %, suficiente para trabar un ajuste deslizante.
- **Escalar toda la pieza para aflojarla.** Un 1 % agrega 0,1 mm a un agujero de 10 mm y 1 mm a uno de 100 mm. Cambia la holgura, no la escala.
- **Forzar una pieza tibia.** El plástico recién salido de la cama es más grande y más blando. Espera a que esté a temperatura ambiente antes de juzgar el ajuste.
