import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { StayCard } from '@/components/StayCard';
import type { Stay } from '@/types';

const stay: Stay = {
  id: 1,
  title: 'Sunlit Loft',
  description: 'A lovely place',
  city: 'Lisbon',
  country: 'Portugal',
  price_per_night: 120,
  max_guests: 3,
  image_url: 'https://example.com/img.jpg',
  amenities: ['Wifi'],
  rating_avg: 4.5,
  review_count: 8,
  created_at: '2024-01-01',
};

describe('StayCard', () => {
  it('renders the stay title, location, and price', () => {
    render(
      <MemoryRouter>
        <StayCard stay={stay} />
      </MemoryRouter>
    );

    expect(screen.getByText('Sunlit Loft')).toBeInTheDocument();
    expect(screen.getByText('Lisbon, Portugal')).toBeInTheDocument();
    expect(screen.getByText('$120')).toBeInTheDocument();
  });

  it('links to the stay detail page', () => {
    render(
      <MemoryRouter>
        <StayCard stay={stay} />
      </MemoryRouter>
    );

    expect(screen.getByRole('link')).toHaveAttribute('href', '/stays/1');
  });
});
