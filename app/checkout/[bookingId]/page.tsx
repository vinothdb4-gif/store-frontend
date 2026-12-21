"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { format, differenceInCalendarDays } from "date-fns";
import { 
  TruckIcon, 
  ShieldCheckIcon, 
  CreditCardIcon,
  LockClosedIcon,
  ArrowRightIcon,
  CheckIcon,
  XMarkIcon
} from "@heroicons/react/24/outline";
import { bookingService, garmentService } from "@/lib/services";
import { useBookings, useBooking } from "@/hooks/useBookings";
import { useDeliveryFee } from "@/hooks/useDeliveryFee";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Badge, StatusBadge } from "@/components/ui/Badge";

interface CheckoutPageProps {
  params: { bookingId: string };
}

export default function CheckoutPage({ params }: CheckoutPageProps) {
  const { bookingId } = params;
  const router = useRouter();
  const { data: booking, loading: bookingLoading, error: bookingError } = useBooking(bookingId);
  const { calculate, breakdown, loading: deliveryLoading } = useDeliveryFee();

  const [step, setStep] = useState<"details" | "payment" | "confirmation">("details");
  const [customerInfo, setCustomerInfo] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "US",
  });
  const [deliveryInfo, setDeliveryInfo] = useState({
    speed: "STANDARD",
    scheduledDate: "",
    instructions: "",
  });
  const [paymentInfo, setPaymentInfo] = useState({
    cardNumber: "",
    expiry: "",
    cvv: "",
    nameOnCard: "",
    saveCard: false,
  });
  const [billingSameAsDelivery, setBillingSameAsDelivery] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showDeliveryBreakdown, setShowDeliveryBreakdown] = useState(false);

  // Fetch garment details for pricing
  const [garment, setGarment] = useState<any>(null);

  useEffect(() => {
    if (booking?.garment_id) {
      garmentService.get(booking.garment_id).then(r => setGarment(r.data));
    }
  }, [booking?.garment_id]);

  // Prefill customer details from the booking so the customer only confirms them
  useEffect(() => {
    if (!booking) return;
    setCustomerInfo((prev) => ({
      ...prev,
      fullName: prev.fullName || booking.customer_name || "",
      email: prev.email || booking.customer_email || "",
      phone: prev.phone || booking.customer_phone || "",
    }));
  }, [booking]);

  // Calculate delivery fee when booking data is available
  useEffect(() => {
    if (booking && garment) {
      const rentalDays = differenceInCalendarDays(
        new Date(booking.end_date),
        new Date(booking.start_date)
      ) + 1;
      
      calculate({
        zone: "ZONE_B", // Would come from user address
        distanceKm: 10,
        orderValue: garment.rental_price_per_day * rentalDays,
        garmentTiers: [garment.tier],
        deliverySpeed: deliveryInfo.speed as any,
        isFirstOrder: false,
      });
    }
  }, [booking, garment, deliveryInfo.speed, calculate]);

  const rentalDays = booking && garment
    ? differenceInCalendarDays(new Date(booking.end_date), new Date(booking.start_date)) + 1
    : 0;

  const subtotal = booking && garment ? garment.rental_price_per_day * rentalDays : 0;
  const deposit = garment ? garment.deposit_amount : 0;
  const deliveryFee = breakdown?.total || 0;
  const total = subtotal + deliveryFee;
  const totalDueToday = total + deposit;

  const validateStep = (currentStep: string) => {
    const newErrors: Record<string, string> = {};
    
    if (currentStep === "details") {
      if (!customerInfo.fullName.trim()) newErrors.fullName = "Full name is required";
      if (!customerInfo.email.trim()) newErrors.email = "Email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerInfo.email)) newErrors.email = "Invalid email format";
      if (!customerInfo.phone.trim()) newErrors.phone = "Phone number is required";
      if (!customerInfo.address.trim()) newErrors.address = "Address is required";
      if (!customerInfo.city.trim()) newErrors.city = "City is required";
      if (!customerInfo.state.trim()) newErrors.state = "State is required";
      if (!customerInfo.zipCode.trim()) newErrors.zipCode = "ZIP code is required";
    }
    
    if (currentStep === "payment") {
      if (!paymentInfo.cardNumber.replace(/\s/g, "").match(/^\d{13,19}$/)) {
        newErrors.cardNumber = "Valid card number required";
      }
      if (!paymentInfo.expiry.match(/^(0[1-9]|1[0-2])\/\d{2}$/)) {
        newErrors.expiry = "Valid expiry (MM/YY) required";
      }
      if (!paymentInfo.cvv.match(/^\d{3,4}$/)) {
        newErrors.cvv = "Valid CVV required";
      }
      if (!paymentInfo.nameOnCard.trim()) {
        newErrors.nameOnCard = "Name on card required";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      if (step === "details") setStep("payment");
      else if (step === "payment") setStep("confirmation");
    }
  };

  const handleBack = () => {
    if (step === "payment") setStep("details");
    else if (step === "confirmation") setStep("payment");
  };

  const handleSubmit = async () => {
    if (!validateStep("payment")) return;
    
    setProcessing(true);
    setErrors({});

    try {
      // In real app, would process payment via Stripe/Payment provider
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update booking with customer info
      await bookingService.update(bookingId, {
        customer_name: customerInfo.fullName,
        customer_email: customerInfo.email,
        customer_phone: customerInfo.phone,
        status: "CONFIRMED",
        notes: `Delivery: ${deliveryInfo.speed}${deliveryInfo.scheduledDate ? ` on ${deliveryInfo.scheduledDate}` : ""}. ${deliveryInfo.instructions}`,
      });

      try {
        window.localStorage.setItem("drs_account_email", customerInfo.email.trim());
      } catch {
        /* storage may be unavailable */
      }

      setStep("confirmation");
    } catch (err) {
      setErrors({ submit: "Payment failed. Please try again." });
    } finally {
      setProcessing(false);
    }
  };

  const formatCurrency = (amount: number) => `$${amount.toFixed(2)}`;

  if (bookingLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="animate-pulse max-w-4xl mx-auto space-y-8">
          <div className="h-8 bg-slate-200 rounded w-1/3" />
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="h-64 bg-slate-200 rounded" />
              <div className="h-40 bg-slate-200 rounded" />
            </div>
            <div className="h-80 bg-slate-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (bookingError || !booking) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Booking not found</h2>
        <p className="text-slate-500 mb-6">The booking you"re looking for doesn"t exist or has been removed.</p>
        <Button variant="primary" onClick={() => router.push("/garments")}>
          Browse Garments
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Progress Indicator */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            {["details", "payment", "confirmation"].map((s, i) => (
              <div key={s} className="flex items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full text-sm font-medium transition-colors ${
                  step === s ? "bg-purple-600 text-white" :
                  ["details", "payment"].indexOf(step) > ["details", "payment"].indexOf(s) ? "bg-slate-200 text-slate-500" :
                  "bg-purple-600 text-white"
                }`}>
                  {i + 1}
                </div>
                {i < 2 && (
                  <div className={`w-20 h-1 mx-2 transition-colors ${
                    step === ["details", "payment", "confirmation"][i + 1] || 
                    ["details", "payment", "confirmation"].indexOf(step) > i
                      ? "bg-purple-600" : "bg-slate-200"
                  }`} />
                )}
                <span className={`text-sm font-medium ml-2 hidden sm:block ${
                  step === s ? "text-purple-600" : "text-slate-500"
                }`}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8 lg:py-12">
        <div className="max-w-4xl mx-auto">
          {/* Booking Summary Header */}
          <Card className="mb-6" variant="outlined" padding="md">
            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                {garment?.images?.[0] ? (
                  <img src={garment.images[0]} alt={garment.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">No Image</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <StatusBadge status={booking.status} size="sm" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 truncate">{garment?.name || "Loading..."}</h2>
                <p className="text-slate-500">SKU: {garment?.sku || booking.garment_id}</p>
                <p className="text-sm text-slate-500 mt-1">
                  {format(new Date(booking.start_date), "MMM d, yyyy")} - {format(new Date(booking.end_date), "MMM d, yyyy")}
                  • {rentalDays} day rental
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-slate-900">${totalDueToday.toFixed(2)}</p>
                <p className="text-sm text-slate-500">Total Due Today</p>
              </div>
            </div>
          </Card>

          {/* Step Content */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Form Steps */}
            <div className="lg:col-span-2 space-y-6">
              {/* Step 1: Customer Details */}
              <div className={step === "details" ? "block" : "hidden"}>
                <Card className="mb-6" variant="outlined" padding="lg">
                  <h3 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center text-sm font-medium">1</span>
                    Customer Details
                  </h3>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <Input
                      label="Full Name *"
                      value={customerInfo.fullName}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, fullName: e.target.value }))}
                      placeholder="John Doe"
                      error={errors.fullName}
                      required
                    />
                    <Input
                      label="Email *"
                      type="email"
                      value={customerInfo.email}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="john@example.com"
                      error={errors.email}
                      required
                    />
                    <Input
                      label="Phone *"
                      type="tel"
                      value={customerInfo.phone}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+1 (555) 123-4567"
                      error={errors.phone}
                      required
                    />
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Delivery Address *</label>
                    <Input
                      value={customerInfo.address}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, address: e.target.value }))}
                      placeholder="123 Main Street"
                      error={errors.address}
                      required
                    />
                  </div>

                  <div className="mt-4 grid md:grid-cols-3 gap-4">
                    <Input
                      label="City *"
                      value={customerInfo.city}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, city: e.target.value }))}
                      placeholder="New York"
                      error={errors.city}
                      required
                    />
                    <Input
                      label="State *"
                      value={customerInfo.state}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, state: e.target.value }))}
                      placeholder="NY"
                      error={errors.state}
                      required
                    />
                    <Input
                      label="ZIP Code *"
                      value={customerInfo.zipCode}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, zipCode: e.target.value }))}
                      placeholder="10001"
                      error={errors.zipCode}
                      required
                    />
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Delivery Instructions</label>
                    <textarea
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      rows={2}
                      value={deliveryInfo.instructions}
                      onChange={(e) => setDeliveryInfo(prev => ({ ...prev, instructions: e.target.value }))}
                      placeholder="Gate code, building name, preferred delivery time, etc."
                    />
                  </div>
                </Card>

                <div className="flex justify-end">
                  <Button size="lg" onClick={() => { if (validateStep("details")) setStep("payment"); }}>
                    Continue to Payment
                    <ArrowRightIcon className="w-5 h-5 ml-2" />
                  </Button>
                </div>
              </div>

              {/* Step 2: Payment */}
              <div className={step === "payment" ? "block" : "hidden"}>
                <Card className="mb-6" variant="outlined" padding="lg">
                  <h3 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center text-sm font-medium">2</span>
                    Payment Details
                  </h3>

                  <div className="space-y-4">
                    <div className="bg-slate-50 rounded-xl p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <LockClosedIcon className="w-6 h-6 text-green-600" />
                        <div>
                          <p className="font-medium text-slate-900">Secure Payment</p>
                          <p className="text-sm text-slate-500">Powered by Stripe - PCI DSS compliant</p>
                        </div>
                      </div>
                      
                      <Input
                        label="Card Number *"
                        value={paymentInfo.cardNumber}
                        onChange={(e) => setPaymentInfo(prev => ({ ...prev, cardNumber: e.target.value.replace(/\s/g, "").replace(/(\d{4})/g, "$1 ").trim() }))}
                        placeholder="4242 4242 4242 4242"
                        error={errors.cardNumber}
                        required
                      />
                      
                      <div className="grid md:grid-cols-3 gap-4">
                        <Input
                          label="Expiry (MM/YY) *"
                          value={paymentInfo.expiry}
                          onChange={(e) => {
                            let val = e.target.value.replace(/\D/g, "");
                            if (val.length >= 2) val = val.slice(0, 2) + "/" + val.slice(2, 4);
                            setPaymentInfo(prev => ({ ...prev, expiry: val }));
                          }}
                          placeholder="MM/YY"
                          error={errors.expiry}
                          required
                        />
                        <Input
                          label="CVV *"
                          type="text"
                          value={paymentInfo.cvv}
                          onChange={(e) => setPaymentInfo(prev => ({ ...prev, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) }))}
                          placeholder="123"
                          error={errors.cvv}
                          required
                        />
                        <Input
                          label="Name on Card *"
                          value={paymentInfo.nameOnCard}
                          onChange={(e) => setPaymentInfo(prev => ({ ...prev, nameOnCard: e.target.value }))}
                          placeholder="John Doe"
                          error={errors.nameOnCard}
                          required
                        />
                      </div>

                      <label className="flex items-center gap-2 mt-4">
                        <input
                          type="checkbox"
                          checked={paymentInfo.saveCard}
                          onChange={(e) => setPaymentInfo(prev => ({ ...prev, saveCard: e.target.checked }))}
                          className="w-4 h-4 text-purple-600 border-slate-300 rounded focus:ring-purple-500"
                        />
                        <span className="text-sm text-slate-600">Save card for future bookings</span>
                      </label>
                    </div>

                    {/* Billing Address */}
                    <div className="border-t border-slate-200 pt-4">
                      <label className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={billingSameAsDelivery}
                          onChange={(e) => setBillingSameAsDelivery(e.target.checked)}
                          className="w-4 h-4 text-purple-600 border-slate-300 rounded focus:ring-purple-500"
                        />
                        <span className="font-medium text-slate-900">Billing address same as delivery address</span>
                      </label>
                      
                      {!billingSameAsDelivery && (
                        <div className="mt-4 space-y-4">
                          <Input
                            label="Billing Address"
                            placeholder="Billing street address"
                          />
                          <div className="grid md:grid-cols-3 gap-4">
                            <Input label="City" placeholder="City" />
                            <Input label="State" placeholder="State" />
                            <Input label="ZIP Code" placeholder="ZIP" />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>

                <div className="flex justify-between">
                  <Button variant="outline" size="lg" onClick={() => setStep("details")}>
                    Back
                  </Button>
                  <Button size="lg" onClick={handleSubmit} loading={processing}>
                    {processing ? "Processing..." : "Complete Booking"}
                  </Button>
                </div>
              </div>

              {/* Step 3: Confirmation */}
              <div className={step === "confirmation" ? "block" : "hidden"}>
                <div className="text-center py-12">
                  <div className="w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckIcon className="w-10 h-10 text-green-600" />
                  </div>
                  <h2 className="text-3xl font-bold text-slate-900 mb-2">Booking Confirmed!</h2>
                  <p className="text-slate-600 mb-8 max-w-md mx-auto">
                    Your rental has been successfully booked. A confirmation email has been sent to {customerInfo.email}.
                  </p>
                  
                  <Card variant="outlined" padding="lg" className="max-w-md mx-auto mb-8">
                    <h3 className="font-semibold text-slate-900 mb-4">Booking Summary</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Booking ID</span>
                        <span className="font-medium">{bookingId.slice(0, 8)}...</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Garment</span>
                        <span className="font-medium truncate">{garment?.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Dates</span>
                        <span className="font-medium">{format(new Date(booking.start_date), "MMM d")} - {format(new Date(booking.end_date), "MMM d")}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Total Paid</span>
                        <span className="font-bold text-slate-900">${totalDueToday.toFixed(2)}</span>
                      </div>
                    </div>
                  </Card>

                  <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
                    <Button variant="primary" size="lg" onClick={() => router.push("/account")}>
                      View My Bookings
                    </Button>
                    <Button variant="outline" size="lg" onClick={() => router.push("/garments")}>
                      Continue Shopping
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24" variant="outlined" padding="lg">
                <h3 className="text-lg font-semibold text-slate-900 mb-6">Order Summary</h3>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Rental ({rentalDays} days × ${garment?.rental_price_per_day.toFixed(2) || "0.00"})</span>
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
                      {deliveryFee === 0 ? "FREE" : formatCurrency(deliveryFee)}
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
                    <span className="text-slate-600">Subtotal</span>
                    <span className="font-medium text-slate-900">${total.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Refundable Deposit</span>
                    <span className="font-medium text-slate-900">${deposit.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-lg font-bold text-slate-900 border-t border-slate-200 pt-3">
                    <span>Total Due Today</span>
                    <span>${totalDueToday.toFixed(2)}</span>
                  </div>

                  <div className="text-xs text-slate-500 text-center">
                    Deposit refunded after garment return & inspection
                  </div>
                </div>

                {/* Delivery Speed Selector */}
                <div className="border-t border-slate-200 pt-6">
                  <h4 className="font-medium text-slate-900 mb-3">Delivery Speed</h4>
                  <div className="space-y-2">
                    {["STANDARD", "EXPRESS", "SAME_DAY"].map((speed) => (
                      <label key={speed} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="deliverySpeed"
                          value={speed}
                          checked={deliveryInfo.speed === speed}
                          onChange={(e) => setDeliveryInfo(prev => ({ ...prev, speed: e.target.value }))}
                          className="w-4 h-4 text-purple-600 border-slate-300 focus:ring-purple-500"
                        />
                        <div className="flex-1">
                          <div className="font-medium capitalize">{speed.toLowerCase().replace("_", " ")}</div>
                          <div className="text-xs text-slate-500">
                            {speed === "STANDARD" && deliveryFee === 0 ? "Free (2-3 business days)" : 
                             speed === "STANDARD" ? "2-3 business days" :
                             speed === "EXPRESS" ? "Next business day" :
                             "Same day (select areas)"}
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}