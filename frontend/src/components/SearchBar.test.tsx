import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from '@/components/SearchBar';

describe('SearchBar', () => {
  it('calls onSearch with trimmed, entered values', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<SearchBar initialFilters={{}} onSearch={onSearch} />);

    await user.type(screen.getByLabelText(/destination/i), '  Lisbon  ');
    await user.type(screen.getByLabelText(/guests/i), '2');
    await user.type(screen.getByLabelText(/max \/ night/i), '150');
    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(onSearch).toHaveBeenCalledWith({ city: 'Lisbon', guests: '2', maxPrice: '150' });
  });

  it('omits empty fields from the search payload', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<SearchBar initialFilters={{}} onSearch={onSearch} />);

    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(onSearch).toHaveBeenCalledWith({ city: undefined, guests: undefined, maxPrice: undefined });
  });
});
