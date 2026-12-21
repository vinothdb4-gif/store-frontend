"use client";

import { useMemo, useState } from "react";
import { GarmentGrid } from "@/components/garment/GarmentCard";
import { useThriftGarments } from "@/hooks/useGarments";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TierBadge } from "@/components/ui/Badge";
import { TagIcon, CurrencyDollarIcon, ArrowPathIcon } from "@heroicons/react/24/outline";

const PAGE_SIZE = 12;

function getThriftPrice(garment: any): number {
  if (typeof garment.thrift_price === "number") return garment.thrift_price;
  if (typeof garment.final_sale_price === "number") return garment.final_sale_price;
  if (garment.mrp && garment.thrift_percentage) {
    return garment.mrp * (garment.thrift_percentage / 100);
  }
  if (garment.mrp) return garment.mrp * 0.5;
  return Number(garment.rental_price_per_day) || 0;
}

function getOriginalPriceValue(garment: any): number {
  if (garment.mrp) return Number(garment.mrp);
  // Estimate MRP from rental price (roughly 30x daily rate)
  return (Number(garment.rental_price_per_day) || 0) * 30;
}

function getDiscountValue(garment: any): number {
  const price = getThriftPrice(garment);
  const original = getOriginalPriceValue(garment);
  if (original > 0 && price >= 0) {
    return ((original - price) / original) * 100;
  }
  if (garment.thrift_percentage) {
    return 100 - Number(garment.thrift_percentage);
  }
  return 50;
}

export function ThriftSaleClient() {
  const [selectedTier, setSelectedTier] = useState("");
  const [sortBy, setSortBy] = useState("price-low");
  const [page, setPage] = useState(1);

  // Fetch up to the API maximum so tier filtering, sorting and pagination
  // operate across the full thrift catalog rather than a single page.
  const { garments, loading } = useThriftGarments({
    page: 1,
    limit: 100,
  });

  const processedGarments = useMemo(() => {
    const filtered = selectedTier
      ? garments.filter((g) => g.tier === selectedTier)
      : garments;

    const sorted = [...filtered];
    switch (sortBy) {
      case "price-low":
        sorted.sort((a, b) => getThriftPrice(a) - getThriftPrice(b));
        break;
      case "price-high":
        sorted.sort((a, b) => getThriftPrice(b) - getThriftPrice(a));
        break;
      case "discount":
        sorted.sort((a, b) => getDiscountValue(b) - getDiscountValue(a));
        break;
      case "newest":
        sorted.sort((a, b) => {
          const ta = new Date(b.created_at || 0).getTime();
          const tb = new Date(a.created_at || 0).getTime();
          return (Number.isNaN(ta) ? 0 : ta) - (Number.isNaN(tb) ? 0 : tb);
        });
        break;
      default:
        break;
    }
    return sorted;
  }, [garments, selectedTier, sortBy]);

  const totalPages = Math.max(1, Math.ceil(processedGarments.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = processedGarments.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleTierChange = (tier: string) => {
    setSelectedTier(tier);
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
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
                {processedGarments.length} {processedGarments.length === 1 ? "item" : "items"} found
              </h2>
              {processedGarments.length > 0 && (
                <p className="text-sm text-slate-500 mt-1">
                  Page {currentPage} of {totalPages} &middot; {processedGarments.length} total thrift items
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
                    onClick={() => handleTierChange(tier === "ALL" ? "" : tier)}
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
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                aria-label="Sort thrift items"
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
            garments={pageItems}
            variant="featured"
            loading={loading}
            emptyMessage={
              selectedTier
                ? `No ${selectedTier.toLowerCase()} thrift sale items available right now.`
                : "No thrift sale items available at the moment. Check back soon!"
            }
          />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="flex items-center px-4 text-slate-600">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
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
