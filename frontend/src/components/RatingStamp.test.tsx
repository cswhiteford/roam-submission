import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RatingStamp } from '@/components/RatingStamp';

describe('RatingStamp', () => {
  it('shows a "new" badge when there is no rating yet', () => {
    render(<RatingStamp rating={null} reviewCount={0} />);
    expect(screen.getByText('new')).toBeInTheDocument();
    expect(screen.getByText('No reviews yet')).toBeInTheDocument();
  });

  it('shows the rounded rating and review count when reviews exist', () => {
    render(<RatingStamp rating={4.567} reviewCount={12} />);
    expect(screen.getAllByText('4.6').length).toBeGreaterThan(0);
    expect(screen.getByText(/12 reviews/)).toBeInTheDocument();
  });

  it('uses singular "review" for exactly one review', () => {
    render(<RatingStamp rating={5} reviewCount={1} />);
    expect(screen.getByText(/1 review$/)).toBeInTheDocument();
  });
});
