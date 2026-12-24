// Leaves a finished model waiting for its date: npm run models:schedule -- "<folder of the model>" 2027-01-20
// Without arguments, lists what is waiting. .github/workflows/release.yml publishes each one on its day.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { FOLDER, isDate, isModelFile, open, seal, today, waiting } from './lib/schedule.mjs';

const key = process.env.SCHEDULE_KEY ?? readFileSync(join(homedir(), '.extrudekit', 'schedule.key'), 'utf8');
const [folder, date] = process.argv.slice(2);
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
const packed = (day) => open(readFileSync(`${FOLDER}/${day}.enc`), key);

if (folder) {
  if (!isDate(date ?? '') || date <= today()) throw new Error('Give a date after today, like 2027-01-20');
  if (existsSync(`${FOLDER}/${date}.enc`)) throw new Error(`${packed(date).id} is already waiting for ${date}`);
  if (git('status', '--porcelain', 'src', 'public').trim()) throw new Error('There are changes without a commit: save them first');
  const { id, files } = JSON.parse(readFileSync(join(folder, 'model.json'), 'utf8'));
  const other = waiting().find((day) => packed(day).id === id);
  if (other) throw new Error(`${id} is already waiting for ${other}`);
  try {
    // Prepared exactly as it will be published, then packed and taken out again.
    execFileSync(process.execPath, ['scripts/add-model.mjs', folder], { stdio: 'inherit' });
    const paths = ['src/data/models', 'public/models/img', 'public/models/og', 'public/models/video']
      .flatMap((dir) => (existsSync(dir) ? readdirSync(dir).map((f) => `${dir}/${f}`) : []))
      .filter((path) => git('ls-files', '--others', '--', path).trim() && isModelFile(path, id));
    mkdirSync(FOLDER, { recursive: true });
    writeFileSync(
      `${FOLDER}/${date}.enc`,
      seal({ id, date, polarFiles: files, files: Object.fromEntries(paths.map((p) => [p, readFileSync(p).toString('base64')])) }, key),
    );
    for (const path of paths) rmSync(path);
  } finally {
    git('checkout', '--', 'src/data/models.ts');
  }
}
for (const day of waiting()) {
  const { id, polarFiles, files } = packed(day);
  console.log(`${day}  ${id}  (${Object.keys(files).length} files; in Polar: ${polarFiles.join(', ')})`);
}
