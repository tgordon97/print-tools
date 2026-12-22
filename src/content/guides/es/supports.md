---
title: "Diseñar piezas 3D sin soportes: reglas básicas de DFAM"
description: "Diseña piezas que se imprimen sin soportes: la regla de los 45° con números, puentes, agujeros en gota, chaflanes, dividir piezas y elegir orientación."
h1: "Cómo diseñar piezas que se imprimen sin soportes"
lede: "Los soportes cuestan filamento, horas y limpieza, y dejan la peor superficie de la pieza. Casi todos se pueden eliminar en el plano con un puñado de formas. Esto es lo básico del diseño para fabricación aditiva, con números."
blurb: "La regla de los 45°, puentes, agujeros en gota, chaflanes y división: las formas que evitan los soportes."
published: "2026-12-22"
updated: "2026-12-22"
faqs:
  - q: "¿Cuál es el ángulo máximo de voladizo sin soportes?"
    a: "45° respecto de la vertical es la regla segura para la mayoría de las impresoras. Con buena ventilación y capas finas, muchas llegan a 55 o 60° con calidad aceptable. Imprime una prueba de voladizos para saber dónde empieza a caerse el plástico en la tuya."
  - q: "¿Qué largo puede tener un puente sin soportes?"
    a: "Depende del material, la ventilación y la velocidad. Los puentes cortos, de 10 a 20 mm, suelen ser fáciles en PLA; el PETG y el TPU se caen antes. Prueba el largo que necesitas antes de confiarle una cara visible."
  - q: "¿Los soportes de árbol son buena alternativa?"
    a: "Usan menos material y tocan la pieza en menos lugares, así que son una buena segunda opción cuando la forma no se puede cambiar. Igual llevan tiempo y dejan marcas: es mejor no necesitarlos."
  - q: "¿Los chaflanes se imprimen mejor que los redondeos?"
    a: "En los bordes que miran a la cama, sí. Un chaflán de 45° nunca pasa el límite, mientras que un redondeo arranca casi horizontal y se cae. En bordes verticales y caras superiores, un redondeo sale perfecto."
  - q: "¿Dividir una pieza la hace más débil?"
    a: "No necesariamente. Dividirla permite imprimir cada mitad en su dirección más fuerte, y una unión pegada o atornillada puede resistir más que una pieza cuyas capas cruzan la carga. Ubica la unión lejos del punto de mayor esfuerzo."
---

Un soporte es un segundo objeto que imprimes, pagas y tiras. Cuando una pieza necesita muchos, la reacción habitual es buscar mejores ajustes de soportes. La mejor reacción es volver al plano, porque la impresora te está diciendo que esa forma se pensó para otro proceso.

## Lo que cuestan de verdad los soportes

Toma una pieza cuyos soportes agregan 35 g de filamento, 1,5 horas de impresión y 10 minutos de limpieza. Con filamento a 20 por kg, los valores de ejemplo de la calculadora para la máquina y el trabajo a 20 por hora:

| Concepto | Cálculo | Monto |
|---|---|---|
| Filamento | 35 ÷ 1000 × 20 | 0,70 |
| Máquina y electricidad | 1,5 h × 0,15 | 0,23 |
| Fallas al 5 % | 0,93 ÷ 0,95 − 0,93 | 0,05 |
| Limpieza | 10 ÷ 60 × 20 | 3,33 |
| **Total** | | **4,31** |

Es más de la mitad de lo que cuesta entera la pieza de 100 g del ejemplo de la [calculadora de costos](/es/calculadora-costo-impresion-3d/), y tres cuartas partes son tu tiempo. La limpieza es además el momento en que más fácil se rompe un detalle fino.

## La regla de los 45°, con números

Cada capa necesita algo debajo. Cuando una pared se inclina hacia afuera, cada capa sobresale un poco de la anterior:

```
avance por capa  = altura de capa × tan(ángulo desde la vertical)
parte apoyada    = 1 − avance ÷ ancho de línea
```

Para una línea de 0,45 mm:

| Ángulo desde la vertical | Avance, capas de 0,2 mm | Línea apoyada | Línea apoyada, capas de 0,1 mm |
|---|---|---|---|
| 30° | 0,12 mm | 74 % | 87 % |
| 45° | 0,20 mm | 56 % | 78 % |
| 60° | 0,35 mm | 23 % | 62 % |

A 45° más de la mitad de la línea sigue apoyada en la anterior. A 60° queda menos de un cuarto, y se levanta. La última columna muestra la salida cuando el ángulo no se puede cambiar: con capas de la mitad de espesor, una pendiente de 60° queda mejor apoyada que una de 45° con las otras.

## Primero elige la orientación

Antes de cambiar la forma, gira la pieza mentalmente por sus seis caras y hazte tres preguntas:

1. ¿Qué cara es plana y lo bastante grande para apoyar en la cama?
2. ¿Qué orientación deja menos caras mirando hacia abajo?
3. ¿Hacia dónde va a tirar la carga? Las capas se separan con más facilidad de la que se cortan las líneas, así que la fuerza tiene que ir a lo largo de las capas y no despegarlas.

