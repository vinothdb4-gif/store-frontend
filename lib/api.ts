import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("access_token");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

// API endpoint helpers
export const endpoints = {
  // Partners
  partners: {
    list: (params?: any) => api.get("/partners/", { params }),
    get: (id: string) => api.get(`/partners/${id}`),
    create: (data: any) => api.post("/partners/", data),
    update: (id: string, data: any) => api.patch(`/partners/${id}`, data),
    delete: (id: string) => api.delete(`/partners/${id}`),
  },

  // Garments
  garments: {
    list: (params?: any) => api.get("/garments/", { params }),
    get: (id: string) => api.get(`/garments/${id}`),
    create: (data: any) => api.post("/garments/", data),
    update: (id: string, data: any) => api.patch(`/garments/${id}`, data),
    delete: (id: string) => api.delete(`/garments/${id}`),
    checkAvailability: (id: string, startDate: string, endDate: string) =>
      api.post(`/garments/${id}/check-availability`, null, { params: { start_date: startDate, end_date: endDate } }),
    // Lifecycle
    getValidTransitions: (id: string) => api.get(`/garments/${id}/lifecycle/valid-transitions`),
    transitionLifecycle: (id: string, trigger: string, metadata?: any) =>
      api.post(`/garments/${id}/lifecycle/transition`, { trigger, metadata }),
    // Thrift
    convertToThrift: (id: string, data: { thrift_price?: number; trigger: string }) =>
      api.post(`/garments/${id}/thrift/convert`, data),
    getThriftEligible: () => api.get("/garments/thrift/eligible"),
    bulkConvertThrift: () => api.post("/garments/thrift/bulk-convert"),
    getAllLifecycleStates: () => api.get("/garments/lifecycle/states"),
  },

  // Bookings
  bookings: {
    list: (params?: any) => api.get("/bookings/", { params }),
    get: (id: string) => api.get(`/bookings/${id}`),
    create: (data: any) => api.post("/bookings/", data),
    update: (id: string, data: any) => api.patch(`/bookings/${id}`, data),
    cancel: (id: string) => api.delete(`/bookings/${id}`),
    checkConflicts: (data: { garment_id: string; start_date: string; end_date: string }) =>
      api.post("/bookings/check-conflicts", null, { params: data }),
  },

  // Garment Events
  garmentEvents: {
    list: (params?: any) => api.get("/garment-events/", { params }),
    get: (id: string) => api.get(`/garment-events/${id}`),
    create: (data: any) => api.post("/garment-events/", data),
    getGarmentHistory: (garmentId: string) => api.get(`/garment-events/garment/${garmentId}/history`),
  },

  // Designer Requests
  designerRequests: {
    list: (params?: any) => api.get("/designer-requests/", { params }),
    get: (id: string) => api.get(`/designer-requests/${id}`),
    create: (data: any) => api.post("/designer-requests/", data),
    update: (id: string, data: any) => api.patch(`/designer-requests/${id}`, data),
    delete: (id: string) => api.delete(`/designer-requests/${id}`),
  },

  // Ledger
  ledger: {
    list: (params?: any) => api.get("/ledger/", { params }),
    get: (id: string) => api.get(`/ledger/${id}`),
    create: (data: any) => api.post("/ledger/", data),
    getPartnerSummary: (partnerId: string) => api.get(`/ledger/partner/${partnerId}/summary`),
  },

  // Delivery
  delivery: {
    calculate: (data: any) => api.post("/delivery/calculate", data),
    getZones: () => api.get("/delivery/zones"),
    getZone: (zone: string) => api.get(`/delivery/zones/${zone}`),
    getSpeeds: () => api.get("/delivery/speeds"),
    getTierSurcharges: () => api.get("/delivery/tiers/surcharges"),
    getPromotions: () => api.get("/delivery/promotions"),
    estimateDate: (zone: string, speed: string, fromDate?: string) =>
      api.post("/delivery/estimate-date", { zone, speed, from_date: fromDate }),
  },

  // Cart
  cart: {
    addItem: (sessionId: string, data: { garment_id: string; quantity: number; ttl?: number }) =>
      api.post(`/cart/${sessionId}/items`, data),
    getCart: (sessionId: string) => api.get(`/cart/${sessionId}`),
    removeItem: (sessionId: string, garmentId: string) => api.delete(`/cart/${sessionId}/items/${garmentId}`),
    clearCart: (sessionId: string) => api.delete(`/cart/${sessionId}`),
    extendCart: (sessionId: string, ttl: number) => api.post(`/cart/${sessionId}/extend`, null, { params: { ttl } }),
    getCartCount: (sessionId: string) => api.get(`/cart/${sessionId}/count`),
  },
};

export default api;