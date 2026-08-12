interface RatingStampProps {
  rating: number | null;
  reviewCount: number;
  size?: 'sm' | 'md';
}

export function RatingStamp({ rating, reviewCount, size = 'sm' }: RatingStampProps) {
  const dims = size === 'sm' ? 'h-10 w-10 text-xs' : 'h-14 w-14 text-sm';

  if (rating === null) {
    return (
      <div className="flex items-center gap-2">
        <div
          className={`flex ${dims} items-center justify-center rounded-full border border-dashed border-ink-muted/50 font-mono text-ink-muted`}
          aria-hidden="true"
        >
          new
        </div>
        <span className="text-sm text-ink-muted">No reviews yet</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div
        className={`flex ${dims} shrink-0 -rotate-6 items-center justify-center rounded-full border-2 border-seaglass font-display font-semibold text-seaglass-dark`}
        aria-hidden="true"
      >
        {rating.toFixed(1)}
      </div>
      <span className="text-sm text-ink-muted">
        <span className="font-medium text-ink">{rating.toFixed(1)}</span> · {reviewCount} review{reviewCount === 1 ? '' : 's'}
      </span>
    </div>
  );
}
