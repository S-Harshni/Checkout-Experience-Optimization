import type { Order, PaymentChoice } from './types';

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // no 0/O/1/I to avoid misreading

/** Cryptographically random order ID, e.g. "LL-261212-7KQ4MZ". */
export function generateOrderId(now: Date = new Date(), rand: (n: number) => Uint8Array = randomBytes): string {
  const yy = String(now.getFullYear() % 100).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const bytes = rand(6);
  let suffix = '';
  for (const b of bytes) suffix += ALPHABET[b % ALPHABET.length];
  return `LL-${yy}${mm}${dd}-${suffix}`;
}

function randomBytes(n: number): Uint8Array {
  const out = new Uint8Array(n);
  globalThis.crypto.getRandomValues(out);
  return out;
}

export const ORDER_ID_PATTERN = /^LL-\d{6}-[2-9A-HJ-NP-Z]{6}$/;

/** Label stored with an order. Deliberately excludes card numbers, expiry, CVV and last-4. */
export function paymentLabel(p: PaymentChoice): string {
  switch (p.method) {
    case 'card':
      return `Card (${p.brand})`;
    case 'upi':
      return 'UPI';
    case 'cod':
      return 'Cash on delivery';
  }
}

/** Delivery estimate: 4 business days out, skipping Sundays. */
export function estimateDelivery(from: Date, businessDays = 4): Date {
  const d = new Date(from);
  let added = 0;
  while (added < businessDays) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) added++;
  }
  return d;
}

/** Keeps only well-formed orders from untrusted storage and strips unexpected keys. */
export function sanitizeOrders(value: unknown): Order[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (o): o is Order =>
      !!o &&
      typeof o === 'object' &&
      typeof (o as Order).id === 'string' &&
      typeof (o as Order).placedAt === 'string' &&
      Array.isArray((o as Order).lines) &&
      typeof (o as Order).totals?.total === 'number',
  );
}
