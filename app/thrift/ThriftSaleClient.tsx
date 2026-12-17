"use client";

import { useState } from "react";
import { GarmentGrid } from "@/components/garment/GarmentCard";
import { useThriftGarments } from "@/hooks/useGarments";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge, TierBadge } from "@/components/ui/Badge";
import { TagIcon, CurrencyDollarIcon, ArrowPathIcon } from "@heroicons/react/24/outline";

export function ThriftSaleClient() {
  const [selectedTier, setSelectedTier] = useState("");
  const [sortBy, setSortBy] = useState("price-low");
  const [page, setPage] = useState(1);

  const { garments, loading, pagination, refetch } = useThriftGarments({
    page,
    limit: 12,
  });

  // Filter by tier client-side since API doesn't support tier filter with lifecycle_state
  const filteredGarments = selectedTier 
    ? garments.filter(g => g.tier === selectedTier)
    : garments;

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const formatThriftPrice = (garment: any) => {
    if (garment.thrift_price) {
      return `$${garment.thrift_price.toFixed(2)}`;
    }
    if (garment.mrp && garment.thrift_percentage) {
      const price = garment.mrp * (garment.thrift_percentage / 100);
      return `$${price.toFixed(2)}`;
    }
    return `$${garment.rental_price_per_day.toFixed(2)}`;
  };

  const getOriginalPrice = (garment: any) => {
    if (garment.mrp) {
      return `$${garment.mrp.toFixed(2)}`;
    }
    // Estimate MRP from rental price (roughly 30x daily rate)
    return `$${(garment.rental_price_per_day * 30).toFixed(2)}`;
  };

  const getDiscount = (garment: any) => {
    if (garment.mrp && garment.thrift_price) {
      const discount = ((garment.mrp - garment.thrift_price) / garment.mrp) * 100;
      return `${Math.round(discount)}%`;
    }
    if (garment.thrift_percentage) {
      return `${100 - garment.thrift_percentage}% OFF`;
    }
    return "50% OFF";
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-rose-600 to-rose-700 text-white py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-white/20 rounded-xl">
                <TagIcon className="w-8 h-8" />
              </div>
              <div>
                <span className="text-sm font-medium opacity-80">THRIFT SALE</span>
                <h1 className="text-4xl lg:text-5xl font-bold mt-1">Designer Thrift Sale</h1>
              </div>
            </div>
            <p className="text-lg lg:text-xl opacity-90 max-w-2xl">
              Premium designer garments converted to thrift sale after reaching their maximum rental cycles.
              Shop luxury pieces at up to 50% off original retail prices.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 min-w-[160px]">
                <CurrencyDollarIcon className="w-6 h-6 mb-2" />
                <p className="text-2xl font-bold">50% OFF MRP</p>
                <p className="text-sm opacity-80">Average discount</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 min-w-[160px]">
                <ArrowPathIcon className="w-6 h-6 mb-2" />
                <p className="text-2xl font-bold">Max Rentals Reached</p>
                <p className="text-sm opacity-80">Quality assured</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 min-w-[160px]">
                <TagIcon className="w-6 h-6 mb-2" />
                <p className="text-2xl font-bold">Authentic</p>
                <p className="text-sm opacity-80">Designer verified</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters & Results */}
      <section className="py-8 lg:py-12 -mt-6 lg:-mt-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {filteredGarments.length} {filteredGarments.length === 1 ? "item" : "items"} found
              </h2>
              {pagination && pagination.total > 0 && (
                <p className="text-sm text-slate-500 mt-1">
                  Page {pagination.page} of {pagination.totalPages} • {pagination.total} total thrift items
                </p>
              )}
            </div>
          </div>

          {/* Filters */}
          <Card className="mb-6" variant="outlined" padding="md">
            <div className="flex flex-wrap items-center gap-4">
              {/* Tier Filter */}
              <div className="flex items-center gap-2" role="group" aria-label="Filter by tier">
                <span className="text-sm font-medium text-slate-700">Tier:</span>
                {["ALL", "CASUAL", "OCCASION", "LUXURY"].map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setSelectedTier(tier === "ALL" ? "" : tier)}
                    className={`
                      px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                      ${selectedTier === tier || (selectedTier === "" && tier === "ALL")
                        ? "bg-rose-600 text-white shadow-sm"
                        : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
                      }
                    `}
                    aria-pressed={selectedTier === tier || (selectedTier === "" && tier === "ALL")}
                  >
                    {tier === "ALL" ? "All Tiers" : <TierBadge tier={tier as any} size="sm" />}
                  </button>
                ))}
              </div>

              {/* Sort */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
              >
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="discount">Highest Discount</option>
                <option value="newest">Newest First</option>
              </select>
            </div>
          </Card>

          {/* Thrift Sale Notice */}
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl">
            <div className="flex items-start gap-3">
              <TagIcon className="w-6 h-6 text-rose-600 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-rose-800">Thrift Sale Items</h3>
                <p className="text-sm text-rose-700 mt-1">
                  These garments have reached their maximum rental cycles and are now available for purchase at thrift prices.
                  All items have been professionally cleaned and inspected. Sales are final.
                </p>
              </div>
            </div>
          </div>

          {/* Garment Grid */}
          <GarmentGrid
            garments={filteredGarments}
            variant="featured"
            loading={loading}
            emptyMessage="No thrift sale items available at the moment. Check back soon!"
          />

          {/* Pricing Display Override - We need to show thrift prices */}
          {/* The GarmentGrid uses GarmentCard which shows rental price. 
              For thrift page, we"ll need a custom variant or override. */}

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