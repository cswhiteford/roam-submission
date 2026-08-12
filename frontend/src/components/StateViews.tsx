interface LoadingStateProps {
  label?: string;
}

export function LoadingState({ label = 'Loading' }: LoadingStateProps) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center justify-center gap-3 py-16 text-ink-muted">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-ink" aria-hidden="true" />
      <span className="font-mono text-sm tracking-wide">{label}…</span>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-card border border-dashed border-line bg-paper px-6 py-16 text-center">
      <h3 className="font-display text-xl font-medium text-ink">{title}</h3>
      {description && <p className="max-w-sm text-sm text-ink-muted">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
}

export function ErrorState({ title = 'Something went wrong', description, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-card border border-stamp/30 bg-stamp-light px-6 py-12 text-center">
      <h3 className="font-display text-xl font-medium text-stamp">{title}</h3>
      <p className="max-w-sm text-sm text-ink">{description}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 rounded-card border border-stamp bg-transparent px-4 py-2 text-sm font-medium text-stamp transition hover:bg-stamp hover:text-white"
        >
          Try again
        </button>
      )}
    </div>
  );
}
