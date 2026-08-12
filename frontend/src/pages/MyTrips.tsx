import { useQuery } from '@tanstack/react-query';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/api/client';
import { LoadingState, EmptyState, ErrorState } from '@/components/StateViews';

function formatDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function MyTrips() {
  const { user, isLoading: authLoading } = useAuth();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['bookings', 'mine'],
    queryFn: api.bookings.mine,
    enabled: Boolean(user),
  });

  if (authLoading) return <LoadingState label="Loading" />;
  if (!user) return <Navigate to="/login" state={{ from: '/my-trips' }} replace />;

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
      <h1 className="font-display text-3xl font-semibold text-ink">My trips</h1>

      {isLoading && <LoadingState label="Loading your trips" />}

      {isError && (
        <ErrorState description={error instanceof Error ? error.message : 'Could not load your trips.'} onRetry={() => refetch()} />
      )}

      {data && data.bookings.length === 0 && (
        <div className="mt-6">
          <EmptyState
            title="No trips booked yet"
            description="When you book a stay, it'll show up here."
            action={
              <Link to="/" className="rounded-card bg-ink px-4 py-2 text-sm font-medium text-fog hover:bg-ink-light">
                Browse stays
              </Link>
            }
          />
        </div>
      )}

      {data && data.bookings.length > 0 && (
        <ul className="mt-6 flex flex-col gap-4">
          {data.bookings.map((booking) => (
            <li key={booking.id} className="flex items-center justify-between rounded-card border border-line bg-paper p-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-seaglass-dark">
                  Booking #{String(booking.id).padStart(6, '0')}
                </p>
                <p className="mt-1 text-sm text-ink">
                  {formatDate(booking.check_in)} – {formatDate(booking.check_out)} · {booking.guests} guest
                  {booking.guests === 1 ? '' : 's'}
                </p>
              </div>
              <span className="font-mono text-sm font-medium text-ink">${booking.total_price}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
