import { couponDiscount, findCoupon } from './coupons';
import type { BagLine, PriceBreakdown, Product } from './types';

export const FREE_DELIVERY_THRESHOLD = 1499;
export const DELIVERY_FEE = 99;
export const COD_FEE = 49;

export interface PricingOptions {
  couponCode?: string | null;
  paymentMethod?: 'card' | 'upi' | 'cod' | null;
}

/**
 * Computes the full price breakdown shown in the bag, review step and receipt.
 * All amounts are whole rupees. Lines whose product is unknown are ignored.
 */
export function priceBag(
  lines: BagLine[],
  lookup: (id: string) => Product | undefined,
  opts: PricingOptions = {},
): PriceBreakdown {
  let itemCount = 0;
  let mrpTotal = 0;
  let subtotal = 0;
  for (const line of lines) {
    const p = lookup(line.productId);
    if (!p) continue;
    itemCount += line.qty;
    mrpTotal += p.mrp * line.qty;
    subtotal += p.price * line.qty;
  }
  const productDiscount = mrpTotal - subtotal;

  const coupon = opts.couponCode ? findCoupon(opts.couponCode) : undefined;
  const couponOff = coupon ? couponDiscount(coupon, subtotal) : 0;
  const freeByCoupon = coupon?.kind === 'freeDelivery' && subtotal >= coupon.minSubtotal;

  const empty = itemCount === 0;
  const qualifiesFree = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee = empty || qualifiesFree || freeByCoupon ? 0 : DELIVERY_FEE;
  const freeDeliveryGap = empty || qualifiesFree || freeByCoupon ? 0 : FREE_DELIVERY_THRESHOLD - subtotal;
  const codFee = !empty && opts.paymentMethod === 'cod' ? COD_FEE : 0;

  return {
    itemCount,
    mrpTotal,
    productDiscount,
    subtotal,
    couponDiscount: couponOff,
    deliveryFee,
    codFee,
    total: Math.max(0, subtotal - couponOff + deliveryFee + codFee),
    freeDeliveryGap,
  };
}

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const formatINR = (n: number) => inr.format(n);

export const discountPercent = (p: Pick<Product, 'price' | 'mrp'>) =>
  p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
