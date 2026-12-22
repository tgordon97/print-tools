---
title: "PLA, PETG, TPU o ABS: qué filamento usar en cada caso"
description: "¿PLA, PETG, TPU o ABS? Compara temperaturas, calor, resistencia, warping y costo por pieza, y elige con un camino de decisión simple y números reales."
h1: "PLA, PETG, TPU o ABS: cuándo usar cada uno"
lede: "Cuatro materiales cubren casi todo lo que hace una impresora hogareña. El correcto depende de lo que la pieza va a soportar, no de cuál es mejor en los papeles. Esta guía los compara y te da una forma rápida de decidir."
blurb: "Temperaturas, ventajas y puntos débiles de los cuatro filamentos comunes, con una forma rápida de elegir."
published: "2026-12-22"
updated: "2026-12-22"
faqs:
  - q: "¿El PETG es más resistente que el PLA?"
    a: "Depende de qué entiendas por resistente. El PLA es más rígido y se dobla menos, pero es frágil y se parte. El PETG se dobla antes de romperse y sus capas se unen bien, así que aguanta mejor los golpes y la flexión repetida."
  - q: "¿Se puede usar PLA en exteriores?"
    a: "No es buena idea. El PLA resiste poco los rayos UV y empieza a ablandarse y deformarse por encima de unos 60 °C, una temperatura a la que puede acercarse una pieza oscura al sol o dentro de un auto cerrado. Para la mayoría de las piezas de exterior, usa PETG."
  - q: "¿Hace falta un gabinete para imprimir ABS?"
    a: "En la práctica, sí. El ABS se contrae al enfriarse, y una corriente de aire enfría primero las capas exteriores, lo que levanta las esquinas y abre las paredes. Además desprende vapores que incluyen estireno, así que la ventilación importa tanto como el gabinete."
  - q: "¿Puedo imprimir TPU con un extrusor Bowden?"
    a: "Los TPU más duros suelen funcionar si vas despacio. Cuanto más blando es el filamento, más se comprime y se dobla dentro de un tubo largo, por eso un extrusor directo facilita mucho las cosas."
  - q: "¿Cuál es el mejor filamento para empezar?"
    a: "PLA. Es económico, casi no se despega de la cama y da buen detalle. Aprende a usar la impresora con él y pasa al PETG cuando una pieza necesite más tenacidad o resistencia al calor."
sources:
  - name: "Base de conocimiento de Prusa: PLA (en inglés)"
    url: "https://help.prusa3d.com/article/pla_2062"
  - name: "Base de conocimiento de Prusa: PETG (en inglés)"
    url: "https://help.prusa3d.com/article/petg_2059"
  - name: "Base de conocimiento de Prusa: materiales flexibles (en inglés)"
    url: "https://help.prusa3d.com/article/flexible-materials_2057"
  - name: "Base de conocimiento de Prusa: ABS (en inglés)"
    url: "https://help.prusa3d.com/article/abs_2058"
---

Elegir filamento preguntando cuál es el más fuerte no lleva a nada, porque cada uno de estos cuatro gana en algo distinto. El PLA es rígido, el PETG es tenaz, el TPU se dobla y vuelve, el ABS aguanta el calor. Sirve más preguntarse qué va a intentar romper la pieza: una carga constante, un golpe, el calor, el sol o la flexión continua.

## La respuesta corta

- **PLA** para maquetas, prototipos, plantillas, organizadores y todo lo que viva bajo techo y sin calor.
- **PETG** para piezas funcionales: soportes, clips, recipientes, cosas que van afuera o cerca del agua.
- **TPU** para lo que tiene que flexionar, agarrar o absorber un golpe: patas, juntas, topes, fundas.
- **ABS** para piezas que se calientan o que quieres alisar o pegar con acetona, si tienes gabinete y ventilación.

Si dos de ellos sirven, imprime el más fácil. De más fácil a más difícil: PLA, PETG, ABS y TPU. Los dos últimos cambian de lugar según tengas gabinete o extrusor directo.

## Tabla comparativa

Las temperaturas salen de las páginas de Prusa que figuran al final y son puntos de partida. Siempre manda el rango impreso en tu bobina.

| | PLA | PETG | TPU | ABS |
|---|---|---|---|---|
| Boquilla | 210–215 °C | 230–240 °C | 230–245 °C | 255 °C |
| Cama | 60 °C | 85–90 °C | 60–75 °C | 80–110 °C |
| Gabinete | no | no | no | sí |
| Warping | bajo | bajo | bajo | alto |
| Hilos | pocos | se notan | se notan | pocos |
| Bajo carga | rígido, frágil | tenaz, se dobla antes | flexible | tenaz |
| Calor | se ablanda sobre unos 60 °C | la mayoría de los usos bajo 80 °C | ver ficha técnica | bueno |
| Sol | malo | apto para la mayoría de los usos | ver ficha técnica | malo |
| Densidad | 1,24 g/cm³ | 1,27 g/cm³ | 1,21 g/cm³ | 1,04 g/cm³ |

Dos celdas dicen "ver ficha técnica" a propósito. El TPU es una familia de materiales que se vende en muchas durezas, y una sola cifra sería incorrecta para casi todos.

## PLA: la opción por defecto

El PLA imprime limpio, conserva el detalle fino y casi no se deforma, así que va bien en piezas grandes y planas y en primeros proyectos. Ni siquiera necesita cama caliente, aunque ayuda.

