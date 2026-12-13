import { Link } from 'react-router-dom';
import { discountPercent, formatINR } from '../lib/pricing';
import type { Product } from '../lib/types';
import { useStore } from '../state/store';
import { useToast } from '../state/toast';
import { GarmentArt } from './GarmentArt';
import { Icon } from './Icon';

export function Price({ product }: { product: Pick<Product, 'price' | 'mrp'> }) {
  const off = discountPercent(product);
  return (
    <p className="price">
      <span className="price__now">{formatINR(product.price)}</span>
      {off > 0 && (
        <>
          <s className="price__mrp">
            <span className="sr-only">MRP </span>
            {formatINR(product.mrp)}
          </s>
          <span className="price__off">{off}% off</span>
        </>
      )}
    </p>
  );
}

export function WishlistButton({ product, withLabel = false }: { product: Product; withLabel?: boolean }) {
  const { state, dispatch } = useStore();
  const notify = useToast();
  const on = state.wishlist.includes(product.id);
  return (
    <button
      type="button"
      className={`wish-btn ${on ? 'wish-btn--on' : ''} ${withLabel ? 'btn btn--ghost' : ''}`}
      aria-pressed={on}
      aria-label={withLabel ? undefined : `${on ? 'Remove' : 'Save'} ${product.name} ${on ? 'from' : 'to'} wishlist`}
      onClick={() => {
        dispatch({ type: 'wishlist/toggle', id: product.id });
        notify(on ? `Removed ${product.name} from wishlist` : `Saved ${product.name} to wishlist`);
      }}
    >
      <Icon name="heart" size={18} />
      {withLabel && <span>{on ? 'Wishlisted' : 'Wishlist'}</span>}
    </button>
  );
}

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card">
      <div className="product-card__media">
        <GarmentArt product={product} className="product-card__art" />
        <WishlistButton product={product} />
      </div>
      <div className="product-card__body">
        <p className="product-card__label">{product.label}</p>
        <h3 className="product-card__name">
          <Link to={`/product/${product.id}`} className="stretched-link">
            {product.name}
          </Link>
        </h3>
        <p className="product-card__meta">{product.colorName}</p>
        <Price product={product} />
      </div>
    </article>
  );
}
