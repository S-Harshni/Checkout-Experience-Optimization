import type { BagLine } from './types';

export const MAX_QTY_PER_LINE = 5;

export const lineKey = (l: Pick<BagLine, 'productId' | 'size'>) => `${l.productId}::${l.size}`;

const clampQty = (n: number) => Math.max(1, Math.min(MAX_QTY_PER_LINE, Math.floor(n)));

/** Adds a line, merging with an existing line of the same product and size. */
export function addLine(lines: BagLine[], line: BagLine): BagLine[] {
  const key = lineKey(line);
  const existing = lines.find((l) => lineKey(l) === key);
  if (existing) {
    return lines.map((l) => (lineKey(l) === key ? { ...l, qty: clampQty(l.qty + line.qty) } : l));
  }
  return [...lines, { ...line, qty: clampQty(line.qty) }];
}

export function setQty(lines: BagLine[], key: string, qty: number): BagLine[] {
  if (!Number.isFinite(qty) || qty < 1) return removeLine(lines, key);
  return lines.map((l) => (lineKey(l) === key ? { ...l, qty: clampQty(qty) } : l));
}

export function removeLine(lines: BagLine[], key: string): BagLine[] {
  return lines.filter((l) => lineKey(l) !== key);
}

/** Moves a line between two lists (bag <-> saved for later), merging duplicates. */
export function moveLine(from: BagLine[], to: BagLine[], key: string): { from: BagLine[]; to: BagLine[] } {
  const line = from.find((l) => lineKey(l) === key);
  if (!line) return { from, to };
  return { from: removeLine(from, key), to: addLine(to, line) };
}

/** Changes the size of a line; merges into an existing line with the new size. */
export function changeSize(lines: BagLine[], key: string, size: string): BagLine[] {
  const line = lines.find((l) => lineKey(l) === key);
  if (!line || line.size === size) return lines;
  const index = lines.indexOf(line);
  const rest = removeLine(lines, key);
  const clash = rest.find((l) => lineKey(l) === lineKey({ productId: line.productId, size }));
  if (clash) return addLine(rest, { ...line, size });
  const next = [...rest];
  next.splice(index, 0, { ...line, size });
  return next;
}

export const countItems = (lines: BagLine[]) => lines.reduce((n, l) => n + l.qty, 0);

/** Drops malformed lines from untrusted storage. */
export function sanitizeLines(value: unknown, isKnown: (id: string, size: string) => boolean): BagLine[] {
  if (!Array.isArray(value)) return [];
  const out: BagLine[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== 'object') continue;
    const { productId, size, qty } = raw as Record<string, unknown>;
    if (typeof productId !== 'string' || typeof size !== 'string' || typeof qty !== 'number') continue;
    if (!isKnown(productId, size)) continue;
    out.splice(0, out.length, ...addLine(out, { productId, size, qty }));
  }
  return out;
}
