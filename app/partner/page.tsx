"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { format, differenceInHours } from "date-fns";
import { 
  CheckBadgeIcon, 
  CurrencyDollarIcon, 
  ClipboardDocumentListIcon,
  QrCodeIcon,
  TruckIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  DocumentTextIcon
} from "@heroicons/react/24/outline";
import { garmentService, partnerOpsService } from "@/lib/services";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge, StatusBadge, TierBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

interface StockConfirmation {
  request_id: string;
  garment_id: string;
  garment_sku: string;
  garment_name: string;
  requested_quantity: number;
  confirmed_quantity: number | null;
  status: string;
  confirmed_at: string | null;
  partner_notes: string | null;
  expires_at: string;
}

interface GarmentInventoryItem {
  id: string;
  sku: string;
  name: string;
  tier: "CASUAL" | "OCCASION" | "LUXURY";
  source_type: string;
  lifecycle_state: string;
  status: string;
  rental_price_per_day: number;
  deposit_amount: number;
  rental_count: number;
  max_rentals: number;
  mrp: number | null;
  thrift_price: number | null;
  active_booking: any;
  last_event: any;
  needs_stock_confirmation: boolean;
}

interface PayoutSummary {
  partner_id: string;
  partner_name: string;
  period_start: string;
  period_end: string;
  total_items_sold: number;
  total_revenue: string;
  platform_fee: string;
  partner_payout: string;
  pending_payout: string;
  items: any[];
}

