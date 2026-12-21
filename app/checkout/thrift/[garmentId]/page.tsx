"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  CheckIcon,
  CreditCardIcon,
  LockClosedIcon,
  TagIcon,
  TruckIcon,
} from "@heroicons/react/24/outline";
import { garmentService } from "@/lib/services";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Badge, TierBadge } from "@/components/ui/Badge";

interface ThriftCheckoutPageProps {
  params: { garmentId: string };
}

export default function ThriftCheckoutPage({ params }: ThriftCheckoutPageProps) {
  const { garmentId } = params;
  const router = useRouter();

  const [garment, setGarment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [info, setInfo] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
  });
  const [card, setCard] = useState({ cardNumber: "", expiry: "", cvv: "", nameOnCard: "" });

  useEffect(() => {
    let active = true;
    setLoading(true);
    garmentService
      .get(garmentId)
      .then((res) => {
        if (active) setGarment(res.data);
      })
      .catch(() => {
        if (active) setError("This thrift item could not be found or is no longer available.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [garmentId]);

  useEffect(() => {
    try {
      const savedEmail = window.localStorage.getItem("drs_account_email") || "";
      if (savedEmail) {
        setInfo((prev) => (prev.email ? prev : { ...prev, email: savedEmail }));
      }
    } catch {
      /* storage may be unavailable */
    }
  }, []);

  const price = (() => {
    if (!garment) return 0;
    if (typeof garment.thrift_price === "number") return garment.thrift_price;
    if (typeof garment.final_sale_price === "number") return garment.final_sale_price;
    if (garment.mrp && garment.thrift_percentage) {
      return garment.mrp * (garment.thrift_percentage / 100);
    }
    if (garment.mrp) return garment.mrp * 0.5;
    return Number(garment.rental_price_per_day) || 0;
  })();

  const validate = () => {
    const next: Record<string, string> = {};
    if (!info.fullName.trim()) next.fullName = "Full name is required";
    if (!info.email.trim()) next.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email.trim())) next.email = "Invalid email format";
    if (!info.phone.trim()) next.phone = "Phone number is required";
    if (!info.address.trim()) next.address = "Address is required";
    if (!info.city.trim()) next.city = "City is required";
    if (!info.state.trim()) next.state = "State is required";
    if (!info.zipCode.trim()) next.zipCode = "ZIP code is required";
    if (!card.cardNumber.replace(/\s/g, "").match(/^\d{13,19}$/)) next.cardNumber = "Valid card number required";
    if (!card.expiry.match(/^(0[1-9]|1[0-2])\/\d{2}$/)) next.expiry = "Valid expiry (MM/YY) required";
    if (!card.cvv.match(/^\d{3,4}$/)) next.cvv = "Valid CVV required";
    if (!card.nameOnCard.trim()) next.nameOnCard = "Name on card required";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !garment) return;
    setSubmitting(true);
    setError(null);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      const ref = `THR-${garment.sku || garmentId.slice(0, 6)}-${format(new Date(), "yyMMdd")}`.toUpperCase();
      try {
        window.localStorage.setItem("drs_account_email", info.email.trim());
      } catch {
        /* storage may be unavailable */
      }
      setOrderRef(ref);
    } catch {
      setError("We couldn't complete your purchase. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto animate-pulse space-y-6">
          <div className="h-8 bg-slate-200 rounded w-1/3" />
          <div className="h-64 bg-slate-200 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!garment) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <TagIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Item not found</h1>
        <p className="text-slate-500 mb-6">{error || "This thrift item is unavailable."}</p>
        <Link href="/thrift">
          <Button variant="primary">Back to Thrift Sale</Button>
        </Link>
      </div>
    );
  }

  if (orderRef) {
    return (
      <div className="min-h-screen bg-slate-50">
        <main className="container mx-auto px-4 py-16">
          <div className="max-w-lg mx-auto text-center">
            <div className="w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
              <CheckIcon className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Order Confirmed!</h1>
            <p className="text-slate-600 mb-8">
              Thank you for purchasing {garment.name}. Your thrift sale order has been confirmed and a
              receipt has been sent to {info.email.trim()}.
            </p>
            <Card variant="outlined" padding="lg" className="text-left mb-8">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Order Reference</span>
                  <span className="font-semibold text-slate-900">{orderRef}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Item</span>
                  <span className="font-medium text-slate-900">{garment.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Shipping To</span>
                  <span className="font-medium text-slate-900">
                    {info.city}, {info.state} {info.zipCode}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3">
                  <span className="text-slate-500">Total Paid</span>
                  <span className="font-bold text-slate-900">${price.toFixed(2)}</span>
                </div>
              </div>
            </Card>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/thrift">
                <Button variant="primary" size="lg" className="w-full sm:w-auto">
                  Continue Shopping
                </Button>
              </Link>
              <Link href="/account">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  My Account
                </Button>
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="container mx-auto px-4 py-8 lg:py-12">
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">Thrift Sale Checkout</h1>
            <p className="text-slate-500 mt-1">
              Complete your purchase to own this piece. All thrift sale items are final sale.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card variant="outlined" padding="lg">
                <h2 className="text-lg font-semibold text-slate-900 mb-5">Contact &amp; Shipping Details</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    label="Full Name *"
                    value={info.fullName}
                    onChange={(e) => setInfo((prev) => ({ ...prev, fullName: e.target.value }))}
                    placeholder="John Doe"
                    error={errors.fullName}
                    required
                  />
                  <Input
                    label="Email *"
                    type="email"
                    value={info.email}
                    onChange={(e) => setInfo((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="john@example.com"
                    error={errors.email}
                    required
                  />
                  <Input
                    label="Phone *"
                    type="tel"
                    value={info.phone}
                    onChange={(e) => setInfo((prev) => ({ ...prev, phone: e.target.value }))}
                    placeholder="+1 (555) 123-4567"
                    error={errors.phone}
                    required
                  />
                  <div className="md:col-span-2">
                    <Input
                      label="Shipping Address *"
                      value={info.address}
                      onChange={(e) => setInfo((prev) => ({ ...prev, address: e.target.value }))}
                      placeholder="123 Main Street"
                      error={errors.address}
                      required
                    />
                  </div>
                  <Input
                    label="City *"
                    value={info.city}
                    onChange={(e) => setInfo((prev) => ({ ...prev, city: e.target.value }))}
                    placeholder="New York"
                    error={errors.city}
                    required
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="State *"
                      value={info.state}
                      onChange={(e) => setInfo((prev) => ({ ...prev, state: e.target.value }))}
                      placeholder="NY"
                      error={errors.state}
                      required
                    />
                    <Input
                      label="ZIP *"
                      value={info.zipCode}
                      onChange={(e) => setInfo((prev) => ({ ...prev, zipCode: e.target.value }))}
                      placeholder="10001"
                      error={errors.zipCode}
                      required
                    />
                  </div>
                </div>
              </Card>

              <Card variant="outlined" padding="lg">
                <h2 className="text-lg font-semibold text-slate-900 mb-5 flex items-center gap-2">
                  <CreditCardIcon className="w-5 h-5 text-slate-500" />
                  Payment Details
                </h2>
                <div className="flex items-center gap-2 mb-4 text-sm text-slate-500">
                  <LockClosedIcon className="w-4 h-4 text-green-600" />
                  Secure checkout &middot; This is a demo payment form
                </div>
                <div className="space-y-4">
                  <Input
                    label="Card Number *"
                    value={card.cardNumber}
                    onChange={(e) =>
                      setCard((prev) => ({
                        ...prev,
                        cardNumber: e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 19)
                          .replace(/(\d{4})(?=\d)/g, "$1 "),
                      }))
                    }
                    placeholder="4242 4242 4242 4242"
                    error={errors.cardNumber}
                    required
                  />
                  <div className="grid md:grid-cols-3 gap-4">
                    <Input
                      label="Expiry (MM/YY) *"
                      value={card.expiry}
                      onChange={(e) => {
                        let val = e.target.value.replace(/\D/g, "").slice(0, 4);
                        if (val.length >= 2) val = val.slice(0, 2) + "/" + val.slice(2);
                        setCard((prev) => ({ ...prev, expiry: val }));
                      }}
                      placeholder="MM/YY"
                      error={errors.expiry}
                      required
                    />
                    <Input
                      label="CVV *"
                      value={card.cvv}
                      onChange={(e) =>
                        setCard((prev) => ({ ...prev, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) }))
                      }
                      placeholder="123"
                      error={errors.cvv}
                      required
                    />
                    <Input
                      label="Name on Card *"
                      value={card.nameOnCard}
                      onChange={(e) => setCard((prev) => ({ ...prev, nameOnCard: e.target.value }))}
                      placeholder="John Doe"
                      error={errors.nameOnCard}
                      required
                    />
                  </div>
                </div>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <Card className="sticky top-24" variant="outlined" padding="lg">
                <h2 className="text-lg font-semibold text-slate-900 mb-5">Order Summary</h2>
                <div className="flex items-start gap-3 mb-4">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                    {garment.images?.[0] ? (
                      <img src={garment.images[0]} alt={garment.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">
                        <TagIcon className="w-8 h-8" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <TierBadge tier={garment.tier} size="sm" />
                      <Badge variant="danger" size="sm">Thrift Sale</Badge>
                    </div>
                    <p className="font-semibold text-slate-900 truncate">{garment.name}</p>
                    <p className="text-xs text-slate-500">SKU: {garment.sku}</p>
                  </div>
                </div>

                <div className="space-y-3 text-sm border-t border-slate-200 pt-4">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Thrift Price</span>
                    <span className="font-medium text-slate-900">${price.toFixed(2)}</span>
                  </div>
                  {garment.mrp && (
                    <div className="flex justify-between">
                      <span className="text-slate-600">Original MRP</span>
                      <span className="text-slate-400 line-through">${Number(garment.mrp).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-600 flex items-center gap-1">
                      <TruckIcon className="w-4 h-4" /> Shipping
                    </span>
                    <span className="font-medium text-green-700">FREE</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-slate-900 border-t border-slate-200 pt-3">
                    <span>Total</span>
                    <span>${price.toFixed(2)}</span>
                  </div>
                </div>

                <Button type="submit" size="lg" variant="danger" className="w-full mt-6" loading={submitting}>
                  {submitting ? "Processing..." : `Pay $${price.toFixed(2)}`}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full mt-3"
                  onClick={() => router.push("/thrift")}
                >
                  Back to Thrift Sale
                </Button>
                <p className="text-xs text-slate-500 text-center mt-4">
                  Final sale &middot; No returns or exchanges on thrift items
                </p>
              </Card>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
