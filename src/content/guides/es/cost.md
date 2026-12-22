---
title: "Cómo calcular el costo real de una impresión 3D"
description: "Calcula cuánto cuesta de verdad una impresión 3D: filamento, luz, desgaste de la impresora, fallas y tu tiempo, con fórmulas y un ejemplo completo."
h1: "Cómo calcular el costo real de una impresión 3D"
lede: "El filamento es el número que todos miran y casi nunca el que define el costo. Esta guía suma cada parte de la cuenta, línea por línea, con un ejemplo completo que puedes rehacer con tus datos."
blurb: "Filamento, luz, desgaste, fallas y mano de obra, sumados línea por línea con un ejemplo completo."
published: "2026-12-22"
updated: "2026-12-22"
faqs:
  - q: "¿Cuál es el mayor costo de la impresión 3D?"
    a: "En piezas sueltas suele ser el tiempo de trabajo. En el ejemplo de esta guía, 12 minutos de trabajo son el 49 % del costo y el filamento, el 28 %. En impresiones largas con poca intervención, o en lotes, pesan más el material y el tiempo de máquina."
  - q: "¿Cuánta electricidad consume una impresora 3D?"
    a: "Depende de la impresora, la temperatura de la cama y el ambiente, así que conviene medirlo con un medidor de consumo durante una impresión entera. Una impresora que promedia 110 W usa 0,11 kWh por hora; a 0,20 por kWh son unos 0,02 por hora."
  - q: "¿Cómo estimo la vida útil de una impresora?"
    a: "Piensa en horas de impresión, no en años. Multiplica las horas que imprimes por día por los días al año y por los años que piensas conservarla. Cuatro horas al día, 250 días al año, durante cuatro años, son 4.000 horas."
  - q: "¿Hay que contar la mano de obra si imprimo por afición?"
    a: "No, si lo que quieres saber es cuánto dinero te costó la pieza. Sí, si la vendes o si estás decidiendo entre imprimirla y comprarla, porque ese tiempo sale de algún lado."
  - q: "¿Los soportes cuentan en el costo?"
    a: "Sí. Soportes, borde, falda y purga son filamento que pagaste y tiempo que la impresora trabajó. Usa el peso total que informa el laminador, no el de la pieza terminada."
---

Cuando alguien pregunta cuánto costó una impresión, lo habitual es pesarla, multiplicar por el precio de la bobina y listo. Esa respuesta alcanza para un llavero hecho para uno mismo. Se queda muy corta si vendes piezas, si comparas imprimir con comprar o si quieres saber si una segunda impresora se pagaría sola.

Una impresión tiene seis costos. Cuatro ocurren mientras la máquina trabaja y dos, porque interviene una persona.

## Las seis líneas de la cuenta

| Línea | De qué depende | De dónde sale el dato |
|---|---|---|
| Material | gramos | el laminador |
| Electricidad | horas y potencia media | un medidor de consumo y tu factura |
| Desgaste de la impresora | horas | lo que pagaste y cuánto va a durar |
| Impresiones fallidas | tu tasa de fallas | tu propio registro |
| Mano de obra | minutos de trabajo | un cronómetro |
| Extras | por pieza | embalaje, tornillos, insertos |

Las fórmulas son cortas:

```
material     = gramos ÷ 1000 × precio por kg
electricidad = vatios ÷ 1000 × horas × precio por kWh
desgaste     = (precio de la impresora ÷ horas de vida + mantenimiento por hora) × horas
fallas       = costo de imprimir ÷ (1 − tasa de fallas) − costo de imprimir
mano de obra = minutos ÷ 60 × tarifa por hora
```

El "costo de imprimir" es la suma de las tres primeras líneas: lo que la máquina consume en cada intento, salga bien la pieza o no.

## Paso 1: material

Lamina el modelo con el perfil que vas a usar de verdad y lee el peso total. Ese total tiene que incluir soportes, borde y purga, porque también los pagas. Si tu laminador solo muestra metros, la [calculadora de filamento](/es/calculadora-de-filamento/) los convierte a gramos según el material.

Después usa el precio por kilogramo que realmente pagaste, con el envío incluido. Una bobina de 750 g que costó 18 sale a 24 por kilogramo, no a 18.

**Ejemplo:** un soporte de pared usa 85 g de filamento a 24 por kg. El material cuesta 85 ÷ 1000 × 24 = **2,04**.

## Paso 2: electricidad

La potencia impresa en la fuente es el máximo que la impresora podría consumir. El promedio es mucho menor, porque el calentador de la cama está apagado buena parte del tiempo. La forma confiable de saberlo es conectar la impresora a un medidor de consumo, hacer una impresión completa y dividir:

```
vatios promedio = kWh del medidor ÷ horas × 1000
```

**Ejemplo:** el medidor marca 0,495 kWh después de una impresión de 4,5 horas. El promedio es 0,495 ÷ 4,5 × 1000 = 110 W. A 0,20 por kWh, la impresión gastó 0,11 × 4,5 × 0,20 = **0,10** de electricidad.

Para el precio por kWh, divide el total de la factura por las unidades consumidas. Así quedan incluidos los cargos fijos y los impuestos.

