import { FONTS } from './fontList';
import { product } from './products';
import type { Design, ProductId } from './types';

export function initial(id: ProductId, text = ''): Design {
  const p = product(id);
  return {
    product: id,
    style: p.styles[0]!,
    font: FONTS[0].id,
    text,
    text2: '',
    size: Object.fromEntries(p.sizes.map((f) => [f.id, f.value])),
    option: Object.fromEntries(p.options.map((f) => [f.id, f.value])),
    colors: p.slots.map((s) => s.color),
  };
}

const HEX = /^#[0-9a-f]{6}$/i;

/** Brings any value (typed, shared or stored) into what the product accepts. */
export function normalize(d: Design): Design {
  const p = product(d.product);
  const start = initial(d.product);
  const size = Object.fromEntries(p.sizes.map((f) => {
    const n = Number(d.size?.[f.id]);
    return [f.id, d.size?.[f.id] !== undefined && Number.isFinite(n) ? Math.min(f.max, Math.max(f.min, n)) : f.value];
  }));
  // Heights that are not whole layers would be rounded by the slicer.
  for (const id of ['base', 'relief']) if (id in size) size[id] = Math.round(size[id]! * 5) / 5;
  return {
    product: d.product,
    style: p.styles.includes(d.style) ? d.style : start.style,
    font: FONTS.some((f) => f.id === d.font) ? d.font : start.font,
    text: String(d.text ?? ''),
    text2: p.twoLines ? String(d.text2 ?? '') : '',
    size,
    option: Object.fromEntries(p.options.map((o) => [o.id, o.values.includes(d.option?.[o.id] ?? '') ? d.option[o.id]! : o.value])),
    colors: p.slots.map((s, i) => (HEX.test(d.colors?.[i] ?? '') ? d.colors[i]!.toLowerCase() : s.color)),
  };
}
