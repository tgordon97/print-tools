import { PRO_ON, SITE } from '../config/site';
import type { Locale } from '../i18n';
import { STUDIO_PATHS } from '../i18n/studio';
import { proProps } from './pro';

export const STUDIO_PAGES = ['studio', 'keychain', 'sign', 'lamp'] as const;
export type StudioPageId = (typeof STUDIO_PAGES)[number];

export const studioPro = (locale: Locale) => {
  const pro = proProps(locale);
  return PRO_ON && pro ? { ...pro, checkoutUrl: SITE.pro.checkoutUrl || '#', price: SITE.pro.pricePerMonth } : null;
};
export const licenseUrl = (locale: Locale): string => `${STUDIO_PATHS.studio[locale]}#license`;

interface Copy {
  /** Short name for cards, breadcrumbs and the footer. */
  name: string;
  blurb: string;
  title: string;
  description: string;
  h1: string;
  lede: string;
  sections: { h2: string; p?: string[]; ul?: string[]; ol?: string[] }[];
  faqs: { q: string; a: string }[];
}

const LED = {
  en: 'The LED strip is not included and is bought separately. Use only a 5 V strip with a USB plug, powered by a certified USB charger. Never connect the lamp to mains voltage, and do not leave it on unattended.',
  es: 'La tira LED no está incluida: se compra aparte. Usa solo una tira de 5 V con conector USB, alimentada por un cargador USB certificado. Nunca conectes la lámpara a la red eléctrica ni la dejes encendida sin supervisión.',
};
const PRIVATE = {
  en: { q: 'Are my customers’ names uploaded?', a: 'No. The list is read and the files are built in your browser. The names are not sent to us or to anyone else, and they are not saved when you close the page.' },
  es: { q: '¿Se suben los nombres de mis clientes?', a: 'No. La lista se lee y los archivos se arman en tu navegador. Los nombres no se nos envían, ni a nosotros ni a nadie, y no se guardan al cerrar la página.' },
};
const SELL = {
  en: { q: 'Can I sell what I print?', a: 'With ExtrudeKit Pro, yes: it includes a commercial license for the printed pieces while your plan is active. The free version is for personal use. The files themselves cannot be sold or shared in either case.' },
  es: { q: '¿Puedo vender lo que imprimo?', a: 'Con ExtrudeKit Pro, sí: incluye una licencia comercial para las piezas impresas mientras tu plan esté activo. La versión gratis es para uso personal. Los archivos no se pueden vender ni compartir en ningún caso.' },
};
const COLORS = {
  en: { q: 'Do I need a multicolor printer?', a: 'No. The 3MF gives each color its own filament in Bambu Studio and OrcaSlicer. On a printer with one nozzle and no color system, the STL prints in one color, and you can add a filament change at the height where the text starts.' },
  es: { q: '¿Necesito una impresora multicolor?', a: 'No. El 3MF asigna cada color a un filamento en Bambu Studio y OrcaSlicer. En una impresora sin sistema de colores, el STL se imprime en un solo color y puedes agregar un cambio de filamento a la altura donde empieza el texto.' },
};
const ACCENTS = {
  en: { q: 'Does it work with accents and long names?', a: 'Yes. Names such as Íñigo, Zoë or Müller work in all five fonts, and long names are resized to stay readable. If a font lacks a character, or a name does not fit, it tells you before you download.' },
  es: { q: '¿Funciona con tildes, eñes y nombres largos?', a: 'Sí. Nombres como Íñigo, Zoë o Müller funcionan en las cinco letras, y los nombres largos se ajustan para que se lean. Si a una letra le falta un carácter o un nombre no entra, te avisa antes de descargar.' },
};

