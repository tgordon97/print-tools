import { describe, expect, it } from 'vitest';
import { guessColumns, parseTable, readColors, toOrders } from '../../src/studio/orders';

const read = (text: string) => {
  const t = parseTable(text);
  return toOrders(t, guessColumns(t));
};

describe('lists', () => {
  it('reads one name per line, with accents, and leaves blank lines out', () => {
    expect(read('Íñigo\n\n  Zoë \r\nI\n').map((o) => o.name)).toEqual(['Íñigo', 'Zoë', 'I']);
  });
  it('takes a name with a comma as one name when the rest has none', () => {
    expect(read('Ana\nSmith, John\nLeo\nZoë\nIris').map((o) => o.name)).toContain('Smith, John');
  });
  it('does not take a first name that is a color for a header', () => {
    expect(read('Rose\nAna').map((o) => o.name)).toEqual(['Rose', 'Ana']);
    expect(read('Name\nAna').map((o) => o.name)).toEqual(['Ana']);
  });
  it('reads names with quantities, without a header', () => {
    expect(read('Ana,2\nLeo,1\nZoë,3').map((o) => [o.name, o.quantity])).toEqual([['Ana', 2], ['Leo', 1], ['Zoë', 3]]);
  });
  it('reads a table pasted from a spreadsheet', () => {
    const [a] = read('Pedido\tNombre\tSegunda línea\tCantidad\tColor\n1001\tMüller\tEst. 2026\t2\tnavy / white');
    expect(a).toMatchObject({ order: '1001', name: 'Müller', line2: 'Est. 2026', quantity: 2, colors: ['#1f3a5f', '#f7f5ef'] });
  });
  it('is empty for an empty text', () => {
    expect(read('  \n \n')).toEqual([]);
    expect(guessColumns(parseTable(''))).toMatchObject({ name: -1 });
  });
});

describe('shop exports', () => {
  // The shape of an Etsy "order items" file, with invented people.
  const etsy = [
    'Sale Date,Item Name,Buyer,Quantity,Price,Coupon Code,Order Shipping,Date Paid,Ship Name,Ship City,Variations,Order Type,Listings Type,Order ID,SKU',
    '12/20/26,"Name keychain, personalized",buyer1,2,9.50,,3.00,12/20/26,Jane Roe,Austin,"Primary color:Navy,Personalization:Íñigo",online,listing,3301,KC',
    '12/20/26,"Name keychain, personalized",buyer2,1,9.50,,3.00,12/20/26,John Roe,Boston,"Primary color:Red,Personalization:Ana, Leo &amp; Zo&euml;",online,listing,3302,KC',
    '12/21/26,"Name keychain, personalized",buyer3,1,9.50,,3.00,12/21/26,Kim Roe,Miami,"Primary color:Chartreuse,Personalization:Max",online,listing,3303,KC',
    '12/21/26,"Name keychain, personalized",buyer4,1,9.50,,3.00,12/21/26,Kim Roe,Miami,Primary color:Red,online,listing,3304,KC',
  ].join('\n');
  it('finds what the buyer typed inside the variations', () => {
    const orders = read(etsy);
    expect(orders[0]).toMatchObject({ name: 'Íñigo', quantity: 2, order: '3301', colors: ['#1f3a5f'] });
    expect(orders[1]!.name).toBe('Ana, Leo & Zo&euml;');
    expect(orders[0]!.problem).toBeUndefined();
  });
  it('marks rows with a problem and goes on', () => {
    const orders = read(etsy);
    expect(orders[2]).toMatchObject({ problem: 'color', detail: 'Chartreuse', name: 'Max' });
    expect(orders[3]).toMatchObject({ problem: 'empty', order: '3304' });
    expect(orders).toHaveLength(4);
  });
  it('never takes the buyer or the listing for the name', () => {
    const t = parseTable(etsy);
    expect(t.headers[guessColumns(t).name]).toBe('Personalization');
  });
  it('works with other column names and separators', () => {
    const [a] = read('Order Number;Lineitem name;Lineitem quantity;Custom text\n#12;Sign;3;"Casa ""Sol"""');
    expect(a).toMatchObject({ order: '#12', quantity: 3, name: 'Casa "Sol"' });
  });
  it('lets the person choose any column', () => {
    const t = parseTable('foo,bar\nx1,Ana\nx2,Leo', true);
    expect(toOrders(t, { ...guessColumns(t), name: 1 }).map((o) => o.name)).toEqual(['Ana', 'Leo']);
  });
});

it('rejects quantities that are not whole and reasonable', () => {
  const t = parseTable('name,qty\nAna,0\nLeo,2.5\nZoë,many\nMia,x3\nIvy,');
  expect(toOrders(t, guessColumns(t)).map((o) => o.problem ?? o.quantity)).toEqual(['quantity', 'quantity', 'quantity', 3, 1]);
});

it('reads colors', () => {
  expect(readColors('')).toEqual([]);
  expect(readColors('#ABCDEF')).toEqual(['#abcdef']);
  expect(readColors('#abc')).toEqual(['#aabbcc']);
  expect(readColors('Azul y blanco')).toEqual(['#1f5fbf', '#f7f5ef']);
  expect(readColors('whatever')).toBeNull();
});
