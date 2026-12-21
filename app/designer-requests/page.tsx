"use client";

import { useEffect, useState } from "react";
import { useDesignerRequests } from "@/hooks/useDesignerRequests";
import { partnerService } from "@/lib/services";
import type { Partner } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Card } from "@/components/ui/Card";
import { Badge, TierBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { 
  PlusIcon, 
  DocumentTextIcon, 
  MagnifyingGlassIcon,
  XMarkIcon
} from "@heroicons/react/24/outline";

export default function DesignerRequestsPage() {
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    requested_tier: "CASUAL",
    requested_source_type: "VIRTUAL_TEXTILE",
    estimated_price: "",
    partner_id: "", // In real app, would come from auth context
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [partners, setPartners] = useState<Partner[]>([]);

  useEffect(() => {
    let active = true;
    partnerService
      .list({ is_active: true, limit: 100 })
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.data) ? res.data : [];
        setPartners(list);
        if (list.length > 0) {
          setFormData((prev) => (prev.partner_id ? prev : { ...prev, partner_id: list[0].id }));
        }
      })
      .catch(() => {
        if (active) setPartners([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const { requests, loading, pagination, refetch, createRequest } = useDesignerRequests({
    status: statusFilter,
    page,
    limit: 10,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});
    
    // Validation
    const errors: Record<string, string> = {};
    if (!formData.title.trim()) errors.title = "Title is required";
    if (!formData.description.trim()) errors.description = "Description is required";
    if (!formData.partner_id) errors.partner_id = "Partner is required";
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      const result = await createRequest({
        title: formData.title.trim(),
        description: formData.description.trim(),
        requested_tier: formData.requested_tier,
        requested_source_type: formData.requested_source_type,
        estimated_price: formData.estimated_price ? Number(formData.estimated_price) : undefined,
        partner_id: formData.partner_id,
      });
      if (result.success) {
        setShowModal(false);
        resetForm();
        refetch();
      } else {
        setFormErrors({ submit: result.error || "Failed to create request" });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      requested_tier: "CASUAL",
      requested_source_type: "VIRTUAL_TEXTILE",
      estimated_price: "",
      partner_id: partners[0]?.id || "",
    });
    setFormErrors({});
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const tierOptions = [
    { value: "CASUAL", label: "Casual" },
    { value: "OCCASION", label: "Occasion" },
    { value: "LUXURY", label: "Luxury" },
  ];

  const sourceTypeOptions = [
    { value: "VIRTUAL_TEXTILE", label: "Virtual Textile" },
    { value: "CONSIGNMENT", label: "Consignment" },
  ];

  const statusOptions = [
    { value: "", label: "All Status" },
    { value: "PENDING", label: "Pending" },
    { value: "APPROVED", label: "Approved" },
    { value: "REJECTED", label: "Rejected" },
    { value: "IN_PROGRESS", label: "In Progress" },
    { value: "COMPLETED", label: "Completed" },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="bg-gradient-to-b from-purple-600 to-purple-700 text-white py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-white/20 rounded-xl">
                <DocumentTextIcon className="w-8 h-8" />
              </div>
              <div>
                <span className="text-sm font-medium opacity-80">DESIGNER REQUESTS</span>
                <h1 className="text-4xl lg:text-5xl font-bold mt-1">Custom Designer Requests</h1>
              </div>
            </div>
            <p className="text-lg lg:text-xl opacity-90 max-w-2xl">
              Request custom designer garments tailored to your specifications. 
              Our partner designers will review and create unique pieces for your collection.
            </p>
            <Button 
              variant="secondary" 
              size="lg" 
              className="mt-8"
              onClick={() => setShowModal(true)}
            >
              <PlusIcon className="w-5 h-5 mr-2" />
              Submit New Request
            </Button>
          </div>
        </div>
      </section>

      {/* Requests List */}
      <section className="py-8 lg:py-12 -mt-6 lg:-mt-8">
        <div className="container mx-auto px-4">
          {/* Filters */}
          <Card className="mb-6" variant="outlined" padding="md">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="relative w-full lg:w-64">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search requests..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>
                <Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  options={statusOptions}
                  className="w-48"
                />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="title">Title A-Z</option>
                </select>
              </div>
              <Button variant="primary" onClick={() => setShowModal(true)}>
                <PlusIcon className="w-5 h-5 mr-2" />
                New Request
              </Button>
            </div>
          </Card>

          {/* Requests Grid */}
          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <DesignerRequestCardSkeleton key={i} />
              ))}
            </div>
          ) : requests.length === 0 ? (
            <Card className="text-center py-12" variant="outlined">
              <DocumentTextIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No designer requests found</h3>
              <p className="text-slate-500 mb-4">
                {search || statusFilter ? "Try adjusting your filters" : "Be the first to submit a custom design request!"}
              </p>
              <Button variant="primary" onClick={() => setShowModal(true)} className="mt-4">
                <PlusIcon className="w-5 h-5 mr-2" />
                Submit Your First Request
              </Button>
            </Card>
          ) : (
            <>
              <div className="space-y-4">
                {requests.map((request) => (
                  <DesignerRequestCard key={request.id} request={request} />
                ))}
              </div>

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page - 1)}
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
                    onClick={() => setPage(page + 1)}
                    disabled={page === pagination.totalPages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Create Request Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); resetForm(); }}
        title="Submit Designer Request"
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <Input
              label="Request Title *"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="e.g., Custom Evening Gown for Gala"
              error={formErrors.title}
              required
            />
            <Select
              label="Requested Tier *"
              value={formData.requested_tier}
              onChange={(e) => setFormData(prev => ({ ...prev, requested_tier: e.target.value }))}
              options={tierOptions}
              error={formErrors.requested_tier}
            />
            <Select
              label="Source Type *"
              value={formData.requested_source_type}
              onChange={(e) => setFormData(prev => ({ ...prev, requested_source_type: e.target.value }))}
              options={sourceTypeOptions}
            />
            <Input
              label="Estimated Price (Optional)"
              type="number"
              value={formData.estimated_price}
              onChange={(e) => setFormData(prev => ({ ...prev, estimated_price: e.target.value }))}
              placeholder="0.00"
            />
          </div>
          
          <Textarea
            label="Design Description *"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Describe your vision in detail: style, fabric preferences, colors, occasion, measurements, inspiration images, etc."
            rows={6}
            error={formErrors.description}
            required
          />

          {partners.length > 0 ? (
            <Select
              label="Partner *"
              value={formData.partner_id}
              onChange={(e) => setFormData(prev => ({ ...prev, partner_id: e.target.value }))}
              options={partners.map((partner) => ({ value: partner.id, label: partner.name }))}
              error={formErrors.partner_id}
            />
          ) : (
            <Input
              label="Partner ID *"
              value={formData.partner_id}
              onChange={(e) => setFormData(prev => ({ ...prev, partner_id: e.target.value }))}
              placeholder="your-partner-id"
              error={formErrors.partner_id}
              required
            />
          )}

          {formErrors.submit && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm" role="alert">
              {formErrors.submit}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <Button type="button" variant="outline" onClick={() => { setShowModal(false); resetForm(); }}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {submitting ? "Submitting..." : "Submit Request"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function DesignerRequestCard({ request }: { request: any }) {
  const statusColors: Record<string, "warning" | "success" | "danger" | "info" | "default"> = {
    PENDING: "warning",
    APPROVED: "success",
    REJECTED: "danger",
    IN_PROGRESS: "info",
    COMPLETED: "default",
  };

  return (
    <Card className="p-6" variant="outlined" hover>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant={statusColors[request.status] || "default"}>
              {request.status}
            </Badge>
            <TierBadge tier={request.requested_tier} size="sm" />
            <Badge variant="secondary" size="sm">
              {request.requested_source_type.replace("_", " ")}
            </Badge>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-1">{request.title}</h3>
          <p className="text-slate-600 line-clamp-2 mb-3">{request.description}</p>
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
            <span>ID: {request.id.slice(0, 8)}...</span>
            {request.estimated_price && (
              <span>Est. Price: ${Number(request.estimated_price).toFixed(2)}</span>
            )}
            <span>Submitted: {new Date(request.created_at).toLocaleDateString()}</span>
          </div>
          {request.admin_notes && (
            <p className="mt-2 text-sm text-blue-600 bg-blue-50 p-2 rounded">
              <strong>Admin Notes:</strong> {request.admin_notes}
            </p>
          )}
        </div>
        <div className="flex flex-col items-end gap-2">
          {request.status === "PENDING" && (
            <Badge variant="warning">Awaiting Review</Badge>
          )}
          {request.status === "APPROVED" && (
            <Badge variant="success">Approved</Badge>
          )}
          {request.reviewed_at && (
            <span className="text-xs text-slate-500">
              Reviewed: {new Date(request.reviewed_at).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}

function DesignerRequestCardSkeleton() {
  return (
    <Card className="p-6 animate-pulse" variant="outlined">
      <div className="flex items-center gap-2 mb-2">
        <div className="h-5 w-20 bg-slate-200 rounded" />
        <div className="h-5 w-16 bg-slate-200 rounded" />
      </div>
      <div className="h-6 w-3/4 bg-slate-200 rounded mb-1" />
      <div className="h-4 w-full bg-slate-200 rounded mb-3" />
      <div className="h-4 w-1/2 bg-slate-200 rounded" />
    </Card>
  );
}