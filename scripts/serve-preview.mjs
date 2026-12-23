// Serves dist-pro/ or dist-models/ next to the normal preview (the astro command allows only one at a time).
import { preview } from 'astro';

const name = process.argv[2];
const port = { pro: 4322, models: 4323 }[name];
if (!port) throw new Error('Use: serve-preview.mjs pro | models');
const server = await preview({ outDir: `./dist-${name}`, server: { port } });
console.log(`http://localhost:${server.port}`);
