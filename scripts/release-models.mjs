// Run by .github/workflows/release.yml, in three steps:
//   node scripts/release-models.mjs check   every day: the waiting packages open and their files are in Polar
//   node scripts/release-models.mjs site    unpacks the models whose date has come
//   node scripts/release-models.mjs polar   turns their files on in Polar and names them in the plan
// Polar goes after the tests and before the push: a model is never on the site without its file.
import { appendFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { FOLDER, addToList, due, isModelFile, open, waiting } from './lib/schedule.mjs';
import { checkPolar, enableFiles, nameInPlan } from './lib/polar.mjs';

const STATE = '.release.json';
const [step] = process.argv.slice(2);

if (step === 'check') {
  const days = waiting();
  if (days.length && !process.env.POLAR_TOKEN) throw new Error('POLAR_TOKEN is missing');
  const names = days.flatMap((day) => open(readFileSync(`${FOLDER}/${day}.enc`), process.env.SCHEDULE_KEY).polarFiles);
  if (process.env.POLAR_TOKEN) await checkPolar(names, process.argv[3] === 'write');
  console.log(`${days.length} waiting; Polar is ready`);
} else if (step === 'site') {
  const days = due(waiting());
  if (days.length && !process.env.POLAR_TOKEN) throw new Error(`There are models for today (${days.join(', ')}) and POLAR_TOKEN is missing`);
  const released = [];
  for (const day of days) {
    const { id, polarFiles, files } = open(readFileSync(`${FOLDER}/${day}.enc`), process.env.SCHEDULE_KEY);
    const paths = Object.keys(files);
    if (!paths.includes(`src/data/models/${id}.json`) || !paths.every((p) => isModelFile(p, id))) throw new Error(`Unexpected files in ${day}`);
    for (const path of paths) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, Buffer.from(files[path], 'base64'));
    }
    writeFileSync('src/data/models.ts', addToList(readFileSync('src/data/models.ts', 'utf8'), id));
    rmSync(`${FOLDER}/${day}.enc`);
    released.push({ name: JSON.parse(readFileSync(`src/data/models/${id}.json`, 'utf8')).name, polarFiles });
  }
  writeFileSync(STATE, JSON.stringify(released));
  const names = released.map((m) => m.name).join(', ');
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `names=${names}\n`);
  console.log(names || 'Nothing for today.');
} else if (step === 'polar') {
  for (const { name, polarFiles } of JSON.parse(readFileSync(STATE, 'utf8'))) {
    await enableFiles(polarFiles);
    await nameInPlan(name);
    console.log(`${name}: ready in Polar`);
  }
  rmSync(STATE);
} else {
  throw new Error('Say which step: check, site or polar');
}
