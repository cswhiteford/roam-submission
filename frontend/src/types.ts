export interface Stay {
  id: number;
  title: string;
  description: string;
  city: string;
  country: string;
  price_per_night: number;
  max_guests: number;
  image_url: string;
  amenities: string[];
  rating_avg: number | null;
  review_count: number;
  created_at: string;
}

export interface Review {
  id: number;
  stay_id: number;
  user_id: number | null;
  author_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface Booking {
  id: number;
  stay_id: number;
  user_id: number | null;
  guest_name: string;
  guest_email: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: string;
  created_at: string;
}

export interface AvailabilityResult {
  available: boolean;
  nights: number;
  pricePerNight: number;
  totalPrice: number;
}

export interface AuthUser {
  id: number;
  email: string;
  name: string;
}

export interface SearchFilters {
  city?: string;
  minPrice?: string;
  maxPrice?: string;
  guests?: string;
}
