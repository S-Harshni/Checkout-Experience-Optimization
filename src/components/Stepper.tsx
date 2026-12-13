import { Link } from 'react-router-dom';
import { Icon } from './Icon';

export const STEPS = [
  { key: 'bag', label: 'Bag', to: '/bag' },
  { key: 'address', label: 'Address', to: '/checkout/address' },
  { key: 'payment', label: 'Payment', to: '/checkout/payment' },
  { key: 'review', label: 'Review', to: '/checkout/review' },
] as const;

export type StepKey = (typeof STEPS)[number]['key'];

/** Progress stepper. Completed steps are links so shoppers can go back and edit. */
export function Stepper({ current }: { current: StepKey }) {
  const index = STEPS.findIndex((s) => s.key === current);
  return (
    <nav aria-label="Checkout progress" className="stepper">
      <ol>
        {STEPS.map((s, i) => {
          const state = i < index ? 'done' : i === index ? 'current' : 'todo';
          const body = (
            <>
              <span className="stepper__dot" aria-hidden="true">
                {state === 'done' ? <Icon name="check" size={14} /> : i + 1}
              </span>
              <span className="stepper__label">{s.label}</span>
              <span className="sr-only">{state === 'done' ? ' (completed)' : state === 'todo' ? ' (not started)' : ''}</span>
            </>
          );
          return (
            <li key={s.key} className={`stepper__step stepper__step--${state}`}>
              {state === 'done' ? (
                <Link to={s.to}>{body}</Link>
              ) : (
                <span aria-current={state === 'current' ? 'step' : undefined}>{body}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
