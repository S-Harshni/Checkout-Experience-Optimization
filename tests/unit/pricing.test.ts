import { describe, expect, it } from 'vitest';
import { getProduct } from '../../src/data/products';
import { checkCoupon, couponDiscount, findCoupon } from '../../src/lib/coupons';
import { COD_FEE, DELIVERY_FEE, discountPercent, priceBag } from '../../src/lib/pricing';

// p01: price 899 mrp 1299; p04: price 5499 mrp 6999
describe('priceBag', () => {
  it('charges delivery under the free threshold', () => {
    const t = priceBag([{ productId: 'p01', size: 'M', qty: 1 }], getProduct);
    expect(t).toMatchObject({ itemCount: 1, mrpTotal: 1299, subtotal: 899, productDiscount: 400, deliveryFee: DELIVERY_FEE, total: 899 + DELIVERY_FEE, freeDeliveryGap: 600 });
  });
  it('free delivery at threshold', () => {
    const t = priceBag([{ productId: 'p01', size: 'M', qty: 2 }], getProduct);
    expect(t.deliveryFee).toBe(0);
    expect(t.total).toBe(1798);
  });
  it('empty bag totals zero', () => {
    expect(priceBag([], getProduct).total).toBe(0);
  });
  it('applies percent coupon with cap', () => {
    const t = priceBag([{ productId: 'p04', size: 'M', qty: 1 }], getProduct, { couponCode: 'welcome10' });
    expect(t.couponDiscount).toBe(500);
    expect(t.total).toBe(4999);
  });
  it('FREESHIP removes delivery fee', () => {
    const t = priceBag([{ productId: 'p01', size: 'M', qty: 1 }], getProduct, { couponCode: 'FREESHIP' });
    expect(t.deliveryFee).toBe(0);
    expect(t.total).toBe(899);
  });
  it('adds COD fee only for cod', () => {
    const lines = [{ productId: 'p04', size: 'M', qty: 1 }];
    expect(priceBag(lines, getProduct, { paymentMethod: 'cod' }).total).toBe(5499 + COD_FEE);
    expect(priceBag(lines, getProduct, { paymentMethod: 'card' }).total).toBe(5499);
  });
  it('ignores unknown products', () => {
    expect(priceBag([{ productId: 'x', size: 'M', qty: 1 }], getProduct).itemCount).toBe(0);
  });
  it('discountPercent', () => {
    expect(discountPercent({ price: 75, mrp: 100 })).toBe(25);
    expect(discountPercent({ price: 100, mrp: 100 })).toBe(0);
  });
});

describe('coupons', () => {
  it('explains empty, unknown and minimum failures', () => {
    expect(checkCoupon('  ', 5000)).toMatchObject({ ok: false, reason: 'empty' });
    expect(checkCoupon('BOGUS', 5000)).toMatchObject({ ok: false, reason: 'unknown' });
    expect(checkCoupon('flat300', 2000)).toMatchObject({ ok: false, reason: 'minimum', shortBy: 499 });
    expect(checkCoupon(' flat 300 ', 2500).ok).toBe(true);
  });
  it('flat discount never exceeds subtotal', () => {
    expect(couponDiscount(findCoupon('FLAT300')!, 2500)).toBe(300);
    expect(couponDiscount(findCoupon('FLAT300')!, 100)).toBe(0);
  });
  it('percent coupon rounds', () => {
    expect(couponDiscount(findCoupon('WELCOME10')!, 1235)).toBe(124);
  });
});
