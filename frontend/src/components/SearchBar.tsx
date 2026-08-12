import { useEffect, useState, type FormEvent } from 'react';
import type { SearchFilters } from '@/types';

interface SearchBarProps {
  initialFilters: SearchFilters;
  onSearch: (filters: SearchFilters) => void;
}

export function SearchBar({ initialFilters, onSearch }: SearchBarProps) {
  const [city, setCity] = useState(initialFilters.city ?? '');
  const [guests, setGuests] = useState(initialFilters.guests ?? '');
  const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice ?? '');

  // Keep the inputs in sync with the active filters (e.g. after "Clear filters"
  // or a browser back/forward navigation changes the URL elsewhere). Without
  // this, a value left in one field from an earlier search can silently keep
  // applying to a later search that only touched a different field.
  useEffect(() => {
    setCity(initialFilters.city ?? '');
    setGuests(initialFilters.guests ?? '');
    setMaxPrice(initialFilters.maxPrice ?? '');
  }, [initialFilters.city, initialFilters.guests, initialFilters.maxPrice]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSearch({ city: city.trim() || undefined, guests: guests || undefined, maxPrice: maxPrice || undefined });
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Search stays"
      className="grid grid-cols-1 gap-px overflow-hidden rounded-card border border-white/10 bg-ink shadow-lifted sm:grid-cols-[2fr_1fr_1fr_auto]"
    >
      <label className="flex flex-col gap-1 bg-paper px-4 py-3">
        <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">Destination</span>
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="City or country"
          className="border-none bg-transparent p-0 font-display text-lg text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-0"
        />
      </label>

      <label className="flex flex-col gap-1 bg-paper px-4 py-3">
        <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">Guests</span>
        <input
          type="number"
          min={1}
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
          placeholder="Any"
          className="border-none bg-transparent p-0 font-display text-lg text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-0"
        />
      </label>

      <label className="flex flex-col gap-1 bg-paper px-4 py-3">
        <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">Max / night</span>
        <input
          type="number"
          min={0}
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="Any"
          className="border-none bg-transparent p-0 font-display text-lg text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-0"
        />
      </label>

      <button
        type="submit"
        className="flex items-center justify-center bg-amber px-6 py-3 font-mono text-sm font-medium uppercase tracking-wider text-ink transition hover:bg-amber-dark"
      >
        Search
      </button>
    </form>
  );
}
