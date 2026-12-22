// Serves dist-pro/ next to the normal preview (the astro command allows only one at a time).
import { preview } from 'astro';

const server = await preview({ outDir: './dist-pro', server: { port: 4322 } });
console.log(`http://localhost:${server.port}`);
