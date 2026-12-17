"use client";

import { useState, useCallback } from "react";
import {
  calculateDeliveryFee,
  DeliveryZone,
  DeliverySpeed,
  GarmentTier,
  type DeliveryFeeRequest,
  type DeliveryFeeBreakdown,
} from "@/services/deliveryFeeCalculator";

interface UseDeliveryFeeOptions {
  zone?: DeliveryZone | string;
  distanceKm?: number;
  orderValue?: number;
  garmentTiers?: string[];
  deliverySpeed?: DeliverySpeed | string;
  partnerId?: string;
  promoCode?: string;
  isFirstOrder?: boolean;
}

export function useDeliveryFee() {
  const [breakdown, setBreakdown] = useState<DeliveryFeeBreakdown | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculate = useCallback(async (options: UseDeliveryFeeOptions) => {
    setLoading(true);
    setError(null);

    try {
      // In a real app, this would call the backend API
      // For now, use the local calculator
      const request: DeliveryFeeRequest = {
        delivery_zone: (options.zone || DeliveryZone.ZONE_A) as DeliveryZone,
        distance_km: options.distanceKm || 0,
        partner_id: options.partnerId,
        order_value: options.orderValue || 0,
        garment_tiers: (options.garmentTiers || []) as GarmentTier[],
        item_count: options.garmentTiers?.length || 1,
        delivery_speed: (options.deliverySpeed || DeliverySpeed.STANDARD) as DeliverySpeed,
        promo_code: options.promoCode,
        is_first_order: options.isFirstOrder || false,
      };

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const result = calculateDeliveryFee(request);
      setBreakdown(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to calculate delivery fee");
      setBreakdown(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setBreakdown(null);
    setError(null);
  }, []);

  return {
    breakdown,
    loading,
    error,
    calculate,
    clear,
    fee: breakdown?.total || 0,
  };
}

// Hook for getting delivery zones
export function useDeliveryZones() {
  const [zones, setZones] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchZones = useCallback(async () => {
    setLoading(true);
    try {
      // In real app: const response = await fetch("/api/v1/delivery/zones");
      // For now, return mock data
      await new Promise(resolve => setTimeout(resolve, 200));
      setZones([
        { zone: "ZONE_A", name: "Local (0-5 km)", base_fee: "0", free_delivery_threshold: "100" },
        { zone: "ZONE_B", name: "Nearby (5-15 km)", base_fee: "25", free_delivery_threshold: "150" },
        { zone: "ZONE_C", name: "Extended (15-30 km)", base_fee: "50", free_delivery_threshold: "200" },
        { zone: "ZONE_D", name: "Far (30-50 km)", base_fee: "80", free_delivery_threshold: "300" },
        { zone: "ZONE_E", name: "Remote (50+ km)", base_fee: "120", free_delivery_threshold: null, is_active: false },
      ]);
    } catch {
      setZones([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return { zones, loading, fetchZones };
}