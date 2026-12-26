import { expect, it } from 'vitest';
import { initial } from '../../src/studio/design';
import { pieces } from '../../src/studio/engine';
import { makeKit } from '../../src/studio/fonts';
import { checkProduct } from './geometry';
import { fonts, kernel } from './helpers';

checkProduct('lamp');

it('the front rests on the ledge of the body and only its ribs touch the walls', async () => {
  const wasm = await kernel();
  for (const style of ['marquee', 'arch', 'cloud']) {
    const [body, front] = pieces(makeKit(wasm, fonts().lilita!), { ...initial('lamp', 'Sofia'), style });
    const shell = body!.parts[0]!.solid;
    const plate = wasm.Manifold.union(front!.parts.map((p) => p.solid));
    const depth = shell.boundingBox().max[2];
    const seated = plate.translate(0, 0, depth - 2.4 - 0.2 + 0.01);
    // The two ribs press 0.25 mm into the wall; nothing else overlaps.
    expect(seated.intersect(shell).volume(), style).toBeLessThan(4);
    // Pushed 0.1 mm further it hits the ledge all around.
    expect(seated.translate(0, 0, -0.11).intersect(shell).volume(), style).toBeGreaterThan(20);
    // Room for the strip and a way out for the cable.
    expect(depth - 2 - 2.6).toBeGreaterThan(20);
    expect(shell.slice(1).numContour()).toBe(2);
  }
});
