/**
 * Delivery Fee Calculator Service (Frontend)
 * Mirrors the backend delivery fee calculation logic
 */

export enum DeliveryZone {
  ZONE_A = "ZONE_A",
  ZONE_B = "ZONE_B",
  ZONE_C = "ZONE_C",
  ZONE_D = "ZONE_D",
  ZONE_E = "ZONE_E",
}

export enum DeliverySpeed {
  STANDARD = "STANDARD",
  EXPRESS = "EXPRESS",
  SAME_DAY = "SAME_DAY",
  SCHEDULED = "SCHEDULED",
}

export enum GarmentTier {
  CASUAL = "CASUAL",
  OCCASION = "OCCASION",
  LUXURY = "LUXURY",
}

export interface DeliveryFeeRequest {
  delivery_zone: DeliveryZone;
  distance_km: number;
  partner_id?: string;
  order_value: number;
  garment_tiers: GarmentTier[];
  item_count: number;
  delivery_speed: DeliverySpeed;
  scheduled_date?: string;
  promo_code?: string;
  is_first_order: boolean;
  customer_tier?: string;
}

export interface DeliveryFeeBreakdown {
  base_fee: number;
  distance_surcharge: number;
  tier_surcharges: Record<GarmentTier, number>;
  speed_surcharge: number;
  partner_discount: number;
  promotional_discount: number;
  subtotal: number;
  total: number;
  applied_rules: string[];
  applied_promo?: string;
  minimum_fee_applied: boolean;
  maximum_fee_applied: boolean;
}

// Default zone configurations
const DEFAULT_ZONES: Record<DeliveryZone, any> = {
  [DeliveryZone.ZONE_A]: {
    name: "Local (0-5 km)",
    max_distance_km: 5,
    base_fee: 0,
    free_delivery_threshold: 100,
    express_surcharge: 15,
    same_day_surcharge: 25,
  },
  [DeliveryZone.ZONE_B]: {
    name: "Nearby (5-15 km)",
    max_distance_km: 15,
    base_fee: 25,
    free_delivery_threshold: 150,
    express_surcharge: 20,
    same_day_surcharge: 35,
  },
  [DeliveryZone.ZONE_C]: {
    name: "Extended (15-30 km)",
    max_distance_km: 30,
    base_fee: 50,
    free_delivery_threshold: 200,
    express_surcharge: 30,
    same_day_surcharge: 50,
  },
  [DeliveryZone.ZONE_D]: {
    name: "Far (30-50 km)",
    max_distance_km: 50,
    base_fee: 80,
    free_delivery_threshold: 300,
    express_surcharge: 40,
    same_day_surcharge: 60,
  },
  [DeliveryZone.ZONE_E]: {
    name: "Remote (50+ km)",
    max_distance_km: 100,
    base_fee: 120,
    free_delivery_threshold: null,
    express_surcharge: 50,
    same_day_surcharge: 0,
    is_active: false,
  },
};

// Default tier surcharges
const DEFAULT_TIER_SURCHARGES: Record<GarmentTier, number> = {
  [GarmentTier.CASUAL]: 0,
  [GarmentTier.OCCASION]: 15,
  [GarmentTier.LUXURY]: 35,
};

// Default speed surcharges
const DEFAULT_SPEED_SURCHARGES: Record<DeliverySpeed, number> = {
  [DeliverySpeed.STANDARD]: 0,
  [DeliverySpeed.EXPRESS]: 20,
  [DeliverySpeed.SAME_DAY]: 40,
  [DeliverySpeed.SCHEDULED]: 10,
};

const MINIMUM_FEE = 0;
const MAXIMUM_FEE = 500;

export class DeliveryFeeCalculator {
  private zones: Record<DeliveryZone, any>;
  private tierSurcharges: Record<GarmentTier, number>;
  private speedSurcharges: Record<DeliverySpeed, number>;

  constructor() {
    this.zones = { ...DEFAULT_ZONES };
    this.tierSurcharges = { ...DEFAULT_TIER_SURCHARGES };
    this.speedSurcharges = { ...DEFAULT_SPEED_SURCHARGES };
  }

  determineZone(distanceKm: number): DeliveryZone {
    for (const zone of [DeliveryZone.ZONE_A, DeliveryZone.ZONE_B, DeliveryZone.ZONE_C, DeliveryZone.ZONE_D, DeliveryZone.ZONE_E]) {
      const config = this.zones[zone];
      if (config && config.is_active !== false && distanceKm <= config.max_distance_km) {
        return zone;
      }
    }
    return DeliveryZone.ZONE_E;
  }

