// Adds a finished model to the site: npm run models:add -- "<folder of the model>"
// The folder has LISTO.txt, model.json, <id>.png and Laminado/ (what Bambu Studio returned). Only the text data
// and the web images come in: the 3MF stays out of this public repository and is delivered by Polar.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const folder = process.argv[2];
if (!folder) throw new Error('Say where the model is: npm run models:add -- "<folder>"');
if (!existsSync(join(folder, 'LISTO.txt'))) throw new Error('LISTO.txt is missing: the model is not finished');
const read = (...path) => readFileSync(join(folder, ...path), 'utf8');

const { files, ...model } = JSON.parse(read('model.json'));
for (const file of files) if (!existsSync(join(folder, file))) throw new Error(`${file} is missing`);
if (JSON.parse(read('Laminado', 'result.json')).return_code !== 0) throw new Error('Bambu Studio did not slice it without errors');

// The numbers on the page have to be the ones of the slicer.
const gcode = read('Laminado', 'plate_1.gcode');
const grams = gcode.match(/^; total filament weight \[g\] : (.+)$/m)[1].split(',').reduce((sum, g) => sum + Number(g), 0);
const [, d = 0, h = 0, m = 0, s = 0] = gcode.match(/total estimated time: (?:(\d+)d )?(?:(\d+)h )?(?:(\d+)m )?(?:(\d+)s)?/).map((x) => Number(x) || 0);
const minutes = d * 1440 + h * 60 + m + s / 60;
if (Math.abs(grams - model.grams) > 0.2) throw new Error(`model.json says ${model.grams} g and the slicer ${grams.toFixed(1)} g`);
if (Math.abs(minutes - model.minutes) > 1) throw new Error(`model.json says ${model.minutes} min and the slicer ${minutes.toFixed(1)} min`);
const height = Number(gcode.match(/^; max_z_height: ([\d.]+)/m)[1]);
if (height > model.sizeMm[2] + 0.2) model.heightMm = height;

const list = 'src/data/models.ts';
const source = readFileSync(list, 'utf8');
const name = model.id.replace(/-(.)/g, (_, c) => c.toUpperCase());
const eol = source.includes('\r\n') ? '\r\n' : '\n';
if (source.includes(`./models/${model.id}.json`)) throw new Error(`${model.id} is already in ${list}`);
mkdirSync('src/data/models', { recursive: true });
writeFileSync(`src/data/models/${model.id}.json`, `${JSON.stringify(model, null, 2)}\n`);
writeFileSync(
  list,
  source
    .replace("import type { Locale", `import ${name} from './models/${model.id}.json' with { type: 'json' };${eol}import type { Locale`)
    .replace('const WEEKLY = [', `const WEEKLY = [${name}, `)
    .replace(', ] as', '] as'),
);
execFileSync(process.execPath, ['scripts/models.mjs', folder], { stdio: 'inherit' });
console.log(`${model.name} added`);
