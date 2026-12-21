"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { bookingService, garmentService } from "@/lib/services";
import type { Booking } from "@/lib/services";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import {
  ArrowPathIcon,
  ArrowRightIcon,
  BanknotesIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  MagnifyingGlassIcon,
  UserCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";

const STORAGE_KEY = "drs_account_email";

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function formatDate(value?: string | null, pattern = "MMM d, yyyy") {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  try {
    return format(date, pattern);
  } catch {
    return "—";
  }
}

function formatMoney(value?: number | null) {
  const amount = typeof value === "number" && Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);
}

function extractBookings(payload: any): Booking[] {
  if (Array.isArray(payload)) return payload as Booking[];
  if (payload && Array.isArray(payload.items)) return payload.items as Booking[];
  if (payload && Array.isArray(payload.data)) return extractBookings(payload.data);
  return [];
}

function statusMeta(status: Booking["status"]): {
  label: string;
  variant: "success" | "info" | "warning" | "danger" | "default";
} {
  switch (status) {
    case "ACTIVE":
      return { label: "Active", variant: "success" };
    case "CONFIRMED":
      return { label: "Confirmed", variant: "info" };
    case "PENDING":
      return { label: "Pending", variant: "warning" };
    case "COMPLETED":
      return { label: "Completed", variant: "default" };
    case "CANCELLED":
      return { label: "Cancelled", variant: "danger" };
    default:
      return { label: status || "Unknown", variant: "default" };
  }
}

