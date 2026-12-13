import { discountPercent } from './pricing';
import type { Category, Product } from './types';

export type SortKey = 'popular' | 'new' | 'price-asc' | 'price-desc' | 'discount';

export interface CatalogFilters {
  q: string;
  categories: Category[];
  audience: Product['audience'] | 'all';
  maxPrice: number | null;
  size: string | null;
  sort: SortKey;
}

export const DEFAULT_FILTERS: CatalogFilters = {
  q: '',
  categories: [],
  audience: 'all',
  maxPrice: null,
  size: null,
  sort: 'popular',
};

export const SORT_LABELS: Record<SortKey, string> = {
  popular: 'Most popular',
  new: 'Newest',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  discount: 'Biggest discount',
};

export function filterProducts(products: Product[], f: CatalogFilters): Product[] {
  const q = f.q.trim().toLowerCase();
  const out = products.filter((p) => {
    if (f.categories.length && !f.categories.includes(p.category)) return false;
    if (f.audience !== 'all' && p.audience !== f.audience && p.audience !== 'unisex') return false;
    if (f.maxPrice != null && p.price > f.maxPrice) return false;
    if (f.size && !p.sizes.includes(f.size)) return false;
    if (q && !`${p.name} ${p.label} ${p.colorName} ${p.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const cmp: Record<SortKey, (a: Product, b: Product) => number> = {
    popular: (a, b) => b.popularity - a.popularity,
    new: (a, b) => b.added.localeCompare(a.added),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    discount: (a, b) => discountPercent(b) - discountPercent(a),
  };
  return out.sort(cmp[f.sort]);
}

const CATS: Category[] = ['tops', 'shirts', 'dresses', 'outerwear', 'trousers', 'footwear', 'accessories'];
const SORTS = Object.keys(SORT_LABELS) as SortKey[];

/** Reads filters from URL search params so filtered views can be shared and survive reloads. */
export function filtersFromParams(sp: URLSearchParams): CatalogFilters {
  const cats = (sp.get('cat') ?? '').split(',').filter((c): c is Category => CATS.includes(c as Category));
  const aud = sp.get('for');
  const max = Number(sp.get('max'));
  const sort = sp.get('sort') as SortKey | null;
  return {
    q: sp.get('q') ?? '',
    categories: cats,
    audience: aud === 'women' || aud === 'men' ? aud : 'all',
    maxPrice: Number.isFinite(max) && max > 0 ? max : null,
    size: sp.get('size') || null,
    sort: sort && SORTS.includes(sort) ? sort : 'popular',
  };
}

export function filtersToParams(f: CatalogFilters): URLSearchParams {
  const sp = new URLSearchParams();
  if (f.q) sp.set('q', f.q);
  if (f.categories.length) sp.set('cat', f.categories.join(','));
  if (f.audience !== 'all') sp.set('for', f.audience);
  if (f.maxPrice != null) sp.set('max', String(f.maxPrice));
  if (f.size) sp.set('size', f.size);
  if (f.sort !== 'popular') sp.set('sort', f.sort);
  return sp;
}
