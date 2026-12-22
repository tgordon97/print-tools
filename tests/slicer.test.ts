import { deflateRawSync, deflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { parseDuration, parseGcodeText, parseSliceInfo, readSlicerFile } from '../src/lib/slicer';

const MOVES = 'G1 X10 Y10 E0.5\n';

function zip(name: string, content: string, method: 0 | 8): Blob {
  const raw = Buffer.from(content);
  const data = method === 8 ? deflateRawSync(raw) : raw;
  const file = Buffer.from(name);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(method, 8);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(raw.length, 22);
  local.writeUInt16LE(file.length, 26);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(method, 10);
  central.writeUInt32LE(data.length, 20);
  central.writeUInt32LE(raw.length, 24);
  central.writeUInt16LE(file.length, 28);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt32LE(46 + file.length, 12);
  end.writeUInt32LE(30 + file.length + data.length, 16);
  return new Blob([Buffer.concat([local, file, data, central, file, end])]);
}

function bgcode(meta: string, compressed: boolean): Blob {
  const head = Buffer.alloc(10);
  head.write('GCDE', 0, 'latin1');
  head.writeUInt32LE(1, 4);
  head.writeUInt16LE(1, 8);
  const block = (type: number, body: Buffer, params: number, deflate = false) => {
    const data = deflate ? deflateSync(body) : body;
    const h = Buffer.alloc((deflate ? 12 : 8) + params);
    h.writeUInt16LE(type, 0);
    h.writeUInt16LE(deflate ? 1 : 0, 2);
    h.writeUInt32LE(body.length, 4);
    if (deflate) h.writeUInt32LE(data.length, 8);
    return Buffer.concat([h, data, Buffer.alloc(4)]);
  };
  return new Blob([
    Buffer.concat([
      head,
      block(3, Buffer.from('printer_model=MK4\n'), 2),
      block(5, Buffer.alloc(500, 7), 6),
      block(4, Buffer.from(meta), 2, compressed),
      block(1, Buffer.from(MOVES), 2),
    ]),
  ]);
}

describe('durations', () => {
  it('reads every length slicers print', () => {
    expect(parseDuration('1d 2h 3m 4s')).toBe(93784);
    expect(parseDuration('2h 0m 5s')).toBe(7205);
    expect(parseDuration('45s')).toBe(45);
    expect(parseDuration('')).toBeNull();
    expect(parseDuration('soon')).toBeNull();
  });
});

describe('G-code comments', () => {
  it('PrusaSlicer and OrcaSlicer: the total wins over the list and the silent mode is ignored', () => {
    const data = parseGcodeText(
      `${MOVES}; filament used [g] = 10.00, 5.50\n; total filament used [g] = 17.25\n; total filament used for wipe tower [g] = 1.75\n; estimated printing time (normal mode) = 1h 30m 0s\n; estimated printing time (silent mode) = 9h 0m 0s\n`,
    );
    expect(data).toEqual({ seconds: 5400, grams: 17.25, gramsFromLength: false, plates: 1 });
  });
  it('adds up the filaments when there is no total', () => {
    expect(parseGcodeText('; filament used [g] = 10.00, 5.50\n').grams).toBe(15.5);
  });
  it('Bambu Studio: uses the total time, with the preparation included', () => {
    const data = parseGcodeText(
      '; model printing time: 50m 0s; total estimated time: 57m 30s\r\n; total filament weight [g] : 12.50,2.50\r\n',
    );
    expect(data.seconds).toBe(3450);
    expect(data.grams).toBe(15);
  });
  it('Cura: weight from length, as 1.75 mm PLA', () => {
    const data = parseGcodeText(';FLAVOR:Marlin\n;TIME:3723\n;Filament used: 1.5m, 0.5m\n');
    expect(data.seconds).toBe(3723);
    expect(data.grams).toBeCloseTo(5.965, 2);
    expect(data.gramsFromLength).toBe(true);
  });
  it('ignores the placeholder time of Cura', () => {
    expect(parseGcodeText(';TIME:6666\n').seconds).toBeNull();
  });
});

const PLATE = (seconds: number, grams: string) =>
  `<plate><metadata key="index" value="1"/><metadata key="prediction" value="${seconds}"/><metadata key="weight" value="${grams}"/><metadata key="first_layer_time" value="99"/></plate>`;
const INFO = `<?xml version="1.0"?><config>${PLATE(3600, '20.50')}${PLATE(1800, '9.50')}</config>`;

describe('files', () => {
  it('sums the plates of a sliced 3MF', () => {
    expect(parseSliceInfo(INFO)).toEqual({ seconds: 5400, grams: 30, gramsFromLength: false, plates: 2 });
  });
  it.each([0, 8] as const)('reads a sliced 3MF (method %i)', async (method) => {
    expect((await readSlicerFile(zip('Metadata/slice_info.config', INFO, method))).grams).toBe(30);
  });
  it('says when a 3MF was never sliced', async () => {
    await expect(readSlicerFile(zip('3D/3dmodel.model', '<model/>', 8))).rejects.toMatchObject({ code: 'unsliced' });
    await expect(readSlicerFile(zip('Metadata/slice_info.config', '<config></config>', 8))).rejects.toMatchObject({
      code: 'unsliced',
    });
  });
  it.each([true, false])('reads binary G-code (compressed: %s)', async (compressed) => {
    const meta = 'filament used [g]=12.34\nestimated printing time (normal mode)=2h 0m 5s\n';
    const data = await readSlicerFile(bgcode(meta, compressed));
    expect(data.grams).toBe(12.34);
    expect(data.seconds).toBe(7205);
  });
  it('finds the summary at either end of a big file', async () => {
    const body = MOVES.repeat(120_000);
    const tail = '; total filament used [g] = 80.00\n; estimated printing time (normal mode) = 10h 0m 0s\n';
    expect((await readSlicerFile(new Blob([body + tail]))).grams).toBe(80);
    expect((await readSlicerFile(new Blob([`;TIME:7200\n${body}`]))).seconds).toBe(7200);
  });
  it('rejects files with nothing to read', async () => {
    await expect(readSlicerFile(new Blob([MOVES.repeat(5)]))).rejects.toMatchObject({ code: 'empty' });
    await expect(readSlicerFile(new Blob([`PK\u0003\u0004${'x'.repeat(200)}`]))).rejects.toMatchObject({ code: 'format' });
  });
});
