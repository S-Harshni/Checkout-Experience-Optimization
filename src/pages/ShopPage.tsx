import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { ProductCard } from '../components/ProductCard';
import { CATEGORY_LABELS, PRODUCTS } from '../data/products';
import { DEFAULT_FILTERS, filterProducts, filtersFromParams, filtersToParams, SORT_LABELS, type CatalogFilters, type SortKey } from '../lib/catalog';
import { FREE_DELIVERY_THRESHOLD, formatINR } from '../lib/pricing';
import type { Category } from '../lib/types';

const PRICE_CAPS = [1000, 2000, 3000, 5000];
const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL'];

export function ShopPage() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => filtersFromParams(params), [params]);
  const results = useMemo(() => filterProducts(PRODUCTS, filters), [filters]);

  const update = (patch: Partial<CatalogFilters>) => setParams(filtersToParams({ ...filters, ...patch }), { replace: true });
  const toggleCat = (c: Category) =>
    update({ categories: filters.categories.includes(c) ? filters.categories.filter((x) => x !== c) : [...filters.categories, c] });
  const activeCount =
    filters.categories.length + (filters.audience !== 'all' ? 1 : 0) + (filters.maxPrice ? 1 : 0) + (filters.size ? 1 : 0) + (filters.q ? 1 : 0);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div>
          <p className="eyebrow">Autumn edit · 16 pieces</p>
          <h1 id="hero-title" className="display">
            Considered clothes,
            <br />
            <em>quick checkout.</em>
          </h1>
          <p className="hero__lede">
            A small, well-made wardrobe and a four-step checkout with no account wall, no surprise fees and nothing stored that
            shouldn't be.
          </p>
        </div>
        <ul className="hero__perks" aria-label="Store promises">
          <li>
            <Icon name="truck" /> Free delivery over {formatINR(FREE_DELIVERY_THRESHOLD)}
          </li>
          <li>
            <Icon name="lock" /> Guest checkout, card details never saved
          </li>
          <li>
            <Icon name="clock" /> Delivery estimate before you pay
          </li>
        </ul>
      </section>

      <div className="shop">
        <aside className="filters" aria-labelledby="filters-title">
          <details className="filters__disclosure" open>
            <summary>
              <Icon name="filter" size={18} />
              <h2 id="filters-title">Filters</h2>
              {activeCount > 0 && <span className="badge">{activeCount}</span>}
            </summary>
            <div className="filters__body">
              <div className="field">
                <label htmlFor="search" className="field__label">
                  Search
                </label>
                <div className="search-input">
                  <Icon name="search" size={18} />
                  <input
                    id="search"
                    type="search"
                    className="field__input"
                    placeholder="Linen, sneaker, olive..."
                    value={filters.q}
                    onChange={(e) => update({ q: e.target.value })}
                  />
                </div>
              </div>

              <fieldset className="filter-group">
                <legend>Shop for</legend>
                <div className="segmented">
                  {(['all', 'women', 'men'] as const).map((a) => (
                    <label key={a} className="segmented__opt">
                      <input type="radio" name="audience" checked={filters.audience === a} onChange={() => update({ audience: a })} />
                      <span>{a === 'all' ? 'Everyone' : a === 'women' ? 'Women' : 'Men'}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="filter-group">
                <legend>Category</legend>
                <div className="chips">
                  {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
                    <label key={c} className="chip">
                      <input type="checkbox" checked={filters.categories.includes(c)} onChange={() => toggleCat(c)} />
                      <span>{CATEGORY_LABELS[c]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="filter-group">
                <legend>Max price</legend>
                <div className="chips">
                  <label className="chip">
                    <input type="radio" name="maxPrice" checked={filters.maxPrice === null} onChange={() => update({ maxPrice: null })} />
                    <span>Any</span>
                  </label>
                  {PRICE_CAPS.map((cap) => (
                    <label key={cap} className="chip">
                      <input
                        type="radio"
                        name="maxPrice"
                        checked={filters.maxPrice === cap}
                        onChange={() => update({ maxPrice: cap })}
                      />
                      <span>Under {formatINR(cap)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="filter-group">
                <legend>Size</legend>
                <div className="chips">
                  <label className="chip">
                    <input type="radio" name="size" checked={filters.size === null} onChange={() => update({ size: null })} />
                    <span>Any</span>
                  </label>
                  {SIZE_OPTIONS.map((s) => (
                    <label key={s} className="chip chip--square">
                      <input
                        type="radio"
                        name="size"
                        checked={filters.size === s}
                        onChange={() => update({ size: s })}
                      />
                      <span>{s}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {activeCount > 0 && (
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => update({ ...DEFAULT_FILTERS, sort: filters.sort })}>
                  Clear all filters
                </button>
              )}
            </div>
          </details>
        </aside>

        <section className="results" aria-labelledby="results-title">
          <div className="results__bar">
            <h2 id="results-title" className="results__count" aria-live="polite">
              {results.length} {results.length === 1 ? 'piece' : 'pieces'}
            </h2>
            <div className="sort">
              <label htmlFor="sort">Sort by</label>
              <select id="sort" value={filters.sort} onChange={(e) => update({ sort: e.target.value as SortKey })}>
                {Object.entries(SORT_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {results.length ? (
            <div className="grid">
              {results.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="empty card">
              <h3>Nothing matches those filters</h3>
              <p>Try a wider price range or fewer categories.</p>
              <button type="button" className="btn btn--primary" onClick={() => update(DEFAULT_FILTERS)}>
                Clear filters
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