function PartnerDashboardContent() {
  const searchParams = useSearchParams();
  const partnerId = searchParams.get("partner_id") || "";
  
  const [activeTab, setActiveTab] = useState<"stock" | "payout" | "inventory" | "qr">("stock");
  const [loading, setLoading] = useState(true);
  const [stockConfirmations, setStockConfirmations] = useState<StockConfirmation[]>([]);
  const [payoutSummary, setPayoutSummary] = useState<PayoutSummary | null>(null);
  const [inventory, setInventory] = useState<{virtual_textile: GarmentInventoryItem[], consignment: GarmentInventoryItem[], summary: any}>({virtual_textile: [], consignment: [], summary: {}});
  const [error, setError] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<StockConfirmation | null>(null);
  const [showRespondModal, setShowRespondModal] = useState(false);
  const [respondQuantity, setRespondQuantity] = useState(1);
  const [respondNotes, setRespondNotes] = useState("");
  const [payoutPeriod, setPayoutPeriod] = useState({start: "", end: ""});

  useEffect(() => {
    if (!partnerId) {
      setError("Partner ID required. Please log in.");
      setLoading(false);
      return;
    }
    fetchAllData();
  }, [partnerId]);

  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [stockRes, payoutRes, invRes] = await Promise.all([
        partnerOpsService.getPendingStockConfirmations(partnerId),
        partnerOpsService.getConsignmentPayoutSummary(partnerId),
        partnerOpsService.getPartnerGarmentInventory(partnerId),
      ]);
      setStockConfirmations(stockRes.data);
      setPayoutSummary(payoutRes.data);
      setInventory(invRes.data);
    } catch (err) {
      setError("Failed to load partner data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRespondConfirm = async () => {
    if (!selectedRequest) return;
    try {
      await partnerOpsService.respondToStockConfirmation(
        selectedRequest.request_id,
        partnerId,
        {
          confirmed_quantity: respondQuantity,
          notes: respondNotes || undefined,
        }
      );
      setShowRespondModal(false);
      fetchAllData();
    } catch (err) {
      alert("Failed to respond: " + (err instanceof Error ? err.message : "Unknown error"));
    }
  };

  const formatCurrency = (val: string) => "$" + parseFloat(val).toFixed(2);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PENDING": return <ClockIcon className="w-5 h-5 text-amber-600" />;
      case "CONFIRMED": return <CheckCircleIcon className="w-5 h-5 text-green-600" />;
      case "REJECTED": return <XCircleIcon className="w-5 h-5 text-red-600" />;
      case "EXPIRED": return <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />;
      default: return <ClockIcon className="w-5 h-5 text-slate-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING": return "bg-amber-100 text-amber-700";
      case "CONFIRMED": return "bg-green-100 text-green-700";
      case "REJECTED": return "bg-red-100 text-red-700";
      case "EXPIRED": return "bg-red-100 text-red-700";
      default: return "bg-slate-100 text-slate-700";
    }
  };

  const timeUntilExpiry = (expiresAt: string) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diff = expiry.getTime() - now.getTime();
    if (diff <= 0) return "Expired";
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6 max-w-6xl mx-auto">
          <div className="h-8 bg-slate-200 rounded w-1/3" />
          <div className="grid md:grid-cols-3 gap-6">
            <div className="h-24 bg-slate-200 rounded-xl" />
            <div className="h-24 bg-slate-200 rounded-xl" />
            <div className="h-24 bg-slate-200 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <ExclamationTriangleIcon className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Unable to Load Data</h2>
        <p className="text-slate-500 mb-6">{error}</p>
        <Button variant="primary" onClick={fetchAllData}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-purple-600 to-purple-700 text-white py-6 lg:py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold">Partner Dashboard</h1>
              <p className="text-purple-100 mt-1">Manage stock, payouts, and operations</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm">
                Partner: {partnerId.slice(0, 8)}...
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="container mx-auto px-4 -mt-6 lg:-mt-8 mb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Pending Confirmations</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">
                  {stockConfirmations.filter(c => c.status === "PENDING").length}
                </p>
              </div>
              <CheckBadgeIcon className="w-10 h-10 text-amber-500" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">This Month Payout</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">
                  {payoutSummary ? formatCurrency(payoutSummary.partner_payout) : "$0.00"}
                </p>
              </div>
              <CurrencyDollarIcon className="w-10 h-10 text-green-500" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Virtual Textile Items</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">
                  {inventory.virtual_textile?.length || 0}
                </p>
              </div>
              <CheckBadgeIcon className="w-10 h-10 text-blue-500" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Consignment Items</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">
                  {inventory.consignment?.length || 0}
                </p>
              </div>
              <ClipboardDocumentListIcon className="w-10 h-10 text-purple-500" />
            </div>
          </Card>
        </div>
      </div>

          {/* Tabs */}
          <Card className="mt-6" variant="outlined">
            <div className="border-b border-slate-200">
              <nav className="flex gap-4 -mb-px" aria-label="Partner dashboard tabs">
                {[
                  { id: "stock", label: "Stock Confirmations", icon: CheckBadgeIcon, count: stockConfirmations.filter(c => c.status === "PENDING").length },
                  { id: "payout", label: "Payout Summary", icon: CurrencyDollarIcon },
                  { id: "inventory", label: "Garment Inventory", icon: ClipboardDocumentListIcon, count: (inventory.virtual_textile?.length || 0) + (inventory.consignment?.length || 0) },
                  { id: "qr", label: "QR Scanner", icon: QrCodeIcon },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                      activeTab === tab.id
                        ? "border-purple-600 text-purple-600"
                        : "border-transparent text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    <tab.icon className="w-5 h-5" />
                    {tab.label}
                    {tab.count !== undefined && tab.count > 0 && (
                      <span className="px-2 py-0.5 text-xs font-medium bg-purple-100 text-purple-700 rounded-full">
                        {tab.count}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>

            <div className="p-6">
              {/* Stock Confirmations Tab */}
              {activeTab === "stock" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-slate-900">Pending Stock Confirmations</h2>
                    {stockConfirmations.filter(c => c.status === "PENDING").length > 0 && (
                      <span className="text-sm text-slate-500">
                        {stockConfirmations.filter(c => c.status === "PENDING").length} pending
                      </span>
                    )}
                  </div>
                  {stockConfirmations.length === 0 ? (
                    <div className="text-center py-12">
                      <CheckBadgeIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">No Stock Confirmations</h3>
                      <p className="text-slate-500">All caught up! No pending requests.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {stockConfirmations.map((conf) => (
                        <Card key={conf.request_id} className="p-4" variant="outlined" hover>
                          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="font-semibold text-slate-900">{conf.garment_name}</h3>
                                <TierBadge tier={conf.garment_name.includes("Luxury") ? "LUXURY" : conf.garment_name.includes("Occasion") ? "OCCASION" : "CASUAL"} size="sm" />
                                <Badge variant={conf.status === "PENDING" ? "warning" : conf.status === "CONFIRMED" ? "success" : "danger"} size="sm">
                                  {conf.status}
                                </Badge>
                                {conf.status === "PENDING" && (
                                  <span className="flex items-center gap-1 text-amber-600 text-sm">
                                    <ClockIcon className="w-4 h-4" />
                                    {timeUntilExpiry(conf.expires_at)} remaining
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-slate-500">SKU: {conf.garment_sku} • Requested: {conf.requested_quantity} unit(s)</p>
                              {conf.partner_notes && (
                                <p className="text-sm text-slate-500 mt-1 italic">"{conf.partner_notes}"</p>
                              )}
                            </div>
                            <div className="flex items-center gap-3 lg:ml-6">
                              {conf.status === "PENDING" && (
                                <Button variant="primary" size="sm" onClick={() => {
                                  setSelectedRequest(conf);
                                  setRespondQuantity(conf.requested_quantity);
                                  setRespondNotes("");
                                  setShowRespondModal(true);
                                }}>
                                  <CheckBadgeIcon className="w-4 h-4 mr-1" />
                                  Confirm Stock
                                </Button>
                              )}
                              <div className="text-right text-sm text-slate-500">
                                <p>Expires: {format(new Date(conf.expires_at), "MMM d, h:mm a")}</p>
                                {conf.confirmed_at && (
                                  <p className="text-green-600">Confirmed: {format(new Date(conf.confirmed_at), "MMM d, h:mm a")}</p>
                                )}
                              </div>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Payout Summary Tab */}
              {activeTab === "payout" && payoutSummary && (
                <div className="space-y-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-lg font-semibold text-slate-900">Consignment Payout Summary</h2>
                      <p className="text-slate-500">
                        {format(new Date(payoutSummary.period_start), "MMM d, yyyy")} - {format(new Date(payoutSummary.period_end), "MMM d, yyyy")}
                      </p>
                    </div>
                    <div className="flex gap-4">
                      <select
                        value={payoutPeriod.start}
                        onChange={(e) => setPayoutPeriod(p => ({ ...p, start: e.target.value }))}
                        className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="">Custom Period</option>
                        <option value="7">Last 7 Days</option>
                        <option value="30">Last 30 Days</option>
                        <option value="90">Last 90 Days</option>
                      </select>
                      <Button variant="outline" onClick={fetchAllData}>Refresh</Button>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-4 gap-4 mb-6">
                    <Card className="p-4 bg-green-50 border-green-200">
                      <p className="text-sm text-green-700">Partner Payout</p>
                      <p className="text-2xl font-bold text-green-900">{formatCurrency(payoutSummary.partner_payout)}</p>
                    </Card>
                    <Card className="p-4 bg-blue-50 border-blue-200">
                      <p className="text-sm text-blue-700">Platform Fee</p>
                      <p className="text-2xl font-bold text-blue-900">{formatCurrency(payoutSummary.platform_fee)}</p>
                    </Card>
                    <Card className="p-4 bg-slate-50">
                      <p className="text-sm text-slate-700">Total Revenue</p>
                      <p className="text-2xl font-bold text-slate-900">{formatCurrency(payoutSummary.total_revenue)}</p>
                    </Card>
                    <Card className="p-4 bg-amber-50 border-amber-200">
                      <p className="text-sm text-amber-700">Pending Payout</p>
                      <p className="text-2xl font-bold text-amber-900">{formatCurrency(payoutSummary.pending_payout)}</p>
                    </Card>
                  </div>

                  <Card variant="outlined">
                    <h3 className="font-semibold text-slate-900 mb-4">Transaction Details</h3>
                    {payoutSummary.items.length === 0 ? (
                      <div className="text-center py-8 text-slate-500">No transactions in this period</div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="text-left text-sm text-slate-500 border-b border-slate-200">
                              <th className="pb-3 font-medium">Date</th>
                              <th className="pb-3 font-medium">Type</th>
                              <th className="pb-3 font-medium">Garment</th>
                              <th className="pb-3 font-medium text-right">Amount</th>
                              <th className="pb-3 font-medium text-right">Partner Share</th>
                              <th className="pb-3 font-medium text-right">Platform Fee</th>
                            </tr>
                          </thead>
                          <tbody>
                            {payoutSummary.items.map((item, i) => (
                              <tr key={i} className="border-b border-slate-100">
                                <td className="py-3 text-sm text-slate-600">{item.date}</td>
                                <td className="py-3">
                                  <Badge variant={item.type === "thrift_sale" ? "danger" : "primary"} size="sm">
                                    {item.type === "thrift_sale" ? "Thrift Sale" : "Rental"}
                                  </Badge>
                                </td>
                                <td className="py-3 text-sm text-slate-900">{item.garment_name} ({item.garment_sku})</td>
                                <td className="py-3 text-sm text-slate-900 text-right">${parseFloat(item.sale_price || item.rental_amount).toFixed(2)}</td>
                                <td className="py-3 text-sm text-green-600 text-right">${parseFloat(item.partner_share).toFixed(2)}</td>
                                <td className="py-3 text-sm text-slate-500 text-right">${parseFloat(item.platform_fee).toFixed(2)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </Card>
                </div>
              )}

              {/* Inventory Tab */}
              {activeTab === "inventory" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-slate-900">Garment Inventory</h2>
                    <div className="flex gap-2">
                      <Badge variant="primary">{inventory.virtual_textile?.length || 0} Virtual Textile</Badge>
                      <Badge variant="secondary">{inventory.consignment?.length || 0} Consignment</Badge>
                    </div>
                  </div>

                  <div className="grid lg:grid-cols-2 gap-6">
                    {/* Virtual Textile */}
                    <Card variant="outlined">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                          <CheckBadgeIcon className="w-5 h-5 text-blue-600" />
                          Virtual Textile ({inventory.virtual_textile?.length || 0})
                        </h3>
                        <Badge variant="warning" className="text-sm">
                          {inventory.summary.needing_stock_confirmation || 0} Need Confirmation
                        </Badge>
                      </div>
                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {inventory.virtual_textile?.map((item) => (
                          <div key={item.id} className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <TierBadge tier={item.tier} size="sm" />
                                <div>
                                  <p className="font-medium text-slate-900">{item.name}</p>
                                  <p className="text-xs text-slate-500">SKU: {item.sku}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <StatusBadge status={item.status} size="sm" />
                                {item.needs_stock_confirmation && (
                                  <Badge variant="warning" size="sm">Needs Confirmation</Badge>
                                )}
                              </div>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
                              <span>${item.rental_price_per_day}/day</span>
                              <span>Deposit: ${item.deposit_amount}</span>
                              <span>Rented: {item.rental_count}/{item.max_rentals}</span>
                              {item.thrift_price && <span>Thrift: ${item.thrift_price}</span>}
                            </div>
                          </div>
                        ))}
                        {(!inventory.virtual_textile || inventory.virtual_textile.length === 0) && (
                          <div className="text-center py-8 text-slate-500">No virtual textile items</div>
                        )}
                      </div>
                    </Card>

                    {/* Consignment */}
                    <Card variant="outlined">
                      <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                        <ClipboardDocumentListIcon className="w-5 h-5 text-purple-600" />
                        Consignment ({inventory.consignment?.length || 0})
                      </h3>
                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {inventory.consignment?.map((item) => (
                          <div key={item.id} className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <TierBadge tier={item.tier} size="sm" />
                                <div>
                                  <p className="font-medium text-slate-900">{item.name}</p>
                                  <p className="text-xs text-slate-500">SKU: {item.sku}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <StatusBadge status={item.status} size="sm" />
                                {item.thrift_price && (
                                  <Badge variant="danger" size="sm">Thrift: ${item.thrift_price}</Badge>
                                )}
                              </div>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
                              <span>${item.rental_price_per_day}/day</span>
                              <span>Deposit: ${item.deposit_amount}</span>
                              <span>Rented: {item.rental_count}/{item.max_rentals}</span>
                              {item.mrp && <span>MRP: ${item.mrp}</span>}
                            </div>
                          </div>
                        ))}
                        {(!inventory.consignment || inventory.consignment.length === 0) && (
                          <div className="text-center py-8 text-slate-500">No consignment items</div>
                        )}
                      </div>
                    </Card>
                  </div>
                </div>
              )}

              {/* QR Scanner Tab */}
              {activeTab === "qr" && (
                <div className="max-w-xl mx-auto">
                  <div className="text-center mb-8">
                    <QrCodeIcon className="w-16 h-16 text-purple-600 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-slate-900">QR Code Scanner</h2>
                    <p className="text-slate-500 mt-2">Scan garment QR codes for dispatch, return QC, and dry cleaning handoffs</p>
                  </div>
                  
                  <Card variant="outlined" padding="lg">
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Garment ID / QR Code</label>
                        <Input
                          placeholder="Scan or enter garment UUID"
                          className="text-center text-lg font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <Button variant="primary" className="py-3" size="lg">
                          <TruckIcon className="w-5 h-5 mr-2" />
                          Dispatch
                        </Button>
                        <Button variant="secondary" className="py-3" size="lg">
                          <ArrowPathIcon className="w-5 h-5 mr-2" />
                          Return QC
                        </Button>
                        <Button variant="outline" className="py-3 col-span-2" size="lg">
                          <ArrowPathIcon className="w-5 h-5 mr-2" />
                          Dry Cleaning Handoff
                        </Button>
                      </div>
                      <div className="pt-4 border-t border-slate-200 text-center text-sm text-slate-500">
                        <p>In production, this would use the device camera to scan QR codes.</p>
                        <p className="mt-1">Each garment has a unique QR code linking to its ID.</p>
                      </div>
                    </div>
                  </Card>
                </div>
              )}
            </div>
          </Card>

      {/* Respond Modal */}
      <Modal
        isOpen={showRespondModal}
        onClose={() => { setShowRespondModal(false); setSelectedRequest(null); }}
        title="Confirm Stock Availability"
        size="md"
      >
        {selectedRequest && (
          <div className="space-y-4">
            <div className="bg-slate-50 rounded-xl p-4">
              <h4 className="font-semibold text-slate-900">{selectedRequest.garment_name}</h4>
              <p className="text-sm text-slate-500 mt-1">SKU: {selectedRequest.garment_sku}</p>
              <p className="text-sm text-slate-500">Requested: {selectedRequest.requested_quantity} unit(s)</p>
              <p className="text-sm text-amber-600 mt-1">
                <ClockIcon className="w-4 h-4 inline mr-1" />
                Expires in {timeUntilExpiry(selectedRequest.expires_at)}
              </p>
            </div>
            <div className="space-y-4">
              <label className="block text-sm font-medium text-slate-700">Confirmed Quantity *</label>
              <select
                value={respondQuantity}
                onChange={(e) => setRespondQuantity(parseInt(e.target.value))}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-purple-500"
              >
                {Array.from({length: selectedRequest.requested_quantity}, (_, i) => i + 1).map(q => (
                  <option key={q} value={q}>{q} unit(s)</option>
                ))}
                <option value="0">Reject - No Stock Available</option>
              </select>
            </div>
            <Textarea
              label="Notes (Optional)"
              value={respondNotes}
              onChange={(e) => setRespondNotes(e.target.value)}
              placeholder="Add any notes for the operations team..."
              rows={3}
            />
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
              <Button variant="outline" onClick={() => setShowRespondModal(false)}>Cancel</Button>
              <Button variant="primary" onClick={handleRespondConfirm}>
                {respondQuantity === 0 ? "Reject Request" : "Confirm Stock"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function PartnerDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">
          Loading partner dashboard...
        </div>
      }
    >
      <PartnerDashboardContent />
    </Suspense>
  );
}