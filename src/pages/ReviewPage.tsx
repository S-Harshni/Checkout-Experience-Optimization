import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { GarmentArt } from '../components/GarmentArt';
import { Icon } from '../components/Icon';
import { PriceSummary } from '../components/PriceSummary';
import { Stepper } from '../components/Stepper';
import { getProduct } from '../data/products';
import { lineKey } from '../lib/cart';
import { estimateDelivery, generateOrderId, paymentLabel } from '../lib/orders';
import { formatINR } from '../lib/pricing';
import type { Order, PaymentChoice } from '../lib/types';
import { useStore } from '../state/store';

export function describePayment(p: PaymentChoice): string {
  switch (p.method) {
    case 'card':
      return `${p.brand} ending ${p.last4}`;
    case 'upi':
      return `UPI · ${p.vpa}`;
    case 'cod':
      return 'Cash on delivery';
  }
}

export function ReviewPage() {
  const { state, dispatch, pricing } = useStore();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const placed = useRef(false);

  const address = state.addresses.find((a) => a.id === state.checkout.addressId);
  const payment = state.checkout.payment;
  if (!placed.current) {
    if (state.bag.length === 0) return <Navigate to="/bag" replace />;
    if (!address) return <Navigate to="/checkout/address" replace />;
    if (!payment) return <Navigate to="/checkout/payment" replace />;
  }
  if (!address || !payment) return null;

  const eta = estimateDelivery(new Date());

  const placeOrder = () => {
    if (placing) return;
    setPlacing(true);
    placed.current = true;
    const now = new Date();
    const { id: _id, ...addr } = address;
    void _id;
    const order: Order = {
      id: generateOrderId(now),
      placedAt: now.toISOString(),
      email: state.email,
      lines: state.bag.map((l) => {
        const p = getProduct(l.productId)!;
        return { productId: l.productId, name: p.name, size: l.size, qty: l.qty, price: p.price };
      }),
      address: addr,
      paymentLabel: paymentLabel(payment),
      couponCode: pricing.couponDiscount > 0 || pricing.deliveryFee === 0 ? state.couponCode : null,
      totals: pricing,
      estimatedDelivery: eta.toISOString(),
    };
    dispatch({ type: 'order/placed', order });
    navigate(`/order/${order.id}`, { replace: true });
  };

  return (
    <>
      <Stepper current="review" />
      <div className="checkout-grid">
        <div className="checkout-main">
          <h1 className="page-title">Review and place your order</h1>

          <section className="card review-block" aria-labelledby="rv-items">
            <div className="review-block__head">
              <h2 id="rv-items" className="section-title section-title--sm">
                Items ({pricing.itemCount})
              </h2>
              <Link to="/bag" className="link-btn">
                <Icon name="edit" size={16} /> Edit bag
              </Link>
            </div>
            <ul className="review-lines">
              {state.bag.map((l) => {
                const p = getProduct(l.productId);
                if (!p) return null;
                return (
                  <li key={lineKey(l)}>
                    <GarmentArt product={p} className="review-lines__art" />
                    <div>
                      <p className="line__name">{p.name}</p>
                      <p className="muted small">
                        Size {l.size} · Qty {l.qty}
                      </p>
                    </div>
                    <strong>{formatINR(p.price * l.qty)}</strong>
                  </li>
                );
              })}
            </ul>
            <p className="review-eta">
              <Icon name="truck" size={18} /> Estimated delivery{' '}
              <strong>{eta.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</strong>
            </p>
          </section>

          <div className="review-pair">
            <section className="card review-block" aria-labelledby="rv-address">
              <div className="review-block__head">
                <h2 id="rv-address" className="section-title section-title--sm">
                  Delivery address
                </h2>
                <Link to="/checkout/address" className="link-btn">
                  <Icon name="edit" size={16} /> Change
                </Link>
              </div>
              <address>
                <strong>{address.fullName}</strong>
                <br />
                {address.line1}
                {address.line2 && (
                  <>
                    <br />
                    {address.line2}
                  </>
                )}
                <br />
                {address.city}, {address.state} {address.pincode}
                <br />
                Mobile {address.phone}
              </address>
              <p className="muted small">Receipt to {state.email}</p>
            </section>
            <section className="card review-block" aria-labelledby="rv-pay">
              <div className="review-block__head">
                <h2 id="rv-pay" className="section-title section-title--sm">
                  Payment
                </h2>
                <Link to="/checkout/payment" className="link-btn">
                  <Icon name="edit" size={16} /> Change
                </Link>
              </div>
              <p>{describePayment(payment)}</p>
              <p className="muted small">Demo only. No money moves when you place this order.</p>
            </section>
          </div>
        </div>
        <aside className="checkout-side">
          <PriceSummary totals={pricing} couponCode={state.couponCode} title="Order total">
            <button type="button" className="btn btn--primary btn--block btn--lg" onClick={placeOrder} disabled={placing} aria-busy={placing}>
              <Icon name="lock" size={18} /> {placing ? 'Placing order…' : `Place order · ${formatINR(pricing.total)}`}
            </button>
            <p className="summary__guest">By placing the order you agree to the demo store terms. Nothing is charged.</p>
          </PriceSummary>
        </aside>
      </div>
    </>
  );
}
