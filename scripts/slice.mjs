// Slices 3MF files with OrcaSlicer from the command line and reports what the slicer says.
// Only a checking tool: nothing here is part of the site.
//   node scripts/slice.mjs [folder] [--printer a1|p1s|ender|a1mini|mini] [--only text]
// ORCA = path to the slicer, PROFILES = folder with the printer profiles (json) of a slicer.
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { strFromU8, unzipSync } from 'fflate';

const ORCA = process.env.ORCA ?? 'C:/Program Files/OrcaSlicer/orca-slicer.exe';
const PROFILES = process.env.PROFILES ?? 'C:/Program Files/Bambu Studio/resources/profiles';
const args = process.argv.slice(2);
const flag = (name, or) => (args.includes(name) ? args[args.indexOf(name) + 1] : or);
const folder = args[0] && !args[0].startsWith('--') ? args[0] : '.studio-out/3mf';
const only = flag('--only', '');
const which = flag('--printer', 'a1');

const PRINTERS = {
  a1: ['BBL', 'Bambu Lab A1 0.4 nozzle', '0.20mm Standard @BBL A1', 'Generic PLA @BBL A1'],
  a1mini: ['BBL', 'Bambu Lab A1 mini 0.4 nozzle', '0.20mm Standard @BBL A1M', 'Generic PLA @BBL A1M'],
  p1s: ['BBL', 'Bambu Lab P1S 0.4 nozzle', '0.20mm Standard @BBL X1C', 'Generic PLA'],
  ender: ['Creality', 'Creality Ender-3 V3 KE 0.4 nozzle', '0.20mm Standard @Creality Ender3V3KE', 'Generic PLA @Creality'],
};
const [vendor, machine, processName, filament] = PRINTERS[which];

/** A profile only says what changes from its parent, so the chain is joined here. */
function flat(kind, name) {
  const path = join(PROFILES, vendor, kind, `${name}.json`);
  const own = JSON.parse(readFileSync(path, 'utf8'));
  const parent = own.inherits ? flat(kind, own.inherits) : {};
  // Bambu Lab keeps the start and filament change code in files of their own.
  const included = (own.include ?? []).map((n) => flat(kind, n));
  return Object.assign({}, parent, ...included, own);
}
const work = resolve('.studio-out/slice', which);
mkdirSync(work, { recursive: true });
const m = flat('machine', machine);
const p = flat('process', processName);
// Supports stay off: if a piece needed them the slicer would say so.
Object.assign(p, { enable_support: '0' });
const files = {};
for (const [kind, data] of Object.entries({ machine: m, process: p, filament: flat('filament', filament) })) {
  delete data.inherits;
  files[kind] = join(work, `${kind}.json`);
  writeFileSync(files[kind], JSON.stringify({ ...data, from: 'system' }));
}

