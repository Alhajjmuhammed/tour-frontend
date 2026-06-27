/**
 * Global TypeScript types for the Tanzania Tourism Platform.
 */

// ---------------------------------------------------------------------------
// Auth & Users
// ---------------------------------------------------------------------------
export type UserRole = "tourist" | "hotel" | "tour_operator" | "restaurant" | "admin" | "government";

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  phone: string;
  role: UserRole;
  avatar: string | null;
  avatar_url: string | null;
  is_email_verified: boolean;
  tourist_profile?: TouristProfile;
  vendor_profile?: VendorProfile;
  created_at: string;
}

export interface TouristProfile {
  nationality: string;
  passport_number: string;
  travel_preferences: string[];
  total_trips: number;
}

export interface VendorProfile {
  business_name: string;
  tax_id: string;
  description: string;
  website: string;
  is_verified: boolean;
  verified_at: string | null;
  rejection_reason: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ---------------------------------------------------------------------------
// Listings
// ---------------------------------------------------------------------------
export type ListingStatus = "draft" | "pending" | "active" | "suspended";

export interface ListingImage {
  id: string;
  image: string;
  image_url: string;
  caption: string;
  is_primary: boolean;
  order: number;
}

export interface Hotel {
  id: string;
  name: string;
  slug: string;
  description: string;
  city: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
  phone: string;
  email: string;
  website: string;
  star_rating: number;
  check_in_time: string;
  check_out_time: string;
  amenities: string[];
  policies: string;
  min_price: number;
  average_rating: number;
  review_count: number;
  status: ListingStatus;
  vendor_name: string;
  rooms: Room[];
  images: ListingImage[];
  primary_image: string | null;
  created_at: string;
}

export interface Room {
  id: string;
  room_type: string;
  name: string;
  description: string;
  price_per_night: number;
  capacity: number;
  total_units: number;
  amenities: string[];
  is_active: boolean;
}

export interface TourOperator {
  id: string;
  name: string;
  slug: string;
  description: string;
  city: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
  phone: string;
  email: string;
  years_in_operation: number;
  specializations: string[];
  languages_spoken: string[];
  average_rating: number;
  review_count: number;
  status: ListingStatus;
  vendor_name: string;
  packages: TourPackage[];
  images: ListingImage[];
  primary_image: string | null;
  package_count: number;
}

export interface TourPackage {
  id: string;
  name: string;
  description: string;
  duration_days: number;
  price_per_person: number;
  max_group_size: number;
  min_group_size: number;
  difficulty: "easy" | "moderate" | "challenging";
  includes: string[];
  excludes: string[];
  highlights: string[];
  destinations: string[];
  is_active: boolean;
  images: ListingImage[];
  primary_image: string | null;
}

export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  description: string;
  city: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
  phone: string;
  cuisine_types: string[];
  opening_hours: Record<string, string>;
  price_range: "$" | "$$" | "$$$" | "$$$$";
  seating_capacity: number;
  accepts_reservations: boolean;
  has_delivery: boolean;
  average_rating: number;
  review_count: number;
  status: ListingStatus;
  vendor_name: string;
  menu_items: MenuItem[];
  images: ListingImage[];
  primary_image: string | null;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image: string | null;
  is_vegetarian: boolean;
  is_vegan: boolean;
  is_gluten_free: boolean;
  is_available: boolean;
}

// ---------------------------------------------------------------------------
// Bookings
// ---------------------------------------------------------------------------
export type BookingType = "hotel" | "tour" | "restaurant";
export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed" | "no_show";
export type PaymentStatus = "unpaid" | "paid" | "refunded" | "partially_refunded" | "failed";

export interface Booking {
  id: string;
  booking_ref: string;
  booking_type: BookingType;
  listing_id: string;
  listing_name: string;
  check_in: string;
  check_out: string;
  guests: number;
  special_requests: string;
  unit_price: number;
  nights_or_units: number;
  subtotal: number;
  taxes: number;
  total_price: number;
  status: BookingStatus;
  payment_status: PaymentStatus;
  cancellation_reason: string;
  cancelled_at: string | null;
  confirmed_at: string | null;
  user_name: string;
  user_email: string;
  travel_date?: string | null;
  number_of_participants?: number;
  room_detail?: {
    room_id: string;
    room_name: string;
    room_type: string;
  };
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// AI Trip Planner
// ---------------------------------------------------------------------------
export interface TripPlanDay {
  day: number;
  title: string;
  description: string;
  morning: string;
  afternoon: string;
  evening: string;
  hotel: { name: string; price_per_night: number; notes: string };
  restaurant: { name: string; meal_type: string; estimated_cost: number };
  tour: { name: string; operator: string; estimated_cost: number; duration_hours: number };
  transport: { description: string; estimated_cost: number };
  tips: string[];
}

export interface GeneratedPlan {
  title: string;
  summary: string;
  destination: string;
  total_estimated_cost_usd: number;
  cost_breakdown: {
    accommodation: number;
    tours: number;
    meals: number;
    transport: number;
    misc: number;
  };
  days: TripPlanDay[];
  packing_suggestions: string[];
  important_notes: string[];
}

export interface TripPlan {
  id: string;
  budget: number;
  duration_days: number;
  travel_style: "budget" | "mid_range" | "luxury";
  interests: string[];
  destination: string;
  travelers: number;
  generated_plan: GeneratedPlan | null;
  is_saved: boolean;
  title: string;
  created_at: string;
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------
export interface Review {
  id: string;
  user_name: string;
  user_avatar: string | null;
  listing_type: string;
  listing_id: string;
  rating: number;
  title: string;
  comment: string;
  vendor_reply: string;
  vendor_replied_at: string | null;
  is_verified_stay: boolean;
  created_at: string;
}

// ---------------------------------------------------------------------------
// Offers
// ---------------------------------------------------------------------------
export interface Offer {
  id: string;
  offer_type: "hotel" | "tour" | "restaurant";
  listing_id: string;
  title: string;
  description: string;
  discount_percent: number | null;
  discount_amount: number | null;
  promo_code: string | null;
  valid_from: string;
  valid_until: string;
  is_active: boolean;
  max_uses: number | null;
  current_uses: number;
  is_valid_now: boolean;
  vendor_name: string;
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------
export interface Notification {
  id: string;
  notification_type: string;
  title: string;
  message: string;
  data: Record<string, unknown>;
  is_read: boolean;
  created_at: string;
}

// ---------------------------------------------------------------------------
// API Response wrappers
// ---------------------------------------------------------------------------
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  code?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  count: number;
  next: string | null;
  previous: string | null;
  total_pages: number;
  current_page: number;
  results: T[];
}