## Paso 3: desgaste de la impresora

Una impresora es un consumible que dura mucho. Divide lo que costó por las horas de impresión que esperas sacarle y cada hora lleva su parte. Suma aparte lo que vas reemplazando: boquillas, placas, correas, ventiladores.

**Ejemplo:** una impresora de 600 que debería durar 4.000 horas cuesta 0,15 por hora. Agrega 0,06 por hora de mantenimiento. En 4,5 horas son 0,21 × 4,5 = **0,95**, más de nueve veces la electricidad.

Si no conoces la vida útil, constrúyela con tus hábitos. Imprimir 4 horas al día, 250 días al año, durante 4 años, son 4.000 horas. Equivocarte por mil horas cambia este ejemplo en unas décimas, así que una estimación razonable alcanza para empezar.

## Paso 4: impresiones fallidas

Si 6 de cada 100 impresiones terminan en la basura, las 94 buenas pagan las 100. Por eso la fórmula divide por uno menos la tasa de fallas en vez de sumar un 6 %.

**Ejemplo:** hasta aquí, imprimir cuesta 2,04 + 0,10 + 0,95 = 3,08. Dividido por 0,94 da 3,28, así que las fallas agregan **0,20** a cada pieza buena.

Cuenta las fallas en tu propio registro. Una pieza alta y fina, o un material que nunca usaste, va a fallar más que tu promedio, y es justo usar una tasa mayor para ese trabajo.

## Paso 5: mano de obra y extras

La mano de obra es el tiempo que trabajas tú, no el que trabaja la impresora. Preparar el archivo, vigilar la primera capa, retirar la pieza, limpiar soportes y embalar cuentan. Las horas del medio, no.

**Ejemplo:** 12 minutos a 18 por hora son 12 ÷ 60 × 18 = **3,60**. Una caja y dos tornillos agregan **0,40** de extras.

## El ejemplo completo

| Línea | Cálculo | Monto | Parte |
|---|---|---|---|
| Material | 85 ÷ 1000 × 24 | 2,04 | 28 % |
| Electricidad | 0,11 × 4,5 × 0,20 | 0,10 | 1 % |
| Desgaste | 0,21 × 4,5 | 0,95 | 13 % |
| Fallas | 3,08 ÷ 0,94 − 3,08 | 0,20 | 3 % |
| Mano de obra | 12 ÷ 60 × 18 | 3,60 | 49 % |
| Extras | caja y tornillos | 0,40 | 5 % |
| **Total** | | **7,28** | |

Los montos están redondeados a dos decimales, así que sumar las filas a mano puede diferir en un centavo. Puedes [abrir este mismo ejemplo en la calculadora de costos](/es/calculadora-costo-impresion-3d/?g=85&pk=24&h=4.5&w=110&kwh=0.2&pp=600&life=4000&mnt=0.06&lm=12&lr=18&fail=6&ex=0.4) y reemplazar los números por los tuyos.

## Qué conviene mejorar

Ver la forma de la cuenta te dice dónde rinde el esfuerzo. Partiendo de los 7,28 de arriba, cambia una sola cosa por vez:

| Cambio | Costo nuevo | Diferencia |
|---|---|---|
| Filamento un 20 % más barato | 6,85 | −0,43 |
| De 12 a 8 minutos de trabajo | 6,08 | −1,20 |
| La electricidad cuesta el doble | 7,39 | +0,11 |
| Las fallas pasan del 6 % al 15 % | 7,63 | +0,35 |

Cuatro minutos de trabajo valen casi el triple que un 20 % de descuento en filamento. En una pieza suelta, un diseño que no exige limpiar soportes ahorra más que cualquier material barato. La guía para [diseñar piezas sin soportes](/es/guias/disenar-sin-soportes/) es un buen punto de partida.

En un lote cambia el panorama. Imprime ocho soportes en una misma cama, con 8 minutos de preparación para toda la cama y 4 minutos de trabajo por pieza, y cada uno necesita 5 minutos en vez de 12. La mano de obra baja de 3,60 a 1,50 y el costo por pieza, de 7,28 a 5,18. Imprimir no se abarató: la misma preparación se repartió entre ocho piezas.

## Errores comunes

- **Contar el tiempo de impresión como mano de obra.** No estás parado al lado de la máquina cuatro horas y media. El tiempo de máquina ya se paga en el desgaste.
- **Usar el precio de la bobina como precio por kilogramo.** Hay bobinas de 500 g, 750 g y 1 kg. Convierte siempre.
- **Pesar la pieza terminada.** Lo que tiraste costó lo mismo por gramo que lo que guardaste.
- **Quedarse en el costo.** El costo marca el punto en que no ganas ni pierdes. El precio lleva además ganancia, impuestos y comisiones; la guía sobre [cómo cotizar impresiones 3D para clientes](/es/guias/como-cotizar-impresion-3d/) sigue desde aquí.

Una vez al mes, compara el cálculo con la realidad: el medidor de consumo, las bobinas vacías y tu registro de fallas. Si las estimaciones se mantienen cerca de esos tres datos, puedes confiar en el número de la última fila.
