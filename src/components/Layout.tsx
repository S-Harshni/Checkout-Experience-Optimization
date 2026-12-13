import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { countItems } from '../lib/cart';
import { useStore } from '../state/store';
import { Icon } from './Icon';

/** Moves focus to the page heading after navigation so screen readers announce the new page. */
function useRouteFocus() {
  const { pathname } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    const h1 = document.querySelector<HTMLElement>('main h1');
    if (h1) {
      h1.setAttribute('tabindex', '-1');
      h1.focus({ preventScroll: true });
    }
  }, [pathname]);
}

export function Layout() {
  const { state } = useStore();
  const { pathname } = useLocation();
  useRouteFocus();
  const bagCount = countItems(state.bag);
  const inCheckout = pathname.startsWith('/checkout');

  return (
    <>
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          // Hash routing owns the URL hash, so move focus instead of following the anchor.
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        Skip to content
      </a>
      <div className="demo-banner" role="note">
        <Icon name="info" size={16} />
        <span>Demo store. No real payments are taken and nothing ships.</span>
      </div>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="wordmark" aria-label="Loomline home">
            <span aria-hidden="true" className="wordmark__mark">
              <svg viewBox="0 0 32 32" width="26" height="26">
                <path d="M6 5v22h20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M12 5v16h14" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </span>
            <span className="wordmark__text">Loomline</span>
          </Link>
          {inCheckout ? (
            <p className="secure-note">
              <Icon name="lock" size={16} /> Secure checkout
            </p>
          ) : (
            <nav aria-label="Primary" className="primary-nav">
              <NavLink to="/" end>
                Shop
              </NavLink>
              <NavLink to="/orders">Orders</NavLink>
              <NavLink to="/wishlist" className="icon-link" aria-label={`Wishlist, ${state.wishlist.length} items`}>
                <Icon name="heart" />
                {state.wishlist.length > 0 && <span className="badge">{state.wishlist.length}</span>}
              </NavLink>
              <NavLink to="/bag" className="icon-link" aria-label={`Bag, ${bagCount} items`}>
                <Icon name="bag" />
                {bagCount > 0 && (
                  <span className="badge badge--accent" data-testid="bag-count">
                    {bagCount}
                  </span>
                )}
              </NavLink>
            </nav>
          )}
        </div>
      </header>
      <main id="main" className="container main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container site-footer__inner">
          <p>
            <strong>Loomline</strong> is a checkout-experience case study by S Harshni. Brands, products and artwork are
            invented for the demo.
          </p>
          <p>
            <a href="https://github.com/S-Harshni/Checkout-Experience-Optimization">Source on GitHub</a>
          </p>
        </div>
      </footer>
    </>
  );
}
