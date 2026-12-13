import { useEffect, useRef } from 'react';

/**
 * Lists every problem after a failed submit, with links that jump to each field.
 * Receives focus so keyboard and screen-reader users land on it.
 */
export function ErrorSummary({ errors, labels, attempt }: { errors: Record<string, string | undefined>; labels: Record<string, string>; attempt: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const entries = Object.entries(errors).filter((e): e is [string, string] => !!e[1]);
  useEffect(() => {
    if (attempt > 0 && entries.length) ref.current?.focus();
    // Focus only when a new submit attempt fails, not on every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);
  if (attempt === 0 || entries.length === 0) return null;
  return (
    <div ref={ref} className="error-summary" tabIndex={-1} role="alert" aria-labelledby="error-summary-title">
      <h2 id="error-summary-title">
        {entries.length === 1 ? 'One thing needs fixing' : `${entries.length} things need fixing`}
      </h2>
      <ul>
        {entries.map(([field, msg]) => (
          <li key={field}>
            <a
              href={`#${field}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(field)?.focus();
              }}
            >
              {labels[field] ?? field}: {msg}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
