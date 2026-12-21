import api from "./api";
import type {
  Partner,
  Garment,
  Booking,
  BookingCreate,
  GarmentEvent,
  DesignerRequest,
  DesignerRequestCreate,
  LedgerTransaction,
  PaginatedResponse,
  BookingConflictResponse,
  AvailabilityResponse,
} from "./types";

export type {
  Partner,
  Garment,
  Booking,
  BookingCreate,
  GarmentEvent,
  DesignerRequest,
  DesignerRequestCreate,
  LedgerTransaction,
  PaginatedResponse,
  BookingConflictResponse,
  AvailabilityResponse,
} from "./types";

// Partners
export const partnerService = {
  list: (params?: { skip?: number; limit?: number; is_active?: boolean; search?: string }) =>
    api.get<Partner[]>("/partners/", { params }),
  get: (id: string) => api.get<Partner>(`/partners/${id}`),
  create: (data: Partial<Partner>) => api.post<Partner>("/partners/", data),
  update: (id: string, data: Partial<Partner>) => api.patch<Partner>(`/partners/${id}`, data),
  delete: (id: string) => api.delete(`/partners/${id}`),
};

// Garments
export const garmentService = {
  list: (params?: { 
    skip?: number; 
    limit?: number; 
    partner_id?: string; 
    tier?: string; 
    source_type?: string; 
    status?: string; 
    lifecycle_state?: string;
    search?: string 
  }) => api.get<PaginatedResponse<Garment>>("/garments/", { params }),
  get: (id: string) => api.get<Garment>(`/garments/${id}`),
  create: (data: Partial<Garment>) => api.post<Garment>("/garments/", data),
  update: (id: string, data: Partial<Garment>) => api.patch<Garment>(`/garments/${id}`, data),
  delete: (id: string) => api.delete(`/garments/${id}`),
  checkAvailability: (id: string, startDate: string, endDate: string) =>
    api.post<AvailabilityResponse>(`/garments/${id}/check-availability`, null, {
      params: { start_date: startDate, end_date: endDate },
    }),
  
  // Lifecycle
  getValidTransitions: (id: string) => api.get(`/garments/${id}/lifecycle/valid-transitions`),
  transitionLifecycle: (id: string, trigger: string, metadata?: any) =>
    api.post(`/garments/${id}/lifecycle/transition`, { trigger, metadata }),
  getAllLifecycleStates: () => api.get("/garments/lifecycle/states"),
  
  // Thrift
  convertToThrift: (id: string, data: { thrift_price?: number; trigger: string }) =>
    api.post(`/garments/${id}/thrift/convert`, data),
  getThriftEligible: () => api.get("/garments/thrift/eligible"),
  bulkConvertThrift: () => api.post("/garments/thrift/bulk-convert"),
};

// Bookings
export const bookingService = {
  list: (params?: { 
    skip?: number; 
    limit?: number; 
    garment_id?: string; 
    customer_email?: string; 
    status?: string;
    start_date_from?: string;
    start_date_to?: string;
  }) => api.get<Booking[]>("/bookings/", { params }),
  get: (id: string) => api.get<Booking>(`/bookings/${id}`),
  create: (data: { 
    garment_id: string; 
    customer_email: string; 
    customer_name: string; 
    customer_phone?: string;
    start_date: string; 
    end_date: string; 
    notes?: string;
  }) => api.post<Booking>("/bookings/", data),
  update: (id: string, data: Partial<Booking>) => api.patch<Booking>(`/bookings/${id}`, data),
  cancel: (id: string) => api.delete(`/bookings/${id}`),
  checkConflicts: (data: { garment_id: string; start_date: string; end_date: string }) =>
    api.post<BookingConflictResponse>("/bookings/check-conflicts", null, { params: data }),
};

// Garment Events
export const garmentEventService = {
  list: (params?: { 
    skip?: number; 
    limit?: number; 
    garment_id?: string; 
    event_type?: string; 
    start_date?: string; 
    end_date?: string; 
  }) => api.get<GarmentEvent[]>("/garment-events/", { params }),
  get: (id: string) => api.get<GarmentEvent>(`/garment-events/${id}`),
  create: (data: Partial<GarmentEvent>) => api.post<GarmentEvent>("/garment-events/", data),
  getGarmentHistory: (garmentId: string) => api.get<GarmentEvent[]>(`/garment-events/garment/${garmentId}/history`),
};

