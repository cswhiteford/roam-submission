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

  it('resets stale field values when the active filters change externally', () => {
    // Regression test: a value typed into one field (e.g. guests) used to
    // persist in local state even after filters were cleared/changed
    // elsewhere (like the "Clear filters" button), silently re-applying to
    // the next search and hiding results that should have matched.
    const onSearch = vi.fn();
    const { rerender } = render(<SearchBar initialFilters={{ city: 'Italy', guests: '6' }} onSearch={onSearch} />);

    expect(screen.getByLabelText(/guests/i)).toHaveValue(6);

    rerender(<SearchBar initialFilters={{ city: 'Italy' }} onSearch={onSearch} />);

    expect(screen.getByLabelText(/guests/i)).toHaveValue(null);
  });
});
