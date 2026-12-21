export interface Partner {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  commission_rate: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Garment {
  id: string;
  partner_id: string;
  sku: string;
  name: string;
  description?: string;
  tier: 'CASUAL' | 'OCCASION' | 'LUXURY';
  source_type: 'VIRTUAL_TEXTILE' | 'CONSIGNMENT';
  size?: string;
  color?: string;
  brand?: string;
  material?: string;
  rental_price_per_day: number;
  deposit_amount: number;
  rental_count: number;
  max_rentals: number;
  lifecycle_state?: string;
  images?: string[];
  status: 'AVAILABLE' | 'RENTED' | 'MAINTENANCE' | 'RETIRED' | 'DRY_CLEANING';
  mrp?: number;
  thrift_price?: number;
  thrift_percentage?: number;
  final_sale_price?: number;
  embedding?: number[];
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  garment_id: string;
  customer_email: string;
  customer_name: string;
  customer_phone?: string;
  start_date: string;
  end_date: string;
  buffer_end_date: string;
  rental_days: number;
  daily_rate: number;
  total_amount: number;
  deposit_amount: number;
  status: 'PENDING' | 'CONFIRMED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  notes?: string;
  created_at: string;
  updated_at: string;
  garment?: Garment;
}

export interface BookingCreate {
  garment_id: string;
  customer_email: string;
  customer_name: string;
  customer_phone?: string;
  start_date: string;
  end_date: string;
  notes?: string;
}

export interface CartItem {
  garment_id: string;
  garment_name: string;
  garment_sku: string;
  garment_image?: string;
  rental_price_per_day: number;
  deposit_amount: number;
  tier: 'CASUAL' | 'OCCASION' | 'LUXURY';
  start_date: string;
  end_date: string;
  rental_days: number;
  added_at: string;
  garment?: Garment;
}

export interface DesignerRequestCreate {
  title: string;
  description: string;
  requested_tier?: string;
  requested_source_type?: string;
  estimated_price?: number | string;
  partner_id: string;
  garment_id?: string;
  status?: string;
}

export interface GarmentEvent {
  id: string;
  garment_id: string;
  event_type: string;
  description?: string;
  metadata?: Record<string, unknown>;
  performed_by?: string;
  created_at: string;
}

export interface DesignerRequest {
  id: string;
  partner_id: string;
  garment_id?: string;
  title: string;
  description: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'IN_PROGRESS' | 'COMPLETED';
  requested_tier?: string;
  requested_source_type?: string;
  estimated_price?: number;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
}

export interface LedgerTransaction {
  id: string;
  partner_id: string;
  booking_id?: string;
  garment_id?: string;
  transaction_type: string;
  amount: number;
  currency: string;
  description?: string;
  reference_id?: string;
  status: string;
  created_at: string;
  processed_at?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface BookingConflictResponse {
  has_conflict: boolean;
  conflicting_bookings: Booking[];
  message: string;
}

export interface AvailabilityResponse {
  available: boolean;
  garment_id: string;
  requested_start: string;
  requested_end: string;
  buffer_end: string;
  conflicts: Array<{
    booking_id: string;
    start_date: string;
    end_date: string;
    buffer_end_date: string;
    status: string;
  }>;
}
