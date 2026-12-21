"use client";

import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { HeartIcon, TagIcon, TruckIcon } from "@heroicons/react/24/outline";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge, TierBadge, StatusBadge } from "@/components/ui/Badge";
import type { Garment } from "@/lib/types";

interface GarmentCardProps {
  garment: Garment;
  variant?: "default" | "compact" | "featured";
  showAvailability?: boolean;
  onQuickBook?: (garment: Garment) => void;
  className?: string;
}

export function GarmentCard({
  garment,
  variant = "default",
  showAvailability = true,
  onQuickBook,
  className = "",
}: GarmentCardProps) {
  const isBlocked = ["MAINTENANCE", "RETIRED", "DRY_CLEANING"].includes(garment.status);
  const isAvailable = !isBlocked;
  const isThrift = garment.lifecycle_state === "CONVERTED_TO_THRIFT_SALE";
  const thriftPrice = (() => {
    if (!isThrift) return null;
    if (typeof garment.thrift_price === "number") return garment.thrift_price;
    if (typeof garment.final_sale_price === "number") return garment.final_sale_price;
    if (garment.mrp && garment.thrift_percentage) return garment.mrp * (garment.thrift_percentage / 100);
    if (garment.mrp) return garment.mrp * 0.5;
    return garment.rental_price_per_day;
  })();
  const displayPrice = thriftPrice ?? garment.rental_price_per_day;
  const priceSuffix = isThrift ? null : "/day";

  const renderImage = () => {
    if (garment.images && garment.images.length > 0) {
      return (
        <Image
          src={garment.images[0]}
          alt={garment.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      );
    }
    return (
      <div className="flex items-center justify-center bg-slate-100">
        <TagIcon className="w-16 h-16 text-slate-300" />
      </div>
    );
  };

  if (variant === "compact") {
    return (
      <Link href={`/garments/${garment.id}`} className="group">
        <Card className="p-4 hover:shadow-md transition-shadow h-full" variant="outlined">
          <div className="flex gap-4">
            <div className="relative w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-slate-100">
              {renderImage()}
            </div>
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <TierBadge tier={garment.tier} size="sm" />
                  {isThrift && <Badge variant="danger" size="sm">Thrift Sale</Badge>}
                </div>
                <h3 className="font-medium text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                  {garment.name}
                </h3>
                <p className="text-sm text-slate-500 truncate">SKU: {garment.sku}</p>
              </div>
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
                <span className="font-semibold text-slate-900">
                  ${displayPrice.toFixed(2)}{priceSuffix}
                </span>
                {showAvailability && (
                  <StatusBadge status={garment.status} size="sm" />
                )}
              </div>
            </div>
          </div>
        </Card>
      </Link>
    );
  }

  if (variant === "featured") {
    return (
      <Link href={`/garments/${garment.id}`} className="group">
        <Card className="overflow-hidden h-full" variant="elevated" padding="none">
          <div className="relative aspect-[4/3] overflow-hidden">
            {renderImage()}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
              <TierBadge tier={garment.tier} size="sm" />
              {isThrift && <Badge variant="danger" size="sm">Thrift Sale</Badge>}
            </div>
            {showAvailability && (
              <div className="absolute top-3 right-3">
                <StatusBadge status={garment.status} size="sm" />
              </div>
            )}
          </div>
          <div className="p-5">
            <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors mb-1">
              {garment.name}
            </h3>
            <p className="text-sm text-slate-500 mb-3">SKU: {garment.sku}</p>
            
            <div className="flex flex-wrap gap-2 mb-4">
              {garment.brand && (
                <Badge variant="secondary" size="sm">{garment.brand}</Badge>
              )}
              {garment.size && (
                <Badge variant="default" size="sm">Size {garment.size}</Badge>
              )}
              {garment.color && (
                <Badge variant="default" size="sm">{garment.color}</Badge>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <div>
                <span className="text-2xl font-bold text-slate-900">
                  ${displayPrice.toFixed(2)}
                </span>
                {priceSuffix && <span className="text-sm text-slate-500 ml-1">{priceSuffix}</span>}
                {isThrift && garment.mrp && (
                  <span className="text-sm text-slate-400 line-through ml-2">${garment.mrp.toFixed(2)}</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {onQuickBook && isAvailable && (
                  <Button size="sm" onClick={(e) => { e.preventDefault(); onQuickBook(garment); }}>
                    Quick Book
                  </Button>
                )}
                {!isAvailable && (
                  <Button size="sm" variant="outline" disabled>
                    {isThrift ? "Thrift Sale" : "Unavailable"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Card>
      </Link>
    );
  }

  return (
    <Link href={`/garments/${garment.id}`} className="group">
      <Card className="h-full flex flex-col" variant="outlined" padding="none">
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-50">
          {renderImage()}
          <div className="absolute top-2 left-2 flex flex-col gap-1.5">
            <TierBadge tier={garment.tier} size="sm" />
            {isThrift && <Badge variant="danger" size="sm">Thrift Sale</Badge>}
          </div>
          {showAvailability && (
            <div className="absolute top-2 right-2">
              <StatusBadge status={garment.status} size="sm" />
            </div>
          )}
          {isBlocked && !isThrift && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="text-white font-medium px-3 py-1 rounded bg-red-600">
                Unavailable
              </span>
            </div>
          )}
        </div>
        
        <div className="p-4 flex-1 flex flex-col">
          <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors mb-1">
            {garment.name}
          </h3>
          <p className="text-sm text-slate-500 mb-3">SKU: {garment.sku}</p>
          
          <div className="flex flex-wrap gap-1.5 mb-4">
            {garment.brand && (
              <Badge variant="secondary" size="sm">{garment.brand}</Badge>
            )}
            {garment.size && (
              <Badge variant="default" size="sm">Size {garment.size}</Badge>
            )}
            {garment.color && (
              <Badge variant="default" size="sm">{garment.color}</Badge>
            )}
          </div>

          <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-100">
            <div>
              <span className="text-xl font-bold text-slate-900">
                ${displayPrice.toFixed(2)}
              </span>
              {priceSuffix && <span className="text-sm text-slate-500 ml-1">{priceSuffix}</span>}
              {isThrift && garment.mrp && (
                <span className="text-xs text-slate-400 line-through ml-2">${garment.mrp.toFixed(2)}</span>
              )}
            </div>
            {onQuickBook && isAvailable && (
              <Button size="sm" variant="primary" onClick={(e) => { e.preventDefault(); onQuickBook(garment); }}>
                Book Now
              </Button>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}

interface GarmentGridProps {
  garments: Garment[];
  variant?: "default" | "compact" | "featured";
  loading?: boolean;
  emptyMessage?: string;
  onQuickBook?: (garment: Garment) => void;
  className?: string;
}

export function GarmentGrid({
  garments,
  variant = "default",
  loading = false,
  emptyMessage = "No garments found matching your criteria.",
  onQuickBook,
  className = "",
}: GarmentGridProps) {
  if (loading) {
    return (
      <div className={className} role="status" aria-label="Loading garments">
        {[...Array(6)].map((_, i) => (
          <GarmentCardSkeleton key={i} variant={variant} />
        ))}
      </div>
    );
  }

  if (garments.length === 0) {
    return (
      <div className="text-center py-12">
        <TagIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <p className="text-slate-500">{emptyMessage}</p>
      </div>
    );
  }

  const gridCols = variant === "compact" 
    ? "grid-cols-1" 
    : variant === "featured" 
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" 
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

  return (
    <div className={`grid gap-6 ${gridCols} ${className}`}>
      {garments.map((garment) => (
        <GarmentCard
          key={garment.id}
          garment={garment}
          variant={variant}
          onQuickBook={onQuickBook}
        />
      ))}
    </div>
  );
}

function GarmentCardSkeleton({ variant = "default" }: { variant?: "default" | "compact" | "featured" }) {
  return (
    <Card className="animate-pulse" variant="outlined" padding="none">
      <div className="aspect-[4/3] bg-slate-200" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-slate-200 rounded w-3/4" />
        <div className="h-4 bg-slate-200 rounded w-1/2" />
        <div className="flex gap-2">
          <div className="h-6 bg-slate-200 rounded-full w-20" />
          <div className="h-6 bg-slate-200 rounded-full w-24" />
        </div>
        <div className="h-8 bg-slate-200 rounded w-1/3" />
      </div>
    </Card>
  );
}