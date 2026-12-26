import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { product } from '../../src/studio/products';
import type { ProductId } from '../../src/studio/types';
import { problems, variants } from './checks';
import { fonts, kernel } from './helpers';
import { topView } from './sheet';

/** Not a test: writes what each style looks like and what is wrong with it. Run with LOOK=1. */
export const look = (id: ProductId, styles?: string[]) =>
  it.runIf(process.env.LOOK)(`look at ${id}`, async () => {
    const wasm = await kernel();
    const F = fonts();
    const ids = Object.keys(F);
    const log: string[] = [];
    const figures: string[] = [];
    variants(product(id)).filter((v) => !styles || styles.includes(v.style)).forEach((v, i) => {
      ['Íñigo', 'I', 'Sofia', 'Maximiliana Bartholomew J'].forEach((text, j) => {
        const font = ids[(i + j) % ids.length]!;
        const d = { ...v, text, font, text2: id === 'sign' && j % 2 === 0 ? 'Est. 2026' : '' };
        const t0 = performance.now();
        const bad = problems(wasm, F[font]!, d);
        log.push(`${v.style} ${Object.values(v.option)} ${font} ${text} ${Math.round(performance.now() - t0)}ms: ${bad.slice(0, 5).join(' | ') || 'ok'}`);
        try {
          figures.push(topView(wasm, F[font]!, d, `${v.style} ${Object.values(v.option)} ${font}`));
        } catch (e) {
          figures.push(`<figure>${String(e)} ${v.style} ${font} ${text}</figure>`);
        }
      });
    });
    writeFileSync(`.studio-out/${id}${styles ? `-${styles[0]}` : ''}.log`, log.join('\n'));
    writeFileSync(`.studio-out/${id}${styles ? `-${styles[0]}` : ''}.html`, `<meta charset="utf-8"><style>body{margin:8px;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;font:11px sans-serif;background:#cfd4da}figure{margin:0}svg{width:100%;max-height:210px}</style>${figures.join('')}`);
  }, 120_000);