  calculate(request: DeliveryFeeRequest): DeliveryFeeBreakdown {
    const breakdown: DeliveryFeeBreakdown = {
      base_fee: 0,
      distance_surcharge: 0,
      tier_surcharges: {} as Record<GarmentTier, number>,
      speed_surcharge: 0,
      partner_discount: 0,
      promotional_discount: 0,
      subtotal: 0,
      total: 0,
      applied_rules: [],
      minimum_fee_applied: false,
      maximum_fee_applied: false,
    };

    // Determine zone
    let zone = request.delivery_zone;
    if (zone === DeliveryZone.ZONE_A && request.distance_km > 0) {
      zone = this.determineZone(request.distance_km);
    }

    const zoneConfig = this.zones[zone];
    if (!zoneConfig || zoneConfig.is_active === false) {
      throw new Error(`Delivery not available for zone ${zone}`);
    }

    // 1. Base fee
    breakdown.base_fee = zoneConfig.base_fee;
    breakdown.applied_rules.push(`base_fee:${zone}`);

    // 2. Free delivery threshold
    if (zoneConfig.free_delivery_threshold && request.order_value >= zoneConfig.free_delivery_threshold) {
      breakdown.base_fee = 0;
      breakdown.applied_rules.push(`free_delivery_threshold:${zoneConfig.free_delivery_threshold}`);
    }

    // 3. Tier surcharges
    for (const tier of request.garment_tiers) {
      const surcharge = this.tierSurcharges[tier] || 0;
      if (surcharge > 0) {
        const count = request.garment_tiers.filter(t => t === tier).length;
        breakdown.tier_surcharges[tier] = surcharge * count;
        breakdown.applied_rules.push(`tier_surcharge:${tier}`);
      }
    }

    // 4. Speed surcharge
    const speedSurcharge = this.speedSurcharges[request.delivery_speed] || 0;
    if (speedSurcharge > 0) {
      breakdown.speed_surcharge = speedSurcharge;
      breakdown.applied_rules.push(`speed_surcharge:${request.delivery_speed}`);
    }

    // 5. Partner discount (10%)
    if (request.partner_id) {
      breakdown.partner_discount = Math.round(breakdown.subtotal * 0.1 * 100) / 100;
      breakdown.applied_rules.push("partner_discount:10%");
    }

    // 6. First order discount
    if (request.is_first_order) {
      breakdown.promotional_discount += Math.min(breakdown.subtotal, 50);
      breakdown.applied_rules.push("first_order_discount");
    }

    // Calculate subtotal
    breakdown.subtotal = 
      breakdown.base_fee + 
      breakdown.distance_surcharge + 
      Object.values(breakdown.tier_surcharges).reduce((a, b) => a + b, 0) + 
      breakdown.speed_surcharge - 
      breakdown.partner_discount - 
      breakdown.promotional_discount;

    breakdown.total = breakdown.subtotal;

    // Apply min/max
    if (breakdown.total < MINIMUM_FEE) {
      breakdown.minimum_fee_applied = true;
      breakdown.total = MINIMUM_FEE;
      breakdown.applied_rules.push(`minimum_fee:${MINIMUM_FEE}`);
    }

    if (breakdown.total > MAXIMUM_FEE) {
      breakdown.maximum_fee_applied = true;
      breakdown.total = MAXIMUM_FEE;
      breakdown.applied_rules.push(`maximum_fee:${MAXIMUM_FEE}`);
    }

    return breakdown;
  }

  estimateDeliveryDate(zone: DeliveryZone, speed: DeliverySpeed, fromDate: Date = new Date()): Date {
    const baseDays: Record<DeliveryZone, number> = {
      [DeliveryZone.ZONE_A]: 1,
      [DeliveryZone.ZONE_B]: 1,
      [DeliveryZone.ZONE_C]: 2,
      [DeliveryZone.ZONE_D]: 3,
      [DeliveryZone.ZONE_E]: 5,
    };

    const speedDays: Record<DeliverySpeed, number> = {
      [DeliverySpeed.STANDARD]: baseDays[zone] || 3,
      [DeliverySpeed.EXPRESS]: 1,
      [DeliverySpeed.SAME_DAY]: 0,
      [DeliverySpeed.SCHEDULED]: 0,
    };

    const days = speedDays[speed] || baseDays[zone] || 3;
    const result = new Date(fromDate);
    result.setDate(result.getDate() + days);
    return result;
  }
}

// Singleton instance
let calculatorInstance: DeliveryFeeCalculator | null = null;

export function getDeliveryCalculator(): DeliveryFeeCalculator {
  if (!calculatorInstance) {
    calculatorInstance = new DeliveryFeeCalculator();
  }
  return calculatorInstance;
}

export function calculateDeliveryFee(request: DeliveryFeeRequest): DeliveryFeeBreakdown {
  return getDeliveryCalculator().calculate(request);
}