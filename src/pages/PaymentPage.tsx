import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ErrorSummary } from '../components/ErrorSummary';
import { Field } from '../components/Field';
import { Icon, type IconName } from '../components/Icon';
import { PriceSummary } from '../components/PriceSummary';
import { Stepper } from '../components/Stepper';
import { COD_FEE, formatINR } from '../lib/pricing';
import type { PaymentChoice } from '../lib/types';
import {
  detectBrand,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  validateCardNumber,
  validateCvv,
  validateExpiry,
  validateName,
  validateUpi,
} from '../lib/validation';
import { useStore } from '../state/store';

type Method = PaymentChoice['method'];

const METHODS: { id: Method; label: string; icon: IconName; note: string }[] = [
  { id: 'upi', label: 'UPI', icon: 'upi', note: 'Pay from any UPI app' },
  { id: 'card', label: 'Credit or debit card', icon: 'card', note: 'Visa, Mastercard, RuPay, Amex' },
  { id: 'cod', label: 'Cash on delivery', icon: 'cash', note: `${formatINR(COD_FEE)} handling fee, shown in the total` },
];

const LABELS = { cardName: 'Name on card', cardNumber: 'Card number', expiry: 'Expiry', cvv: 'Security code', upi: 'UPI ID' };

/**
 * Card fields live only in this component's state. On continue, the store gets
 * a brand + last-4 summary held in memory; the full number, expiry and CVV are
 * dropped and never written to localStorage, sessionStorage, the URL or logs.
 */
