import { Link } from 'react-router-dom';
import type { Stay } from '@/types';
import { RatingStamp } from './RatingStamp';

export function StayCard({ stay }: { stay: Stay }) {
  return (
    <Link
      to={`/stays/${stay.id}`}
      className="group flex flex-col overflow-hidden rounded-card border border-line bg-paper shadow-card transition hover:-translate-y-0.5 hover:shadow-lifted"
    >
      <div className="aspect-[4/3] overflow-hidden bg-line">
        <img
          src={stay.image_url}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-seaglass-dark">
            {stay.city}, {stay.country}
          </p>
          <h3 className="mt-1 font-display text-lg font-medium leading-snug text-ink">{stay.title}</h3>
        </div>

        <RatingStamp rating={stay.rating_avg} reviewCount={stay.review_count} />

        <div className="mt-auto flex items-baseline justify-between border-t border-line pt-3">
          <span className="font-mono text-lg font-medium text-ink">${stay.price_per_night}</span>
          <span className="text-xs text-ink-muted">/ night · up to {stay.max_guests} guests</span>
        </div>
      </div>
    </Link>
  );
}
