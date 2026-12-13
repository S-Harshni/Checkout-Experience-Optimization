import { describe, expect, it } from 'vitest';
import { addLine, changeSize, countItems, lineKey, MAX_QTY_PER_LINE, moveLine, removeLine, sanitizeLines, setQty } from '../../src/lib/cart';

const a = { productId: 'p01', size: 'M', qty: 1 };
const k = lineKey(a);

describe('cart', () => {
  it('merges same product+size and clamps qty', () => {
    let l = addLine([], a);
    l = addLine(l, { ...a, qty: 10 });
    expect(l).toHaveLength(1);
    expect(l[0]!.qty).toBe(MAX_QTY_PER_LINE);
  });
  it('keeps different sizes as separate lines', () => {
    expect(addLine([a], { ...a, size: 'L' })).toHaveLength(2);
  });
  it('setQty below 1 removes the line', () => {
    expect(setQty([a], k, 0)).toEqual([]);
    expect(setQty([a], k, 3)[0]!.qty).toBe(3);
  });
  it('removeLine and countItems', () => {
    const l = [a, { productId: 'p02', size: 'S', qty: 2 }];
    expect(countItems(l)).toBe(3);
    expect(removeLine(l, k)).toHaveLength(1);
  });
  it('moveLine moves between bag and saved', () => {
    const r = moveLine([a], [], k);
    expect(r.from).toEqual([]);
    expect(r.to).toEqual([a]);
  });
  it('changeSize merges into an existing size', () => {
    const l = [a, { ...a, size: 'L', qty: 2 }];
    const r = changeSize(l, k, 'L');
    expect(r).toEqual([{ ...a, size: 'L', qty: 3 }]);
  });
  it('sanitizeLines drops malformed and unknown entries', () => {
    const r = sanitizeLines([a, { productId: 1 }, null, { productId: 'zz', size: 'M', qty: 1 }], (id) => id === 'p01');
    expect(r).toEqual([a]);
    expect(sanitizeLines('nope', () => true)).toEqual([]);
  });
});
