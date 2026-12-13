import { Link, useParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { PriceSummary } from '../components/PriceSummary';
import { formatINR } from '../lib/pricing';
import type { Order } from '../lib/types';
import { useStore } from '../state/store';

const longDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

export function ConfirmationPage() {
  const { id } = useParams();
  const { state } = useStore();
  const order = state.orders.find((o) => o.id === id);

  if (!order) {
    return (
      <div className="empty card empty--page">
        <h1 className="display display--md">Order not found</h1>
        <p>Orders are kept on the device they were placed from. This one isn't on this device.</p>
        <Link to="/orders" className="btn btn--primary">
          See your orders
        </Link>
      </div>
    );
  }

  return (
    <div className="confirm">
      <div className="confirm__hero card">
        <span className="confirm__tick" aria-hidden="true">
          <Icon name="check" size={32} />
        </span>
        <h1 className="display display--md">Order placed. Thank you.</h1>
        <p className="confirm__id">
          Order ID <strong data-testid="order-id">{order.id}</strong>
        </p>
        <p className="muted">
          Arriving by <strong>{longDate(order.estimatedDelivery)}</strong>. A real store would email the receipt to {order.email}; this
          demo keeps it on your device instead.
        </p>
        <div className="empty__actions">
          <Link to="/" className="btn btn--primary">
            Continue shopping
          </Link>
          <Link to="/orders" className="btn btn--secondary">
            View order history
          </Link>
        </div>
      </div>
      <div className="checkout-grid">
        <OrderDetail order={order} />
        <aside className="checkout-side">
          <PriceSummary totals={order.totals} couponCode={order.couponCode} title="Paid (demo)" />
        </aside>
      </div>
    </div>
  );
}

function OrderDetail({ order }: { order: Order }) {
  return (
    <section className="card review-block checkout-main" aria-labelledby={`od-${order.id}`}>
      <h2 id={`od-${order.id}`} className="section-title section-title--sm">
        What's coming
      </h2>
      <ul className="receipt-lines">
        {order.lines.map((l) => (
          <li key={`${l.productId}-${l.size}`}>
            <span>
              {l.name} <span className="muted small">· {l.size} · ×{l.qty}</span>
            </span>
            <span>{formatINR(l.price * l.qty)}</span>
          </li>
        ))}
      </ul>
      <div className="review-pair">
        <div>
          <p className="muted small">Delivering to</p>
          <address>
            {order.address.fullName}
            <br />
            {order.address.line1}
            {order.address.line2 ? `, ${order.address.line2}` : ''}
            <br />
            {order.address.city}, {order.address.state} {order.address.pincode}
          </address>
        </div>
        <div>
          <p className="muted small">Payment</p>
          <p>{order.paymentLabel}</p>
        </div>
      </div>
    </section>
  );
}

export function OrdersPage() {
  const { state } = useStore();
  return (
    <>
      <h1 className="page-title">Your orders</h1>
      <p className="muted">Kept on this device only. Order history never includes card details.</p>
      {state.orders.length === 0 ? (
        <div className="empty card">
          <Icon name="receipt" size={36} />
          <h2>No orders yet</h2>
          <p>When you place an order it will show up here.</p>
          <Link to="/" className="btn btn--primary">
            Start shopping
          </Link>
        </div>
      ) : (
        <ul className="orders">
          {state.orders.map((o) => (
            <li key={o.id} className="card order-row">
              <div>
                <p className="order-row__id">
                  <Link to={`/order/${o.id}`}>{o.id}</Link>
                </p>
                <p className="muted small">
                  Placed {new Date(o.placedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} ·{' '}
                  {o.totals.itemCount} {o.totals.itemCount === 1 ? 'item' : 'items'} · {o.paymentLabel}
                </p>
                <p className="small">{o.lines.map((l) => l.name).join(', ')}</p>
              </div>
              <div className="order-row__side">
                <strong>{formatINR(o.totals.total)}</strong>
                <span className="tag">Arrives {new Date(o.estimatedDelivery).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
