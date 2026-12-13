import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react';
import { getProduct } from '../data/products';
import { addLine, changeSize, lineKey, moveLine, removeLine, sanitizeLines, setQty } from '../lib/cart';
import { checkCoupon, findCoupon } from '../lib/coupons';
import { sanitizeOrders } from '../lib/orders';
import { priceBag } from '../lib/pricing';
import type { Address, BagLine, Order, PaymentChoice } from '../lib/types';

/**
 * Persistent shopper state (localStorage). Payment card data is never part of
 * this state: the card form keeps it in component state only and hands the
 * store a brand + last-4 summary that lives in memory for the current tab.
 */
export interface PersistedState {
  bag: BagLine[];
  saved: BagLine[];
  wishlist: string[];
  couponCode: string | null;
  email: string;
  addresses: Address[];
  orders: Order[];
}

export interface CheckoutSession {
  addressId: string | null;
  payment: PaymentChoice | null;
}

interface State extends PersistedState {
  checkout: CheckoutSession;
}

export const STORAGE_KEY = 'loomline:v1';
export const SESSION_KEY = 'loomline:checkout:v1';

const EMPTY: PersistedState = { bag: [], saved: [], wishlist: [], couponCode: null, email: '', addresses: [], orders: [] };

const knownLine = (id: string, size: string) => !!getProduct(id)?.sizes.includes(size);

function loadPersisted(): PersistedState {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<PersistedState> | null;
    if (!raw || typeof raw !== 'object') return EMPTY;
    return {
      bag: sanitizeLines(raw.bag, knownLine),
      saved: sanitizeLines(raw.saved, knownLine),
      wishlist: Array.isArray(raw.wishlist) ? raw.wishlist.filter((id) => typeof id === 'string' && getProduct(id)) : [],
      couponCode: typeof raw.couponCode === 'string' && findCoupon(raw.couponCode) ? raw.couponCode : null,
      email: typeof raw.email === 'string' ? raw.email : '',
      addresses: Array.isArray(raw.addresses) ? raw.addresses.filter((a) => a && typeof a.id === 'string') : [],
      orders: sanitizeOrders(raw.orders),
    };
  } catch {
    return EMPTY;
  }
}

function loadSession(): CheckoutSession {
  try {
    const raw = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null') as { addressId?: unknown } | null;
    // Payment is intentionally not restored: the shopper re-confirms it after a reload.
    return { addressId: typeof raw?.addressId === 'string' ? raw.addressId : null, payment: null };
  } catch {
    return { addressId: null, payment: null };
  }
}