Cuando la 2 y la 3 no coinciden, en piezas que trabajan gana la resistencia y en las decorativas, el aspecto. Una escuadra en L es el caso clásico. De pie necesita soporte bajo el brazo y se rompe en la esquina. Acostada de lado no lo necesita, y las líneas recorren la esquina sin cortarse.

## Seis formas que eliminan soportes

### 1. Chaflán en lugar de redondeo por debajo

Un redondeo en el borde inferior arranca paralelo a la cama, el peor ángulo posible. Un chaflán de 45° en el mismo lugar sale limpio. Deja los redondeos para los bordes verticales y la parte de arriba.

### 2. Cartelas triangulares bajo los estantes

Un estante que sobresale 20 mm de una pared necesita soporte en todo su largo. Una cartela de 45° debajo, de 20 mm de alto, convierte el voladizo en una pendiente y además lo hace mucho más rígido. Cambias material descartable por material útil.

### 3. Agujeros en forma de gota

La parte superior de un agujero horizontal es un voladizo que empeora hasta quedar plano. Reemplaza el arco superior por dos líneas a 45° que se juntan en punta:

```
altura de la punta sobre el centro = radio × 1,414
```

En un agujero de 10 mm, la punta queda a 7,07 mm del centro, 2,07 mm por encima de donde terminaba el círculo. Si no hay tanto lugar, corta la punta plana y deja que la impresora haga un puente corto. El eje sigue apoyando en la parte redonda de abajo.

### 4. Puentes en lugar de voladizos

Una línea sujeta en los dos extremos puede cruzar un vacío que sería imposible con una punta libre. Si un techo plano es inevitable, dale dos paredes donde apoyarse. Funcionan los puentes rectos y cortos; no funciona un puente con un agujero en el medio, porque las líneas que lo rodean no tienen de dónde agarrarse.

### 5. La capa de sacrificio

Un alojamiento para cabeza de tornillo impreso boca abajo tiene un anillo con un agujero en el centro, justo el caso que falla. Cierra el agujero con una sola capa de 0,2 mm. La impresora cruza todo el círculo sin problemas y después la abres con el tornillo o con una broca.

### 6. Aberturas en rombo y en arco

Las ventanas, las ventilaciones y los huecos para aligerar no tienen que ser rectángulos. Un cuadrado girado 45° o un arco terminado en punta se imprime sin soportes en cualquier tamaño.

## Dividir la pieza y unirla bien

Algunas formas necesitan soportes en todas las orientaciones. La esfera es una: córtala por la mitad, imprime las dos partes sobre su cara plana y pégalas. La unión queda en un lugar previsible y las dos superficies salen limpias.

Para que la unión quede alineada:

- agrega dos pernos con sus agujeros, con la holgura que mediste en tu impresora, como explica la guía de [tolerancias](/es/guias/tolerancias-impresion-3d/);
- haz uno de los agujeros un poco alargado, para que los errores chicos no traben el armado;
- ubica el corte donde el ojo espera una línea: un borde, un cambio de color o una ranura.

Dividir también ahorra cuando algo falla. Media pieza fallida es la mitad de la pérdida.

## Un rediseño resuelto

Un portaherramientas tiene una placa de pared, un estante de 40 mm de profundidad y tres agujeros horizontales de 8 mm. Dibujado de forma directa, se imprime de pie con soportes bajo el estante y dentro de los agujeros.

1. **Orientación:** la placa queda de pie, porque acostada dejaría el estante como una columna alta con las capas cruzadas a la carga.
2. **Estante:** dos cartelas de 45°, una en cada extremo, y entre ellas la cara inferior queda como puente.
3. **Agujeros:** en gota, con la punta a 5,66 mm del centro, que es 4 × 1,414.
4. **Bordes inferiores:** chaflanes de 1 mm en lugar de redondeos.

No queda ningún soporte. Las cartelas suman unos gramos, la pieza es más rígida y no hay nada que limpiar.

## Cuándo sí conviene usar soportes

No deformes un diseño solo para evitarlos. Tienen sentido cuando la pieza es única y redibujarla lleva más tiempo que limpiarla, cuando la forma exterior está fijada, como en una réplica o un repuesto, o cuando la única orientación sin soportes deja la pieza débil. En ese caso, pon la cara apoyada donde nadie la mira.

## Errores comunes

- **Confiar en los soportes automáticos.** Responden a un ángulo, no a si la zona importa. Revisa la vista previa y bloquea los que sostienen un borde mínimo.
- **Diseñar con el ángulo récord de la impresora.** Si una prueba llega a 65°, diseña a 50°. Las esquinas, los detalles chicos y un día de calor se llevan una parte.
- **Olvidar la primera capa.** Una pieza sin soportes pero con muy poca base se cae. Agrega un borde o una base más ancha.
- **Dejar el espesor al azar.** Las cartelas de menos de dos líneas de ancho salen mal. Usa al menos 0,9 mm con una línea de 0,45 mm.
