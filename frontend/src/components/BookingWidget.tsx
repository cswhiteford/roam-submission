import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Stay } from '@/types';
import { useAvailability } from '@/hooks/useStays';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function BookingWidget({ stay }: { stay: Stay }) {
  const navigate = useNavigate();
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);

  const { data: availability, isFetching, isError } = useAvailability(String(stay.id), checkIn, checkOut);

  const datesChosen = Boolean(checkIn && checkOut);
  const canBook = datesChosen && availability?.available && guests <= stay.max_guests;

  function handleContinue() {
    if (!canBook || !availability) return;
    navigate('/checkout', {
      state: {
        stayId: stay.id,
        stayTitle: stay.title,
        stayImage: stay.image_url,
        checkIn,
        checkOut,
        guests,
        nights: availability.nights,
        pricePerNight: availability.pricePerNight,
        totalPrice: availability.totalPrice,
      },
    });
  }

  return (
    <div className="sticky top-6 rounded-card border border-line bg-paper p-5 shadow-card">
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-2xl font-medium text-ink">${stay.price_per_night}</span>
        <span className="text-sm text-ink-muted">/ night</span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line">
        <label className="flex flex-col gap-1 bg-fog px-3 py-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">Check in</span>
          <input
            type="date"
            min={todayIso()}
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="border-none bg-transparent p-0 text-sm text-ink focus:outline-none focus:ring-0"
          />
        </label>
        <label className="flex flex-col gap-1 bg-fog px-3 py-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">Check out</span>
          <input
            type="date"
            min={checkIn || todayIso()}
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="border-none bg-transparent p-0 text-sm text-ink focus:outline-none focus:ring-0"
          />
        </label>
      </div>

      <label className="mt-3 flex flex-col gap-1">
        <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">Guests</span>
        <input
          type="number"
          min={1}
          max={stay.max_guests}
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
          className="rounded-card border border-line bg-fog px-3 py-2 text-sm text-ink"
        />
        <span className="text-xs text-ink-muted">Max {stay.max_guests} guests for this stay</span>
      </label>

      <div className="mt-4 min-h-[1.5rem]" aria-live="polite">
        {datesChosen && isFetching && <p className="text-sm text-ink-muted">Checking availability…</p>}
        {datesChosen && isError && <p className="text-sm text-stamp">Couldn't check availability. Try different dates.</p>}
        {datesChosen && availability && !availability.available && (
          <p className="text-sm font-medium text-stamp">Not available for these dates — try another range.</p>
        )}
        {datesChosen && availability?.available && guests > stay.max_guests && (
          <p className="text-sm font-medium text-stamp">Too many guests for this stay.</p>
        )}
        {datesChosen && availability?.available && guests <= stay.max_guests && (
          <div className="flex items-center justify-between text-sm text-ink">
            <span>
              ${availability.pricePerNight} × {availability.nights} night{availability.nights === 1 ? '' : 's'}
            </span>
            <span className="font-mono font-medium">${availability.totalPrice}</span>
          </div>
        )}
      </div>

      <button
        type="button"
        disabled={!canBook}
        onClick={handleContinue}
        className="mt-4 w-full rounded-card bg-amber px-4 py-3 font-mono text-sm font-medium uppercase tracking-wide text-ink transition hover:bg-amber-dark disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-muted"
      >
        {datesChosen ? 'Continue to checkout' : 'Choose dates to continue'}
      </button>
    </div>
  );
}
