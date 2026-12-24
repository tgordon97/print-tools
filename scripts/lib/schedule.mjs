// Models waiting for their date. This repository is public, so each one is an encrypted package (scheduled/<date>.enc)
// with its text data and its web images. The 3MF is never inside: it waits, disabled, in Polar.
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { existsSync, readdirSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';

export const FOLDER = 'scheduled';
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const keyBytes = (key) => {
  const bytes = Buffer.from((key ?? '').trim(), 'base64');
  if (bytes.length !== 32) throw new Error('The schedule key is missing or is not valid');
  return bytes;
};

/** AES-256-GCM: a wrong key or a changed file gives an error, never wrong data. */
export function seal(data, key) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', keyBytes(key), iv);
  const body = Buffer.concat([cipher.update(gzipSync(JSON.stringify(data))), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]);
}
export function open(sealed, key) {
  const decipher = createDecipheriv('aes-256-gcm', keyBytes(key), sealed.subarray(0, 12));
  decipher.setAuthTag(sealed.subarray(12, 28));
  return JSON.parse(gunzipSync(Buffer.concat([decipher.update(sealed.subarray(28)), decipher.final()])).toString());
}

export const isDate = (date) => DATE.test(date) && new Date(`${date}T12:00:00Z`).toISOString().startsWith(date);
/** The date in Argentina, whatever the clock of the computer says. */
export const today = (now = new Date()) => now.toLocaleDateString('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' });
export const waiting = (folder = FOLDER) =>
  existsSync(folder) ? readdirSync(folder).filter((f) => f.endsWith('.enc')).map((f) => f.slice(0, -4)).filter(isDate).sort() : [];
export const due = (dates, now) => dates.filter((date) => date <= today(now));

/** The files a model adds to the site. Anything else in a package is refused. */
export const isModelFile = (path, id) =>
  path === `src/data/models/${id}.json` ||
  ['img', 'og', 'video'].some((dir) => path.startsWith(`public/models/${dir}/${id}`) && /^[\w.-]+\.(avif|webp|jpg|mp4)$/.test(path.slice(`public/models/${dir}/`.length)));

/** src/data/models.ts with one more model, the newest first. */
export function addToList(source, id) {
  if (source.includes(`./models/${id}.json`)) throw new Error(`${id} is already on the site`);
  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  const name = id.replace(/-(.)/g, (_, c) => c.toUpperCase());
  const next = source
    .replace('import type { Locale', `import ${name} from './models/${id}.json' with { type: 'json' };${eol}import type { Locale`)
    .replace(/const WEEKLY = \[(.*?)\] as/, (_, rest) => `const WEEKLY = [${[name, rest].filter(Boolean).join(', ')}] as`);
  if (!next.includes(`WEEKLY = [${name}`)) throw new Error('The list of models has changed: update addToList');
  return next;
}
