/**
 * Reads the print time and the filament weight that slicers write into their own files.
 * Everything happens on the device: the file is never uploaded.
 *
 * Formats, taken from the source code of each slicer:
 * - PrusaSlicer, OrcaSlicer: "; estimated printing time (normal mode) = 1h 2m 3s",
 *   "; total filament used [g] = 12.34" and "; filament used [g] = 12.34, 5.60"
 * - Bambu Studio: "; model printing time: 1h 2m; total estimated time: 1h 9m",
 *   "; total filament weight [g] : 12.34,5.60"
 * - Cura: ";TIME:3723" (seconds) and ";Filament used: 1.23m, 0m" (length, not weight)
 * - .gcode.3mf: Metadata/slice_info.config, one "prediction" (seconds) and "weight" (grams) per plate
 * - .bgcode: the same pairs as PrusaSlicer inside the metadata blocks
 */
export interface SlicerData {
  /** Null when the file does not say it. */
  seconds: number | null;
  grams: number | null;
  /** The weight was worked out from the length, assuming 1.75 mm PLA. */
  gramsFromLength: boolean;
  plates: number;
}

export type SlicerError = 'format' | 'empty' | 'unsliced';
export class SlicerFileError extends Error {
  code: SlicerError;
  constructor(code: SlicerError) {
    super(code);
    this.code = code;
  }
}

/** Grams per metre of 1.75 mm PLA at 1.24 g/cm³. */
const PLA_GRAMS_PER_METRE = Math.PI * (1.75 / 2) ** 2 * 1.24;
/** Slicers write the summary at the start or at the end, so the middle of a big file is skipped. */
const EDGE = 512 * 1024;
const MAX_INFLATED = 32 * 1024 * 1024;

/** "1d 2h 3m 4s" → seconds. */
export function parseDuration(text: string): number | null {
  const match = /^\s*(?:(\d+)d)?\s*(?:(\d+)h)?\s*(?:(\d+)m)?\s*(?:(\d+(?:\.\d+)?)s)?\s*$/.exec(text);
  if (!match || match.slice(1).every((x) => x === undefined)) return null;
  const [d, h, m, s] = match.slice(1).map((x) => Number(x ?? 0));
  return d * 86400 + h * 3600 + m * 60 + s;
}

const sum = (list: string): number =>
  list.split(/[,;]/).reduce((total, x) => total + (Number.parseFloat(x) || 0), 0);
const positive = (n: number | null): number | null => (n !== null && Number.isFinite(n) && n > 0 ? n : null);

/** Works on G-code comments and on the "key=value" metadata of binary G-code. */
export function parseGcodeText(text: string): SlicerData {
  const time =
    /total estimated time:\s*([^;\r\n]+)/.exec(text) ??
    /estimated printing time \(normal mode\)\s*=\s*([^;\r\n]+)/.exec(text);
  let seconds = positive(time ? parseDuration(time[1]) : null);
  const curaTime = /^;TIME:(\d+(?:\.\d+)?)/m.exec(text) ?? /^;PRINT\.TIME:(\d+)/m.exec(text);
  // 6666 is what Cura writes while it does not know the time yet.
  if (seconds === null && curaTime && curaTime[1] !== '6666') seconds = positive(Number(curaTime[1]));

  const total = /total filament (?:used|weight) \[g\]\s*[=:]\s*([\d., ]+)/.exec(text);
  let grams = positive(total ? sum(total[1]) : null);
  if (grams === null) {
    const each = /^(?:;\s*)?filament used \[g\]\s*=\s*([\d.,; ]+)/m.exec(text);
    grams = positive(each ? sum(each[1]) : null);
  }
  let gramsFromLength = false;
  if (grams === null) {
    const length = /^;Filament used:\s*([\d.]+m(?:\s*,\s*[\d.]+m)*)\s*$/m.exec(text);
    grams = positive(length ? sum(length[1]) * PLA_GRAMS_PER_METRE : null);
    gramsFromLength = grams !== null;
  }
  return { seconds, grams, gramsFromLength, plates: 1 };
}

export function parseSliceInfo(xml: string): SlicerData {
  const plates = xml.match(/<plate>[\s\S]*?<\/plate>/g) ?? [];
  const value = (plate: string, key: string): number =>
    Number.parseFloat(new RegExp(`key="${key}"\\s+value="([^"]*)"`).exec(plate)?.[1] ?? '') || 0;
  const sliced = plates.filter((p) => value(p, 'prediction') > 0 || value(p, 'weight') > 0);
  const add = (key: string) => positive(sliced.reduce((total, p) => total + value(p, key), 0));
  return { seconds: add('prediction'), grams: add('weight'), gramsFromLength: false, plates: sliced.length };
}

