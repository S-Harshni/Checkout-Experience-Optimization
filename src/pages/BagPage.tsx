import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GarmentArt } from '../components/GarmentArt';
import { Icon } from '../components/Icon';
import { PriceSummary } from '../components/PriceSummary';
import { Stepper } from '../components/Stepper';
import { getProduct } from '../data/products';
import { lineKey, MAX_QTY_PER_LINE } from '../lib/cart';
import { checkCoupon, COUPONS } from '../lib/coupons';
import { FREE_DELIVERY_THRESHOLD, formatINR } from '../lib/pricing';
import type { BagLine } from '../lib/types';
import { useStore } from '../state/store';
import { useToast } from '../state/toast';

export function BagPage() {
  const { state, pricing } = useStore();
  const navigate = useNavigate();

  if (state.bag.length === 0) {
    return (
      <>
        <Stepper current="bag" />
        <div className="empty card empty--page">
          <Icon name="bag" size={40} />
          <h1 className="display display--md">Your bag is empty</h1>
          <p>Pieces you add are kept on this device, even if you close the tab.</p>
          <div className="empty__actions">
            <Link to="/" className="btn btn--primary">
              Browse the shop
            </Link>
            {state.wishlist.length > 0 && (
              <Link to="/wishlist" className="btn btn--secondary">
                View wishlist ({state.wishlist.length})
              </Link>
            )}
          </div>
        </div>
        {state.saved.length > 0 && <SavedForLater />}
      </>
    );
  }

  return (
    <>
      <Stepper current="bag" />
      <div className="checkout-grid">
        <div className="checkout-main">
          <h1 className="page-title">
            Your bag <span className="muted">· {pricing.itemCount} {pricing.itemCount === 1 ? 'item' : 'items'}</span>
          </h1>
          <FreeDeliveryMeter gap={pricing.freeDeliveryGap} subtotal={pricing.subtotal} />
          <ul className="lines" aria-label="Items in your bag">
            {state.bag.map((l) => (
              <BagLineItem key={lineKey(l)} line={l} />
            ))}
          </ul>
          {state.saved.length > 0 && <SavedForLater />}
        </div>
        <aside className="checkout-side">
          <CouponBox />
          <PriceSummary totals={pricing} couponCode={state.couponCode}>
            <button type="button" className="btn btn--primary btn--block btn--lg" onClick={() => navigate('/checkout/address')}>
              Continue to address <Icon name="arrowRight" size={18} />
            </button>
            <p className="summary__guest">No account needed. Check out as a guest.</p>
          </PriceSummary>
        </aside>
      </div>
      <div className="mobile-cta">
        <div>
          <span className="muted">Total</span>
          <strong>{formatINR(pricing.total)}</strong>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => navigate('/checkout/address')}>
          Continue
        </button>
      </div>
    </>
  );
}

function FreeDeliveryMeter({ gap, subtotal }: { gap: number; subtotal: number }) {
  const pct = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));
  return (
    <div className="meter card">
      <p>
        <Icon name="truck" size={18} />
        {gap > 0 ? (
          <span>
            Add <strong>{formatINR(gap)}</strong> more for free delivery.
          </span>
        ) : (
          <span>
            <strong>Free delivery</strong> unlocked on this order.
          </span>
        )}
      </p>
      <div
        className="meter__track"
        role="progressbar"
        aria-label="Progress to free delivery"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={gap > 0 ? pct : 100}
      >
        <span style={{ width: `${gap > 0 ? pct : 100}%` }} />
      </div>
    </div>
  );
}

