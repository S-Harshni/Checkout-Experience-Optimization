import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ErrorSummary } from '../components/ErrorSummary';
import { Field } from '../components/Field';
import { Icon } from '../components/Icon';
import { PriceSummary } from '../components/PriceSummary';
import { Stepper } from '../components/Stepper';
import { INDIAN_STATES } from '../data/states';
import { digitsOnly, required, validateAll, validateEmail, validateLine1, validateName, validatePhone, validatePincode, type Validator } from '../lib/validation';
import type { Address } from '../lib/types';
import { useStore } from '../state/store';
import { useToast } from '../state/toast';

type FormKey = 'fullName' | 'phone' | 'pincode' | 'line1' | 'line2' | 'city' | 'state';
type FormValues = Record<FormKey, string>;

const BLANK: FormValues = { fullName: '', phone: '', pincode: '', line1: '', line2: '', city: '', state: '' };

const RULES: Partial<Record<FormKey, Validator>> = {
  fullName: validateName,
  phone: validatePhone,
  pincode: validatePincode,
  line1: validateLine1,
  city: required('a town or city'),
  state: required('a state'),
};

const LABELS: Record<string, string> = {
  email: 'Email',
  fullName: 'Full name',
  phone: 'Mobile number',
  pincode: 'PIN code',
  line1: 'House and street',
  city: 'Town or city',
  state: 'State',
  savedAddress: 'Delivery address',
};