const run = (input) => new Promise((done) => {
  const name = basename(input, '.3mf');
  const out = join(work, name);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const model = strFromU8(unzipSync(new Uint8Array(readFileSync(input)))['3D/3dmodel.model']);
  const colors = [...model.matchAll(/displaycolor="(#[0-9A-F]{6})/g)].map((x) => x[1]);
  const t0 = Date.now();
  execFile(ORCA, ['--debug', '2', '--slice', '0', '--load-settings', `${files.machine};${files.process}`, '--load-filaments', colors.map(() => files.filament).join(';'),
    '--filament-colour', colors.join(';'), '--outputdir', out, '--export-3mf', 'out.gcode.3mf', resolve(input)], { timeout: 100_000, maxBuffer: 1 << 28 }, (error, stdout, stderr) => {
    const log = `${stdout}\n${stderr}`;
    writeFileSync(join(out, 'log.txt'), log);
    const result = existsSync(join(out, 'result.json')) ? JSON.parse(readFileSync(join(out, 'result.json'), 'utf8')) : null;
    const bad = [];
    if (error || (result && result.return_code !== 0)) bad.push(`error: ${result?.error_string ?? error?.message.split('\n')[0]}`);
    let used = [];
    let info = '';
    let where = '';
    const gcode = join(out, 'out.gcode.3mf');
    if (!existsSync(gcode)) bad.push('no output');
    if (existsSync(gcode)) {
      const zip = unzipSync(new Uint8Array(readFileSync(gcode)));
      info = strFromU8(zip['Metadata/slice_info.config'] ?? new Uint8Array());
      used = [...info.matchAll(/<filament id="(\d+)"[^>]*color="(#[0-9A-Fa-f]{6})[^>]*used_g="([\d.]+)"/g)].map((x) => ({ id: +x[1], color: x[2].toUpperCase(), g: +x[3] }));
      // The time-lapse and bed temperature notes are about the printer profile, not about the piece.
      for (const w of info.matchAll(/<warning msg="([^"]+)"/g)) if (!/timelapse|bed_temperature_too_high/.test(w[1])) bad.push(`warning: ${w[1]}`);
      if (/support_used" value="true"/.test(info)) bad.push('supports used');
      const text = strFromU8(zip['Metadata/plate_1.gcode'] ?? new Uint8Array());
      if (!text) bad.push('no gcode');
      if (zip['Metadata/plate_2.gcode']) bad.push('it did not fit on one plate');
      if (/;\s*(TYPE|FEATURE):\s*Support/.test(text)) bad.push('support in the gcode');
      const boxes = paths(text);
      for (const [kind, b] of Object.entries(boxes)) {
        if (b[0] < bed[0] || b[1] < bed[1] || b[2] > bed[2] || b[3] > bed[3]) bad.push(`${kind} off the bed: ${b.map((v) => v.toFixed(0))}`);
      }
      const tower = boxes['Prime tower'];
      if (tower) {
        where = `tower ${tower.map((v) => v.toFixed(0))}`;
        // Pieces as they were placed in the file, against the tower the slicer drew.
        for (const it of pieceBoxes(model)) if (it[0] < tower[2] && it[2] > tower[0] && it[1] < tower[3] && it[3] > tower[1]) bad.push(`prime tower ${tower.map((v) => v.toFixed(0))} on a piece ${it.map((v) => v.toFixed(0))}`);
      }
      const lacking = colors.filter((c, i) => !used.some((u) => u.id === i + 1 && u.g > 0));
      if (lacking.length) bad.push(`colors without filament: ${lacking}`);
    }
    for (const line of log.split('\n')) if (/floating|cantilever|empty layer|not manifold|outside|collision|conflict/i.test(line)) bad.push(line.trim().slice(0, 200));
    done({ name, ok: bad.length === 0, bad: [...new Set(bad)], used: used.map((u) => `${u.id}:${u.color}:${u.g}g`).join(' '), where, ms: Date.now() - t0 });
  });
});

/** Footprint of each piece in the file. */
function pieceBoxes(model) {
  const meshes = new Map([...model.matchAll(/<object id="(\d+)"[^>]*><mesh><vertices>(.*?)<\/vertices>/gs)].map(([, id, v]) => {
    let a = 0, b = 0;
    for (const q of v.matchAll(/x="([^"]+)" y="([^"]+)"/g)) { a = Math.max(a, Math.abs(+q[1])); b = Math.max(b, Math.abs(+q[2])); }
    return [id, [a, b]];
  }));
  const objects = new Map([...model.matchAll(/<object id="(\d+)"[^>]*><components>(.*?)<\/components>/gs)].map(([, id, c]) => {
    const list = [...c.matchAll(/objectid="(\d+)"/g)].map((q) => meshes.get(q[1]));
    return [id, [Math.max(...list.map((q) => q[0])), Math.max(...list.map((q) => q[1]))]];
  }));
  return [...model.matchAll(/<item objectid="(\d+)" transform="([^"]+)"/g)].map(([, id, t]) => {
    const q = t.split(' ').map(Number);
    let [a, b] = objects.get(id);
    if (q[0] === 0) [a, b] = [b, a];
    return [q[9] - a, q[10] - b, q[9] + a, q[10] + b];
  });
}
/** Where the plastic goes: the box of the pieces' first layers, of the prime tower and of everything. */
function paths(text) {
  let x = 0, y = 0, e = 0, kind = '', rel = true;
  const boxes = {};
  for (const line of text.split('\n')) {
    const f = /^; ?(?:FEATURE|TYPE): ?(.+)/.exec(line);
    if (f) { kind = f[1].trim(); continue; }
    if (line.startsWith('M83')) rel = true;
    if (line.startsWith('M82')) rel = false;
    if (!/^G[0123] /.test(line)) continue;
    const nx = /X(-?[\d.]+)/.exec(line), ny = /Y(-?[\d.]+)/.exec(line), ne = /E(-?[\d.]+)/.exec(line);
    const x1 = nx ? +nx[1] : x, y1 = ny ? +ny[1] : y;
    const out = ne ? (rel ? +ne[1] : +ne[1] - e) : 0;
    if (ne) e = +ne[1];
    if (out > 0 && (nx || ny) && kind && kind !== 'Custom') {
      const b = (boxes[kind] ??= [1e9, 1e9, -1e9, -1e9]);
      b[0] = Math.min(b[0], x, x1); b[1] = Math.min(b[1], y, y1); b[2] = Math.max(b[2], x, x1); b[3] = Math.max(b[3], y, y1);
    }
    x = x1; y = y1;
  }
  return boxes;
}
const area = m.printable_area.map((q) => q.split('x').map(Number));
const bed = [Math.min(...area.map((q) => q[0])), Math.min(...area.map((q) => q[1])), Math.max(...area.map((q) => q[0])), Math.max(...area.map((q) => q[1]))];

const queue = readdirSync(folder).filter((f) => f.endsWith('.3mf') && f.includes(only)).map((f) => join(folder, f));
const results = [];
await Promise.all(Array.from({ length: Math.min(5, Math.max(1, cpus().length >> 1)) }, async () => {
  while (queue.length) results.push(await run(queue.shift()));
}));
results.sort((a, b) => a.name.localeCompare(b.name));
writeFileSync(join(work, 'report.json'), JSON.stringify(results, null, 1));
for (const r of results) if (!r.ok || results.length < 12) console.log(r.ok ? 'OK  ' : 'BAD ', r.name, r.used, r.where, `${r.ms}ms`, r.bad.slice(0, 4).join(' | '));
console.log(`${which}: ${results.filter((r) => r.ok).length} of ${results.length} good`);
process.exitCode = results.every((r) => r.ok) ? 0 : 1;
