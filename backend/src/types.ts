export interface StayRow {
  id: number;
  title: string;
  description: string;
  city: string;
  country: string;
  price_per_night: number;
  max_guests: number;
  image_url: string;
  amenities: string; // JSON string in DB
  created_at: string;
}

export interface StayResponse extends Omit<StayRow, 'amenities'> {
  amenities: string[];
  rating_avg: number | null;
  review_count: number;
}

export interface ReviewRow {
  id: number;
  stay_id: number;
  user_id: number | null;
  author_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface BookingRow {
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

export interface UserRow {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  created_at: string;
}

export interface AuthedRequestUser {
  id: number;
  email: string;
  name: string;
}
