/**
 * Field validators. Each returns an error message, or null when the value is valid.
 * Messages say what to fix, not just that something is wrong.
 */
export type Validator = (value: string) => string | null;

export const digitsOnly = (s: string) => s.replace(/\D/g, '');

export const required =
  (label: string): Validator =>
  (v) =>
    v.trim() ? null : `Enter ${label}.`;

export const validateName: Validator = (v) => {
  const t = v.trim();
  if (!t) return 'Enter the full name for delivery.';
  if (t.length < 2) return 'Name looks too short.';
  if (!/^[\p{L}][\p{L} .'-]*$/u.test(t)) return 'Use letters, spaces, apostrophes or hyphens only.';
  return null;
};

export const validateEmail: Validator = (v) => {
  const t = v.trim();
  if (!t) return 'Enter an email so we can send the receipt.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t)) return 'Enter an email like name@example.com.';
  return null;
};

/** Indian mobile number: 10 digits starting 6-9, optional +91 / 0 prefix. */
export const validatePhone: Validator = (v) => {
  let d = digitsOnly(v);
  if (!d) return 'Enter a 10-digit mobile number.';
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  if (d.length !== 10) return 'Mobile number must have 10 digits.';
  if (!/^[6-9]/.test(d)) return 'Mobile numbers start with 6, 7, 8 or 9.';
  return null;
};

/** Indian PIN code: 6 digits, first digit 1-9. */
export const validatePincode: Validator = (v) => {
  const t = v.trim();
  if (!t) return 'Enter a 6-digit PIN code.';
  if (!/^\d+$/.test(t)) return 'PIN code can contain digits only.';
  if (t.length !== 6) return 'PIN code must be exactly 6 digits.';
  if (t.startsWith('0')) return 'PIN codes do not start with 0.';
  return null;
};

export const validateLine1: Validator = (v) => {
  const t = v.trim();
  if (!t) return 'Enter house number and street.';
  if (t.length < 5) return 'Add a little more detail (house number and street).';
  return null;
};

/* ---------------- Payment ---------------- */

export type CardBrand = 'Visa' | 'Mastercard' | 'RuPay' | 'Amex' | 'Card';

export function detectBrand(num: string): CardBrand {
  const d = digitsOnly(num);
  if (/^3[47]/.test(d)) return 'Amex';
  if (/^(60|65|81|82|508|353|356)/.test(d)) return 'RuPay';
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(d)) return 'Mastercard';
  if (/^4/.test(d)) return 'Visa';
  return 'Card';
}

export function luhnValid(num: string): boolean {
  const d = digitsOnly(num);
  if (d.length < 12) return false;
  let sum = 0;
  let double = false;
  for (let i = d.length - 1; i >= 0; i--) {
    let n = d.charCodeAt(i) - 48;
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

/** Groups digits for display: 4-4-4-4, or 4-6-5 for Amex. */
export function formatCardNumber(raw: string): string {
  const d = digitsOnly(raw).slice(0, 19);
  if (detectBrand(d) === 'Amex') {
    return [d.slice(0, 4), d.slice(4, 10), d.slice(10, 15)].filter(Boolean).join(' ');
  }
  return d.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export const validateCardNumber: Validator = (v) => {
  const d = digitsOnly(v);
  if (!d) return 'Enter the card number.';
  const brand = detectBrand(d);
  const expected = brand === 'Amex' ? [15] : [16, 19];
  if (brand !== 'Card' && !expected.includes(d.length)) {
    return `${brand} numbers have ${expected.join(' or ')} digits.`;
  }
  if (d.length < 12 || d.length > 19) return 'Card numbers have 12 to 19 digits.';
  if (!luhnValid(d)) return 'This card number has a typo. Check the digits.';
  return null;
};

/** Formats free-typed expiry into MM/YY. */
export function formatExpiry(raw: string): string {
  const d = digitsOnly(raw).slice(0, 4);
  if (d.length === 1 && Number(d) > 1) return `0${d}/`;
  if (d.length <= 2) return d;
  return `${d.slice(0, 2)}/${d.slice(2)}`;
}

export function validateExpiry(v: string, now: Date = new Date()): string | null {
  const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(v.trim());
  if (!v.trim()) return 'Enter the expiry date.';
  if (!m) return 'Use the format MM/YY.';
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return 'Month must be between 01 and 12.';
  const thisYear = now.getFullYear();
  const thisMonth = now.getMonth() + 1;
  if (year < thisYear || (year === thisYear && month < thisMonth)) return 'This card has expired.';
  if (year > thisYear + 20) return 'Expiry year looks too far ahead.';
  return null;
}

export function validateCvv(v: string, brand: CardBrand): string | null {
  const t = v.trim();
  const len = brand === 'Amex' ? 4 : 3;
  if (!t) return 'Enter the security code.';
  if (!/^\d+$/.test(t)) return 'Security code is digits only.';
  if (t.length !== len) return `Security code is ${len} digits${brand === 'Amex' ? ' on the front of Amex cards' : ' on the back of the card'}.`;
  return null;
}

/** UPI ID (VPA): handle@provider. */
export const validateUpi: Validator = (v) => {
  const t = v.trim();
  if (!t) return 'Enter your UPI ID.';
  if (!/^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,63}$/.test(t)) return 'Enter a UPI ID like name@bank.';
  return null;
};

/** Runs a map of validators, returning only the failing fields. */
export function validateAll<T extends string>(
  values: Record<T, string>,
  rules: Partial<Record<T, Validator>>,
): Partial<Record<T, string>> {
  const errors: Partial<Record<T, string>> = {};
  for (const key of Object.keys(rules) as T[]) {
    const rule = rules[key];
    const msg = rule ? rule(values[key] ?? '') : null;
    if (msg) errors[key] = msg;
  }
  return errors;
}
