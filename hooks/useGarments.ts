"use client";

import { useState, useCallback, useEffect } from "react";
import { garmentService, type AvailabilityResponse } from "@/lib/services";

interface UseAvailabilityOptions {
  garmentId: string | null;
  startDate: Date | null;
  endDate: Date | null;
  enabled?: boolean;
  debounceMs?: number;
}

interface AvailabilityState {
  data: AvailabilityResponse | null;
  loading: boolean;
  error: string | null;
  lastChecked: Date | null;
}

export function useAvailability({
  garmentId,
  startDate,
  endDate,
  enabled = true,
  debounceMs = 500,
}: UseAvailabilityOptions) {
  const [state, setState] = useState<AvailabilityState>({
    data: null,
    loading: false,
    error: null,
    lastChecked: null,
  });

  const checkAvailability = useCallback(async () => {
    if (!garmentId || !startDate || !endDate) {
      setState({ data: null, loading: false, error: null, lastChecked: null });
      return;
    }

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await garmentService.checkAvailability(
        garmentId,
        startDate.toISOString().split("T")[0],
        endDate.toISOString().split("T")[0]
      );
      
      setState({
        data: response.data,
        loading: false,
        error: null,
        lastChecked: new Date(),
      });
    } catch (err) {
      setState({
        data: null,
        loading: false,
        error: err instanceof Error ? err.message : "Failed to check availability",
        lastChecked: new Date(),
      });
    }
  }, [garmentId, startDate, endDate]);

  useEffect(() => {
    if (!enabled) return;

    const timeoutId = setTimeout(() => {
      checkAvailability();
    }, debounceMs);

    return () => clearTimeout(timeoutId);
  }, [garmentId, startDate, endDate, enabled, debounceMs, checkAvailability]);

  const refetch = useCallback(() => {
    checkAvailability();
  }, [checkAvailability]);

  return {
    ...state,
    refetch,
    isAvailable: state.data?.available ?? false,
    conflicts: state.data?.conflicts ?? [],
    bufferEnd: state.data?.buffer_end ? new Date(state.data.buffer_end) : null,
  };
}

interface UseGarmentsOptions {
  tier?: string;
  status?: string;
  sourceType?: string;
  search?: string;
  page?: number;
  limit?: number;
  enabled?: boolean;
}

interface GarmentsResponse {
  items: any[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function useGarments(options: UseGarmentsOptions = {}) {
  const {
    tier,
    status,
    sourceType,
    search,
    page = 1,
    limit = 12,
    enabled = true,
  } = options;

  const [state, setState] = useState<{
    data: GarmentsResponse | null;
    loading: boolean;
    error: string | null;
  }>({
    data: null,
    loading: true,
    error: null,
  });

  const fetchGarments = useCallback(async () => {
    if (!enabled) return;

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await garmentService.list({
        skip: (page - 1) * limit,
        limit,
        tier: tier || undefined,
        status: status || undefined,
        source_type: sourceType || undefined,
        search: search || undefined,
      });
      
      const payload = response.data;
      const items = payload?.items ?? [];
      const total = payload?.total ?? items.length;
      const pageSize = payload?.page_size ?? limit;
      const totalPages = payload?.total_pages ?? Math.ceil(total / limit);

      setState({
        data: {
          items,
          total,
          page: payload?.page ?? page,
          pageSize,
          totalPages,
        },
        loading: false,
        error: null,
      });
    } catch (err) {
      setState({
        data: null,
        loading: false,
        error: err instanceof Error ? err.message : "Failed to load garments",
      });
    }
  }, [enabled, tier, status, sourceType, search, page, limit]);

  useEffect(() => {
    fetchGarments();
  }, [fetchGarments]);

  return {
    ...state,
    garments: state.data?.items ?? [],
    pagination: state.data ? {
      page: state.data.page,
      pageSize: state.data.pageSize,
      total: state.data.total,
      totalPages: state.data.totalPages,
    } : null,
    refetch: fetchGarments,
  };
}

interface UseThriftGarmentsOptions {
  page?: number;
  limit?: number;
  enabled?: boolean;
}

export function useThriftGarments(options: UseThriftGarmentsOptions = {}) {
  const { page = 1, limit = 12, enabled = true } = options;

  const [state, setState] = useState<{
    data: GarmentsResponse | null;
    loading: boolean;
    error: string | null;
  }>({
    data: null,
    loading: true,
    error: null,
  });

  const fetchThriftGarments = useCallback(async () => {
    if (!enabled) return;

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      // Use lifecycle_state filter for thrift sale items
      const response = await garmentService.list({
        skip: (page - 1) * limit,
        limit,
        lifecycle_state: "CONVERTED_TO_THRIFT_SALE",
      });
      
      const payload = response.data;
      const items = payload?.items ?? [];
      const total = payload?.total ?? items.length;
      const pageSize = payload?.page_size ?? limit;
      const totalPages = payload?.total_pages ?? Math.ceil(total / limit);

      setState({
        data: {
          items,
          total,
          page: payload?.page ?? page,
          pageSize,
          totalPages,
        },
        loading: false,
        error: null,
      });
    } catch (err) {
      setState({
        data: null,
        loading: false,
        error: err instanceof Error ? err.message : "Failed to load thrift items",
      });
    }
  }, [enabled, page, limit]);

  useEffect(() => {
    fetchThriftGarments();
  }, [fetchThriftGarments]);

  return {
    ...state,
    garments: state.data?.items ?? [],
    pagination: state.data ? {
      page: state.data.page,
      pageSize: state.data.pageSize,
      total: state.data.total,
      totalPages: state.data.totalPages,
    } : null,
    refetch: fetchThriftGarments,
  };
}

export function useGarmentDetail(garmentId: string | null) {
  const [state, setState] = useState<{
    data: any | null;
    loading: boolean;
    error: string | null;
  }>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!garmentId) {
      setState({ data: null, loading: false, error: null });
      return;
    }

    let cancelled = false;

    const fetchGarment = async () => {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      try {
        const response = await garmentService.get(garmentId);
        if (!cancelled) {
          setState({ data: response.data, loading: false, error: null });
        }
      } catch (err) {
        if (!cancelled) {
          setState({
            data: null,
            loading: false,
            error: err instanceof Error ? err.message : "Failed to load garment",
          });
        }
      }
    };

    fetchGarment();

    return () => {
      cancelled = true;
    };
  }, [garmentId]);

  return {
    ...state,
    refetch: () => {
      if (garmentId) {
        setState(prev => ({ ...prev, loading: true }));
        garmentService.get(garmentId).then(r => setState({ data: r.data, loading: false, error: null }));
      }
    },
  };
}