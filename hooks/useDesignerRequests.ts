"use client";

import { useState, useCallback, useEffect } from "react";
import { designerRequestService, type DesignerRequest, type DesignerRequestCreate } from "@/lib/services";

interface UseDesignerRequestsOptions {
  partnerId?: string;
  status?: string;
  page?: number;
  limit?: number;
}

interface DesignerRequestsResponse {
  items: DesignerRequest[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function useDesignerRequests(options: UseDesignerRequestsOptions = {}) {
  const [state, setState] = useState<{
    data: DesignerRequestsResponse | null;
    loading: boolean;
    error: string | null;
  }>({
    data: null,
    loading: true,
    error: null,
  });

  const fetchRequests = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      // The backend currently errors when filtering designer requests by status,
      // so fetch a single page and filter/paginate client-side instead.
      const response = await designerRequestService.list({
        partner_id: options.partnerId,
        skip: 0,
        limit: 1000,
      });

      // Handle both array response and paginated response
      const payload: any = response.data;
      let items: DesignerRequest[] = Array.isArray(payload) ? payload : payload?.items || [];
      if (options.partnerId) {
        items = items.filter((r) => r.partner_id === options.partnerId);
      }
      if (options.status) {
        items = items.filter((r) => r.status === options.status);
      }
      const page = options.page || 1;
      const pageSize = options.limit || 10;
      const total = items.length;
      const pagedItems = items.slice((page - 1) * pageSize, page * pageSize);

      setState({
        data: {
          items: pagedItems,
          total,
          page,
          pageSize,
          totalPages: Math.max(1, Math.ceil(total / pageSize)),
        },
        loading: false,
        error: null,
      });
    } catch (err) {
      setState({
        data: null,
        loading: false,
        error: err instanceof Error ? err.message : "Failed to load designer requests",
      });
    }
  }, [options.partnerId, options.status, options.page, options.limit]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const createRequest = useCallback(async (data: DesignerRequestCreate) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await designerRequestService.create(data);
      return { success: true, data: response.data };
    } catch (err) {
      const error = err instanceof Error ? err.message : "Failed to create designer request";
      setState(prev => ({ ...prev, error }));
      return { success: false, error };
    } finally {
      setState(prev => ({ ...prev, loading: false }));
    }
  }, []);

  const updateRequest = useCallback(async (id: string, data: Partial<DesignerRequestCreate>) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await designerRequestService.update(id, data);
      return { success: true, data: response.data };
    } catch (err) {
      const error = err instanceof Error ? err.message : "Failed to update designer request";
      setState(prev => ({ ...prev, error }));
      return { success: false, error };
    } finally {
      setState(prev => ({ ...prev, loading: false }));
    }
  }, []);

  return {
    ...state,
    requests: state.data?.items ?? [],
    pagination: state.data ? {
      page: state.data.page,
      pageSize: state.data.pageSize,
      total: state.data.total,
      totalPages: state.data.totalPages,
    } : null,
    refetch: fetchRequests,
    createRequest,
    updateRequest,
  };
}

export function useDesignerRequest(requestId: string | null) {
  const [state, setState] = useState<{
    data: DesignerRequest | null;
    loading: boolean;
    error: string | null;
  }>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!requestId) {
      setState({ data: null, loading: false, error: null });
      return;
    }

    let cancelled = false;

    const fetchRequest = async () => {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      try {
        const response = await designerRequestService.get(requestId);
        if (!cancelled) {
          setState({ data: response.data, loading: false, error: null });
        }
      } catch (err) {
        if (!cancelled) {
          setState({
            data: null,
            loading: false,
            error: err instanceof Error ? err.message : "Failed to load designer request",
          });
        }
      }
    };

    fetchRequest();

    return () => {
      cancelled = true;
    };
  }, [requestId]);

  return {
    ...state,
    refetch: () => {
      if (requestId) {
        setState(prev => ({ ...prev, loading: true }));
        designerRequestService.get(requestId).then(r => setState({ data: r.data, loading: false, error: null }));
      }
    },
  };
}