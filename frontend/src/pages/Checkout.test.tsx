import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { Checkout } from '@/pages/Checkout';
import { AuthProvider } from '@/context/AuthContext';

function renderCheckout(initialState?: unknown) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter initialEntries={[{ pathname: '/checkout', state: initialState }]}>
          <Routes>
            <Route path="/checkout" element={<Checkout />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('Checkout', () => {
  it('shows a guard message when there is no booking in progress', () => {
    renderCheckout(undefined);
    expect(screen.getByText(/no booking in progress/i)).toBeInTheDocument();
  });

  it('shows the guest details form and order summary when a draft is present', () => {
    renderCheckout({
      stayId: 1,
      stayTitle: 'Sunlit Loft',
      stayImage: 'https://example.com/img.jpg',
      checkIn: '2027-05-01',
      checkOut: '2027-05-04',
      guests: 2,
      nights: 3,
      pricePerNight: 100,
      totalPrice: 300,
    });

    expect(screen.getByRole('heading', { name: /who's staying/i })).toBeInTheDocument();
    expect(screen.getByText('Sunlit Loft')).toBeInTheDocument();
    expect(screen.getByText('$300')).toBeInTheDocument();
  });
});
