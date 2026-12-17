"use client";

import { HTMLAttributes, ReactNode, forwardRef, type CSSProperties } from "react";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "danger" | "info" | "primary" | "secondary";
  size?: "sm" | "md" | "lg";
  dot?: boolean;
  onRemove?: () => void;
  children?: ReactNode;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ children, variant = "default", size = "md", dot = false, onRemove, className = "", ...props }, ref) => {
    const variants = {
      default: "bg-slate-100 text-slate-700",
      success: "bg-green-100 text-green-700",
      warning: "bg-amber-100 text-amber-700",
      danger: "bg-red-100 text-red-700",
      info: "bg-blue-100 text-blue-700",
      primary: "bg-blue-100 text-blue-700",
      secondary: "bg-purple-100 text-purple-700",
    };

    const sizes = {
      sm: "px-2 py-0.5 text-xs",
      md: "px-2.5 py-1 text-xs",
      lg: "px-3 py-1 text-sm",
    };

    return (
      <span
        ref={ref}
        className={`
          inline-flex items-center gap-1 font-semibold rounded-full border border-white/40
          shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_6px_16px_-10px_rgba(15,23,42,0.35)]
          ${variants[variant]} ${sizes[size]} ${className}
        `}
        {...props}
      >
        {dot && <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />}
        {children}
        {onRemove && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onRemove();
            }}
            className="ml-0.5 inline-flex items-center justify-center rounded-full p-0.5 hover:bg-black/10 transition-colors"
            aria-label="Remove"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </span>
    );
  }
);

Badge.displayName = "Badge";

interface TierBadgeProps {
  tier: "CASUAL" | "OCCASION" | "LUXURY";
  size?: "sm" | "md" | "lg";
  className?: string;
  style?: CSSProperties;
}

export const TierBadge = ({ tier, size = "md", className = "", style }: TierBadgeProps) => {
  const variants = {
    CASUAL: "bg-slate-100 text-slate-700",
    OCCASION: "bg-indigo-100 text-indigo-700",
    LUXURY: "bg-rose-100 text-rose-700",
  };

  const labels = {
    CASUAL: "Casual",
    OCCASION: "Occasion",
    LUXURY: "Luxury",
  };

  return (
    <Badge variant="default" size={size} className={`${variants[tier]} ${className}`} style={style}>
      {labels[tier]}
    </Badge>
  );
};

interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md" | "lg";
}

export const StatusBadge = ({ status, size = "md" }: StatusBadgeProps) => {
  const variants: Record<string, string> = {
    AVAILABLE: "bg-green-100 text-green-700",
    AVAILABLE_IN_STORE: "bg-green-100 text-green-700",
    RENTED: "bg-blue-100 text-blue-700",
    OUT_FOR_RENTAL: "bg-blue-100 text-blue-700",
    MAINTENANCE: "bg-amber-100 text-amber-700",
    IN_DRY_CLEANING: "bg-indigo-100 text-indigo-700",
    RETURNED_QC_PENDING: "bg-amber-100 text-amber-700",
    PROCURED_IN_HOUSE: "bg-slate-100 text-slate-700",
    RESERVED_PENDING_PICKUP: "bg-slate-100 text-slate-700",
    LISTED_VIRTUAL: "bg-slate-100 text-slate-700",
    CONVERTED_TO_THRIFT_SALE: "bg-rose-100 text-rose-700",
    SOLD_ARCHIVED: "bg-slate-100 text-slate-500",
    RETIRED: "bg-slate-100 text-slate-500",
    DRY_CLEANING: "bg-indigo-100 text-indigo-700",
  };

  const labels: Record<string, string> = {
    AVAILABLE: "Available",
    AVAILABLE_IN_STORE: "In Store",
    RENTED: "Rented",
    OUT_FOR_RENTAL: "Out for Rental",
    MAINTENANCE: "Maintenance",
    IN_DRY_CLEANING: "Dry Cleaning",
    RETURNED_QC_PENDING: "QC Pending",
    PROCURED_IN_HOUSE: "Procured",
    RESERVED_PENDING_PICKUP: "Pending Pickup",
    LISTED_VIRTUAL: "Listed Virtual",
    CONVERTED_TO_THRIFT_SALE: "Thrift Sale",
    SOLD_ARCHIVED: "Sold",
    RETIRED: "Retired",
    DRY_CLEANING: "Dry Cleaning",
  };

  return (
    <Badge variant="default" size={size} className={variants[status] || "bg-slate-100 text-slate-700"}>
      {labels[status] || status.replace(/_/g, " ")}
    </Badge>
  );
};

interface SourceTypeBadgeProps {
  sourceType: "VIRTUAL_TEXTILE" | "CONSIGNMENT";
  size?: "sm" | "md" | "lg";
}

export const SourceTypeBadge = ({ sourceType, size = "md" }: SourceTypeBadgeProps) => {
  const variants = {
    VIRTUAL_TEXTILE: "bg-blue-100 text-blue-700",
    CONSIGNMENT: "bg-amber-100 text-amber-700",
  };

  const labels = {
    VIRTUAL_TEXTILE: "Virtual",
    CONSIGNMENT: "Consignment",
  };

  return (
    <Badge variant="default" size={size} className={variants[sourceType]}>
      {labels[sourceType]}
    </Badge>
  );
};