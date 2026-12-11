export type UserRole = "customer" | "admin";
export type MovieStatus = "now_showing" | "coming_soon" | "ended";
export type AgeRating = "P" | "K" | "T13" | "T16" | "T18";
export type ScreenType = "2D" | "3D" | "IMAX" | "4DX";
export type SeatType = "standard" | "vip" | "couple";
export type ShowtimeStatus = "scheduled" | "cancelled" | "completed";
export type DiscountType = "percent" | "fixed";
export type BookingStatus = "pending" | "confirmed" | "cancelled" | "expired";
export type PaymentMethod = "vnpay" | "momo" | "qr_banking";
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";
export type TransactionStatus = "initiated" | "succeeded" | "failed" | "refunded";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role: UserRole;
  is_active: boolean;
  password?: string; // local preview store only (never stored in public profiles in Supabase)
  created_at: string;
}

export interface Movie {
  id: number;
  slug: string;
  title: string;
  original_title: string;
  synopsis: string;
  genres: string[];
  director: string;
  cast_members: string;
  duration_minutes: number;
  release_date: string;
  age_rating: AgeRating;
  language: string;
  poster_url: string;
  backdrop_url: string;
  trailer_url: string;
  rating: number;
  status: MovieStatus;
  created_at: string;
}

export interface Cinema {
  id: number;
  name: string;
  slug: string;
  city: string;
  address: string;
  phone: string;
  is_active: boolean;
}

export interface Auditorium {
  id: number;
  cinema_id: number;
  name: string;
  screen_type: ScreenType;
  total_rows: number;
  seats_per_row: number;
  is_active: boolean;
}

export interface Seat {
  id: number;
  auditorium_id: number;
  row_label: string;
  seat_number: number;
  seat_code: string;
  seat_type: SeatType;
  price_modifier: number;
  is_active: boolean;
}

export interface Showtime {
  id: number;
  movie_id: number;
  auditorium_id: number;
  start_time: string;
  end_time: string;
  format: string;
  base_price: number;
  status: ShowtimeStatus;
}

export interface Combo {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_active: boolean;
}

export interface Voucher {
  id: number;
  code: string;
  description: string;
  discount_type: DiscountType;
  discount_value: number;
  min_order_amount: number;
  max_discount_amount: number | null;
  usage_limit: number;
  used_count: number;
  valid_from: string;
  valid_until: string;
  is_active: boolean;
}

export interface SeatHold {
  id: number;
  showtime_id: number;
  seat_id: number;
  user_id: string;
  expires_at: string;
}

export interface Booking {
  id: number;
  booking_code: string;
  user_id: string;
  showtime_id: number;
  voucher_id: number | null;
  seats_subtotal: number;
  combos_subtotal: number;
  discount_amount: number;
  total_amount: number;
  status: BookingStatus;
  payment_method: PaymentMethod | null;
  payment_status: PaymentStatus;
  expires_at: string | null;
  paid_at: string | null;
  created_at: string;
}

export interface BookingSeat {
  id: number;
  booking_id: number;
  showtime_id: number;
  seat_id: number;
  seat_code: string;
  seat_type: SeatType;
  unit_price: number;
  is_active: boolean;
}

export interface BookingCombo {
  id: number;
  booking_id: number;
  combo_id: number;
  combo_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface Payment {
  id: number;
  booking_id: number;
  method: PaymentMethod;
  amount: number;
  transaction_ref: string;
  status: TransactionStatus;
  created_at: string;
}

export interface VkuCineState {
  profiles: Profile[];
  movies: Movie[];
  cinemas: Cinema[];
  auditoriums: Auditorium[];
  seats: Seat[];
  showtimes: Showtime[];
  combos: Combo[];
  vouchers: Voucher[];
  seatHolds: SeatHold[];
  bookings: Booking[];
  bookingSeats: BookingSeat[];
  bookingCombos: BookingCombo[];
  payments: Payment[];
  currentUserId: string | null;
}
