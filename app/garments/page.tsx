"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { garmentService } from "@/lib/services";
import type { Garment, PaginatedResponse } from "@/lib/types";

export default function GarmentsPage() {
  const [garments, setGarments] = useState<Garment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 12, total: 0, totalPages: 0 });
  const [filters, setFilters] = useState({ tier: "", status: "", search: "" });

  const fetchGarments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await garmentService.list({
        skip: (pagination.page - 1) * pagination.pageSize,
        limit: pagination.pageSize,
        tier: filters.tier || undefined,
        status: filters.status || undefined,
        search: filters.search || undefined,
      });
      setGarments(response.data.items);
      setPagination(prev => ({
        ...prev,
        total: response.data.total,
        totalPages: response.data.total_pages,
      }));
    } catch (err) {
      setError("Failed to load garments");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGarments();
  }, [pagination.page, filters.tier, filters.status, filters.search]);

  const tierBadges: Record<string, string> = {
    CASUAL: "badge-casual",
    OCCASION: "badge-occasion",
    LUXURY: "badge-luxury",
  };

  const statusBadges: Record<string, string> = {
    AVAILABLE: "badge-available",
    RENTED: "badge-rented",
    MAINTENANCE: "badge-maintenance",
    RETIRED: "badge-retired",
    DRY_CLEANING: "badge-dry-cleaning",
  };

  const sourceBadges: Record<string, string> = {
    VIRTUAL_TEXTILE: "badge-virtual",
    CONSIGNMENT: "badge-consignment",
  };

  if (loading && garments.length === 0) {
    return (
      <div className="container" style={{ paddingTop: "3rem" }}>
        <div className="empty-state">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p>Loading garments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: "2rem", paddingBottom: "3rem" }}>
      <div className="page-header">
        <h1 className="page-title">Browse Garments</h1>
        <Link href="/garments/new" className="btn btn-primary">Add Garment</Link>
      </div>

      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ flex: 1, minWidth: "200px" }}>
            <label className="label">Search</label>
            <input
              type="text"
              className="input"
              placeholder="Search by name, SKU, brand..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value, page: 1 }))}
            />
          </div>
          <div style={{ minWidth: "150px" }}>
            <label className="label">Tier</label>
            <select
              className="input"
              value={filters.tier}
              onChange={(e) => setFilters(prev => ({ ...prev, tier: e.target.value, page: 1 }))}
            >
              <option value="">All Tiers</option>
              <option value="CASUAL">Casual</option>
              <option value="OCCASION">Occasion</option>
              <option value="LUXURY">Luxury</option>
            </select>
          </div>
          <div style={{ minWidth: "150px" }}>
            <label className="label">Status</label>
            <select
              className="input"
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value, page: 1 }))}
            >
              <option value="">All Status</option>
              <option value="AVAILABLE">Available</option>
              <option value="RENTED">Rented</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="DRY_CLEANING">Dry Cleaning</option>
              <option value="RETIRED">Retired</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="card" style={{ borderColor: "var(--error)", color: "var(--error)", marginBottom: "1.5rem" }}>
          {error}
        </div>
      )}

      {garments.length === 0 ? (
        <div className="card empty-state">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: "48px", height: "48px", margin: "0 auto 1rem", opacity: 0.5 }}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p>No garments found. Try adjusting your filters or <Link href="/garments/new" style={{ color: "var(--primary)" }}>add a new garment</Link>.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-3" style={{ marginBottom: "1.5rem" }}>
            {garments.map((garment) => (
              <Link key={garment.id} href={`/garments/${garment.id}`} className="card" style={{ textDecoration: "none", color: "inherit", display: "block" }}>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.75rem" }}>
                  <span className={`badge ${tierBadges[garment.tier] || ""}`}>{garment.tier}</span>
                  <span className={`badge ${statusBadges[garment.status] || ""}`}>{garment.status.replace("_", " ")}</span>
                  <span className={`badge ${sourceBadges[garment.source_type] || ""}`}>{garment.source_type.replace("_", " ")}</span>
                </div>
                <h3 style={{ fontSize: "1.125rem", fontWeight: "600", marginBottom: "0.25rem" }}>{garment.name}</h3>
                <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>SKU: {garment.sku}</p>
                {garment.brand && (
                  <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>{garment.brand}</p>
                )}
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", fontSize: "0.875rem" }}>
                  <span style={{ fontWeight: "600", fontSize: "1rem" }}>${garment.rental_price_per_day.toFixed(2)}/day</span>
                  <span style={{ color: "var(--text-muted)" }}>Deposit: ${garment.deposit_amount.toFixed(2)}</span>
                </div>
                <div style={{ marginTop: "0.75rem", paddingTop: "0.75rem", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "var(--text-muted)" }}>
                  <span>Rented: {garment.rental_count}/{garment.max_rentals}</span>
                  <span>{garment.size ? `Size: ${garment.size}` : ""}</span>
                </div>
              </Link>
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "0.5rem" }}>
              <button
                className="btn btn-outline"
                disabled={pagination.page === 1}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
              >
                Previous
              </button>
              <span style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <button
                className="btn btn-outline"
                disabled={pagination.page === pagination.totalPages}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
