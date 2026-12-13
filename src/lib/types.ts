export type Category = 'tops' | 'shirts' | 'dresses' | 'outerwear' | 'trousers' | 'footwear' | 'accessories';

export type GarmentShape = 'tee' | 'shirt' | 'dress' | 'jacket' | 'trousers' | 'sneaker' | 'bag' | 'kurta' | 'knit' | 'scarf';

export interface Product {
  id: string;
  name: string;
  label: string;
  category: Category;
  audience: 'women' | 'men' | 'unisex';
  /** Selling price in whole rupees. */
  price: number;
  /** Maximum retail price in whole rupees (>= price). */
  mrp: number;
  sizes: string[];
  colorName: string;
  /** Garment colour used by the generated artwork. */
  color: string;
  /** Background tint for the generated artwork. */
  tint: string;
  shape: GarmentShape;
  material: string;
  description: string;
  /** Higher is more popular. Used for the "Popular" sort. */
  popularity: number;
  /** ISO date used for the "Newest" sort. */
  added: string;
}

export interface BagLine {
  productId: string;
  size: string;
  qty: number;
}

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  kind: 'home' | 'work';
}

/** What the app keeps about a payment choice. Never contains card numbers, expiry or CVV. */
export type PaymentChoice =
  | { method: 'card'; brand: string; last4: string }
  | { method: 'upi'; vpa: string }
  | { method: 'cod' };

export interface PriceBreakdown {
  itemCount: number;
  mrpTotal: number;
  productDiscount: number;
  subtotal: number;
  couponDiscount: number;
  deliveryFee: number;
  codFee: number;
  total: number;
  /** Rupees still needed to unlock free delivery (0 when already free). */
  freeDeliveryGap: number;
}

export interface OrderLine {
  productId: string;
  name: string;
  size: string;
  qty: number;
  price: number;
}

export interface Order {
  id: string;
  placedAt: string;
  email: string;
  lines: OrderLine[];
  address: Omit<Address, 'id'>;
  /** Human-readable label only, e.g. "Card (Visa)", "UPI", "Cash on delivery". */
  paymentLabel: string;
  couponCode: string | null;
  totals: PriceBreakdown;
  estimatedDelivery: string;
}
