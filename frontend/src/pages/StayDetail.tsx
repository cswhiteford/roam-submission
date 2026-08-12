import { useParams, Link } from 'react-router-dom';
import { useStay, useReviews } from '@/hooks/useStays';
import { LoadingState, ErrorState } from '@/components/StateViews';
import { RatingStamp } from '@/components/RatingStamp';
import { BookingWidget } from '@/components/BookingWidget';
import { ReviewList } from '@/components/ReviewList';
import { ReviewForm } from '@/components/ReviewForm';

export function StayDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: stay, isLoading, isError, error, refetch } = useStay(id);
  const { data: reviewData } = useReviews(id);

  if (isLoading) return <LoadingState label="Loading stay" />;

  if (isError || !stay) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-10">
        <ErrorState
          description={error instanceof Error ? error.message : 'Could not load this stay.'}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
      <Link to="/" className="text-sm font-medium text-ink-muted hover:text-ink">
        ← Back to all stays
      </Link>

      <div className="mt-4 grid grid-cols-1 gap-10 lg:grid-cols-[2fr_1fr]">
        <div>
          <div className="aspect-[16/9] overflow-hidden rounded-card bg-line">
            <img src={stay.image_url} alt="" className="h-full w-full object-cover" />
          </div>

          <div className="mt-6">
            <p className="font-mono text-xs uppercase tracking-wider text-seaglass-dark">
              {stay.city}, {stay.country}
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold text-ink">{stay.title}</h1>
            <div className="mt-3">
              <RatingStamp rating={stay.rating_avg} reviewCount={stay.review_count} size="md" />
            </div>
          </div>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-light">{stay.description}</p>

          {stay.amenities.length > 0 && (
            <div className="mt-8">
              <h2 className="font-display text-xl font-medium text-ink">What this place offers</h2>
              <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {stay.amenities.map((amenity) => (
                  <li key={amenity} className="rounded-card border border-line bg-paper px-3 py-2 text-sm text-ink-light">
                    {amenity}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-10 border-t border-line pt-8">
            <h2 className="mb-5 font-display text-xl font-medium text-ink">
              Reviews {reviewData ? `(${reviewData.count})` : ''}
            </h2>
            {reviewData && <ReviewList reviews={reviewData.reviews} />}
            <div className="mt-8">
              <ReviewForm stayId={stay.id.toString()} />
            </div>
          </div>
        </div>

        <div>
          <BookingWidget stay={stay} />
        </div>
      </div>
    </div>
  );
}
