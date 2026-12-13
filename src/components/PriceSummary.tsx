import type { ReactNode } from 'react';
import { findCoupon } from '../lib/coupons';
import { formatINR } from '../lib/pricing';
import type { PriceBreakdown } from '../lib/types';

/** The same breakdown is shown in the bag, every checkout step, and the receipt, so the total never surprises. */
export function PriceSummary({
  totals,
  couponCode,
  title = 'Price details',
  children,
}: {
  totals: PriceBreakdown;
  couponCode?: string | null;
  title?: string;
  children?: ReactNode;
}) {
  const coupon = couponCode ? findCoupon(couponCode) : undefined;
  const freeShipCoupon = coupon?.kind === 'freeDelivery';
  return (
    <section className="summary card" aria-labelledby="summary-title">
      <h2 id="summary-title" className="summary__title">
        {title} <span className="summary__count">({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})</span>
      </h2>
      <dl className="summary__rows">
        <div>
          <dt>Total MRP</dt>
          <dd>{formatINR(totals.mrpTotal)}</dd>
        </div>
        {totals.productDiscount > 0 && (
          <div className="summary__saving">
            <dt>Discount on MRP</dt>
            <dd>−{formatINR(totals.productDiscount)}</dd>
          </div>
        )}
        {coupon && totals.couponDiscount > 0 && (
          <div className="summary__saving">
            <dt>Coupon {coupon.code}</dt>
            <dd>−{formatINR(totals.couponDiscount)}</dd>
          </div>
        )}
        <div>
          <dt>Delivery</dt>
          <dd>
            {totals.deliveryFee === 0 ? (
              <span className="summary__free">Free{freeShipCoupon ? ` (${coupon.code})` : ''}</span>
            ) : (
              formatINR(totals.deliveryFee)
            )}
          </dd>
        </div>
        {totals.codFee > 0 && (
          <div>
            <dt>Cash on delivery fee</dt>
            <dd>{formatINR(totals.codFee)}</dd>
          </div>
        )}
        <div className="summary__total">
          <dt>Total</dt>
          <dd data-testid="order-total">{formatINR(totals.total)}</dd>
        </div>
      </dl>
      {totals.productDiscount + totals.couponDiscount > 0 && (
        <p className="summary__note">You save {formatINR(totals.productDiscount + totals.couponDiscount)} on this order.</p>
      )}
      <p className="summary__tax">Prices include GST. No charges are added after this step.</p>
      {children}
    </section>
  );
}
