/** Open-source projects the site is built on. Shown on the credits page. */
export const LIBRARIES: { name: string; url: string; license: string; use: { en: string; es: string } }[] = [
  {
    name: 'Astro',
    url: 'https://astro.build',
    license: 'MIT',
    use: { en: 'builds the pages', es: 'genera las páginas' },
  },
  {
    name: 'Preact',
    url: 'https://preactjs.com',
    license: 'MIT',
    use: { en: 'runs the calculators', es: 'hace funcionar las calculadoras' },
  },
  {
    name: 'Manifold',
    url: 'https://github.com/elalish/manifold',
    license: 'Apache-2.0',
    use: { en: 'builds the printable models and guarantees they are closed', es: 'construye los modelos imprimibles y garantiza que sean cerrados' },
  },
  {
    name: 'three.js',
    url: 'https://threejs.org',
    license: 'MIT',
    use: { en: 'draws the 3D preview', es: 'dibuja la vista previa 3D' },
  },
  {
    name: 'Tailwind CSS',
    url: 'https://tailwindcss.com',
    license: 'MIT',
    use: { en: 'styles', es: 'estilos' },
  },
];
