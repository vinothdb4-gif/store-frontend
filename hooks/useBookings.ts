"use client";

import { useState, useCallback } from "react";
import { bookingService, type Booking, type BookingCreate } from "@/lib/services";

interface UseBookingOptions {
  garmentId?: string;
  status?: string;
  customerEmail?: string;
  page?: number;
  limit?: number;
}

interface BookingsResponse {
  items: Booking[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function useBookings(options: UseBookingOptions = {}) {
  const [state, setState] = useState<{
    data: BookingsResponse | null;
    loading: boolean;
    error: string | null;
  }>({
    data: null,
    loading: true,
    error: null,
  });

  const fetchBookings = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await bookingService.list({
        garment_id: options.garmentId,
        status: options.status,
        customer_email: options.customerEmail,
        skip: (options.page || 1 - 1) * (options.limit || 10),
        limit: options.limit || 10,
      });
      
      // Handle both array response and paginated response
      const items = Array.isArray(response.data) ? response.data : response.data.items || [];
      const total = Array.isArray(response.data) ? response.data.length : response.data.total || items.length;
      
      setState({
        data: {
          items,
          total,
          page: options.page || 1,
          pageSize: options.limit || 10,
          totalPages: Math.ceil(total / (options.limit || 10)),
        },
        loading: false,
        error: null,
      });
    } catch (err) {
      setState({
        data: null,
        loading: false,
        error: err instanceof Error ? err.message : "Failed to load bookings",
      });
    }
  }, [options.garmentId, options.status, options.customerEmail, options.page, options.limit]);

  const createBooking = useCallback(async (data: BookingCreate) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await bookingService.create(data);
      return { success: true, data: response.data };
    } catch (err: any) {
      let error = "Failed to create booking";
      if (err.response?.status === 409) {
        error = err.response.data.detail?.message || "Booking dates conflict with existing reservation";
      } else if (err.response?.data?.detail) {
        error = err.response.data.detail;
      } else if (err instanceof Error) {
        error = err.message;
      }
      setState(prev => ({ ...prev, error }));
      return { success: false, error, conflicts: err.response?.data?.detail?.conflicts };
    } finally {
      setState(prev => ({ ...prev, loading: false }));
    }
  }, []);

  const checkConflicts = useCallback(async (garmentId: string, startDate: Date, endDate: Date) => {
    try {
      const response = await bookingService.checkConflicts({
        garment_id: garmentId,
        start_date: startDate.toISOString().split("T")[0],
        end_date: endDate.toISOString().split("T")[0],
      });
      return response.data;
    } catch (err) {
      return { has_conflict: false, conflicting_bookings: [], message: "Error checking conflicts" };
    }
  }, []);

  const cancelBooking = useCallback(async (bookingId: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      await bookingService.cancel(bookingId);
      // Refetch to update local state
      await fetchBookings();
      return { success: true };
    } catch (err) {
      const error = err instanceof Error ? err.message : "Failed to cancel booking";
      setState(prev => ({ ...prev, error }));
      return { success: false, error };
    } finally {
      setState(prev => ({ ...prev, loading: false }));
    }
  }, [fetchBookings]);

  return {
    ...state,
    bookings: state.data?.items ?? [],
    pagination: state.data ? {
      page: state.data.page,
      pageSize: state.data.page_size,
      total: state.data.total,
      totalPages: state.data.total_pages,
    } : null,
    refetch: fetchBookings,
    createBooking,
    checkConflicts,
    cancelBooking,
  };
}

export function useBooking(bookingId: string | null) {
  const [state, setState] = useState<{
    data: Booking | null;
    loading: boolean;
    error: string | null;
  }>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!bookingId) {
      setState({ data: null, loading: false, error: null });
      return;
    }

    let cancelled = false;

    const fetchBooking = async () => {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      try {
        const response = await bookingService.get(bookingId);
        if (!cancelled) {
          setState({ data: response.data, loading: false, error: null });
        }
      } catch (err) {
        if (!cancelled) {
          setState({
            data: null,
            loading: false,
            error: err instanceof Error ? err.message : "Failed to load booking",
          });
        }
      }
    };

    fetchBooking();

    return () => {
      cancelled = true;
    };
  }, [bookingId]);

  return {
    ...state,
    refetch: () => {
      if (bookingId) {
        setState(prev => ({ ...prev, loading: true }));
        bookingService.get(bookingId).then(r => setState({ data: r.data, loading: false, error: null }));
      }
    },
  };
}

import { useEffect } from "react";