// Designer Requests
export const designerRequestService = {
  list: (params?: { 
    skip?: number; 
    limit?: number; 
    partner_id?: string; 
    status?: string; 
  }) => api.get<DesignerRequest[]>("/designer-requests/", { params }),
  get: (id: string) => api.get<DesignerRequest>(`/designer-requests/${id}`),
  create: (data: Partial<DesignerRequest> | DesignerRequestCreate) => api.post<DesignerRequest>("/designer-requests/", data),
  update: (id: string, data: Partial<DesignerRequest> | Partial<DesignerRequestCreate>) => api.patch<DesignerRequest>(`/designer-requests/${id}`, data),
  delete: (id: string) => api.delete(`/designer-requests/${id}`),
};

// Ledger
export const ledgerService = {
  list: (params?: { 
    skip?: number; 
    limit?: number; 
    partner_id?: string; 
    booking_id?: string; 
    garment_id?: string; 
    transaction_type?: string; 
    status?: string;
    start_date?: string;
    end_date?: string;
  }) => api.get<LedgerTransaction[]>("/ledger/", { params }),
  get: (id: string) => api.get<LedgerTransaction>(`/ledger/${id}`),
  create: (data: Partial<LedgerTransaction>) => api.post<LedgerTransaction>("/ledger/", data),
  getPartnerSummary: (partnerId: string) => api.get(`/ledger/partner/${partnerId}/summary`),
};

// Delivery
export const deliveryService = {
  calculate: (data: any) => api.post("/delivery/calculate", data),
  getZones: () => api.get("/delivery/zones"),
  getZone: (zone: string) => api.get(`/delivery/zones/${zone}`),
  getSpeeds: () => api.get("/delivery/speeds"),
  getTierSurcharges: () => api.get("/delivery/tiers/surcharges"),
  getPromotions: () => api.get("/delivery/promotions"),
  estimateDate: (zone: string, speed: string, fromDate?: string) =>
    api.post("/delivery/estimate-date", { zone, speed, from_date: fromDate }),
};

// Cart
export const cartService = {
  addItem: (sessionId: string, data: { garment_id: string; quantity: number; ttl?: number }) =>
    api.post(`/cart/${sessionId}/items`, data),
  getCart: (sessionId: string) => api.get(`/cart/${sessionId}`),
  removeItem: (sessionId: string, garmentId: string) => api.delete(`/cart/${sessionId}/items/${garmentId}`),
  clearCart: (sessionId: string) => api.delete(`/cart/${sessionId}`),
  extendCart: (sessionId: string, ttl: number) => api.post(`/cart/${sessionId}/extend`, null, { params: { ttl } }),
  getCartCount: (sessionId: string) => api.get(`/cart/${sessionId}/count`),
};

// Partner Operations
export const partnerOpsService = {
  // Stock Confirmation
  getPendingStockConfirmations: (partnerId: string) =>
    api.get("/partner/stock-confirmation/pending", { params: { partner_id: partnerId } }),
  
  createStockConfirmationRequest: (partnerId: string, data: { garment_id: string; requested_quantity: number; deadline_hours: number }) =>
    api.post("/partner/stock-confirmation/request", data, { params: { partner_id: partnerId } }),
  
  respondToStockConfirmation: (requestId: string, partnerId: string, data: { confirmed_quantity: number; notes?: string }) =>
    api.post(`/partner/stock-confirmation/${requestId}/respond`, data, { params: { partner_id: partnerId } }),

  // Payout Summary
  getConsignmentPayoutSummary: (partnerId: string, periodStart?: string, periodEnd?: string) =>
    api.get("/partner/payout/summary", { 
      params: { 
        partner_id: partnerId,
        period_start: periodStart,
        period_end: periodEnd 
      } 
    }),

  // Inventory
  getPartnerGarmentInventory: (partnerId: string) =>
    api.get("/partner/inventory", { params: { partner_id: partnerId } }),

  // QR Scanning Operations
  scanGarmentQR: (garmentId: string, userId: string, operation: string, metadata?: any) =>
    api.post(`/partner/garments/${garmentId}/scan`, { operation, metadata }, { params: { user_id: userId } }),
  
  dispatchGarment: (garmentId: string, userId: string, deliveryNotes?: string) =>
    api.post(`/partner/garments/${garmentId}/dispatch`, { delivery_notes: deliveryNotes }, { params: { user_id: userId } }),
  
  processReturnQC: (garmentId: string, userId: string, data: {
    qc_operation: string;
    deduction_amount?: string;
    deduction_reason?: string;
    qc_notes?: string;
    photos?: string[];
  }) => api.post(`/partner/garments/${garmentId}/return-qc`, data, { params: { user_id: userId } }),
  
  processDryCleaningHandoff: (garmentId: string, userId: string, data: {
    handoff_type: string;
    cleaner_name?: string;
    notes?: string;
  }) => api.post(`/partner/garments/${garmentId}/dry-cleaning-handoff`, data, { params: { user_id: userId } }),
};