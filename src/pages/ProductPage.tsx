import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { GarmentArt } from '../components/GarmentArt';
import { Icon } from '../components/Icon';
import { Price, WishlistButton } from '../components/ProductCard';
import { CATEGORY_LABELS, getProduct } from '../data/products';
import { estimateDelivery } from '../lib/orders';
import { FREE_DELIVERY_THRESHOLD, formatINR } from '../lib/pricing';
import { useStore } from '../state/store';
import { useToast } from '../state/toast';
import { NotFoundPage } from './NotFoundPage';

export function ProductPage() {
  const { id = '' } = useParams();
  const product = getProduct(id);
  const { dispatch } = useStore();
  const notify = useToast();
  const navigate = useNavigate();
  const oneSize = product?.sizes.length === 1 ? product.sizes[0] : null;
  const [size, setSize] = useState<string | null>(oneSize ?? null);
  const [sizeError, setSizeError] = useState(false);
  const sizeGroup = useRef<HTMLFieldSetElement>(null);

  if (!product) return <NotFoundPage />;

  const add = (thenCheckout: boolean) => {
    if (!size) {
      setSizeError(true);
      sizeGroup.current?.querySelector('input')?.focus();
      return;
    }
    dispatch({ type: 'bag/add', line: { productId: product.id, size, qty: 1 } });
    if (thenCheckout) {
      navigate('/bag');
    } else {
      notify(`Added ${product.name} (${size}) to your bag`, { label: 'View bag', onAction: () => navigate('/bag') });
    }
  };

  const eta = estimateDelivery(new Date()).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

  return (
    <div className="pdp">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <ol>
          <li>
            <Link to="/">Shop</Link>
          </li>
          <li>
            <Link to={`/?cat=${product.category}`}>{CATEGORY_LABELS[product.category]}</Link>
          </li>
          <li aria-current="page">{product.name}</li>
        </ol>
      </nav>
      <div className="pdp__grid">
        <div className="pdp__media card">
          <GarmentArt product={product} className="pdp__art" />
          <p className="sr-only">
            Illustration of the {product.colorName.toLowerCase()} {product.name.toLowerCase()}.
          </p>
        </div>
        <div className="pdp__info">
          <p className="eyebrow">{product.label}</p>
          <h1 className="display display--md">{product.name}</h1>
          <Price product={product} />
          <p className="pdp__desc">{product.description}</p>

          <fieldset
            ref={sizeGroup}
            className={`size-picker ${sizeError ? 'size-picker--invalid' : ''}`}
            aria-describedby={sizeError ? 'size-error' : undefined}
          >
            <legend>
              Select size <span className="size-picker__colour">· Colour: {product.colorName}</span>
            </legend>
            <div className="size-picker__opts">
              {product.sizes.map((s) => (
                <label key={s} className="size-opt">
                  <input
                    type="radio"
                    name="size"
                    value={s}
                    checked={size === s}
                    onChange={() => {
                      setSize(s);
                      setSizeError(false);
                    }}
                  />
                  <span>{s}</span>
                </label>
              ))}
            </div>
            {sizeError && (
              <p id="size-error" className="field__error" role="alert">
                Pick a size to add this to your bag.
              </p>
            )}
          </fieldset>

          <div className="pdp__actions">
            <button type="button" className="btn btn--primary btn--lg" onClick={() => add(false)}>
              <Icon name="bag" size={18} /> Add to bag
            </button>
            <button type="button" className="btn btn--secondary btn--lg" onClick={() => add(true)}>
              Buy now
            </button>
            <WishlistButton product={product} withLabel />
          </div>

          <ul className="pdp__facts">
            <li>
              <Icon name="truck" size={18} /> Arrives by <strong>{eta}</strong> · free over {formatINR(FREE_DELIVERY_THRESHOLD)}
            </li>
            <li>
              <Icon name="tag" size={18} /> {product.material}
            </li>
            <li>
              <Icon name="clock" size={18} /> 14-day returns (demo policy)
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
