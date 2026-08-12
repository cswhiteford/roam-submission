import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-5 py-24 text-center">
      <p className="font-mono text-sm uppercase tracking-widest text-ink-muted">404</p>
      <h1 className="font-display text-2xl font-semibold text-ink">This route hasn't landed anywhere</h1>
      <p className="text-sm text-ink-muted">The page you're looking for doesn't exist.</p>
      <Link to="/" className="rounded-card bg-ink px-4 py-2 text-sm font-medium text-fog hover:bg-ink-light">
        Back to Roam
      </Link>
    </div>
  );
}
