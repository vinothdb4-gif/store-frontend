"use client";

import { useState } from "react";
import { TierFilter } from "@/components/garment/TierFilter";
import { GarmentGrid } from "@/components/garment/GarmentCard";
import { useGarments } from "@/hooks/useGarments";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge, TierBadge } from "@/components/ui/Badge";

const TIER_LABELS: Record<string, string> = {
  CASUAL: "Casual Wear",
  OCCASION: "Occasion Wear",
  LUXURY: "Luxury",
};

const TIER_DESCRIPTIONS: Record<string, string> = {
  CASUAL: "Everyday essentials and comfortable styles for daily wear",
  OCCASION: "Elegant pieces perfect for special events and celebrations",
  LUXURY: "Exquisite designer pieces for the most discerning occasions",
};

export function TierGarmentsClient({ tier }: { tier: "CASUAL" | "OCCASION" | "LUXURY" }) {
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedSourceType, setSelectedSourceType] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);

  const { garments, loading, pagination, refetch } = useGarments({
    tier,
    status: selectedStatus,
    sourceType: selectedSourceType,
    page,
    limit: 12,
  });

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-blue-600 to-blue-700 text-white py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <TierBadge tier={tier} size="lg" className="mb-4" style={{ backgroundColor: "rgba(255,255,255,0.2)" }} />
            <h1 className="text-4xl lg:text-5xl font-bold mb-4">
              {TIER_LABELS[tier]}
            </h1>
            <p className="text-lg lg:text-xl opacity-90">
              {TIER_DESCRIPTIONS[tier]}
            </p>
          </div>
        </div>
      </section>

      {/* Filters & Results */}
      <section className="py-8 lg:py-12 -mt-6 lg:-mt-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {garments.length} {garments.length === 1 ? "item" : "items"} found
              </h2>
              {pagination && pagination.total > 0 && (
                <p className="text-sm text-slate-500 mt-1">
                  Page {pagination.page} of {pagination.totalPages} • {pagination.total} total
                </p>
              )}
            </div>
          </div>

          {/* Filters */}
          <Card className="mb-6" variant="outlined" padding="md">
            <TierFilter
              selectedTier={tier as any}
              onTierChange={() => {}} // Tier is fixed by URL
              selectedStatus={selectedStatus}
              onStatusChange={setSelectedStatus}
              selectedSourceType={selectedSourceType}
              onSourceTypeChange={setSelectedSourceType}
              sortBy={sortBy as "newest" | "price-low" | "price-high" | "popular"}
              onSortChange={setSortBy}
            />
          </Card>

          {/* Garment Grid */}
          <GarmentGrid
            garments={garments}
            variant="default"
            loading={loading}
            emptyMessage={`No ${tier.toLowerCase()} garments available at the moment.`}
          />

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
              >
                Previous
              </Button>
              <span className="flex items-center px-4 text-slate-600">
                Page {page} of {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(page + 1)}
                disabled={page === pagination.totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}