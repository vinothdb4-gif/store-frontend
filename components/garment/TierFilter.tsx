"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Badge, TierBadge, type BadgeProps } from "@/components/ui/Badge";

interface TierFilterProps {
  selectedTier: "ALL" | "CASUAL" | "OCCASION" | "LUXURY";
  onTierChange: (tier: "ALL" | "CASUAL" | "OCCASION" | "LUXURY") => void;
  selectedStatus?: string;
  onStatusChange?: (status: string) => void;
  selectedSourceType?: string;
  onSourceTypeChange?: (sourceType: string) => void;
  sortBy?: "newest" | "price-low" | "price-high" | "popular";
  onSortChange?: (sort: string) => void;
  className?: string;
}

export function TierFilter({
  selectedTier,
  onTierChange,
  selectedStatus,
  onStatusChange,
  selectedSourceType,
  onSourceTypeChange,
  sortBy = "newest",
  onSortChange,
  className = "",
}: TierFilterProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const tierOptions = [
    { value: "ALL", label: "All Tiers" },
    { value: "CASUAL", label: "Casual" },
    { value: "OCCASION", label: "Occasion" },
    { value: "LUXURY", label: "Luxury" },
  ];

  const statusOptions = [
    { value: "", label: "All Status" },
    { value: "AVAILABLE", label: "Available" },
    { value: "RENTED", label: "Rented" },
    { value: "DRY_CLEANING", label: "Dry Cleaning" },
    { value: "MAINTENANCE", label: "Maintenance" },
    { value: "RETIRED", label: "Retired" },
  ];

  const sourceTypeOptions = [
    { value: "", label: "All Sources" },
    { value: "VIRTUAL_TEXTILE", label: "Virtual Textile" },
    { value: "CONSIGNMENT", label: "Consignment" },
  ];

  const sortOptions = [
    { value: "newest", label: "Newest First" },
    { value: "price-low", label: "Price: Low to High" },
    { value: "price-high", label: "Price: High to Low" },
    { value: "popular", label: "Most Popular" },
  ];

  const handleTierClick = useCallback((tier: "ALL" | "CASUAL" | "OCCASION" | "LUXURY") => {
    onTierChange(tier);
    setIsMobileOpen(false);
  }, [onTierChange]);

  return (
    <div className={`${className}`}>
      {/* Mobile Filter Button */}
      <button
        type="button"
        className="lg:hidden w-full mb-4 px-4 py-2.5 text-left bg-white border border-slate-300 rounded-lg shadow-sm flex items-center justify-between"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        aria-expanded={isMobileOpen}
      >
        <span className="font-medium text-slate-900">Filters</span>
        <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Desktop Filters / Mobile Filter Panel */}
      <div className={`lg:flex lg:items-center lg:justify-between lg:gap-4 ${isMobileOpen ? "block" : "hidden lg:flex"} lg:mb-6`}>
        <div className="flex flex-wrap items-center gap-3">
          {/* Tier Filter Buttons */}
          <div className="flex items-center gap-2" role="group" aria-label="Filter by tier">
            {tierOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleTierClick(option.value as "ALL" | "CASUAL" | "OCCASION" | "LUXURY")}
                className={`
                  px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                  ${selectedTier === option.value
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
                  }
                `}
                aria-pressed={selectedTier === option.value}
              >
                {option.value === "ALL" ? "All Tiers" : <TierBadge tier={option.value as any} size="sm" />}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          {onStatusChange && (
            <Select
              value={selectedStatus}
              onChange={(e) => onStatusChange(e.target.value)}
              options={statusOptions}
              placeholder="All Status"
              className="w-48"
            />
          )}

          {/* Source Type Filter */}
          {onSourceTypeChange && (
            <Select
              value={selectedSourceType}
              onChange={(e) => onSourceTypeChange(e.target.value)}
              options={sourceTypeOptions}
              placeholder="All Sources"
              className="w-48"
            />
          )}
        </div>

        {/* Sort */}
        {onSortChange && (
          <Select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            options={sortOptions}
            placeholder="Sort by"
            className="w-48 lg:w-auto"
          />
        )}
      </div>

      {/* Active Filters Display */}
      {(selectedTier !== "ALL" || selectedStatus || selectedSourceType) && (
        <div className="flex flex-wrap gap-2 mt-3 lg:mt-0">
          {selectedTier !== "ALL" && (
            <Badge 
              variant="primary" 
              className="gap-1"
              onRemove={() => onTierChange("ALL")}
            >
              <TierBadge tier={selectedTier} size="sm" />
            </Badge>
          )}
          {selectedStatus && (
            <Badge variant="secondary" onRemove={() => onStatusChange?.("")}>
              Status: {selectedStatus.replace(/_/g, " ")}
            </Badge>
          )}
          {selectedSourceType && (
            <Badge variant="default" onRemove={() => onSourceTypeChange?.("")}>
              {selectedSourceType.replace(/_/g, " ")}
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}

interface FilterBadgeProps extends BadgeProps {
  onRemove?: () => void;
}

function FilterBadge({ onRemove, children, ...props }: FilterBadgeProps) {
  return (
    <Badge {...props}>
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="ml-1 p-0.5 rounded hover:bg-black/10 transition-colors"
          aria-label="Remove filter"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </Badge>
  );
}