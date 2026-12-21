"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format, differenceInCalendarDays } from "date-fns";
import { 
  MinusIcon, 
  PlusIcon, 
  ArrowLeftIcon,
  TagIcon,
  TruckIcon,
  ShieldCheckIcon,
  CalendarIcon
} from "@heroicons/react/24/outline";
import { useCart } from "@/context/CartContext";
import { garmentService, bookingService } from "@/lib/services";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge, TierBadge, StatusBadge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { useDeliveryFee } from "@/hooks/useDeliveryFee";

interface CartItemWithGarment {
  garment_id: string;
  garment_name: string;
  garment_sku: string;
  garment_image?: string;
  rental_price_per_day: number;
  deposit_amount: number;
  tier: string;
  start_date: string;
  end_date: string;
  rental_days: number;
  added_at: string;
  garment?: any;
}

export default function CartPage() {
  const router = useRouter();
  const { items, removeItem, updateDates, clearCart, getSubtotal, getEstimatedDelivery, getTotal, getTotalItems } = useCart();
  const { calculate, breakdown, loading: deliveryLoading } = useDeliveryFee();

  const [cartItems, setCartItems] = useState<CartItemWithGarment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDateModal, setShowDateModal] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [updatingItem, setUpdatingItem] = useState<string | null>(null);
  const [showDeliveryBreakdown, setShowDeliveryBreakdown] = useState(false);
  const [deliverySpeed, setDeliverySpeed] = useState("STANDARD");
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [checkoutInfo, setCheckoutInfo] = useState({ name: "", email: "", phone: "" });
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    try {
      const savedEmail = window.localStorage.getItem("drs_account_email") || "";
      if (savedEmail) {
        setCheckoutInfo((prev) => (prev.email ? prev : { ...prev, email: savedEmail }));
      }
    } catch {
      /* storage may be unavailable */
    }
  }, []);

  // Fetch garment details for cart items
  useEffect(() => {
    const fetchGarments = async () => {
      setLoading(true);
      try {
        const itemsWithGarments = await Promise.all(
          items.map(async (item) => {
            try {
              const response = await garmentService.get(item.garment_id);
              return { ...item, garment: response.data };
            } catch {
              return { ...item, garment: null };
            }
          })
        );
        setCartItems(itemsWithGarments);
      } catch (err) {
        console.error("Failed to load cart items:", err);
        setCartItems(items.map(item => ({ ...item, garment: null })));
      } finally {
        setLoading(false);
      }
    };

    fetchGarments();
  }, [items]);

  // Calculate delivery fee
  useEffect(() => {
    if (cartItems.length > 0) {
      const totalValue = cartItems.reduce((sum, item) => sum + item.rental_price_per_day * item.rental_days, 0);
      const tiers = Array.from(new Set(cartItems.map(item => item.tier))) as any[];
      
      calculate({
        zone: "ZONE_B",
        distanceKm: 10,
        orderValue: totalValue,
        garmentTiers: tiers,
        deliverySpeed: deliverySpeed as any,
        isFirstOrder: false,
      });
    }
  }, [cartItems, calculate, deliverySpeed]);

  const handleDateSelect = (start: Date | null, end: Date | null) => {
    setStartDate(start);
    setEndDate(end);
  };

  const handleDateSave = async () => {
    if (!showDateModal || !startDate || !endDate) return;
    
    setUpdatingItem(showDateModal);
    const rentalDays = differenceInCalendarDays(endDate, startDate) + 1;
    
    updateDates(showDateModal, startDate, endDate);
    setShowDateModal(null);
    setStartDate(null);
    setEndDate(null);
    setUpdatingItem(null);
  };

  const handleRemove = (garmentId: string) => {
    removeItem(garmentId);
  };

  const handleProceedToCheckout = () => {
    if (cartItems.length === 0) return;
    setCheckoutError(null);
    setShowCheckoutModal(true);
  };

  const handleConfirmCheckout = async () => {
    const name = checkoutInfo.name.trim();
    const email = checkoutInfo.email.trim();
    if (!name) {
      setCheckoutError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setCheckoutError("Please enter a valid email address.");
      return;
    }
    if (cartItems.length === 0) {
      setCheckoutError("Your cart is empty.");
      return;
    }

    setCheckoutLoading(true);
    setCheckoutError(null);
    const created: any[] = [];

    try {
      for (const item of cartItems) {
        const res = await bookingService.create({
          garment_id: item.garment_id,
          customer_name: name,
          customer_email: email,
          customer_phone: checkoutInfo.phone.trim() || undefined,
          start_date: format(new Date(item.start_date), "yyyy-MM-dd"),
          end_date: format(new Date(item.end_date), "yyyy-MM-dd"),
          notes: `Cart checkout (${deliverySpeed})`,
        });
        created.push(res.data);
      }

      try {
        window.localStorage.setItem("drs_account_email", email);
      } catch {
        /* storage may be unavailable */
      }
      clearCart();
      setShowCheckoutModal(false);
      router.push(`/checkout/${created[0].id}`);
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      const message =
        (typeof detail === "object" && detail?.message) ||
        (typeof detail === "string" ? detail : null) ||
        err?.message ||
        "Unable to create your booking. Please try again.";

      if (created.length > 0) {
        // Some bookings were created before the error; continue with them.
        try {
          window.localStorage.setItem("drs_account_email", email);
        } catch {
          /* storage may be unavailable */
        }
        clearCart();
        setShowCheckoutModal(false);
        router.push(`/checkout/${created[0].id}`);
      } else {
        setCheckoutError(message);
      }
    } finally {
      setCheckoutLoading(false);
    }
  };

  const subtotal = getSubtotal();
  const deliveryFee = breakdown?.total || 0;
  const total = getTotal();

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="animate-pulse space-y-6 max-w-4xl mx-auto">
          <div className="h-8 bg-slate-200 rounded w-1/3" />
          {[...Array(3)].map((_, i) => (
            <div key={i} className="grid lg:grid-cols-4 gap-4 p-4 bg-slate-200 rounded">
              <div className="aspect-square bg-slate-300 rounded lg:col-span-1" />
              <div className="lg:col-span-3 space-y-3">
                <div className="h-4 bg-slate-300 rounded w-1/3" />
                <div className="h-4 bg-slate-300 rounded w-1/2" />
                <div className="h-4 bg-slate-300 rounded w-1/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8 lg:py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/garments" className="flex items-center gap-2 text-slate-500 hover:text-slate-700 mb-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Continue Shopping
            </Link>
            <h1 className="text-3xl font-bold text-slate-900">Shopping Cart</h1>
            <p className="text-slate-500 mt-1">{cartItems.length} {cartItems.length === 1 ? "item" : "items"} in your cart</p>
          </div>
          {cartItems.length > 0 && (
            <Button variant="outline" onClick={() => { 
              if (confirm("Clear all items from cart?")) clearCart(); 
            }}>
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Clear Cart
            </Button>
          )}
        </div>

        {cartItems.length === 0 ? (
          /* Empty Cart */
          <Card className="text-center py-16" variant="outlined">
            <svg className="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Your cart is empty</h2>
            <p className="text-slate-500 mb-6 max-w-md mx-auto">
              Looks like you haven"t added any garments yet. Browse our collection and find something you love!
            </p>
            <Link href="/garments">
              <Button variant="primary" size="lg" className="mt-4">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Browse Garments
              </Button>
            </Link>
          </Card>
        ) : (
          <>
            {/* Cart Items */}
            <div className="space-y-4 mb-8">
              {cartItems.map((item) => (
                <CartItemCard
                  key={item.garment_id}
                  item={item}
                  onRemove={() => handleRemove(item.garment_id)}
                  onEditDates={() => {
                    if (item.start_date && item.end_date) {
                      setStartDate(new Date(item.start_date));
                      setEndDate(new Date(item.end_date));
                    }
                    setShowDateModal(item.garment_id);
                  }}
                  updating={updatingItem === item.garment_id}
                />
              ))}
            </div>

            {/* Order Summary */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card variant="outlined" padding="lg">
                  <h3 className="text-lg font-semibold text-slate-900 mb-6">Delivery Details</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Delivery Speed</label>
                      <div className="grid grid-cols-3 gap-3">
                        {["STANDARD", "EXPRESS", "SAME_DAY"].map((speed) => (
                          <label key={speed} className={`cursor-pointer p-3 rounded-lg border-2 text-center transition-all ${
                            speed === deliverySpeed 
                              ? "border-purple-500 bg-purple-50" 
                              : "border-slate-200 hover:border-slate-300"
                          }`}>
                            <input
                              type="radio"
                              name="deliverySpeed"
                              value={speed}
                              className="sr-only"
                              checked={speed === deliverySpeed}
                              onChange={() => setDeliverySpeed(speed)}
                            />
                            <div className="font-medium capitalize">{speed.toLowerCase().replace("_", " ")}</div>
                            <div className="text-xs text-slate-500 mt-1">
                              {speed === "STANDARD" ? "2-3 days" : speed === "EXPRESS" ? "Next day" : "Same day"}
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Scheduled Delivery Date (Optional)</label>
                      <input
                        type="date"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        min={new Date().toISOString().split("T")[0]}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Delivery Instructions</label>
                      <textarea
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        rows={2}
                        placeholder="Gate code, building name, preferred time, etc."
                      />
                    </div>
                  </div>
                </Card>
              </div>

              {/* Order Summary Sidebar */}
              <div className="lg:col-span-1">
                <Card className="sticky top-24" variant="outlined" padding="lg">
                  <h3 className="text-lg font-semibold text-slate-900 mb-6">Order Summary</h3>
                  
                  <div className="space-y-4 mb-6">
                    {cartItems.map((item) => (
                      <div key={item.garment_id} className="flex justify-between text-sm">
                        <span className="text-slate-600">
                          {item.garment_name} x {item.rental_days} days
                        </span>
                        <span className="font-medium text-slate-900">
                          ${(item.rental_price_per_day * item.rental_days).toFixed(2)}
                        </span>
                      </div>
                    ))}

                    <div className="flex justify-between text-sm border-t border-slate-200 pt-3">
                      <span className="text-slate-600">Subtotal</span>
                      <span className="font-medium text-slate-900">${subtotal.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">
                        Delivery 
                        <button 
                          type="button"
                          onClick={() => setShowDeliveryBreakdown(!showDeliveryBreakdown)}
                          className="text-purple-600 hover:underline text-xs ml-1"
                        >
                          {showDeliveryBreakdown ? "Hide" : "Details"}
                        </button>
                      </span>
                      <span className="font-medium text-slate-900">
                        {deliveryFee === 0 ? "FREE" : `$${deliveryFee.toFixed(2)}`}
                      </span>
                    </div>

                    {showDeliveryBreakdown && breakdown && (
                      <div className="ml-4 text-xs text-slate-500 space-y-1 border-l-2 border-slate-200 pl-3">
                        {breakdown.applied_rules.map((rule, i) => (
                          <div key={i} className="flex justify-between">
                            <span>{rule.replace(/_/g, " ")}</span>
                            <span className="font-medium">
                              {rule.includes("free") || rule.includes("discount") ? "-" : "+"}${" "}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex justify-between text-sm border-t border-slate-200 pt-3">
                      <span className="text-slate-600">Total (excl. deposits)</span>
                      <span className="font-medium text-slate-900">${(subtotal + deliveryFee).toFixed(2)}</span>
                    </div>

                    <div className="text-xs text-slate-500 text-center">
                      Deposits paid at checkout, refunded after return
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Button className="w-full" size="lg" onClick={handleProceedToCheckout}>
                      Proceed to Checkout
                      <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </Button>
                    <Button variant="outline" className="w-full" onClick={() => router.push("/garments")}>
                      Continue Shopping
                    </Button>
                  </div>

                  {/* Trust Badges */}
                  <div className="border-t border-slate-200 pt-6 mt-6">
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div className="p-3">
                        <svg className="w-6 h-6 text-purple-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-xs font-medium text-slate-700">Quality Verified</p>
                        <p className="text-xs text-slate-500">Inspected & cleaned</p>
                      </div>
                      <div className="p-3">
                        <svg className="w-6 h-6 text-purple-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-xs font-medium text-slate-700">Free Delivery</p>
                        <p className="text-xs text-slate-500">On orders $150+</p>
                      </div>
                      <div className="p-3">
                        <svg className="w-6 h-6 text-purple-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        <p className="text-xs font-medium text-slate-700">Flexible Dates</p>
                        <p className="text-xs text-slate-500">Change up to 48h before</p>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </>
        )}
      </div>

      <Modal
        isOpen={showCheckoutModal}
        onClose={() => {
          if (!checkoutLoading) setShowCheckoutModal(false);
        }}
        title="Checkout Details"
        size="lg"
      >
        <div className="space-y-5">
          <div className="bg-slate-50 rounded-xl p-4 space-y-2">
            {cartItems.map((item) => (
              <div key={item.garment_id} className="flex justify-between text-sm">
                <span className="text-slate-600">
                  {item.garment_name} ({format(new Date(item.start_date), "MMM d")} - {format(new Date(item.end_date), "MMM d")})
                </span>
                <span className="font-medium text-slate-900">
                  ${(item.rental_price_per_day * item.rental_days).toFixed(2)}
                </span>
              </div>
            ))}
            <div className="flex justify-between text-sm border-t border-slate-200 pt-2">
              <span className="text-slate-600">Delivery ({deliverySpeed.toLowerCase().replace("_", " ")})</span>
              <span className="font-medium text-slate-900">{deliveryFee === 0 ? "FREE" : `$${deliveryFee.toFixed(2)}`}</span>
            </div>
          </div>

          <div className="space-y-4">
            <Input
              label="Full Name *"
              value={checkoutInfo.name}
              onChange={(e) => setCheckoutInfo((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="John Doe"
              required
            />
            <Input
              label="Email *"
              type="email"
              value={checkoutInfo.email}
              onChange={(e) => setCheckoutInfo((prev) => ({ ...prev, email: e.target.value }))}
              placeholder="john@example.com"
              required
            />
            <Input
              label="Phone Number"
              type="tel"
              value={checkoutInfo.phone}
              onChange={(e) => setCheckoutInfo((prev) => ({ ...prev, phone: e.target.value }))}
              placeholder="+1 (555) 123-4567"
            />
          </div>

          {checkoutError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm" role="alert">
              {checkoutError}
            </div>
          )}

          <p className="text-xs text-slate-500">
            {cartItems.length > 1
              ? "A separate booking will be created for each garment in your cart. You will complete payment for the first booking and can review all bookings from your account."
              : "We'll reserve your garment and continue to secure checkout."}
          </p>

          <div className="flex gap-3 justify-end pt-4 border-t border-slate-200">
            <Button
              variant="outline"
              onClick={() => setShowCheckoutModal(false)}
              disabled={checkoutLoading}
            >
              Cancel
            </Button>
            <Button variant="primary" onClick={handleConfirmCheckout} loading={checkoutLoading}>
              Continue to Checkout
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showDateModal !== null}
        onClose={() => {
          setShowDateModal(null);
          setStartDate(null);
          setEndDate(null);
        }}
        title="Change Rental Dates"
        size="md"
      >
        <div className="space-y-5">
          <DateRangePicker
            startDate={startDate}
            endDate={endDate}
            onChange={handleDateSelect}
            minDate={new Date()}
            placeholder="Select new rental dates"
          />
          <div className="flex gap-3 justify-end pt-4 border-t border-slate-200">
            <Button
              variant="outline"
              onClick={() => {
                setShowDateModal(null);
                setStartDate(null);
                setEndDate(null);
              }}
            >
              Cancel
            </Button>
            <Button variant="primary" onClick={handleDateSave} disabled={!startDate || !endDate}>
              Save Dates
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function CartItemCard({ 
  item, 
  onRemove, 
  onEditDates, 
  updating 
}: { 
  item: any; 
  onRemove: () => void; 
  onEditDates: () => void;
  updating: boolean;
}) {
  // A rented/reserved garment is still bookable for other dates; only states
  // that take it out of circulation make items unavailable.
  const isAvailable =
    !!item.garment &&
    !["MAINTENANCE", "RETIRED", "DRY_CLEANING"].includes(item.garment?.status || "");
  const isThrift = item.garment?.lifecycle_state === "CONVERTED_TO_THRIFT_SALE";

  return (
    <Card className="p-4" variant="outlined" hover>
      <div className="flex gap-4">
        {/* Image */}
        <div className="relative w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-slate-100">
          {item.garment_image ? (
            <img src={item.garment_image} alt={item.garment_name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-300">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 22V12h6v10" />
              </svg>
            </div>
          )}
          {!isAvailable && !isThrift && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="text-white text-xs font-medium px-2 py-1 rounded bg-red-600">Unavailable</span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <Badge className={item.tier === "CASUAL" ? "bg-slate-100 text-slate-700" : item.tier === "OCCASION" ? "bg-indigo-100 text-indigo-700" : "bg-rose-100 text-rose-700"}>
                  {item.tier}
                </Badge>
              </div>
              <h3 className="font-semibold text-slate-900 truncate">{item.garment_name}</h3>
              <p className="text-sm text-slate-500">SKU: {item.garment_sku}</p>
            </div>
            <Badge className={
              ["MAINTENANCE", "RETIRED", "DRY_CLEANING"].includes(item.garment?.status || "")
                ? "bg-slate-100 text-slate-700"
                : "bg-green-100 text-green-700"
            }>
              {["MAINTENANCE", "RETIRED", "DRY_CLEANING"].includes(item.garment?.status || "")
                ? item.garment.status
                : "Available"}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-3 mb-3">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-100 text-slate-700">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              {item.rental_days} days
            </span>
            {item.start_date && item.end_date && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-100 text-slate-700">
                {format(new Date(item.start_date), "MMM d")} - {format(new Date(item.end_date), "MMM d")}
              </span>
            )}
            <button 
              className="px-3 py-1.5 text-sm font-medium text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition-colors"
              onClick={onEditDates}
              disabled={updating}
            >
              Change Dates
            </button>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <button 
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                onClick={onRemove}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-500">Per day</p>
              <p className="text-xl font-bold text-slate-900">${item.rental_price_per_day.toFixed(2)}</p>
              <p className="text-xs text-slate-500">+ Deposit: ${item.deposit_amount.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}