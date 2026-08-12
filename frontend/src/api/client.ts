import type { AuthUser, AvailabilityResult, Booking, Review, SearchFilters, Stay } from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const TOKEN_KEY = 'roam_token';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    let message = `Request failed with status ${res.status}`;
    try {
      const body = await res.json();
      message = body.error || message;
    } catch {
      // response wasn't JSON; keep the default message
    }
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

function buildQuery(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export const api = {
  stays: {
    list: (filters: SearchFilters = {}) =>
      request<{ stays: Stay[]; count: number }>(`/stays${buildQuery(filters as Record<string, string | undefined>)}`),
    get: (id: number | string) => request<Stay>(`/stays/${id}`),
    availability: (id: number | string, checkIn: string, checkOut: string) =>
      request<AvailabilityResult>(`/stays/${id}/availability${buildQuery({ checkIn, checkOut })}`),
  },
  reviews: {
    list: (stayId: number | string) => request<{ reviews: Review[]; count: number }>(`/stays/${stayId}/reviews`),
    create: (stayId: number | string, payload: { authorName: string; rating: number; comment: string }) =>
      request<Review>(`/stays/${stayId}/reviews`, { method: 'POST', body: JSON.stringify(payload) }),
  },
  bookings: {
    create: (payload: {
      stayId: number;
      guestName: string;
      guestEmail: string;
      checkIn: string;
      checkOut: string;
      guests: number;
    }) => request<Booking>('/bookings', { method: 'POST', body: JSON.stringify(payload) }),
    mine: () => request<{ bookings: Booking[]; count: number }>('/bookings/mine'),
  },
  auth: {
    register: (payload: { name: string; email: string; password: string }) =>
      request<{ token: string; user: AuthUser }>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
    login: (payload: { email: string; password: string }) =>
      request<{ token: string; user: AuthUser }>('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
    me: () => request<{ user: AuthUser }>('/auth/me'),
  },
};
