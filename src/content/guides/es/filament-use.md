---
title: "Cuánto filamento usa una impresión 3D y cómo estimarlo"
description: "Estima cuánto filamento usa una impresión 3D antes de laminar: paredes, tapas, relleno y soportes, con fórmulas, un ejemplo y control de la bobina."
h1: "Cuánto filamento usa una impresión y cómo estimarlo"
lede: "El laminador da la cifra exacta cuando el modelo ya existe. Esta guía explica de dónde sale, cómo estimarla antes de tener el modelo y cómo saber si alcanza la bobina que tienes en el estante."
blurb: "A dónde van los gramos, cómo estimarlos sin laminador y cómo saber si alcanza la bobina."
published: "2026-12-22"
updated: "2026-12-22"
faqs:
  - q: "¿Cuántos gramos usa una impresión 3D promedio?"
    a: "No hay un promedio útil, porque un llavero y un casco son los dos impresiones. Como referencia, el bloque de 80 × 50 × 30 mm de esta guía usa unos 41 g de PLA con tres paredes y 15 % de relleno, contra 149 g si fuera macizo."
  - q: "¿Cuántas piezas salen de una bobina de 1 kg?"
    a: "Divide 1.000 por los gramos totales de cada pieza y descuenta tu tasa de fallas. Con 41 g por pieza y 5 % de fallas son 1.000 × 0,95 ÷ 41, unas 23 piezas."
  - q: "¿Más relleno hace una pieza mucho más resistente?"
    a: "Por lo general, menos que agregar paredes. La flexión carga la parte exterior, donde están las paredes. En el ejemplo de esta guía, una cuarta pared cuesta 3 g y pasar de 15 % a 30 % de relleno cuesta 19 g."
  - q: "¿Por qué el peso real no coincide con el del laminador?"
    a: "El laminador usa la densidad y el diámetro del perfil de filamento. Si el filamento es más denso, más grueso o se imprime con otro flujo, el peso real cambia. Una diferencia de unos pocos puntos por ciento es normal."
  - q: "¿Cómo estimo el filamento de una impresión multicolor?"
    a: "Suma la purga. Multiplica la cantidad de cambios de color por el volumen que se purga cada vez y por la densidad. En objetos chicos con muchos cambios, la purga puede pesar más que el modelo."
---

La pregunta "¿cuánto filamento va a usar?" aparece en tres momentos: antes de comprar una bobina, antes de cotizar un trabajo y antes de empezar una impresión larga con media bobina. El laminador responde la última en segundos. Para las otras dos conviene saber estimar, y aun con laminador sirve entender qué ajuste mueve el número.

## A dónde van los gramos

Una impresión casi nunca es maciza. El plástico se reparte en cinco lugares:

1. **Paredes:** la cáscara vertical, de dos a cuatro líneas.
2. **Tapa y base:** unas pocas capas macizas.
3. **Relleno:** una trama liviana en lo que queda.
4. **Soportes, borde y falda:** se tiran, pero se pagan.
5. **Purga:** lo que sale al empezar y en cada cambio de color.

En piezas chicas y medianas, las dos primeras juntas muchas veces pesan más que el relleno. Por eso bajar el relleno decepciona a tanta gente que quiere ahorrar plástico.

## De volumen a gramos

El peso es el volumen por la densidad, y el largo es el peso dividido por lo que pesa un metro:

```
gramos = volumen en cm³ × densidad
metros = gramos ÷ gramos por metro
```

| Material | Densidad | Gramos por metro (1,75 mm) |
|---|---|---|
| PLA | 1,24 g/cm³ | 2,98 |
| PETG | 1,27 g/cm³ | 3,05 |
| TPU | 1,21 g/cm³ | 2,91 |
| ABS | 1,04 g/cm³ | 2,50 |

Son valores típicos; la densidad exacta está en la ficha técnica del fabricante. La [calculadora de filamento](/es/calculadora-de-filamento/) convierte en los dos sentidos, también para otros materiales y diámetros.

## Estimar sin laminador

Para piezas con forma de caja alcanza un lápiz. **Ejemplo:** un bloque de 80 × 50 × 30 mm en PLA, con tres paredes de 0,45 mm, cinco capas macizas de 0,2 mm arriba y abajo, y 15 % de relleno.

**Espesor de la cáscara.** Paredes: 3 × 0,45 = 1,35 mm. Tapa y base: 5 × 0,2 = 1 mm cada una.

**Paredes.** El contorno es 80 × 50 = 4.000 mm². Por dentro de las paredes quedan 77,3 × 47,3 = 3.656 mm². La diferencia, 344 mm², por 30 mm de alto da 10,3 cm³.

**Tapa y base.** 3.656 mm² × 2 mm = 7,3 cm³.

