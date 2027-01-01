export default function LoadingSpinner({ label = 'Loading data...' }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <p className="loading-state__text">{label}</p>
    </div>
  );
}
