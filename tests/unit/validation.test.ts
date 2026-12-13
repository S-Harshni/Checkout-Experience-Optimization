import { describe, expect, it } from 'vitest';
import { generateOrderId, ORDER_ID_PATTERN, paymentLabel, estimateDelivery, sanitizeOrders } from '../../src/lib/orders';
import { filterProducts, filtersFromParams, filtersToParams, DEFAULT_FILTERS } from '../../src/lib/catalog';
import { PRODUCTS } from '../../src/data/products';
import {
  detectBrand, formatCardNumber, formatExpiry, luhnValid, validateCardNumber, validateCvv, validateEmail,
  validateExpiry, validateName, validatePhone, validatePincode, validateUpi,
} from '../../src/lib/validation';

describe('address validation', () => {
  it('pincode', () => {
    expect(validatePincode('560001')).toBeNull();
    expect(validatePincode('')).toMatch(/6-digit/);
    expect(validatePincode('56000')).toMatch(/exactly 6/);
    expect(validatePincode('060001')).toMatch(/start with 0/);
    expect(validatePincode('56a001')).toMatch(/digits only/);
  });
  it('phone', () => {
    expect(validatePhone('98765 43210')).toBeNull();
    expect(validatePhone('+91 9876543210')).toBeNull();
    expect(validatePhone('09876543210')).toBeNull();
    expect(validatePhone('5876543210')).toMatch(/start with/);
    expect(validatePhone('98765')).toMatch(/10 digits/);
  });
  it('email and name', () => {
    expect(validateEmail('a@b.co')).toBeNull();
    expect(validateEmail('a@b')).not.toBeNull();
    expect(validateName("Anne-Marie O'Neil")).toBeNull();
    expect(validateName('R2D2')).not.toBeNull();
  });
});

describe('payment validation', () => {
  it('luhn', () => {
    expect(luhnValid('4242 4242 4242 4242')).toBe(true);
    expect(luhnValid('4242 4242 4242 4241')).toBe(false);
  });
  it('brand detection and formatting', () => {
    expect(detectBrand('4242')).toBe('Visa');
    expect(detectBrand('5555')).toBe('Mastercard');
    expect(detectBrand('3782')).toBe('Amex');
    expect(detectBrand('6521')).toBe('RuPay');
    expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
    expect(formatCardNumber('378282246310005')).toBe('3782 822463 10005');
  });
  it('card number', () => {
    expect(validateCardNumber('4242424242424242')).toBeNull();
    expect(validateCardNumber('378282246310005')).toBeNull();
    expect(validateCardNumber('4242424242424241')).toMatch(/typo/);
    expect(validateCardNumber('42424242')).toMatch(/digits/);
  });
  it('expiry', () => {
    const now = new Date(2026, 11, 13);
    expect(validateExpiry('12/26', now)).toBeNull();
    expect(validateExpiry('11/26', now)).toMatch(/expired/);
    expect(validateExpiry('13/27', now)).toMatch(/Month/);
    expect(validateExpiry('1227', now)).toMatch(/MM\/YY/);
    expect(formatExpiry('3')).toBe('03/');
    expect(formatExpiry('1228')).toBe('12/28');
  });
  it('cvv by brand', () => {
    expect(validateCvv('123', 'Visa')).toBeNull();
    expect(validateCvv('1234', 'Amex')).toBeNull();
    expect(validateCvv('12', 'Visa')).toMatch(/3 digits/);
  });
  it('upi', () => {
    expect(validateUpi('asha.k@okbank')).toBeNull();
    expect(validateUpi('asha')).not.toBeNull();
  });
});

describe('orders', () => {
  it('generates well-formed random IDs', () => {
    const id = generateOrderId(new Date(2026, 11, 13));
    expect(id).toMatch(ORDER_ID_PATTERN);
    expect(id.startsWith('LL-261213-')).toBe(true);
    expect(generateOrderId()).not.toBe(generateOrderId());
  });
  it('payment label never includes card digits', () => {
    expect(paymentLabel({ method: 'card', brand: 'Visa', last4: '4242' })).toBe('Card (Visa)');
  });
  it('delivery estimate skips Sundays', () => {
    const d = estimateDelivery(new Date(2026, 11, 11)); // Fri
    expect(d.getDay()).not.toBe(0);
    expect(d.getDate()).toBe(16);
  });
  it('sanitizeOrders rejects junk', () => {
    expect(sanitizeOrders([{ id: 1 }, null])).toEqual([]);
  });
});

describe('catalog', () => {
  it('filters and sorts', () => {
    const r = filterProducts(PRODUCTS, { ...DEFAULT_FILTERS, categories: ['footwear'], sort: 'price-asc' });
    expect(r.map((p) => p.id)).toEqual(['p06', 'p14']);
  });
  it('round-trips URL params', () => {
    const f = { ...DEFAULT_FILTERS, q: 'linen', maxPrice: 3000, size: 'M', sort: 'new' as const };
    expect(filtersFromParams(filtersToParams(f))).toEqual(f);
  });
});
