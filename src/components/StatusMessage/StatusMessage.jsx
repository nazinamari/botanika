import css from './StatusMessage.module.css';

export function LoadingMessage() {
  return (
    <div className={`statusText ${css.status}`} role="status">
      <span className={css.spinner} aria-hidden="true" />
      <span>Loading photos…</span>
    </div>
  );
}

export function EmptyMessage() {
  return (
    <p className={`statusText ${css.status}`} role="status">
      No photos found.
    </p>
  );
}

export function ErrorMessage() {
  return (
    <p className={`statusText ${css.status} ${css.error}`} role="alert">
      Could not load photos. Please try again later.
    </p>
  );
}