export const STUDIO_COPY: Record<StudioPageId, Record<Locale, Copy>> = {
  studio: {
    en: {
      name: 'Seller Studio',
      blurb: 'Paste a list of names and get plates of personalized products ready to slice.',
      title: 'Seller Studio: Batch Personalized 3D Prints from a List',
      description: 'Paste names or an Etsy orders CSV and get print plates of keychains, signs and lamps as color 3MF files, with an assembly list. Try it free, no sign-up.',
      h1: 'Turn a list of names into print plates',
      lede: 'Pick a product, paste your orders and get color 3MF plates arranged for your bed, with a list of which name goes to which order.',
      sections: [
        { h2: 'How it works', ol: ['Choose a keychain, a sign or a lamp, and its style, font and colors.', 'Open “A list of orders” and paste the names, or upload the CSV from your shop. You choose which column is the name, the quantity, the color and the order number.', 'It builds every piece and arranges them on plates for your printer bed, keeping the same colors together.', 'Open the plates in Bambu Studio or OrcaSlicer, slice and print. The assembly list tells you which plate has each order.'] },
        { h2: 'Made for shop orders', ul: ['Reads lists, spreadsheets and CSV files, including order exports where the name is inside a “Variations” column.', 'A row with a problem is marked with the reason, and the rest goes on.', 'Beds of 256, 220 and 180 mm, or your own size. Plates leave room for the prime tower.', 'No supports: every style is designed to print flat on the bed.'] },
      ],
      faqs: [
        { q: 'Does it work with my Etsy orders?', a: 'It reads CSV files with any column names. When the text the buyer typed is inside a column with several options, as in Etsy order exports, it is separated for you. You can change every column before continuing. Seller Studio is not affiliated with Etsy.' },
        PRIVATE.en,
        { q: 'What is free and what needs Pro?', a: 'Designing and downloading one piece at a time is free, for personal use. You can also load your list and see all the plates for free. Downloading the whole batch with its assembly list, and selling the prints, needs ExtrudeKit Pro.' },
        SELL.en,
        COLORS.en,
        ACCENTS.en,
        { q: 'How many names can I make at once?', a: 'Up to 1,000 rows and 600 pieces per batch. How long it takes depends on your device; there is a progress bar and you can cancel at any time.' },
      ],
    },
    es: {
      name: 'Seller Studio',
      blurb: 'Pega una lista de nombres y obtén placas de productos personalizados listas para laminar.',
      title: 'Seller Studio: impresiones 3D personalizadas en lote',
      description: 'Pega nombres o un CSV de pedidos y obtén placas de llaveros, carteles y lámparas en 3MF a color, con lista de armado. Pruébalo gratis y sin registro.',
      h1: 'Convierte una lista de nombres en placas para imprimir',
      lede: 'Elige un producto, pega tus pedidos y obtén placas 3MF a color acomodadas para tu cama, con la lista de qué nombre va en cada pedido.',
      sections: [
        { h2: 'Cómo funciona', ol: ['Elige un llavero, un cartel o una lámpara, y su estilo, letra y colores.', 'Abre “Una lista de pedidos” y pega los nombres, o sube el CSV de tu tienda. Tú eliges qué columna es el nombre, la cantidad, el color y el número de pedido.', 'Arma todas las piezas y las acomoda en placas para tu cama, con los mismos colores juntos.', 'Abre las placas en Bambu Studio u OrcaSlicer, lamina e imprime. La lista de armado dice en qué placa está cada pedido.'] },
        { h2: 'Pensado para pedidos de una tienda', ul: ['Lee listas, planillas y archivos CSV, también los que traen el nombre dentro de una columna de variaciones.', 'Una fila con un problema queda marcada con el motivo, y el resto sigue.', 'Camas de 256, 220 y 180 mm, o tu propia medida. Las placas dejan lugar para la torre de purga.', 'Sin soportes: todos los estilos están diseñados para imprimirse apoyados en la cama.'] },
      ],
      faqs: [
        { q: '¿Sirve para mis pedidos de Etsy?', a: 'Lee archivos CSV con cualquier nombre de columna. Cuando el texto que escribió el comprador está en una columna con varias opciones, como en los pedidos que exporta Etsy, lo separa solo. Puedes cambiar todas las columnas antes de seguir. Seller Studio no está afiliado a Etsy.' },
        PRIVATE.es,
        { q: '¿Qué es gratis y qué necesita Pro?', a: 'Diseñar y descargar de a una pieza es gratis, para uso personal. También puedes cargar tu lista y ver todas las placas gratis. Para descargar el lote completo con su lista de armado, y para vender las piezas, necesitas ExtrudeKit Pro.' },
        SELL.es,
        COLORS.es,
        ACCENTS.es,
        { q: '¿Cuántos nombres puedo hacer a la vez?', a: 'Hasta 1000 filas y 600 piezas por lote. El tiempo depende de tu dispositivo; hay una barra de progreso y puedes cancelar cuando quieras.' },
      ],
    },
  },
  keychain: {
    en: {
      name: 'Name Keychain Generator',
      blurb: 'Raised name and built-in ring, in four styles. Color 3MF or STL.',
      title: 'Name Keychain Generator: Free Color 3MF and STL',
      description: 'Type a name and download a personalized keychain for your 3D printer, with raised letters and a built-in ring. Color 3MF or STL, one name or a whole list.',
      h1: 'Name keychain generator',
      lede: 'Type a name, choose a style and download it ready to slice, as a color 3MF or as an STL. No CAD and no sign-up.',
      sections: [
        { h2: 'Four styles', ul: ['Outline: the base follows the shape of the letters.', 'Sticker: the same idea with a second line of color around the name.', 'Capsule: a rounded bar with a border, easy to read at small sizes.', 'Ticket: a tag with notches and a frame.'] },
        { h2: 'Settings that work', p: ['The keychain prints flat, with the name facing up and no supports. A 0.4 mm nozzle and 0.2 mm layers are enough for the default size.', 'The ring is part of the base, with 3 mm of plastic around a 5 mm hole that you can make bigger. For keys that take a beating, make the base 3 mm thick or use PETG.', 'Letters are 15 mm tall by default. Below 10 mm, choose a bold font: thin strokes get lost.'] },
      ],
      faqs: [
        { q: 'How big is the keychain?', a: 'With the default settings, the letters are 15 mm tall and the piece is about 3.6 mm thick. You can choose from 8 to 40 mm for the letters and up to 170 mm of length. Very long names may go over the length you set so that they stay readable.' },
        COLORS.en, ACCENTS.en,
        { q: 'Can I make many names at once?', a: 'Yes. Open “A list of orders”, paste the names or a CSV and see them arranged on plates. Downloading the whole batch needs ExtrudeKit Pro.' },
        SELL.en,
      ],
    },
    es: {
      name: 'Generador de llaveros con nombre',
      blurb: 'Nombre en relieve y argolla integrada, en cuatro estilos. 3MF a color o STL.',
      title: 'Generador de llaveros con nombre para imprimir en 3D',
      description: 'Escribe un nombre y descarga un llavero personalizado para tu impresora 3D, con letras en relieve y argolla. 3MF a color o STL, uno o una lista completa.',
      h1: 'Generador de llaveros con nombre',
      lede: 'Escribe un nombre, elige un estilo y descárgalo listo para laminar, en 3MF a color o en STL. Sin CAD y sin registro.',
      sections: [
        { h2: 'Cuatro estilos', ul: ['Contorno: la base sigue la forma de las letras.', 'Sticker: la misma idea, con una segunda línea de color alrededor del nombre.', 'Cápsula: una barra redondeada con borde, fácil de leer en tamaños chicos.', 'Ticket: una etiqueta con muescas y marco.'] },
        { h2: 'Ajustes que funcionan', p: ['El llavero se imprime apoyado, con el nombre hacia arriba y sin soportes. Con boquilla de 0,4 mm y capas de 0,2 mm alcanza para el tamaño inicial.', 'La argolla es parte de la base, con 3 mm de plástico alrededor de un agujero de 5 mm que puedes agrandar. Para llaves con mucho uso, haz la base de 3 mm o usa PETG.', 'Las letras miden 15 mm de alto al empezar. Por debajo de 10 mm elige una letra gruesa: los trazos finos se pierden.'] },
      ],
      faqs: [
        { q: '¿Qué tamaño tiene el llavero?', a: 'Con los valores iniciales, las letras miden 15 mm de alto y la pieza tiene unos 3,6 mm de espesor. Puedes elegir de 8 a 40 mm para las letras y hasta 170 mm de largo. Los nombres muy largos pueden pasar el largo elegido para que se lean.' },
        COLORS.es, ACCENTS.es,
        { q: '¿Puedo hacer muchos nombres a la vez?', a: 'Sí. Abre “Una lista de pedidos”, pega los nombres o un CSV y míralos acomodados en placas. Para descargar el lote completo necesitas ExtrudeKit Pro.' },
        SELL.es,
      ],
    },
  },
  sign: {
    en: {
      name: 'Name Sign Generator',
      blurb: 'Door and desk signs with one or two lines, frame and stand.',
      title: 'Name Sign Generator for Doors and Desks: 3MF and STL',
      description: 'Make a door name sign or desk nameplate for your 3D printer: one or two lines, optional frame, screw holes or a stand. Free color 3MF or STL download.',
      h1: 'Name sign generator for doors and desks',
      lede: 'One or two lines of text, an optional frame, and three ways to use it: flat on a door, with screws, or standing on a desk.',
      sections: [
        { h2: 'Four styles', ul: ['Arch: an arched sign with a small heart, star, moon or paw above the name. Good for a nursery door.', 'Plaque: a classic nameplate for an office or a front door.', 'Rounded: soft corners and a wide frame.', 'Ribbon: a banner with cut ends.'] },
        { h2: 'Door, wall or desk', p: ['For a door, print it flat and use double-sided tape. For a wall, turn on the two screw holes. For a desk, choose the standing option: it adds a base with a slot, with 0.3 mm of play on each side.', 'The sign prints face up without supports. The width goes from 80 to 245 mm; signs wider than your bed are marked before you download.'] },
      ],
      faqs: [
        { q: 'Can I write two lines?', a: 'Yes. The second line is optional and smaller than the first, for a surname, a date or a job title.' },
        COLORS.en, ACCENTS.en,
        { q: 'Can I make signs for a whole office or class?', a: 'Yes. Open “A list of orders” and paste a table with the name and the second line. You see all the plates for free; downloading them together needs ExtrudeKit Pro.' },
        SELL.en,
      ],
    },
    es: {
      name: 'Generador de carteles con nombre',
      blurb: 'Carteles para puerta y escritorio, con una o dos líneas, marco y base.',
      title: 'Generador de carteles con nombre para puerta y escritorio',
      description: 'Crea un cartel con nombre para puerta o escritorio e imprímelo en 3D: una o dos líneas, marco opcional, agujeros o base. Descarga gratis en 3MF o STL.',
      h1: 'Generador de carteles con nombre para puerta y escritorio',
      lede: 'Una o dos líneas de texto, marco opcional y tres formas de usarlo: plano en una puerta, con tornillos o parado en un escritorio.',
      sections: [
        { h2: 'Cuatro estilos', ul: ['Arco: un cartel con un corazón, una estrella, una luna o una huella arriba del nombre. Queda bien en la puerta de un cuarto infantil.', 'Placa: el cartel clásico para una oficina o una entrada.', 'Redondeado: esquinas suaves y marco ancho.', 'Cinta: una banda con las puntas cortadas.'] },
        { h2: 'Puerta, pared o escritorio', p: ['Para una puerta, imprímelo plano y usa cinta doble faz. Para una pared, activa los dos agujeros para tornillos. Para un escritorio, elige la opción de pie: suma una base con ranura, con 0,3 mm de juego por lado.', 'El cartel se imprime boca arriba y sin soportes. El ancho va de 80 a 245 mm; si no entra en tu cama, te avisa antes de descargar.'] },
      ],
      faqs: [
        { q: '¿Puedo escribir dos líneas?', a: 'Sí. La segunda línea es opcional y más chica que la primera: sirve para un apellido, una fecha o un cargo.' },
        COLORS.es, ACCENTS.es,
        { q: '¿Puedo hacer carteles para toda una oficina o un curso?', a: 'Sí. Abre “Una lista de pedidos” y pega una tabla con el nombre y la segunda línea. Ves todas las placas gratis; para descargarlas juntas necesitas ExtrudeKit Pro.' },
        SELL.es,
      ],
    },
  },
  lamp: {
    en: {
      name: 'Name Lamp Generator',
      blurb: 'A lamp with a light panel and room for a 5 V USB LED strip.',
      title: 'Name Lamp Generator: 3D Printable LED Name Light',
      description: 'Design a personalized LED name lamp for your 3D printer: light panel, body with room for a 5 V USB strip and a cable exit. Free color 3MF or STL.',
      h1: 'Name lamp generator',
      lede: 'A front with a built-in light panel and a body with room for a 5 V USB LED strip. Two pieces that snap together, without supports or glue.',
      sections: [
        { h2: 'What you need', ul: ['The two printed pieces: a body in any color and a front with a white or natural light panel.', 'A 5 V LED strip with a USB plug, bought separately. Strips up to 10 mm wide fit along the inner wall.', 'A certified USB charger or power bank.'], p: [LED.en] },
        { h2: 'How to put it together', ol: ['Print the body with its back on the bed, and the front with its face on the bed.', 'Pass the USB plug or the cable through the exit at the bottom of the body.', 'Stick the strip around the inner wall, away from the front.', 'Press the front into the body until it rests on its ledge.'] },
        { h2: 'Styles', p: ['Marquee is a rounded rectangle, Arch has a curved top and Cloud has a soft outline. Light up the letters, or the background with the letters in shadow.'] },
      ],
      faqs: [
        { q: 'Is the LED strip included?', a: LED.en },
        { q: 'Which filament should I use for the light panel?', a: 'White or natural PLA or PETG spreads the light best. The panel is 1.2 mm thick. LED strips give off some heat, so for long hours of use PETG is a better choice than PLA.' },
        { q: 'How big is the lamp?', a: 'From 120 to 245 mm wide. Long names make it wider so that the letters stay readable, and it tells you if it does not fit on your bed.' },
        ACCENTS.en,
        SELL.en,
      ],
    },
    es: {
      name: 'Generador de lámparas con nombre',
      blurb: 'Una lámpara con panel de luz y espacio para una tira LED USB de 5 V.',
      title: 'Generador de lámparas LED con nombre para imprimir en 3D',
      description: 'Diseña una lámpara LED con nombre para tu impresora 3D: panel de luz, cuerpo con espacio para una tira USB de 5 V y salida de cable. Gratis en 3MF o STL.',
      h1: 'Generador de lámparas con nombre',
      lede: 'Un frente con el panel de luz integrado y un cuerpo con espacio para una tira LED USB de 5 V. Dos piezas que encajan, sin soportes ni pegamento.',
      sections: [
        { h2: 'Qué necesitas', ul: ['Las dos piezas impresas: un cuerpo de cualquier color y un frente con el panel de luz blanco o natural.', 'Una tira LED de 5 V con conector USB, que se compra aparte. Las de hasta 10 mm de ancho entran en la pared interior.', 'Un cargador USB certificado o una batería portátil.'], p: [LED.es] },
        { h2: 'Cómo se arma', ol: ['Imprime el cuerpo con la parte de atrás en la cama, y el frente con la cara en la cama.', 'Pasa el conector USB o el cable por la salida de abajo del cuerpo.', 'Pega la tira en la pared interior, lejos del frente.', 'Presiona el frente dentro del cuerpo hasta que apoye en su borde.'] },
        { h2: 'Estilos', p: ['Marquesina es un rectángulo redondeado, Arco tiene la parte de arriba curva y Nube tiene un contorno suave. Puedes iluminar las letras, o el fondo con las letras en sombra.'] },
      ],
      faqs: [
        { q: '¿La tira LED está incluida?', a: LED.es },
        { q: '¿Qué filamento uso para el panel de luz?', a: 'El PLA o PETG blanco o natural reparte mejor la luz. El panel tiene 1,2 mm de espesor. Las tiras LED dan algo de calor: para muchas horas de uso conviene PETG en lugar de PLA.' },
        { q: '¿Qué tamaño tiene la lámpara?', a: 'De 120 a 245 mm de ancho. Los nombres largos la ensanchan para que las letras se lean, y te avisa si no entra en tu cama.' },
        ACCENTS.es,
        SELL.es,
      ],
    },
  },
};