function BagLineItem({ line }: { line: BagLine }) {
  const { dispatch, snapshot } = useStore();
  const notify = useToast();
  const p = getProduct(line.productId);
  if (!p) return null;
  const key = lineKey(line);
  const undoable = (message: string, action: Parameters<typeof dispatch>[0]) => {
    const before = snapshot();
    dispatch(action);
    notify(message, { label: 'Undo', onAction: () => dispatch({ type: 'bag/restore', ...before }) });
  };
  return (
    <li className="line card">
      <Link to={`/product/${p.id}`} className="line__thumb" tabIndex={-1} aria-hidden="true">
        <GarmentArt product={p} />
      </Link>
      <div className="line__info">
        <p className="line__label">{p.label}</p>
        <h2 className="line__name">
          <Link to={`/product/${p.id}`}>{p.name}</Link>
        </h2>
        <div className="line__controls">
          {p.sizes.length > 1 ? (
            <div className="mini-select">
              <label htmlFor={`size-${key}`}>Size</label>
              <select
                id={`size-${key}`}
                value={line.size}
                onChange={(e) => dispatch({ type: 'bag/size', key, size: e.target.value })}
              >
                {p.sizes.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          ) : (
            <span className="muted">{line.size}</span>
          )}
          <div className="qty" role="group" aria-label={`Quantity of ${p.name}`}>
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={line.qty <= 1}
              onClick={() => dispatch({ type: 'bag/qty', key, qty: line.qty - 1 })}
            >
              <Icon name="minus" size={16} />
            </button>
            <output aria-live="polite" aria-label="Quantity">
              {line.qty}
            </output>
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={line.qty >= MAX_QTY_PER_LINE}
              onClick={() => dispatch({ type: 'bag/qty', key, qty: line.qty + 1 })}
            >
              <Icon name="plus" size={16} />
            </button>
          </div>
        </div>
        {line.qty >= MAX_QTY_PER_LINE && <p className="muted small">Limit of {MAX_QTY_PER_LINE} per item.</p>}
        <div className="line__actions">
          <button type="button" className="link-btn" onClick={() => undoable(`Saved ${p.name} for later`, { type: 'bag/saveForLater', key })}>
            Save for later
          </button>
          <button
            type="button"
            className="link-btn"
            onClick={() => undoable(`Moved ${p.name} to wishlist`, { type: 'bag/toWishlist', key })}
          >
            Move to wishlist
          </button>
          <button
            type="button"
            className="link-btn link-btn--danger"
            onClick={() => undoable(`Removed ${p.name} from bag`, { type: 'bag/remove', key })}
          >
            Remove
          </button>
        </div>
      </div>
      <div className="line__price">
        <strong>{formatINR(p.price * line.qty)}</strong>
        {p.mrp > p.price && <s className="muted">{formatINR(p.mrp * line.qty)}</s>}
        {line.qty > 1 && <span className="muted small">{formatINR(p.price)} each</span>}
      </div>
    </li>
  );
}

function SavedForLater() {
  const { state, dispatch } = useStore();
  const notify = useToast();
  return (
    <section className="saved" aria-labelledby="saved-title">
      <h2 id="saved-title" className="section-title">
        Saved for later <span className="muted">({state.saved.length})</span>
      </h2>
      <ul className="saved__list">
        {state.saved.map((l) => {
          const p = getProduct(l.productId);
          if (!p) return null;
          const key = lineKey(l);
          return (
            <li key={key} className="saved__item card">
              <GarmentArt product={p} className="saved__art" />
              <div>
                <p className="line__name">{p.name}</p>
                <p className="muted small">
                  Size {l.size} · Qty {l.qty} · {formatINR(p.price)}
                </p>
                <div className="line__actions">
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      dispatch({ type: 'saved/moveToBag', key });
                      notify(`Moved ${p.name} back to your bag`);
                    }}
                  >
                    Move to bag
                  </button>
                  <button type="button" className="link-btn link-btn--danger" onClick={() => dispatch({ type: 'saved/remove', key })}>
                    Remove
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function CouponBox() {
  const { state, dispatch, pricing, couponIssue } = useStore();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const notify = useToast();

  const apply = (raw: string) => {
    const res = checkCoupon(raw, pricing.subtotal);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setError(null);
    setCode('');
    dispatch({ type: 'coupon/set', code: res.coupon.code });
    notify(`Coupon ${res.coupon.code} applied`);
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    apply(code);
  };

  return (
    <section className="coupon card" aria-labelledby="coupon-title">
      <h2 id="coupon-title" className="section-title section-title--sm">
        <Icon name="tag" size={18} /> Coupons
      </h2>
      {state.couponCode ? (
        <div className="coupon__applied">
          <p>
            <strong>{state.couponCode}</strong>{' '}
            {couponIssue ? (
              <span className="field__error" role="alert">
                {couponIssue}
              </span>
            ) : (
              <span className="summary__free">
                applied
                {pricing.couponDiscount > 0 ? `, saving ${formatINR(pricing.couponDiscount)}` : ', free delivery'}
              </span>
            )}
          </p>
          <button type="button" className="link-btn" onClick={() => dispatch({ type: 'coupon/set', code: null })}>
            Remove coupon
          </button>
        </div>
      ) : (
        <form className="coupon__form" onSubmit={onSubmit} noValidate>
          <label htmlFor="coupon" className="sr-only">
            Coupon code
          </label>
          <input
            id="coupon"
            className="field__input"
            placeholder="Enter code"
            autoCapitalize="characters"
            autoComplete="off"
            value={code}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'coupon-error' : undefined}
            onChange={(e) => {
              setCode(e.target.value);
              setError(null);
            }}
          />
          <button type="submit" className="btn btn--secondary">
            Apply
          </button>
          {error && (
            <p id="coupon-error" className="field__error coupon__error" role="alert">
              {error}
            </p>
          )}
        </form>
      )}
      <ul className="coupon__list" aria-label="Available coupons">
        {COUPONS.map((c) => {
          const eligible = pricing.subtotal >= c.minSubtotal;
          const active = state.couponCode === c.code;
          return (
            <li key={c.code} className={`coupon__item ${eligible ? '' : 'coupon__item--locked'}`}>
              <div>
                <code>{c.code}</code>
                <span>{c.title}</span>
                <span className="muted small">
                  {c.minSubtotal > 0 ? `On bags over ${formatINR(c.minSubtotal)}` : 'No minimum'}
                  {!eligible && ` · add ${formatINR(c.minSubtotal - pricing.subtotal)} more`}
                </span>
              </div>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                disabled={!eligible || active}
                onClick={() => apply(c.code)}
                aria-label={`Apply ${c.code}`}
              >
                {active ? 'Applied' : 'Apply'}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