**Relleno.** 3.656 mm² × 28 mm × 15 % = 15,4 cm³.

| Parte de la impresión | Volumen | Peso en PLA | Proporción |
|---|---|---|---|
| Paredes | 10,3 cm³ | 12,8 g | 31 % |
| Tapa y base | 7,3 cm³ | 9,1 g | 22 % |
| Relleno | 15,4 cm³ | 19,0 g | 47 % |
| **Total** | **33,0 cm³** | **40,9 g** | |

El mismo bloque totalmente macizo tendría 120 cm³ y 148,8 g. La impresión usa el 27 % de eso. A 20 por kg, esos 40,9 g son 0,82 de material y 13,7 m de filamento.

En formas irregulares, separa la pieza en dos o tres cajas y cilindros y súmalos. Una estimación con un 20 % de error alcanza para decidir una compra. Para un presupuesto, lamina.

## Qué mueve el número

Partiendo del mismo bloque:

| Cambio | Peso | Diferencia |
|---|---|---|
| Caso base | 40,9 g | |
| Una cuarta pared | 44,2 g | +3,3 g |
| Relleno de 15 % a 30 % | 59,9 g | +19,0 g |
| Todo 1,5 veces más grande | 117,8 g | +76,9 g |

De esta tabla salen dos lecciones. Si necesitas resistencia, agrega paredes antes que relleno: cuestan menos y trabajan donde está el esfuerzo. Y el tamaño manda sobre todo lo demás. A 1,5 veces el tamaño, el volumen crece 3,375 veces, pero el peso solo 2,88, porque la cáscara conserva su espesor. Aun así, una versión "un poco más grande" casi triplica la cuenta.

## No olvides lo que se tira

**Los soportes** pueden sumar desde nada hasta la mitad del peso de la pieza, y solo el laminador te lo puede decir. Si la cifra parece alta, gira la pieza o cambia la forma: la guía para [diseñar sin soportes](/es/guias/disenar-sin-soportes/) muestra cómo.

**La purga** define el peso de las impresiones multicolor chicas.

```
purga en gramos = cambios de color × volumen de purga en mm³ ÷ 1000 × densidad
```

**Ejemplo:** 200 cambios de 150 mm³ cada uno son 30 cm³, o sea 37,2 g de PLA que van a la basura. Imprimir varias copias a la vez reparte esa purga, porque la cantidad de cambios depende de las capas y no de cuántos objetos haya.

**Las fallas** también cuentan. Si falla el 5 % de tus impresiones, compra un 5 % más.

## ¿Alcanza la bobina que tienes?

Pésala, resta la bobina vacía y compara. **Ejemplo:** la balanza marca 640 g y una bobina vacía idéntica pesa 190 g, así que quedan 450 g, que en PLA son 151 m.

Si el trabajo necesita 400 g, entra y sobran 50 g. Deja igual un margen de alrededor del 5 %, 20 g en este caso, por tres motivos: la estimación del laminador no es perfecta, la balanza de cocina tampoco, y los últimos metros suelen venir doblados o trabados en la bobina.

Si no tienes una bobina vacía idéntica, busca el peso impreso en el costado o en la web del fabricante. Adivinar puede costarte más de 50 g de error, porque las bobinas de plástico y las de cartón pesan muy distinto. Pesa la tuya cada vez que termines una y anótalo en la etiqueta de la siguiente.

Si el filamento no va a alcanzar, hay opciones antes de cancelar. La mayoría de las impresoras tiene un sensor de fin de filamento o una pausa en la capa que elijas. Planea el cambio a una altura donde no moleste una marca.

## De gramos a dinero

El material es una línea del total. En una pieza suelta típica es entre un cuarto y un tercio del costo real, muy por detrás de tu tiempo. Cuando tengas los gramos, llévalos a la [calculadora de costos](/es/calculadora-costo-impresion-3d/) o lee la guía sobre [cuánto cuesta de verdad una impresión 3D](/es/guias/costo-impresion-3d/).

## Errores comunes

- **Estimar con el volumen macizo.** El volumen que muestra tu programa de CAD supone una pieza maciza. En el ejemplo da tres veces y media más de lo real.
- **Bajar el relleno para ahorrar.** Pasar de 15 % a 10 % en el bloque ahorra 6,3 g. Cambiar la orientación para quitar soportes muchas veces ahorra más.
- **Confundir diámetros.** Un metro de filamento de 2,85 mm pesa 2,65 veces lo que uno de 1,75 mm. Revisa el perfil antes de convertir.
- **Ignorar la densidad al cambiar de material.** La misma pieza en ABS pesa un 16 % menos que en PLA con el mismo volumen. Que sea más liviana no significa que le falte algo.
