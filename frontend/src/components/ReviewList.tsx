import type { Review } from '@/types';
import { EmptyState } from './StateViews';

function RatingDistribution({ reviews }: { reviews: Review[] }) {
  const counts = [5, 4, 3, 2, 1].map((star) => reviews.filter((r) => r.rating === star).length);
  const max = Math.max(...counts, 1);

  return (
    <div className="flex flex-col gap-1.5" aria-hidden="true">
      {[5, 4, 3, 2, 1].map((star, i) => (
        <div key={star} className="flex items-center gap-2 text-xs text-ink-muted">
          <span className="w-3 font-mono">{star}</span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-seaglass"
              style={{ width: `${(counts[i] / max) * 100}%` }}
            />
          </div>
          <span className="w-4 font-mono">{counts[i]}</span>
        </div>
      ))}
    </div>
  );
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function ReviewList({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return <EmptyState title="No reviews yet" description="Be the first to share how your stay went." />;
  }

  return (
    <div className="flex flex-col gap-8 sm:flex-row">
      <div className="sm:w-48 sm:shrink-0">
        <RatingDistribution reviews={reviews} />
      </div>
      <ul className="flex flex-1 flex-col gap-6">
        {reviews.map((review) => (
          <li key={review.id} className="border-b border-line pb-6 last:border-none last:pb-0">
            <div className="flex items-center justify-between">
              <p className="font-medium text-ink">{review.author_name}</p>
              <span className="font-mono text-xs text-ink-muted">{formatDate(review.created_at)}</span>
            </div>
            <p className="mt-1 font-mono text-xs text-amber-dark" aria-label={`${review.rating} out of 5 stars`}>
              {'★'.repeat(review.rating)}
              <span className="text-line">{'★'.repeat(5 - review.rating)}</span>
            </p>
            <p className="mt-2 text-sm text-ink-light">{review.comment}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
