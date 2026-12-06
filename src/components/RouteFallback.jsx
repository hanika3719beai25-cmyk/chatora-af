// Shown while a lazily loaded page chunk downloads (code splitting).
export default function RouteFallback() {
  return (
    <div className="route-fallback" data-route-loading role="status" aria-live="polite">
      <div className="route-spinner" aria-hidden="true"></div>
      <p>Loading…</p>
    </div>
  );
}
