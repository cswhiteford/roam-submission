import type { Booking } from '@/types';

function formatDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function BookingTicket({ booking, stayTitle, stayImage }: { booking: Booking; stayTitle: string; stayImage: string }) {
  return (
    <div className="mx-auto max-w-2xl overflow-hidden rounded-card border border-ink shadow-lifted">
      <div className="flex items-center justify-between bg-ink px-6 py-3 text-fog">
        <span className="font-mono text-xs uppercase tracking-[0.2em]">Roam · Booking confirmed</span>
        <span className="font-mono text-xs">#{String(booking.id).padStart(6, '0')}</span>
      </div>

      <div className="flex flex-col sm:flex-row">
        <div className="sm:w-2/5">
          <img src={stayImage} alt="" className="h-40 w-full object-cover sm:h-full" />
        </div>

        <div className="flex flex-1 flex-col gap-4 bg-paper p-6">
          <h2 className="font-display text-xl font-semibold text-ink">{stayTitle}</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">Check in</p>
              <p className="font-display text-lg text-ink">{formatDate(booking.check_in)}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">Check out</p>
              <p className="font-display text-lg text-ink">{formatDate(booking.check_out)}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">Guests</p>
              <p className="font-display text-lg text-ink">{booking.guests}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">Total paid</p>
              <p className="font-display text-lg text-ink">${booking.total_price}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t-2 border-dashed border-ink bg-paper px-6 py-4">
        <div
          className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-fog"
          aria-hidden="true"
          style={{ borderTop: '2px dashed transparent' }}
        />
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-ink-light">Booked under</p>
            <p className="font-medium text-ink">{booking.guest_name}</p>
            <p className="text-xs text-ink-muted">{booking.guest_email}</p>
          </div>
          <div className="font-mono text-[10px] tracking-[0.3em] text-ink-muted" aria-hidden="true">
            ▌▌▌│▌▌│▌▌▌│▌│▌▌▌│▌│▌▌
          </div>
        </div>
      </div>
    </div>
  );
}