export default function AccountPage() {
  const [email, setEmail] = useState("");
  const [searchedEmail, setSearchedEmail] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [garmentNames, setGarmentNames] = useState<Record<string, { name: string; sku?: string }>>({});

  const lookup = useCallback(async (rawEmail: string) => {
    const trimmed = rawEmail.trim();
    if (!isEmail(trimmed)) {
      setError("Please enter a valid email address.");
      return;
    }
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await bookingService.list({ customer_email: trimmed, limit: 100 });
      const items = extractBookings(res.data);
      const sorted = [...items].sort((a, b) => {
        const ta = new Date(a.start_date || a.created_at).getTime();
        const tb = new Date(b.start_date || b.created_at).getTime();
        if (Number.isNaN(ta) || Number.isNaN(tb)) return 0;
        return tb - ta;
      });
      setBookings(sorted);
      setSearchedEmail(trimmed);
      setHasSearched(true);
      // Bookings from the API only carry garment_id, so resolve garment names
      // separately for a friendlier account view.
      try {
        const garmentsRes = await garmentService.list({ limit: 100 });
        const payload: any = garmentsRes.data;
        const list: any[] = Array.isArray(payload) ? payload : payload?.items || [];
        const map: Record<string, { name: string; sku?: string }> = {};
        for (const g of list) {
          if (g?.id) map[g.id] = { name: g.name, sku: g.sku };
        }
        setGarmentNames(map);
      } catch {
        // Keep fallback labels if garments can't be loaded.
      }
      try {
        window.localStorage.setItem(STORAGE_KEY, trimmed);
      } catch {
        /* storage may be unavailable */
      }
    } catch (err: any) {
      const detail =
        err?.response?.data?.detail ?? err?.response?.data?.message ?? err?.message;
      setError(
        typeof detail === "string" && detail.trim()
          ? detail
          : "We couldn't load your bookings right now. Please try again in a moment."
      );
      setBookings([]);
      setSearchedEmail(trimmed);
      setHasSearched(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let saved = "";
    try {
      saved = window.localStorage.getItem(STORAGE_KEY) || "";
    } catch {
      saved = "";
    }
    if (saved && isEmail(saved)) {
      setEmail(saved);
      lookup(saved);
    }
  }, [lookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookup(email);
  };

  const stats = useMemo(() => {
    const upcoming = bookings.filter((b) =>
      ["PENDING", "CONFIRMED", "ACTIVE"].includes(b.status)
    ).length;
    const completed = bookings.filter((b) => b.status === "COMPLETED").length;
    const totalSpent = bookings
      .filter((b) => b.status !== "CANCELLED")
      .reduce((sum, b) => sum + (Number(b.total_amount) || 0), 0);
    return { total: bookings.length, upcoming, completed, totalSpent };
  }, [bookings]);

  const handleCancel = async (booking: Booking) => {
    const label =
      booking.garment?.name || garmentNames[booking.garment_id]?.name || "this garment";
    const ok = window.confirm(
      `Cancel your booking for ${label}? This cannot be undone.`
    );
    if (!ok) return;
    setCancelingId(booking.id);
    setError(null);
    setMessage(null);
    try {
      try {
        await bookingService.cancel(booking.id);
      } catch (err: any) {
        // The cancel endpoint can fail server-side while releasing its
        // distributed lock. Fall back to marking the booking cancelled
        // directly so the customer isn't stuck with an uncancellable booking.
        const status = err?.response?.status;
        if (status && status < 500) throw err;
        await bookingService.update(booking.id, { status: "CANCELLED" });
      }
      setBookings((prev) =>
        prev.map((b) => (b.id === booking.id ? { ...b, status: "CANCELLED" } : b))
      );
      setMessage(`Your booking for ${label} has been cancelled.`);
    } catch (err: any) {
      const detail =
        err?.response?.data?.detail ?? err?.response?.data?.message ?? err?.message;
      setError(
        typeof detail === "string" && detail.trim()
          ? detail
          : "We couldn't cancel this booking. Please contact support."
      );
    } finally {
      setCancelingId(null);
    }
  };

  const clearSavedEmail = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setEmail("");
    setSearchedEmail("");
    setBookings([]);
    setHasSearched(false);
    setError(null);
    setMessage(null);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="hero-3d py-16 lg:py-20 text-white" data-parallax>
        <div className="hero-spotlight" />
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="relative z-10 container mx-auto px-4">
          <div className="max-w-3xl">
            <div className="hero-badge inline-flex items-center gap-3 bg-white/10 backdrop-blur-md rounded-full px-5 py-2 mb-5">
              <UserCircleIcon className="w-5 h-5" />
              <span className="text-sm font-medium tracking-wide uppercase">My Account</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold tracking-tight mb-4">
              Your rentals, all in one place
            </h1>
            <p className="text-lg text-white/85 max-w-2xl">
              Enter the email you used at checkout to view your bookings, track upcoming
              rentals and manage reservations.
            </p>
          </div>
        </div>
      </section>

      <section className="py-8 lg:py-12 -mt-8 lg:-mt-10 relative z-10">
        <div className="container mx-auto px-4">
          {/* Lookup */}
          <Card className="mb-8" padding="lg">
            <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 md:items-end">
              <div className="flex-1">
                <Input
                  id="account-email"
                  label="Email address"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
              <div className="flex items-center gap-3">
                <Button type="submit" variant="primary" loading={loading} className="md:min-w-[170px]">
                  {!loading && <MagnifyingGlassIcon className="w-5 h-5" />}
                  {loading ? "Finding bookings..." : "Find My Bookings"}
                </Button>
                {hasSearched && (
                  <Button type="button" variant="ghost" onClick={clearSavedEmail}>
                    Clear
                  </Button>
                )}
              </div>
            </form>
            <p className="text-xs text-slate-500 mt-3">
              We remember this email on this device so your bookings load automatically next time.
            </p>
          </Card>

          {error && (
            <div
              className="mb-6 p-4 rounded-xl border-l-4 border-red-400 bg-red-50 text-red-800 text-sm"
              role="alert"
            >
              {error}
            </div>
          )}
          {message && (
            <div className="mb-6 p-4 rounded-xl border-l-4 border-emerald-400 bg-emerald-50 text-emerald-800 text-sm">
              {message}
            </div>
          )}

          {/* Stats */}
          {hasSearched && !error && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="card-3d rounded-2xl bg-white/90 border border-white/70 backdrop-blur-xl p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-500">Total Bookings</span>
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-600 flex items-center justify-center">
                    <CalendarIcon className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-slate-900">{stats.total}</p>
              </div>
              <div className="card-3d rounded-2xl bg-white/90 border border-white/70 backdrop-blur-xl p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-500">Upcoming &amp; Active</span>
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-100 to-green-100 text-emerald-600 flex items-center justify-center">
                    <ClockIcon className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-slate-900">{stats.upcoming}</p>
              </div>
              <div className="card-3d rounded-2xl bg-white/90 border border-white/70 backdrop-blur-xl p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-500">Completed</span>
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-100 to-blue-100 text-sky-600 flex items-center justify-center">
                    <CheckCircleIcon className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-slate-900">{stats.completed}</p>
              </div>
              <div className="card-3d rounded-2xl bg-white/90 border border-white/70 backdrop-blur-xl p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-500">Lifetime Rentals</span>
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 text-amber-600 flex items-center justify-center">
                    <BanknotesIcon className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-900">{formatMoney(stats.totalSpent)}</p>
              </div>
            </div>
          )}

          {/* Bookings list */}
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-36 rounded-2xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : !hasSearched ? (
            <Card padding="lg">
              <div className="text-center py-10 max-w-lg mx-auto">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-600 flex items-center justify-center mb-4">
                  <UserCircleIcon className="w-9 h-9" />
                </div>
                <h2 className="text-xl font-semibold text-slate-900 mb-2">
                  Find your bookings
                </h2>
                <p className="text-slate-500 mb-6">
                  Enter your email above to see rentals you&apos;ve booked with us, or head over
                  to the collection to find your next look.
                </p>
                <Link href="/garments">
                  <Button variant="outline">
                    Browse Garments
                    <ArrowRightIcon className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </Card>
          ) : bookings.length === 0 && !error ? (
            <Card padding="lg">
              <div className="text-center py-10 max-w-lg mx-auto">
                <CalendarIcon className="w-14 h-14 mx-auto text-slate-300 mb-4" />
                <h2 className="text-xl font-semibold text-slate-900 mb-2">
                  No bookings found for {searchedEmail}
                </h2>
                <p className="text-slate-500 mb-6">
                  Double-check the email address you used at checkout, or explore our
                  collection to book your first rental.
                </p>
                <Link href="/garments">
                  <Button variant="primary">
                    Start Renting
                    <ArrowRightIcon className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="text-xl font-semibold text-slate-900">
                  Bookings for <span className="text-violet-700">{searchedEmail}</span>
                </h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => lookup(searchedEmail || email)}
                  disabled={loading}
                >
                  <ArrowPathIcon className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                  Refresh
                </Button>
              </div>

              {bookings.map((booking) => {
                const meta = statusMeta(booking.status);
                const garmentName =
                  booking.garment?.name || garmentNames[booking.garment_id]?.name || "Rented Garment";
                const garmentSku =
                  booking.garment?.sku || garmentNames[booking.garment_id]?.sku || booking.garment_id?.slice(0, 8);
                const canCancel =
                  booking.status === "PENDING" || booking.status === "CONFIRMED";
                return (
                  <Card key={booking.id} padding="md">
                    <div className="flex flex-col lg:flex-row lg:items-center gap-5">
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-600 flex items-center justify-center flex-shrink-0">
                          <CalendarIcon className="w-7 h-7" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <h3 className="text-lg font-semibold text-slate-900 truncate">
                              {garmentName}
                            </h3>
                            <Badge variant={meta.variant} size="sm" dot>
                              {meta.label}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-500 mb-2">
                            {garmentSku ? `SKU: ${garmentSku}` : ""}
                            {booking.id ? ` · Booking #${booking.id.slice(0, 8)}` : ""}
                          </p>
                          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
                            <span className="inline-flex items-center gap-1.5">
                              <CalendarIcon className="w-4 h-4 text-slate-400" />
                              {formatDate(booking.start_date)} &rarr; {formatDate(booking.end_date)}
                            </span>
                            <span>
                              {booking.rental_days} day{booking.rental_days === 1 ? "" : "s"}
                            </span>
                            <span className="font-semibold text-slate-900">
                              {formatMoney(booking.total_amount)}
                            </span>
                          </div>
                          {booking.deposit_amount > 0 && (
                            <p className="text-xs text-slate-400 mt-1">
                              Includes {formatMoney(booking.deposit_amount)} refundable deposit
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 lg:flex-col lg:items-stretch lg:w-44 flex-shrink-0">
                        <Link href={`/garments/${booking.garment_id}`} className="flex-1">
                          <Button variant="outline" size="sm" className="w-full">
                            View Garment
                          </Button>
                        </Link>
                        {canCancel ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="flex-1 text-red-600 hover:bg-red-50"
                            loading={cancelingId === booking.id}
                            disabled={cancelingId === booking.id}
                            onClick={() => handleCancel(booking)}
                          >
                            {cancelingId !== booking.id && <XCircleIcon className="w-4 h-4" />}
                            Cancel Booking
                          </Button>
                        ) : booking.status === "COMPLETED" ? (
                          <Link href={`/garments/${booking.garment_id}`} className="flex-1">
                            <Button variant="primary" size="sm" className="w-full">
                              Rent Again
                            </Button>
                          </Link>
                        ) : null}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
