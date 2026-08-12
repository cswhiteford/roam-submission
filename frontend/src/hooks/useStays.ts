import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import type { SearchFilters } from '@/types';

export function useStays(filters: SearchFilters) {
  return useQuery({
    queryKey: ['stays', filters],
    queryFn: () => api.stays.list(filters),
  });
}

export function useStay(id: string | undefined) {
  return useQuery({
    queryKey: ['stay', id],
    queryFn: () => api.stays.get(id as string),
    enabled: Boolean(id),
  });
}

export function useAvailability(id: string | undefined, checkIn: string, checkOut: string) {
  return useQuery({
    queryKey: ['availability', id, checkIn, checkOut],
    queryFn: () => api.stays.availability(id as string, checkIn, checkOut),
    enabled: Boolean(id) && Boolean(checkIn) && Boolean(checkOut),
    retry: false,
  });
}

export function useReviews(stayId: string | undefined) {
  return useQuery({
    queryKey: ['reviews', stayId],
    queryFn: () => api.reviews.list(stayId as string),
    enabled: Boolean(stayId),
  });
}

export function useCreateReview(stayId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { authorName: string; rating: number; comment: string }) =>
      api.reviews.create(stayId as string, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', stayId] });
      queryClient.invalidateQueries({ queryKey: ['stay', stayId] });
    },
  });
}

export function useCreateBooking() {
  return useMutation({
    mutationFn: api.bookings.create,
  });
}