export function PaymentPage() {
  const { state, dispatch, pricing } = useStore();
  const navigate = useNavigate();
  const prev = state.checkout.payment;
  const [method, setMethod] = useState<Method>(prev?.method ?? 'upi');
  const [card, setCard] = useState({ cardName: '', cardNumber: '', expiry: '', cvv: '' });
  const [upi, setUpi] = useState(prev?.method === 'upi' ? prev.vpa : '');
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [attempt, setAttempt] = useState(0);

  const address = state.addresses.find((a) => a.id === state.checkout.addressId);
  if (state.bag.length === 0) return <Navigate to="/bag" replace />;
  if (!address) return <Navigate to="/checkout/address" replace />;

  const brand = detectBrand(card.cardNumber);
  const errors: Record<string, string | undefined> =
    method === 'card'
      ? {
          cardName: validateName(card.cardName) ?? undefined,
          cardNumber: validateCardNumber(card.cardNumber) ?? undefined,
          expiry: validateExpiry(card.expiry) ?? undefined,
          cvv: validateCvv(card.cvv, brand) ?? undefined,
        }
      : method === 'upi'
        ? { upi: validateUpi(upi) ?? undefined }
        : {};
  const show = (k: string) => (touched[k] || attempt > 0 ? errors[k] : undefined);
  const blur = (k: string) => () => setTouched((t) => ({ ...t, [k]: true }));

  // Preview the total with the selected method (COD adds its fee) before the shopper commits.
  const previewTotals = { ...pricing, codFee: method === 'cod' ? COD_FEE : 0 };
  previewTotals.total = pricing.total - pricing.codFee + previewTotals.codFee;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (Object.values(errors).some(Boolean)) {
      setAttempt((n) => n + 1);
      return;
    }
    let choice: PaymentChoice;
    if (method === 'card') {
      choice = { method: 'card', brand, last4: digitsOnly(card.cardNumber).slice(-4) };
      setCard({ cardName: '', cardNumber: '', expiry: '', cvv: '' });
    } else if (method === 'upi') {
      choice = { method: 'upi', vpa: upi.trim() };
    } else {
      choice = { method: 'cod' };
    }
    dispatch({ type: 'checkout/payment', payment: choice });
    navigate('/checkout/review');
  };

  return (
    <>
      <Stepper current="payment" />
      <div className="checkout-grid">
        <form className="checkout-main" onSubmit={onSubmit} noValidate aria-labelledby="pay-title" autoComplete="on">
          <h1 id="pay-title" className="page-title">
            How would you like to pay?
          </h1>
          <div className="demo-callout" role="note">
            <Icon name="info" size={18} />
            <div>
              <strong>Demo checkout: nothing is charged.</strong> Card details are checked for typos in your browser, then
              discarded. They are never saved or sent anywhere. Try <code>4242 4242 4242 4242</code> with any future expiry.
            </div>
          </div>
          <ErrorSummary errors={errors} labels={LABELS} attempt={attempt} />

          <fieldset className="pay-methods">
            <legend className="sr-only">Payment method</legend>
            {METHODS.map((m) => (
              <div key={m.id} className={`pay-method card ${method === m.id ? 'pay-method--on' : ''}`}>
                <label className="pay-method__head">
                  <input
                    type="radio"
                    name="method"
                    value={m.id}
                    checked={method === m.id}
                    onChange={() => {
                      setMethod(m.id);
                      setAttempt(0);
                    }}
                  />
                  <Icon name={m.icon} />
                  <span>
                    <span className="pay-method__label">{m.label}</span>
                    <span className="muted small">{m.note}</span>
                  </span>
                </label>

                {method === 'upi' && m.id === 'upi' && (
                  <div className="pay-method__body">
                    <Field
                      id="upi"
                      label="UPI ID"
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="name@bank"
                      value={upi}
                      onChange={(e) => setUpi(e.target.value)}
                      onBlur={blur('upi')}
                      error={show('upi')}
                      hint="In the demo, no collect request is sent."
                    />
                  </div>
                )}

                {method === 'card' && m.id === 'card' && (
                  <div className="pay-method__body form-grid">
                    <Field
                      id="cardNumber"
                      label="Card number"
                      className="form-grid__wide"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      spellCheck={false}
                      value={card.cardNumber}
                      onChange={(e) => setCard((c) => ({ ...c, cardNumber: formatCardNumber(e.target.value) }))}
                      onBlur={blur('cardNumber')}
                      error={show('cardNumber')}
                      hint={digitsOnly(card.cardNumber).length >= 2 && brand !== 'Card' ? `${brand} detected` : 'We check the number for typos as you go.'}
                    />
                    <Field
                      id="cardName"
                      label="Name on card"
                      className="form-grid__wide"
                      autoComplete="cc-name"
                      value={card.cardName}
                      onChange={(e) => setCard((c) => ({ ...c, cardName: e.target.value }))}
                      onBlur={blur('cardName')}
                      error={show('cardName')}
                    />
                    <Field
                      id="expiry"
                      label="Expiry (MM/YY)"
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      placeholder="MM/YY"
                      maxLength={5}
                      value={card.expiry}
                      onChange={(e) => {
                        const raw = e.target.value;
                        // Let backspace remove the slash naturally.
                        const next = raw.length < card.expiry.length ? raw : formatExpiry(raw);
                        setCard((c) => ({ ...c, expiry: next }));
                      }}
                      onBlur={blur('expiry')}
                      error={show('expiry')}
                    />
                    <Field
                      id="cvv"
                      label="Security code"
                      type="password"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      maxLength={brand === 'Amex' ? 4 : 3}
                      value={card.cvv}
                      onChange={(e) => setCard((c) => ({ ...c, cvv: digitsOnly(e.target.value) }))}
                      onBlur={blur('cvv')}
                      error={show('cvv')}
                      hint={brand === 'Amex' ? '4 digits on the front' : '3 digits on the back'}
                    />
                  </div>
                )}

                {method === 'cod' && m.id === 'cod' && (
                  <div className="pay-method__body">
                    <p className="muted">
                      Pay the courier in cash or by UPI at the door. A {formatINR(COD_FEE)} handling fee is added, and the total
                      on the right already includes it.
                    </p>
                  </div>
                )}
              </div>
            ))}
          </fieldset>

          <div className="form-actions">
            <button type="button" className="btn btn--ghost" onClick={() => navigate('/checkout/address')}>
              <Icon name="arrowLeft" size={18} /> Back to address
            </button>
            <button type="submit" className="btn btn--primary btn--lg">
              Review order <Icon name="arrowRight" size={18} />
            </button>
          </div>
        </form>
        <aside className="checkout-side">
          <PriceSummary totals={previewTotals} couponCode={state.couponCode} title="Order summary" />
          <div className="card deliver-to">
            <p className="muted small">Delivering to</p>
            <p>
              <strong>{address.fullName}</strong>, {address.city} {address.pincode}
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