Sus dos límites son claros. Es frágil: un clip fino de PLA funciona algunas veces y después se parte sin avisar. Y cede ante el calor: se ablanda y se deforma por encima de unos 60 °C. Un soporte de teléfono en el tablero del auto, una pieza junto a un radiador o un estante con carga constante en un ambiente cálido van a cambiar de forma poco a poco.

**Elígelo cuando** la pieza es decorativa, tiene que ser rígida o es un prototipo que vas a imprimir tres veces antes de la versión final.

## PETG: el material funcional de todos los días

El PETG cede algo de rigidez y gana tenacidad. Sus capas se unen bien, resiste el agua y la humedad y soporta la mayoría de los usos en exterior por debajo de 80 °C. Si se rompió una pieza de PLA y no sabes qué probar, casi siempre es la respuesta.

Pide un poco más de cuidado:

- Deja más hilos que el PLA, así que seca el filamento y ajusta la retracción.
- Los puentes y voladizos caen más y los soportes cuestan de quitar. Si puedes, evítalos desde el diseño.
- Se pega con fuerza a las superficies lisas. Prusa advierte que no se imprima sobre PEI liso sin un separador, porque puede adherirse demasiado; una placa texturada o una capa de adhesivo en barra evita daños.

**Elígelo cuando** la pieza trabaja: sostiene, aprieta, cuelga, contiene o vive afuera.

## TPU: cuando tiene que flexionar

El TPU tiene buena unión entre capas y poca contracción, y sobrevive a golpes que partirían a los demás. El precio es la velocidad. Prusa sugiere unos 20 mm/s, con un máximo de 30 a 40 mm/s.

Se entiende mejor con los números de una línea normal, de 0,45 mm de ancho y 0,2 mm de alto:

```
caudal a 20 mm/s = 0,45 × 0,2 × 20 = 1,8 mm³/s
caudal a 30 mm/s = 0,45 × 0,2 × 30 = 2,7 mm³/s
```

Una pieza con 50 cm³ de plástico necesita al menos 7,7 horas a la primera velocidad y 5,1 horas a la segunda, sin contar los desplazamientos. Con la [calculadora de caudal](/es/calculadora-caudal-volumetrico/) puedes ver cuánto pide tu línea a cada velocidad.

El TPU también absorbe humedad con facilidad, y húmedo hace burbujas e hilos. Guárdalo en una caja hermética con desecante, y no esperes buenos puentes ni soportes fáciles de quitar.

**Elígelo cuando** la pieza debe doblarse, agarrar, sellar o amortiguar. Lo flexible que se sienta depende tanto de la cantidad de paredes y del relleno como de la dureza de la etiqueta.

## ABS: calor y terminación

El ABS es tenaz, soporta bien el calor y se lija, perfora y pega con facilidad. La acetona alisa su superficie, algo que ninguno de los otros tres permite.

El problema es la contracción, de alrededor del 1 al 2 %. En una pieza de 150 mm de largo son entre 1,5 y 3 mm de movimiento que intenta ocurrir mientras la cama sujeta la base. Las esquinas se levantan y las paredes altas se abren entre capas. Un gabinete mantiene tibio y parejo el aire alrededor de la pieza, y marca la diferencia entre un ABS que funciona y uno que no. Ventila también el ambiente, porque los vapores contienen estireno. El ABS además envejece mal al sol; el ASA es el material emparentado que se hizo para eso.

**Elígelo cuando** la pieza se calienta, o necesita terminación con acetona, y tienes el gabinete.

## Cuánto cuesta cada uno por pieza

El precio por kilogramo es solo la mitad de la comparación, porque las bobinas se venden por peso y las piezas se hacen por volumen. Un plástico más liviano rinde más:

| Material | Peso de una pieza de 50 cm³ | Largo de una bobina de 1 kg (1,75 mm) |
|---|---|---|
| PLA | 62,0 g | 335 m |
| PETG | 63,5 g | 327 m |
| TPU | 60,5 g | 344 m |
| ABS | 52,0 g | 400 m |

Al mismo precio por kilogramo, una pieza de ABS cuesta un 16 % menos de material que la misma en PLA. La [calculadora de filamento](/es/calculadora-de-filamento/) lo resuelve para cualquier peso, largo y precio.

## Un camino rápido para decidir

1. ¿Tiene que doblarse y volver a su forma? **TPU.**
2. ¿Va a superar los 80 °C o necesita alisado con acetona? **ABS**, con gabinete.
3. ¿Va a estar afuera, mojarse, recibir golpes o pasar de unos 60 °C? **PETG.**
4. ¿Nada de lo anterior? **PLA.**

## Errores comunes

- **Cambiar de material para arreglar un problema de diseño.** Un clip que se parte en una esquina interior viva se va a partir con cualquier material. Primero agrega un radio.
- **Reutilizar el perfil de PLA.** Temperatura, flujo, retracción y holguras cambian con el material. Sigue la [guía de calibración](/es/guias/calibrar-impresora-3d/) con cada uno nuevo.
- **Ignorar la dirección de las capas.** Toda pieza impresa es más débil entre capas. Girarla 90° puede importar más que cambiar de filamento.
- **Culpar a la marca antes de secar la bobina.** La humedad imita muchas otras fallas, sobre todo en PETG y TPU.
