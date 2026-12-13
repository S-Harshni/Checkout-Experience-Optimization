import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GarmentArt } from '../components/GarmentArt';
import { Icon } from '../components/Icon';
import { Price } from '../components/ProductCard';
import { getProduct } from '../data/products';
import type { Product } from '../lib/types';
import { useStore } from '../state/store';
import { useToast } from '../state/toast';

export function WishlistPage() {
  const { state } = useStore();
  const items = state.wishlist.map(getProduct).filter((p): p is Product => !!p);
  return (
    <>
      <h1 className="page-title">
        Wishlist <span className="muted">· {items.length}</span>
      </h1>
      {items.length === 0 ? (
        <div className="empty card">
          <Icon name="heart" size={36} />
          <h2>Nothing saved yet</h2>
          <p>Tap the heart on any piece to keep it here.</p>
          <Link to="/" className="btn btn--primary">
            Browse the shop
          </Link>
        </div>
      ) : (
        <ul className="wish-grid">
          {items.map((p) => (
            <WishItem key={p.id} product={p} />
          ))}
        </ul>
      )}
    </>
  );
}

/** Moving to the bag asks for the size inline instead of bouncing the shopper to another page. */
function WishItem({ product }: { product: Product }) {
  const { dispatch } = useStore();
  const notify = useToast();
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0]! : '');
  const [error, setError] = useState(false);
  const selectId = `wsize-${product.id}`;
  return (
    <li className="card wish-item">
      <GarmentArt product={product} className="wish-item__art" />
      <div className="wish-item__body">
        <p className="product-card__label">{product.label}</p>
        <h2 className="line__name">
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h2>
        <Price product={product} />
        {product.sizes.length > 1 && (
          <div className={`mini-select ${error ? 'mini-select--invalid' : ''}`}>
            <label htmlFor={selectId}>Size</label>
            <select
              id={selectId}
              value={size}
              aria-invalid={error || undefined}
              aria-describedby={error ? `${selectId}-err` : undefined}
              onChange={(e) => {
                setSize(e.target.value);
                setError(false);
              }}
            >
              <option value="">Choose</option>
              {product.sizes.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        )}
        {error && (
          <p id={`${selectId}-err`} className="field__error" role="alert">
            Choose a size first.
          </p>
        )}
        <div className="wish-item__actions">
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => {
              if (!size) {
                setError(true);
                document.getElementById(selectId)?.focus();
                return;
              }
              dispatch({ type: 'bag/add', line: { productId: product.id, size, qty: 1 } });
              dispatch({ type: 'wishlist/toggle', id: product.id });
              notify(`Moved ${product.name} (${size}) to your bag`);
            }}
          >
            Move to bag
          </button>
          <button
            type="button"
            className="link-btn link-btn--danger"
            onClick={() => {
              dispatch({ type: 'wishlist/toggle', id: product.id });
              notify(`Removed ${product.name} from wishlist`);
            }}
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
