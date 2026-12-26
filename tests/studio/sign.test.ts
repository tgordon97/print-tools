import { expect, it } from 'vitest';
import { initial } from '../../src/studio/design';
import { pieces } from '../../src/studio/engine';
import { makeKit } from '../../src/studio/fonts';
import { checkProduct } from './geometry';
import { fonts, kernel } from './helpers';

checkProduct('sign', ['plaque', 'soft', 'banner']);

it('the sign goes into its stand with 0.3 mm per side', async () => {
  const wasm = await kernel();
  const d = initial('sign', 'Sofia');
  for (const frame of ['yes', 'no']) {
    const [sign, stand] = pieces(makeKit(wasm, fonts().lilita!), { ...d, option: { ...d.option, mount: 'desk', frame } });
    const thick = frame === 'yes' ? 3 + 1.6 : 3;
    expect(sign!.parts[0]!.solid.boundingBox().max[2]).toBeCloseTo(3, 5);
    const cut = stand!.parts[0]!.solid.slice(8).decompose().map((s) => s.bounds()).sort((a, b) => a.min[1] - b.min[1]);
    expect(cut).toHaveLength(2);
    expect(cut[1]!.min[1] - cut[0]!.max[1]).toBeCloseTo(thick + 0.6, 4);
  }
});
