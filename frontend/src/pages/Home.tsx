import { useSearchParams } from 'react-router-dom';
import { useStays } from '@/hooks/useStays';
import { SearchBar } from '@/components/SearchBar';
import { StayCard } from '@/components/StayCard';
import { LoadingState, EmptyState, ErrorState } from '@/components/StateViews';
import type { SearchFilters } from '@/types';

export function Home() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: SearchFilters = {
    city: searchParams.get('city') ?? undefined,
    guests: searchParams.get('guests') ?? undefined,
    maxPrice: searchParams.get('maxPrice') ?? undefined,
  };

  const { data, isLoading, isError, error, refetch } = useStays(filters);

  function handleSearch(next: SearchFilters) {
    const params: Record<string, string> = {};
    if (next.city) params.city = next.city;
    if (next.guests) params.guests = next.guests;
    if (next.maxPrice) params.maxPrice = next.maxPrice;
    setSearchParams(params);
  }

  const hasActiveFilters = Boolean(filters.city || filters.guests || filters.maxPrice);

  return (
    <div>
      <section className="border-b border-line bg-paper">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-seaglass-dark">Departures, worldwide</p>
          <h1 className="mt-3 max-w-2xl font-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
            Stays with a story, not a chain.
          </h1>
          <p className="mt-4 max-w-xl text-base text-ink-muted">
            Every place on Roam is picked for something specific — a view, a neighborhood, a host who actually
            answers. Search by destination, or just start browsing.
          </p>
          <div className="mt-8 max-w-3xl">
            <SearchBar initialFilters={filters} onSearch={handleSearch} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-medium text-ink">
            {hasActiveFilters ? 'Matching stays' : 'All stays'}
          </h2>
          {data && <span className="font-mono text-sm text-ink-muted">{data.count} found</span>}
        </div>

        {isLoading && <LoadingState label="Finding stays" />}

        {isError && (
          <ErrorState
            description={error instanceof Error ? error.message : 'Could not load stays right now.'}
            onRetry={() => refetch()}
          />
        )}

        {data && data.stays.length === 0 && (
          <EmptyState
            title="No stays match those filters"
            description="Try widening your search — a different city, higher price ceiling, or fewer guests."
            action={
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="rounded-card border border-ink px-4 py-2 text-sm font-medium text-ink hover:bg-ink hover:text-fog"
              >
                Clear filters
              </button>
            }
          />
        )}

        {data && data.stays.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.stays.map((stay) => (
              <StayCard key={stay.id} stay={stay} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