export const STUDIO_LICENSE = {
  en: {
    title: 'License of the designs',
    items: [
      'Free: print the pieces for yourself or as a gift. Not for sale.',
      'With an active ExtrudeKit Pro plan: print and sell as many pieces as you want, in your shop, in person or to order. What you printed while the plan was active can still be sold after it ends.',
      'Never: selling, giving away or publishing the files (3MF or STL), changed or not.',
      'The names, logos or phrases you write are your responsibility.',
    ],
  },
  es: {
    title: 'Licencia de los diseños',
    items: [
      'Gratis: imprime las piezas para ti o para regalar. No para vender.',
      'Con un plan ExtrudeKit Pro activo: imprime y vende todas las piezas que quieras, en tu tienda, en persona o por encargo. Lo que imprimiste con el plan activo se puede seguir vendiendo cuando termina.',
      'Nunca: vender, regalar ni publicar los archivos (3MF o STL), modificados o no.',
      'Los nombres, logos o frases que escribas son tu responsabilidad.',
    ],
  },
};
export const STUDIO_UI = {
  en: { price: 'Free to try, Pro to sell', faq: 'Frequently asked questions', more: 'More to make', license: licenseUrl('en'), batch: 'Have a list of names? Make them all at once with', get: 'See what Pro includes', badge: 'New', open: 'Open', quote: 'Not sure what to charge? Use the', section: 'Personalized products' },
  es: { price: 'Gratis para probar, Pro para vender', faq: 'Preguntas frecuentes', more: 'Más para hacer', license: licenseUrl('es'), batch: '¿Tienes una lista de nombres? Hazlos todos juntos con', get: 'Ver qué incluye Pro', badge: 'Nuevo', open: 'Abrir', quote: '¿No sabes cuánto cobrar? Usa la', section: 'Productos personalizados' },
};
