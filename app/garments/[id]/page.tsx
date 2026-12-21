"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { format, addDays, differenceInCalendarDays } from "date-fns";
import { 
  TagIcon, 
  TruckIcon, 
  ShieldCheckIcon, 
  ArrowPathIcon,
  HeartIcon,
  XMarkIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from "@heroicons/react/24/outline";
import Image from "next/image";
import { garmentService, bookingService } from "@/lib/services";
import { useAvailability } from "@/hooks/useGarments";
import { useCart } from "@/context/CartContext";
import { useBookings } from "@/hooks/useBookings";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge, TierBadge, StatusBadge, SourceTypeBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { Input } from "@/components/ui/Input";
import { useDeliveryFee } from "@/hooks/useDeliveryFee";

interface GarmentDetailPageProps {
  params: { id: string };
}

export default function GarmentDetailPage({ params }: GarmentDetailPageProps) {
  const { id } = params;
  const router = useRouter();
  const { addItem, isInCart } = useCart();
  const { createBooking, checkConflicts } = useBookings();
  const { calculate, breakdown, loading: deliveryLoading } = useDeliveryFee();

  const [garment, setGarment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [conflicts, setConflicts] = useState<any[]>([]);
  const [selectedSpeed, setSelectedSpeed] = useState("STANDARD");
  const [showDeliveryBreakdown, setShowDeliveryBreakdown] = useState(false);

  // Availability checking
  const { 
    data: availability, 
    loading: availabilityLoading, 
    isAvailable, 
    conflicts: availabilityConflicts,
    bufferEnd 
  } = useAvailability({
    garmentId: id,
    startDate,
    endDate,
    enabled: !!startDate && !!endDate,
  });

  // Sync conflicts from availability hook
  useEffect(() => {
    if (availabilityConflicts.length > 0) {
      setConflicts(availabilityConflicts);
    }
  }, [availabilityConflicts]);

  // Fetch garment details
  useEffect(() => {
    const fetchGarment = async () => {
      setLoading(true);
      try {
        const response = await garmentService.get(id);
        setGarment(response.data);
      } catch (err) {
        setError("Failed to load garment");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchGarment();
  }, [id]);

  // Calculate delivery fee when dates change
  useEffect(() => {
    if (garment && startDate && endDate) {
      calculate({
        zone: "ZONE_B", // Default zone, in real app would use user location
        distanceKm: 10,
        orderValue: garment.rental_price_per_day * (differenceInCalendarDays(endDate, startDate) + 1),
        garmentTiers: [garment.tier],
        deliverySpeed: selectedSpeed as any,
        isFirstOrder: false,
      });
    }
  }, [garment, startDate, endDate, selectedSpeed, calculate]);

  const rentalDays = startDate && endDate 
    ? differenceInCalendarDays(endDate, startDate) + 1 
    : 0;

  const subtotal = garment && rentalDays > 0 
    ? garment.rental_price_per_day * rentalDays 
    : 0;

  const deposit = garment ? garment.deposit_amount : 0;

  const deliveryFee = breakdown?.total || 0;

  const total = subtotal + deliveryFee;

  const isThrift = garment?.lifecycle_state === "CONVERTED_TO_THRIFT_SALE";
  // A garment that is currently rented or reserved can still be booked for
  // other dates; only states that take it out of circulation block bookings.
  // Date conflicts are handled by the availability check below.
  const rentalBlockedStatuses = ["MAINTENANCE", "RETIRED", "DRY_CLEANING"];
  const isAvailableForRental = !!garment && !rentalBlockedStatuses.includes(garment.status);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="animate-pulse space-y-8">
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="aspect-[4/3] bg-slate-200 rounded-xl" />
            <div className="space-y-4">
              <div className="h-8 bg-slate-200 rounded w-1/3" />
              <div className="h-4 bg-slate-200 rounded w-1/2" />
              <div className="h-32 bg-slate-200 rounded" />
              <div className="h-12 bg-slate-200 rounded w-1/3" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !garment) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <TagIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Garment not found</h2>
        <Link href="/garments" className="text-blue-600 hover:underline">
          Back to browsing
        </Link>
      </div>
    );
  }

  const handleDateSelect = (start: Date | null, end: Date | null) => {
    setStartDate(start);
    setEndDate(end);
    setBookingError(null);
    setConflicts([]);
  };

  const handleBookNow = async (e: React.MouseEvent) => {
    e.preventDefault();
    
    if (!startDate || !endDate) {
      setBookingError("Please select rental dates");
      return;
    }

    if (!customerName.trim() || !customerEmail.trim()) {
      setBookingError("Please fill in your name and email");
      return;
    }

    setBookingLoading(true);
    setBookingError(null);

    try {
      const result = await createBooking({
        garment_id: id,
        customer_email: customerEmail.trim(),
        customer_name: customerName.trim(),
        customer_phone: customerPhone || undefined,
        start_date: format(startDate, "yyyy-MM-dd"),
        end_date: format(endDate, "yyyy-MM-dd"),
        notes: notes || undefined,
      });

      if (result.success && result.data) {
        try {
          window.localStorage.setItem("drs_account_email", customerEmail.trim());
        } catch {
          /* storage may be unavailable */
        }
        setShowBookingModal(false);
        router.push(`/checkout/${result.data.id}`);
      } else {
        setBookingError(result.error || "Booking failed");
        if (result.conflicts) setConflicts(result.conflicts);
      }
    } catch (err) {
      setBookingError("An unexpected error occurred");
    } finally {
      setBookingLoading(false);
    }
  };

  const openBookingModal = (e: React.MouseEvent) => {
    e.preventDefault();
    setBookingError(null);
    if (!startDate || !endDate) {
      setBookingError("Please select rental dates");
      return;
    }
    if (availability && !availability.available) {
      setConflicts(availabilityConflicts || []);
      setBookingError("Selected dates are not available. Please choose different dates.");
      return;
    }
    setShowBookingModal(true);
  };

  const handleAddToCart = async () => {
    if (!startDate || !endDate) {
      setBookingError("Please select rental dates first");
      return;
    }

    const success = await addItem(garment, startDate, endDate);
    if (success) {
      setShowBookingModal(false);
      router.push("/cart");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Breadcrumb */}
      <nav className="bg-white border-b border-slate-100" aria-label="Breadcrumb">
        <div className="container mx-auto px-4 py-3">
          <ol className="flex items-center gap-2 text-sm">
            <li><Link href="/garments" className="text-slate-500 hover:text-slate-700">Garments</Link></li>
            <li className="text-slate-300">/</li>
            <li><Link href={`/garments/tier/${garment.tier.toLowerCase()}`} className="text-slate-500 hover:text-slate-700">
              {garment.tier}
            </Link></li>
            <li className="text-slate-300">/</li>
            <li className="text-slate-900 font-medium truncate max-w-[200px]">{garment.name}</li>
          </ol>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8 lg:py-12">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image Gallery */}
          <div className="lg:sticky lg:top-24">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 mb-4">
              {garment.images && garment.images.length > 0 ? (
                <Image
                  src={garment.images[0]}
                  alt={garment.name}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              ) : (
                <div className="flex items-center justify-center h-full bg-slate-100">
                  <TagIcon className="w-24 h-24 text-slate-300" />
                </div>
              )}
              
              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                <TierBadge tier={garment.tier} size="md" />
                <SourceTypeBadge sourceType={garment.source_type} size="md" />
                {isThrift && (
                  <Badge variant="danger" className="text-base px-3 py-1">
                    Thrift Sale - {garment.thrift_percentage ? `${100 - garment.thrift_percentage}% OFF` : "50% OFF"}
                  </Badge>
                )}
              </div>

              <div className="absolute top-4 right-4">
                <StatusBadge status={garment.status} size="md" />
              </div>

              {/* Thrift Price Badge */}
              {isThrift && garment.thrift_price && (
                <div className="absolute bottom-4 left-4 right-4 bg-rose-600 text-white p-3 rounded-lg">
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold">${garment.thrift_price.toFixed(2)}</span>
                    <span className="text-sm opacity-90">Thrift Sale Price</span>
                  </div>
                  {garment.mrp && (
                    <p className="text-xs opacity-80 mt-1 line-through">
                      Original MRP: ${garment.mrp.toFixed(2)}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Image Thumbnails */}
            {garment.images && garment.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {garment.images.map((img: string, idx: number) => (
                  <button
                    key={idx}
                    className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 border-slate-200 hover:border-blue-500 transition-colors"
                  >
                    <Image src={img} alt={`${garment.name} ${idx + 1}`} fill className="object-cover" sizes="80px" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="lg:sticky lg:top-24">
            <Card className="mb-6" variant="outlined" padding="lg">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <TierBadge tier={garment.tier} size="md" />
                    <SourceTypeBadge sourceType={garment.source_type} size="md" />
                    {isThrift && <Badge variant="danger">Thrift Sale</Badge>}
                  </div>
                  <h1 className="text-3xl font-bold text-slate-900 mb-2">{garment.name}</h1>
                  <p className="text-slate-500">SKU: {garment.sku}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 rounded-lg border border-slate-300 hover:bg-slate-50 transition-colors" aria-label="Add to favorites">
                    <HeartIcon className="w-5 h-5 text-slate-500" />
                  </button>
                </div>
              </div>

              {garment.description && (
                <p className="text-slate-600 mb-6 leading-relaxed">{garment.description}</p>
              )}

              {/* Specifications */}
              <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-slate-50 rounded-xl">
                {garment.brand && (
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Brand</p>
                    <p className="font-medium text-slate-900">{garment.brand}</p>
                  </div>
                )}
                {garment.size && (
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Size</p>
                    <p className="font-medium text-slate-900">{garment.size}</p>
                  </div>
                )}
                {garment.color && (
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Color</p>
                    <p className="font-medium text-slate-900">{garment.color}</p>
                  </div>
                )}
                {garment.material && (
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Material</p>
                    <p className="font-medium text-slate-900">{garment.material}</p>
                  </div>
                )}
              </div>

              {/* Rental Counter */}
              <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-slate-700">Rental History</span>
                  <span className="text-sm text-slate-500">
                    {garment.rental_count} / {garment.max_rentals} rentals used
                  </span>
                </div>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-600 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((garment.rental_count / garment.max_rentals) * 100, 100)}%` }}
                  />
                </div>
                {garment.rental_count >= garment.max_rentals && (
                  <p className="text-sm text-rose-600 mt-2">This garment has reached its maximum rental cycles.</p>
                )}
              </div>

              {/* Pricing & Booking */}
              <div className="space-y-4">
                {!isThrift ? (
                  <>
                    {/* Date Selection */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Select Rental Dates
                      </label>
                      <DateRangePicker
                        startDate={startDate}
                        endDate={endDate}
                        onChange={handleDateSelect}
                        minDate={new Date()}
                        placeholder={isAvailableForRental ? "Select rental dates" : "Garment unavailable"}
                        disabled={!isAvailableForRental}
                      />
                      
                      {availabilityLoading && (
                        <p className="text-sm text-blue-600 mt-2 flex items-center gap-1">
                          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                          </svg>
                          Checking availability...
                        </p>
                      )}

                      {conflicts.length > 0 && (
                        <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                          <p className="text-sm font-medium text-amber-800 mb-1">
                            <ExclamationTriangleIcon className="w-4 h-4 inline mr-1" /> Selected dates conflict with existing bookings
                          </p>
                          <ul className="text-sm text-amber-700 space-y-1">
                            {conflicts.slice(0, 3).map((c: any, i: number) => (
                              <li key={i}>
                                {format(new Date(c.start_date), "MMM d")} - {format(new Date(c.end_date), "MMM d")}
                                {c.buffer_end_date && ` (buffer until ${format(new Date(c.buffer_end_date), "MMM d")})`}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {!availabilityLoading && startDate && endDate && isAvailable && (
                        <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
                          <CheckCircleIcon className="w-5 h-5 text-green-600 flex-shrink-0" />
                          <p className="text-sm text-green-800">
                            Available! {rentalDays} day rental {bufferEnd && `(dry cleaning buffer until ${format(bufferEnd, "MMM d")})`}
                          </p>
                        </div>
                      )}

                      {bookingError && (
                        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm" role="alert">
                          {bookingError}
                        </div>
                      )}
                    </div>

                    {/* Price Breakdown */}
                    {rentalDays > 0 && (
                      <div className="border-t border-slate-200 pt-4 space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Rental ({rentalDays} days × ${garment.rental_price_per_day.toFixed(2)})</span>
                          <span className="font-medium text-slate-900">${subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Refundable Deposit</span>
                          <span className="font-medium text-slate-900">${deposit.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">
                            Delivery 
                            <button 
                              type="button"
                              onClick={() => setShowDeliveryBreakdown(!showDeliveryBreakdown)}
                              className="text-blue-600 hover:underline text-xs ml-1"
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

                        <div className="flex justify-between text-lg font-bold text-slate-900 border-t border-slate-200 pt-3">
                          <span>Total (excl. deposit)</span>
                          <span>${total.toFixed(2)}</span>
                        </div>

                        <div className="text-sm text-slate-500">
                          + Refundable deposit: ${deposit.toFixed(2)} = <strong>Total due today: ${(total + deposit).toFixed(2)}</strong>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4">
                      <Button
                        className="flex-1"
                        size="lg"
                        onClick={openBookingModal}
                        disabled={bookingLoading || !isAvailableForRental || rentalDays === 0 || !startDate || !endDate}
                        loading={bookingLoading}
                      >
                        {isThrift ? "Buy Now" : "Book Now"}
                      </Button>
                      <Button
                        variant="outline"
                        size="lg"
                        onClick={handleAddToCart}
                        disabled={!isAvailableForRental || rentalDays === 0 || !startDate || !endDate}
                      >
                        Add to Cart
                      </Button>
                    </div>
                  </>
                ) : (
                  // Thrift Sale Purchase
                  <div className="space-y-4">
                    <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
                      <div className="flex items-baseline gap-3 mb-2">
                        <span className="text-3xl font-bold text-rose-600">${garment.thrift_price?.toFixed(2) || "0.00"}</span>
                        <span className="text-sm text-slate-500 line-through">MRP: ${garment.mrp?.toFixed(2) || "0.00"}</span>
                      </div>
                      <p className="text-sm text-rose-700">Thrift sale - final sale, no returns</p>
                    </div>
                    <Button
                      className="w-full"
                      size="lg"
                      variant="danger"
                      onClick={() => router.push(`/checkout/thrift/${id}`)}
                    >
                      Purchase for ${garment.thrift_price?.toFixed(2) || "0.00"}
                    </Button>
                  </div>
                )}
              </div>

              {/* Trust Badges */}
              <div className="border-t border-slate-200 pt-6">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-3">
                    <ShieldCheckIcon className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                    <p className="text-xs font-medium text-slate-700">Quality Verified</p>
                    <p className="text-xs text-slate-500">Inspected & cleaned</p>
                  </div>
                  <div className="p-3">
                    <TruckIcon className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                    <p className="text-xs font-medium text-slate-700">Free Delivery</p>
                    <p className="text-xs text-slate-500">On orders $150+</p>
                  </div>
                  <div className="p-3">
                    <ArrowPathIcon className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                    <p className="text-xs font-medium text-slate-700">Easy Returns</p>
                    <p className="text-xs text-slate-500">Within 48 hours</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Delivery Speed Selector */}
            {rentalDays > 0 && !isThrift && (
              <Card variant="outlined" padding="md">
                <h4 className="font-medium text-slate-900 mb-3">Delivery Speed</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {["STANDARD", "EXPRESS", "SAME_DAY"].map((speed) => (
                    <button
                      key={speed}
                      type="button"
                      onClick={() => setSelectedSpeed(speed)}
                      className={`
                        p-3 rounded-lg border-2 text-sm font-medium transition-all
                        ${selectedSpeed === speed
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-slate-200 hover:border-slate-300 text-slate-700"
                        }
                      `}
                    >
                      <div className="font-semibold capitalize">{speed.toLowerCase().replace("_", " ")}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {speed === "STANDARD" && "2-3 business days"}
                        {speed === "EXPRESS" && "Next business day"}
                        {speed === "SAME_DAY" && "Same day (select areas)"}
                      </div>
                    </button>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      </main>

      {/* Booking Modal */}
      <Modal
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        title="Confirm Booking"
        size="lg"
      >
        <div className="space-y-6">
          <div className="bg-slate-50 rounded-xl p-4">
            <h4 className="font-semibold text-slate-900 mb-2">{garment.name}</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-500">Rental Period</p>
                <p className="font-medium">
                  {startDate ? format(startDate, "MMM d, yyyy") : "—"} - {endDate ? format(endDate, "MMM d, yyyy") : "—"}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Duration</p>
                <p className="font-medium">{rentalDays} days</p>
              </div>
              <div>
                <p className="text-slate-500">Subtotal</p>
                <p className="font-medium">${subtotal.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-slate-500">Delivery</p>
                <p className="font-medium">{deliveryFee === 0 ? "FREE" : `$${deliveryFee.toFixed(2)}`}</p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-500">Refundable Deposit</p>
                <p className="font-medium">${deposit.toFixed(2)}</p>
              </div>
              <div className="col-span-2 border-t border-slate-200 pt-2">
                <p className="text-slate-500">Total Due Today</p>
                <p className="text-xl font-bold text-slate-900">${(total + deposit).toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <Input
              label="Full Name *"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="John Doe"
              required
            />
            <Input
              label="Email *"
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="john@example.com"
              required
            />
            <Input
              label="Phone Number"
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="+1 (555) 123-4567"
            />
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Notes</label>
              <textarea
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Special instructions, delivery preferences, etc."
              />
            </div>
          </div>

          {bookingError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm" role="alert">
              {bookingError}
            </div>
          )}

          <div className="flex gap-3 justify-end pt-4 border-t border-slate-200">
            <Button variant="outline" onClick={() => setShowBookingModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleBookNow} loading={bookingLoading} className="flex-1">
              Confirm Booking
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}