const newId = () => `addr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

export function AddressPage() {
  const { state, dispatch, pricing } = useStore();
  const navigate = useNavigate();
  const notify = useToast();

  const [email, setEmail] = useState(state.email);
  const [selected, setSelected] = useState<string | null>(state.checkout.addressId ?? state.addresses[0]?.id ?? null);
  const [editing, setEditing] = useState<string | 'new' | null>(state.addresses.length ? null : 'new');
  const [values, setValues] = useState<FormValues>(BLANK);
  const [kind, setKind] = useState<Address['kind']>('home');
  const [touched, setTouched] = useState<Partial<Record<FormKey | 'email', boolean>>>({});
  const [attempt, setAttempt] = useState(0);

  if (state.bag.length === 0) return <Navigate to="/bag" replace />;

  const formOpen = editing !== null;
  const fieldErrors = formOpen ? validateAll(values, RULES) : {};
  const emailError = validateEmail(email);
  const allErrors: Record<string, string | undefined> = {
    email: emailError ?? undefined,
    ...fieldErrors,
    savedAddress: !formOpen && !selected ? 'Choose an address or add a new one.' : undefined,
  };
  const show = (k: FormKey | 'email') => (touched[k] || attempt > 0 ? (k === 'email' ? emailError : fieldErrors[k as FormKey]) : null);

  const set = (k: FormKey) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const blur = (k: FormKey | 'email') => () => setTouched((t) => ({ ...t, [k]: true }));

  const startEdit = (a: Address | null) => {
    setEditing(a ? a.id : 'new');
    setValues(a ? { fullName: a.fullName, phone: a.phone, pincode: a.pincode, line1: a.line1, line2: a.line2, city: a.city, state: a.state } : BLANK);
    setKind(a?.kind ?? 'home');
    setTouched({});
    setAttempt(0);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (Object.values(allErrors).some(Boolean)) {
      setAttempt((n) => n + 1);
      return;
    }
    dispatch({ type: 'email/set', email });
    let addressId = selected;
    if (formOpen) {
      const address: Address = {
        id: editing === 'new' || !editing ? newId() : editing,
        fullName: values.fullName.trim(),
        phone: digitsOnly(values.phone).slice(-10),
        pincode: values.pincode.trim(),
        line1: values.line1.trim(),
        line2: values.line2.trim(),
        city: values.city.trim(),
        state: values.state,
        kind,
      };
      dispatch({ type: 'address/upsert', address });
      addressId = address.id;
    }
    dispatch({ type: 'checkout/address', id: addressId });
    navigate('/checkout/payment');
  };

  return (
    <>
      <Stepper current="address" />
      <div className="checkout-grid">
        <form className="checkout-main" onSubmit={onSubmit} noValidate aria-labelledby="address-title">
          <h1 id="address-title" className="page-title">
            Where should we deliver?
          </h1>
          <ErrorSummary errors={allErrors} labels={LABELS} attempt={attempt} />

          <section className="card form-card" aria-labelledby="contact-title">
            <h2 id="contact-title" className="section-title section-title--sm">
              Contact
            </h2>
            <p className="muted small">Checking out as a guest. We only use this for the order receipt.</p>
            <Field
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={blur('email')}
              error={show('email')}
            />
          </section>

          <section className="card form-card" aria-labelledby="addr-title">
            <h2 id="addr-title" className="section-title section-title--sm">
              Delivery address
            </h2>

            {state.addresses.length > 0 && (
              <fieldset className="address-list" id="savedAddress" tabIndex={-1}>
                <legend className="sr-only">Saved addresses</legend>
                {state.addresses.map((a) => (
                  <div key={a.id} className={`address-opt ${selected === a.id && !formOpen ? 'address-opt--on' : ''}`}>
                    <label>
                      <input
                        type="radio"
                        name="savedAddress"
                        checked={selected === a.id && !formOpen}
                        onChange={() => {
                          setSelected(a.id);
                          setEditing(null);
                        }}
                      />
                      <span className="address-opt__body">
                        <span className="address-opt__name">
                          {a.fullName} <span className="tag">{a.kind === 'home' ? 'Home' : 'Work'}</span>
                        </span>
                        <span>
                          {a.line1}
                          {a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} {a.pincode}
                        </span>
                        <span className="muted small">Mobile {a.phone}</span>
                      </span>
                    </label>
                    <div className="address-opt__actions">
                      <button type="button" className="link-btn" onClick={() => startEdit(a)} aria-label={`Edit address for ${a.fullName}`}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="link-btn link-btn--danger"
                        aria-label={`Delete address for ${a.fullName}`}
                        onClick={() => {
                          dispatch({ type: 'address/remove', id: a.id });
                          if (selected === a.id) setSelected(state.addresses.find((x) => x.id !== a.id)?.id ?? null);
                          if (state.addresses.length === 1) setEditing('new');
                          notify('Address deleted from this device');
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
                {!formOpen && (
                  <button type="button" className="btn btn--ghost" onClick={() => startEdit(null)}>
                    <Icon name="plus" size={18} /> Add a new address
                  </button>
                )}
              </fieldset>
            )}

            {formOpen && (
              <div className="address-form">
                {state.addresses.length > 0 && (
                  <div className="address-form__head">
                    <h3>{editing === 'new' ? 'New address' : 'Edit address'}</h3>
                    <button type="button" className="link-btn" onClick={() => setEditing(null)}>
                      Cancel
                    </button>
                  </div>
                )}
                <div className="form-grid">
                  <Field id="fullName" label="Full name" autoComplete="name" value={values.fullName} onChange={set('fullName')} onBlur={blur('fullName')} error={show('fullName')} />
                  <Field
                    id="phone"
                    label="Mobile number"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    value={values.phone}
                    onChange={set('phone')}
                    onBlur={blur('phone')}
                    error={show('phone')}
                    hint="10 digits. Used only by the courier."
                  />
                  <Field
                    id="pincode"
                    label="PIN code"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    maxLength={6}
                    value={values.pincode}
                    onChange={(e) => setValues((v) => ({ ...v, pincode: digitsOnly(e.target.value).slice(0, 6) }))}
                    onBlur={blur('pincode')}
                    error={show('pincode')}
                    hint="6 digits"
                  />
                  <Field id="city" label="Town or city" autoComplete="address-level2" value={values.city} onChange={set('city')} onBlur={blur('city')} error={show('city')} />
                  <Field
                    id="line1"
                    label="House number and street"
                    autoComplete="address-line1"
                    className="form-grid__wide"
                    value={values.line1}
                    onChange={set('line1')}
                    onBlur={blur('line1')}
                    error={show('line1')}
                  />
                  <Field id="line2" label="Area or landmark" optional autoComplete="address-line2" className="form-grid__wide" value={values.line2} onChange={set('line2')} />
                  <div className={`field ${show('state') ? 'field--invalid' : ''}`}>
                    <label htmlFor="state" className="field__label">
                      State
                    </label>
                    <select
                      id="state"
                      className="field__input"
                      autoComplete="address-level1"
                      value={values.state}
                      onChange={set('state')}
                      onBlur={blur('state')}
                      aria-invalid={show('state') ? true : undefined}
                      aria-describedby={show('state') ? 'state-error' : undefined}
                    >
                      <option value="">Choose a state</option>
                      {INDIAN_STATES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    {show('state') && (
                      <p id="state-error" className="field__error">
                        {show('state')}
                      </p>
                    )}
                  </div>
                  <fieldset className="field">
                    <legend className="field__label">Address type</legend>
                    <div className="segmented">
                      {(['home', 'work'] as const).map((k) => (
                        <label key={k} className="segmented__opt">
                          <input type="radio" name="kind" checked={kind === k} onChange={() => setKind(k)} />
                          <span>
                            <Icon name={k === 'home' ? 'home' : 'briefcase'} size={16} /> {k === 'home' ? 'Home' : 'Work'}
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>
                <p className="muted small">Saved on this device so next time is one tap. You can delete it any time.</p>
              </div>
            )}
          </section>

          <div className="form-actions">
            <button type="button" className="btn btn--ghost" onClick={() => navigate('/bag')}>
              <Icon name="arrowLeft" size={18} /> Back to bag
            </button>
            <button type="submit" className="btn btn--primary btn--lg">
              Continue to payment <Icon name="arrowRight" size={18} />
            </button>
          </div>
        </form>
        <aside className="checkout-side">
          <PriceSummary totals={pricing} couponCode={state.couponCode} title="Order summary" />
        </aside>
      </div>
    </>
  );
}
