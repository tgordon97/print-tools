// The two changes a weekly model needs in Polar. The token only has benefits:read, benefits:write, files:read,
// products:read and products:write, and lives in the secrets of the repository on GitHub.
const API = 'https://api.polar.sh/v1';
/** "All models (3MF + commercial license)", shared by the two plans, and the ExtrudeKit Models plan. */
const BENEFIT = 'ac10d80f-f7e4-4a18-abae-c590da6298af';
const PLAN = '44a1f44a-d8c0-44c8-b4aa-fcc73a71b22f';

async function call(path, method = 'GET', body) {
  const r = await fetch(API + path, {
    method,
    headers: { Authorization: `Bearer ${process.env.POLAR_TOKEN}`, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  if (!r.ok) throw new Error(`Polar answered ${r.status} to ${method} ${path}`);
  return r.json();
}

/** Turns on the files with these names, which were uploaded beforehand and left disabled. */
export function withFilesOn({ files, archived }, byName, names) {
  const ids = names.map((name) => {
    const id = files.find((f) => byName[f] === name);
    if (!id) throw new Error(`${name} is not in Polar: upload it first`);
    return id;
  });
  return { files, archived: Object.fromEntries(Object.entries(archived ?? {}).filter(([id, off]) => off && !ids.includes(id))) };
}
async function readFiles() {
  const { properties } = await call(`/benefits/${BENEFIT}`);
  const query = properties.files.map((id) => `ids=${id}`).join('&');
  const { items } = await call(`/files/?${query}&limit=100`);
  return { properties, byName: Object.fromEntries(items.map((f) => [f.id, f.name])) };
}
export async function enableFiles(names) {
  const { properties, byName } = await readFiles();
  const next = withFilesOn(properties, byName, names);
  await call(`/benefits/${BENEFIT}`, 'PATCH', { type: 'downloadables', properties: next });
}

/** Fails when a file is missing or the token does not work. With `write`, also saves the same values again, which changes nothing. */
export async function checkPolar(names, write) {
  const { properties, byName } = await readFiles();
  withFilesOn(properties, byName, names);
  const { description } = await call(`/products/${PLAN}`);
  withName(description, 'A new model');
  if (!write) return;
  await call(`/benefits/${BENEFIT}`, 'PATCH', { type: 'downloadables', properties: { files: properties.files, archived: properties.archived } });
  await call(`/products/${PLAN}`, 'PATCH', { description });
}

/** "Today: Tulip Trio (new), Contour…" becomes "Today: Next One (new), Tulip Trio, Contour…". */
export function withName(description, name) {
  if (description.includes(name)) return description;
  if (!description.includes('Today: ')) throw new Error('The description of the plan no longer has the list of models');
  return description.replace(' (new)', '').replace('Today: ', `Today: ${name} (new), `);
}
export async function nameInPlan(name) {
  const { description } = await call(`/products/${PLAN}`);
  const next = withName(description, name);
  if (next !== description) await call(`/products/${PLAN}`, 'PATCH', { description: next });
}
