"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { partnerService } from "@/lib/services";
import type { Partner } from "@/lib/types";

export default function PartnersPage() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPartners = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await partnerService.list({ is_active: true });
      setPartners(response.data);
    } catch (err) {
      setError("Failed to load partners");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartners();
  }, []);

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: "3rem" }}>
        <div className="empty-state">Loading partners...</div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: "2rem", paddingBottom: "3rem" }}>
      <div className="page-header">
        <h1 className="page-title">Our Partners</h1>
        <Link href="/partners/new" className="btn btn-primary">Add Partner</Link>
      </div>

      {error && (
        <div className="card" style={{ borderColor: "var(--error)", color: "var(--error)", marginBottom: "1.5rem" }}>
          {error}
        </div>
      )}

      {partners.length === 0 ? (
        <div className="card empty-state">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: "48px", height: "48px", margin: "0 auto 1rem", opacity: 0.5 }}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <p>No partners found. <Link href="/partners/new" style={{ color: "var(--primary)" }}>Add your first partner</Link>.</p>
        </div>
      ) : (
        <div className="grid grid-3">
          {partners.map((partner) => (
            <Link key={partner.id} href={`/partners/${partner.id}`} className="card" style={{ textDecoration: "none", color: "inherit", display: "block" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
                <h3 style={{ fontSize: "1.125rem", fontWeight: "600" }}>{partner.name}</h3>
                <span className="badge badge-available">Active</span>
              </div>
              <p style={{ color: "var(--text-muted)", marginBottom: "0.5rem" }}>{partner.email}</p>
              {partner.phone && <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginBottom: "0.5rem" }}>{partner.phone}</p>}
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem", color: "var(--text-muted)" }}>
                <span>Commission: {(partner.commission_rate * 100).toFixed(0)}%</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
