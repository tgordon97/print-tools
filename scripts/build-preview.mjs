// Builds the site with something still switched off made visible, to try it and test it:
// "pro" goes to dist-pro/ and "models" to dist-models/. Neither is ever deployed.
import { build } from 'astro';

const name = process.argv[2];
if (name !== 'pro' && name !== 'models') throw new Error('Use: build-preview.mjs pro | models');
process.env[`${name.toUpperCase()}_PREVIEW`] = '1';
await build({ outDir: `./dist-${name}` });
