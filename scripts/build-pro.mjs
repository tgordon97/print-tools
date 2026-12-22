// Builds the site with Pro visible into dist-pro/, to try it and test it before it is on sale.
import { build } from 'astro';

process.env.PRO_PREVIEW = '1';
await build({ outDir: './dist-pro' });