type Action =
  | { type: 'bag/add'; line: BagLine }
  | { type: 'bag/qty'; key: string; qty: number }
  | { type: 'bag/size'; key: string; size: string }
  | { type: 'bag/remove'; key: string }
  | { type: 'bag/restore'; bag: BagLine[]; saved: BagLine[]; wishlist: string[] }
  | { type: 'bag/saveForLater'; key: string }
  | { type: 'saved/moveToBag'; key: string }
  | { type: 'saved/remove'; key: string }
  | { type: 'bag/toWishlist'; key: string }
  | { type: 'wishlist/toggle'; id: string }
  | { type: 'coupon/set'; code: string | null }
  | { type: 'email/set'; email: string }
  | { type: 'address/upsert'; address: Address }
  | { type: 'address/remove'; id: string }
  | { type: 'checkout/address'; id: string | null }
  | { type: 'checkout/payment'; payment: PaymentChoice | null }
  | { type: 'order/placed'; order: Order };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'bag/add':
      return { ...s, bag: addLine(s.bag, a.line) };
    case 'bag/qty':
      return { ...s, bag: setQty(s.bag, a.key, a.qty) };
    case 'bag/size':
      return { ...s, bag: changeSize(s.bag, a.key, a.size) };
    case 'bag/remove':
      return { ...s, bag: removeLine(s.bag, a.key) };
    case 'bag/restore':
      return { ...s, bag: a.bag, saved: a.saved, wishlist: a.wishlist };
    case 'bag/saveForLater': {
      const { from, to } = moveLine(s.bag, s.saved, a.key);
      return { ...s, bag: from, saved: to };
    }
    case 'saved/moveToBag': {
      const { from, to } = moveLine(s.saved, s.bag, a.key);
      return { ...s, saved: from, bag: to };
    }
    case 'saved/remove':
      return { ...s, saved: removeLine(s.saved, a.key) };
    case 'bag/toWishlist': {
      const line = s.bag.find((l) => lineKey(l) === a.key);
      if (!line) return s;
      const wishlist = s.wishlist.includes(line.productId) ? s.wishlist : [...s.wishlist, line.productId];
      return { ...s, bag: removeLine(s.bag, a.key), wishlist };
    }
    case 'wishlist/toggle':
      return {
        ...s,
        wishlist: s.wishlist.includes(a.id) ? s.wishlist.filter((x) => x !== a.id) : [...s.wishlist, a.id],
      };
    case 'coupon/set':
      return { ...s, couponCode: a.code };
    case 'email/set':
      return { ...s, email: a.email.trim() };
    case 'address/upsert': {
      const exists = s.addresses.some((x) => x.id === a.address.id);
      return {
        ...s,
        addresses: exists ? s.addresses.map((x) => (x.id === a.address.id ? a.address : x)) : [...s.addresses, a.address],
      };
    }
    case 'address/remove':
      return {
        ...s,
        addresses: s.addresses.filter((x) => x.id !== a.id),
        checkout: s.checkout.addressId === a.id ? { ...s.checkout, addressId: null } : s.checkout,
      };
    case 'checkout/address':
      return { ...s, checkout: { ...s.checkout, addressId: a.id } };
    case 'checkout/payment':
      return { ...s, checkout: { ...s.checkout, payment: a.payment } };
    case 'order/placed':
      return {
        ...s,
        bag: [],
        couponCode: null,
        orders: [a.order, ...s.orders].slice(0, 50),
        checkout: { addressId: s.checkout.addressId, payment: null },
      };
  }
}

type Store = ReturnType<typeof useStoreValue>;
const StoreContext = createContext<Store | null>(null);

function useStoreValue() {
  const [state, dispatch] = useReducer(reducer, undefined, () => ({ ...loadPersisted(), checkout: loadSession() }));

  const { checkout, ...persisted } = state;
  const persistedJson = JSON.stringify(persisted);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, persistedJson);
    } catch {
      /* storage full or disabled: the app keeps working in memory */
    }
  }, [persistedJson]);
  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ addressId: checkout.addressId }));
    } catch {
      /* ignore */
    }
  }, [checkout.addressId]);

  // Keep bag tabs in sync: another tab writing the bag reloads ours.
  const stateRef = useRef(state);
  stateRef.current = state;
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      const next = loadPersisted();
      dispatch({ type: 'bag/restore', bag: next.bag, saved: next.saved, wishlist: next.wishlist });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const pricing = useMemo(
    () => priceBag(state.bag, getProduct, { couponCode: state.couponCode, paymentMethod: state.checkout.payment?.method }),
    [state.bag, state.couponCode, state.checkout.payment],
  );

  // A coupon that stops qualifying (e.g. after removing items) gives no discount and explains why.
  const couponIssue = useMemo(() => {
    if (!state.couponCode) return null;
    const res = checkCoupon(state.couponCode, pricing.subtotal);
    return res.ok ? null : res.message;
  }, [state.couponCode, pricing.subtotal]);

  const snapshot = useCallback(() => {
    const s = stateRef.current;
    return { bag: s.bag, saved: s.saved, wishlist: s.wishlist };
  }, []);

  return { state, dispatch, pricing, couponIssue, snapshot };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const value = useStoreValue();
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
