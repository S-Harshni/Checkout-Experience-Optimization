export interface Coupon {
  code: string;
  title: string;
  /** Minimum post-discount subtotal, in rupees. */
  minSubtotal: number;
  kind: 'percent' | 'flat' | 'freeDelivery';
  value: number;
  /** Upper bound for percent coupons, in rupees. */
  cap?: number;
}

export const COUPONS: Coupon[] = [
  { code: 'WELCOME10', title: '10% off, up to ₹500', minSubtotal: 999, kind: 'percent', value: 10, cap: 500 },
  { code: 'FLAT300', title: '₹300 off', minSubtotal: 2499, kind: 'flat', value: 300 },
  { code: 'FREESHIP', title: 'Free delivery', minSubtotal: 0, kind: 'freeDelivery', value: 0 },
];

export type CouponCheck =
  | { ok: true; coupon: Coupon }
  | { ok: false; reason: 'empty' | 'unknown' | 'minimum'; message: string; shortBy?: number };

export const normalizeCode = (raw: string) => raw.trim().toUpperCase().replace(/\s+/g, '');

export function findCoupon(code: string): Coupon | undefined {
  const c = normalizeCode(code);
  return COUPONS.find((x) => x.code === c);
}

/** Validates a code against the current subtotal and explains exactly why it fails. */
export function checkCoupon(code: string, subtotal: number): CouponCheck {
  const c = normalizeCode(code);
  if (!c) return { ok: false, reason: 'empty', message: 'Enter a coupon code.' };
  const coupon = findCoupon(c);
  if (!coupon) return { ok: false, reason: 'unknown', message: `"${c}" is not a valid code. Check the spelling or pick one below.` };
  if (subtotal < coupon.minSubtotal) {
    const shortBy = coupon.minSubtotal - subtotal;
    return {
      ok: false,
      reason: 'minimum',
      shortBy,
      message: `${coupon.code} needs a bag total of ₹${coupon.minSubtotal.toLocaleString('en-IN')}. Add ₹${shortBy.toLocaleString('en-IN')} more to use it.`,
    };
  }
  return { ok: true, coupon };
}

/** Rupee discount a coupon gives on a subtotal (delivery coupons return 0 here). */
export function couponDiscount(coupon: Coupon, subtotal: number): number {
  if (subtotal < coupon.minSubtotal) return 0;
  switch (coupon.kind) {
    case 'percent': {
      const raw = Math.round((subtotal * coupon.value) / 100);
      return Math.min(raw, coupon.cap ?? raw, subtotal);
    }
    case 'flat':
      return Math.min(coupon.value, subtotal);
    case 'freeDelivery':
      return 0;
  }
}