async function inflate(data: Uint8Array<ArrayBuffer>, format: 'deflate' | 'deflate-raw'): Promise<string> {
  const reader = new Blob([data]).stream().pipeThrough(new DecompressionStream(format)).getReader();
  const decoder = new TextDecoder();
  let text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    text += decoder.decode(value, { stream: true });
    if (text.length > MAX_INFLATED) {
      void reader.cancel();
      throw new SlicerFileError('format');
    }
  }
}

const bytes = async (file: Blob, start: number, end: number) =>
  new Uint8Array(await file.slice(Math.max(0, start), end).arrayBuffer());
const view = (b: Uint8Array) => new DataView(b.buffer, b.byteOffset, b.byteLength);

/** Reads one file of a ZIP without loading the rest. Null when it is not there. */
async function unzipOne(file: Blob, name: string): Promise<string | null> {
  const tail = await bytes(file, file.size - 65557, file.size);
  const t = view(tail);
  let end = tail.length - 22;
  while (end >= 0 && t.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new SlicerFileError('format');
  const size = t.getUint32(end + 12, true);
  const offset = t.getUint32(end + 16, true);
  const directory = await bytes(file, offset, offset + size);
  const d = view(directory);
  for (let p = 0; p + 46 <= directory.length && d.getUint32(p, true) === 0x02014b50; ) {
    const nameLength = d.getUint16(p + 28, true);
    const entry = new TextDecoder().decode(directory.subarray(p + 46, p + 46 + nameLength));
    if (entry === name) {
      const method = d.getUint16(p + 10, true);
      const packed = d.getUint32(p + 20, true);
      const local = d.getUint32(p + 42, true);
      const head = view(await bytes(file, local, local + 30));
      const start = local + 30 + head.getUint16(26, true) + head.getUint16(28, true);
      const data = await bytes(file, start, start + packed);
      if (method === 0) return new TextDecoder().decode(data);
      if (method === 8) return inflate(data, 'deflate-raw');
      throw new SlicerFileError('format');
    }
    p += 46 + nameLength + d.getUint16(p + 30, true) + d.getUint16(p + 32, true);
  }
  return null;
}

/** Walks the blocks of a binary G-code file up to the first block of moves. */
async function readBgcode(file: Blob): Promise<SlicerData> {
  const head = view(await bytes(file, 0, 10));
  const checksum = head.getUint16(8, true) === 1 ? 4 : 0;
  let text = '';
  for (let p = 10; p + 8 <= file.size; ) {
    const h = view(await bytes(file, p, p + 12));
    const type = h.getUint16(0, true);
    const compression = h.getUint16(2, true);
    if (type === 1 || type > 5) break;
    const size = compression === 0 ? h.getUint32(4, true) : h.getUint32(8, true);
    const start = p + (compression === 0 ? 8 : 12) + (type === 5 ? 6 : 2);
    if (type === 3 || type === 4) {
      const data = await bytes(file, start, start + size);
      if (compression === 0) text += `${new TextDecoder().decode(data)}\n`;
      else if (compression === 1) text += `${await inflate(data, 'deflate')}\n`;
    }
    p = start + size + checksum;
  }
  return parseGcodeText(text);
}

export async function readSlicerFile(file: Blob): Promise<SlicerData> {
  if (file.size < 12) throw new SlicerFileError('empty');
  const magic = new TextDecoder('latin1').decode(await bytes(file, 0, 4));
  let data: SlicerData;
  try {
    if (magic === 'GCDE') data = await readBgcode(file);
    else if (magic.startsWith('PK')) {
      const info = await unzipOne(file, 'Metadata/slice_info.config');
      // A project saved before slicing has the geometry but no time or weight.
      if (info === null) throw new SlicerFileError('unsliced');
      data = parseSliceInfo(info);
      if (data.plates === 0) throw new SlicerFileError('unsliced');
    } else {
      const text =
        file.size <= EDGE * 2
          ? await file.text()
          : `${await file.slice(0, EDGE).text()}\n${await file.slice(file.size - EDGE).text()}`;
      data = parseGcodeText(text);
    }
  } catch (error) {
    // A damaged file runs off the end of a view or fails to inflate.
    throw error instanceof SlicerFileError ? error : new SlicerFileError('format');
  }
  if (data.seconds === null && data.grams === null) throw new SlicerFileError('empty');
  return data;
}
