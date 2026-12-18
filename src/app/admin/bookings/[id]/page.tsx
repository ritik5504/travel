"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  Car,
  Clock,
  CreditCard,
  FileText,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  User,
  AlertCircle,
  CheckCircle2,
  Trash2,
  Plus,
  RefreshCw,
} from "lucide-react";
import { formatINR } from "@/lib/pricing";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function AdminBookingDetailPage({ params }: PageProps) {
  const { id } = useParams();
  const router = useRouter();

  const [booking, setBooking] = useState<any | null>(null);
  const [fleetVehicles, setFleetVehicles] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Status Change State
  const [selectedStatus, setSelectedStatus] = useState("");
  const [statusReason, setStatusReason] = useState("");
  const [statusUpdating, setStatusUpdating] = useState(false);

  // Quotation Form State
  const [baseFare, setBaseFare] = useState("0");
  const [driverAllowance, setDriverAllowance] = useState("0");
  const [tollAndTaxes, setTollAndTaxes] = useState("0");
  const [nightCharges, setNightCharges] = useState("0");
  const [discount, setDiscount] = useState("0");
  const [tokenAmountRequired, setTokenAmountRequired] = useState("0");
  const [termsAndConditions, setTermsAndConditions] = useState("");
  const [quotationUpdating, setQuotationUpdating] = useState(false);
  const [whatsappQuoteLink, setWhatsappQuoteLink] = useState<string | null>(null);

  // Allocation Form State
  const [selectedVehicleId, setSelectedVehicleId] = useState("");
  const [selectedDriverId, setSelectedDriverId] = useState("");
  const [allocationNotes, setAllocationNotes] = useState("");
  const [allocating, setAllocating] = useState(false);

  // Offline Payment State
  const [offlineAmount, setOfflineAmount] = useState("0");
  const [offlineGateway, setOfflineGateway] = useState("OFFLINE_UPI");
  const [offlineReference, setOfflineReference] = useState("");
  const [recordingPayment, setRecordingPayment] = useState(false);


  useEffect(() => {
    loadBookingData();
    loadFleetAndDrivers();
  }, [id]);

  async function loadBookingData() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/bookings/${id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load booking.");
      const data = await res.json();
      setBooking(data.booking);
      setSelectedStatus(data.booking.status);

      if (data.booking.quotation) {
        setBaseFare(String(data.booking.quotation.baseFare));
        setDriverAllowance(String(data.booking.quotation.driverAllowance));
        setTollAndTaxes(String(data.booking.quotation.tollAndTaxes));
        setNightCharges(String(data.booking.quotation.nightCharges));
        setDiscount(String(data.booking.quotation.discount));
        setTokenAmountRequired(String(data.booking.quotation.tokenAmountRequired));
        setTermsAndConditions(data.booking.quotation.termsAndConditions || "");
        setOfflineAmount(String(data.booking.quotation.tokenAmountRequired));
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load booking details.");
    } finally {
      setLoading(false);
    }
  }

  async function loadFleetAndDrivers() {
    try {
      const [fleetRes, driversRes] = await Promise.all([
        fetch("/api/admin/fleet", { credentials: "include" }),
        fetch("/api/admin/drivers", { credentials: "include" }),
      ]);
      if (fleetRes.ok) {
        const fleetData = await fleetRes.json();
        setFleetVehicles(fleetData.vehicles || []);
        if (fleetData.vehicles?.length > 0) {
          setSelectedVehicleId(fleetData.vehicles[0].id);
        }
      }
      if (driversRes.ok) {
        const driverData = await driversRes.json();
        setDrivers(driverData.drivers || []);
        if (driverData.drivers?.length > 0) {
          setSelectedDriverId(driverData.drivers[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Handle Status Update
  async function handleStatusUpdate(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setStatusUpdating(true);

    try {
      const res = await fetch(`/api/admin/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: selectedStatus,
          reason: statusReason || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update status.");

      setSuccessMsg(`Status updated to ${selectedStatus}`);
      loadBookingData();
    } catch (err: any) {
      setErrorMsg(err.message || "Status transition failed.");
    } finally {
      setStatusUpdating(false);
    }
  }

  // Handle Quotation Save
  async function handleSaveQuotation(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setQuotationUpdating(true);

    try {
      const res = await fetch(`/api/admin/bookings/${id}/quotation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseFare: Number(baseFare),
          driverAllowance: Number(driverAllowance),
          tollAndTaxes: Number(tollAndTaxes),
          nightCharges: Number(nightCharges),
          discount: Number(discount),
          tokenAmountRequired: Number(tokenAmountRequired),
          termsAndConditions: termsAndConditions.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save quotation.");

      setSuccessMsg("Quotation prepared and status updated to QUOTATION_SENT.");
      setWhatsappQuoteLink(data.customerWhatsAppLink);
      loadBookingData();
    } catch (err: any) {
      setErrorMsg(err.message || "Quotation generation failed.");
    } finally {
      setQuotationUpdating(false);
    }
  }

  // Handle Vehicle & Driver Assignment
  async function handleAssignVehicle(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setAllocating(true);

    try {
      const res = await fetch(`/api/admin/bookings/${id}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleId: selectedVehicleId,
          driverId: selectedDriverId || undefined,
          notes: allocationNotes.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Allocation failed.");

      setSuccessMsg("Vehicle and driver successfully allocated to this booking!");
      setAllocationNotes("");
      loadBookingData();
    } catch (err: any) {
      setErrorMsg(err.message || "Conflict in vehicle allocation.");
    } finally {
      setAllocating(false);
    }
  }

  // Remove Assignment
  async function handleRemoveAssignment(assignmentId: string) {
    if (!confirm("Are you sure you want to remove this vehicle assignment?")) return;
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/admin/bookings/${id}/assign`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignmentId }),
      });
      if (res.ok) {
        setSuccessMsg("Assignment removed.");
        loadBookingData();
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Record Offline Payment
  async function handleRecordOfflinePayment(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setRecordingPayment(true);

    try {
      const res = await fetch(`/api/admin/bookings/${id}/payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(offlineAmount),
          gateway: offlineGateway,
          offlineReference: offlineReference.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Payment recording failed.");

      setSuccessMsg("Offline payment recorded. Booking marked as CONFIRMED.");
      loadBookingData();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to record payment.");
    } finally {
      setRecordingPayment(false);
    }
  }

  if (loading) {
    return (
      <div className="p-12 text-center text-white/50">
        <RefreshCw size={24} className="mx-auto animate-spin mb-3 text-gold" />
        <span>Loading booking console...</span>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="p-12 text-center text-white/50">
        <p>Booking not found.</p>
        <Link href="/admin/bookings" className="text-gold underline mt-2 block text-xs">
          ← Back to bookings
        </Link>
      </div>
    );
  }

  const allStatuses = [
    "PENDING_REVIEW",
    "QUOTATION_SENT",
    "AWAITING_TOKEN",
    "CONFIRMED",
    "IN_PROGRESS",
    "COMPLETED",
    "CANCELLED",
    "REJECTED",
  ];

  return (
    <div className="p-6 sm:p-10 space-y-8">
      {/* Back button and Header */}
      <div>
        <Link
          href="/admin/bookings"
          className="inline-flex items-center gap-1.5 text-xs text-white/60 hover:text-gold transition mb-3"
        >
          <ArrowLeft size={14} /> Back to all bookings
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xl sm:text-2xl font-bold text-gold">
                #{booking.reference}
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white border border-white/15">
                {booking.status}
              </span>
            </div>
            <p className="mt-1 text-xs text-white/60">
              Submitted on {new Date(booking.createdAt).toLocaleString("en-IN")}
            </p>
          </div>

          <button
            onClick={loadBookingData}
            className="self-start sm:self-center p-2 rounded-lg bg-white/5 text-white/70 hover:text-white"
            title="Refresh"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {/* Notifications */}
      {errorMsg && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-300">
          <AlertCircle size={16} className="shrink-0 text-red-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300">
          <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* MAIN CONSOLE GRID */}
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* LEFT COLUMN: Customer & Trip Details & Allocations (8 Cols) */}
        <div className="lg:col-span-8 space-y-8">
          {/* 1. Trip & Customer Summary Card */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm space-y-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gold flex items-center gap-2">
              <User size={16} /> Customer & Itinerary Details
            </h2>

            <div className="grid sm:grid-cols-3 gap-4 text-xs text-white/80">
              <div>
                <span className="text-white/40 block text-[10px] uppercase font-mono">Customer</span>
                <strong className="text-sm text-white block mt-0.5">{booking.customer.name}</strong>
                <a
                  href={`tel:${booking.customer.phone}`}
                  className="text-gold hover:underline mt-0.5 inline-block"
                >
                  +91 {booking.customer.phone}
                </a>
              </div>

              <div>
                <span className="text-white/40 block text-[10px] uppercase font-mono">Service & Trip</span>
                <span className="capitalize text-white font-semibold block mt-0.5">
                  {booking.serviceType.replace("_", " ")}
                </span>
                <span className="text-white/60 capitalize block">
                  {booking.tripType.replace("_", " ")}
                </span>
              </div>

              <div>
                <span className="text-white/40 block text-[10px] uppercase font-mono">Departure</span>
                <span className="text-white font-semibold block mt-0.5">
                  {new Date(booking.pickupDateTime).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
                <span className="text-white/60 block">{booking.durationDays} Day(s) Duration</span>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-xs text-white/80 pt-4 border-t border-white/5">
              <div>
                <span className="text-white/40 block text-[10px] uppercase font-mono">Pickup Location</span>
                <p className="text-white mt-0.5 font-medium">{booking.pickupLocation}</p>
              </div>
              {booking.dropLocation && (
                <div>
                  <span className="text-white/40 block text-[10px] uppercase font-mono">Destination</span>
                  <p className="text-white mt-0.5 font-medium">{booking.dropLocation}</p>
                </div>
              )}
            </div>

            {/* Vehicle Requirements */}
            <div className="pt-4 border-t border-white/5">
              <span className="text-white/40 block text-[10px] uppercase font-mono mb-2">
                Requested Vehicle Fleet ({booking.totalVehicles} Total)
              </span>
              <div className="flex flex-wrap gap-2">
                {booking.vehicleRequirements.map((req: any, i: number) => (
                  <span
                    key={i}
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white"
                  >
                    <strong>{req.quantity}x</strong> {req.category.name}
                    {req.notes ? ` (${req.notes})` : ""}
                  </span>
                ))}
              </div>
            </div>

            {booking.specialRequests && (
              <div className="pt-4 border-t border-white/5 text-xs text-white/70">
                <span className="text-white/40 block text-[10px] uppercase font-mono mb-1">
                  Customer Notes & Special Requests
                </span>
                <p className="bg-black/20 p-3 rounded-xl border border-white/5 italic">
                  &ldquo;{booking.specialRequests}&rdquo;
                </p>
              </div>
            )}
          </div>

          {/* 2. Physical Fleet & Driver Allocation Card */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-gold flex items-center gap-2">
                  <Car size={16} /> Physical Fleet & Chauffeur Allocation
                </h3>
                <p className="text-xs text-white/50 mt-0.5">
                  Assign registered vehicle plates and licensed drivers with overlap conflict check.
                </p>
              </div>
            </div>

            {/* Current Assignments */}
            <div className="space-y-3">
              <span className="text-white/40 block text-[10px] uppercase font-mono">
                Currently Assigned ({booking.vehicleAssignments?.length || 0} of {booking.totalVehicles})
              </span>

              {(!booking.vehicleAssignments || booking.vehicleAssignments.length === 0) ? (
                <div className="rounded-2xl border border-white/5 bg-black/20 p-4 text-center text-xs text-white/40">
                  No individual vehicles or chauffeurs assigned yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {booking.vehicleAssignments.map((a: any) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between bg-black/30 border border-white/10 p-3.5 rounded-2xl text-xs"
                    >
                      <div>
                        <strong className="text-white block font-medium">
                          {a.vehicle.name} ({a.vehicle.registrationNumber})
                        </strong>
                        <span className="text-gold text-[11px]">
                          Chauffeur: {a.driver ? `${a.driver.name} (+91 ${a.driver.phone})` : "Unassigned"}
                        </span>
                        {a.notes && <p className="text-white/40 text-[10px] mt-0.5">{a.notes}</p>}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveAssignment(a.id)}
                        className="p-2 text-red-400 hover:text-red-300 hover:bg-white/5 rounded-lg"
                        title="Remove allocation"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Allocation Form */}
            <form onSubmit={handleAssignVehicle} className="pt-4 border-t border-white/5 space-y-4">
              <p className="text-xs font-semibold text-white/90">Allocate Another Vehicle:</p>

              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-white/60 mb-1">Select Vehicle from Fleet *</label>
                  <select
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-white outline-none focus:border-gold"
                    value={selectedVehicleId}
                    onChange={(e) => setSelectedVehicleId(e.target.value)}
                  >
                    {fleetVehicles.map((v) => (
                      <option key={v.id} value={v.id} className="bg-slate-900">
                        {v.name} ({v.registrationNumber}) — {v.status}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-white/60 mb-1">Select Chauffeur (Optional)</label>
                  <select
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-white outline-none focus:border-gold"
                    value={selectedDriverId}
                    onChange={(e) => setSelectedDriverId(e.target.value)}
                  >
                    <option value="" className="bg-slate-900">
                      -- Assign Later --
                    </option>
                    {drivers.map((d) => (
                      <option key={d.id} value={d.id} className="bg-slate-900">
                        {d.name} ({d.experienceYears} yrs exp) — {d.status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <input
                  type="text"
                  placeholder="Assignment notes (e.g. Lead bridal car, baggage shuttle...)"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white outline-none focus:border-gold"
                  value={allocationNotes}
                  onChange={(e) => setAllocationNotes(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={allocating}
                className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2 text-xs font-bold text-ink hover:bg-white transition disabled:opacity-60"
              >
                <Plus size={14} />
                <span>{allocating ? "Checking Availability..." : "Confirm Vehicle Allocation"}</span>
              </button>
            </form>
          </div>

          {/* 3. Audit History Log */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gold flex items-center gap-2">
              <Clock size={16} /> Audit Trail & History
            </h3>

            <div className="space-y-3">
              {booking.auditLogs?.map((log: any) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-white/5 bg-black/20 p-3 text-xs flex items-start justify-between gap-4"
                >
                  <div>
                    <span className="font-bold text-white block">{log.action}</span>
                    <span className="text-white/60 text-[11px] block mt-0.5">{log.details}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-gold font-mono block">By {log.performedBy}</span>
                    <span className="text-[10px] text-white/40 block">
                      {new Date(log.createdAt).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Quotation Builder & Status & Payment (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Status Controller */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gold">
              Update Booking Status
            </h3>

            <form onSubmit={handleStatusUpdate} className="space-y-3 text-xs">
              <select
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-white outline-none focus:border-gold"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                {allStatuses.map((st) => (
                  <option key={st} value={st} className="bg-slate-900">
                    {st}
                  </option>
                ))}
              </select>

              <input
                type="text"
                placeholder="Reason or note (optional)"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white outline-none focus:border-gold"
                value={statusReason}
                onChange={(e) => setStatusReason(e.target.value)}
              />

              <button
                type="submit"
                disabled={statusUpdating}
                className="w-full rounded-full bg-white/10 py-2.5 text-xs font-semibold text-white hover:bg-gold hover:text-ink transition disabled:opacity-60"
              >
                {statusUpdating ? "Updating..." : "Apply Status Transition"}
              </button>
            </form>
          </div>

          {/* Quotation Builder */}
          <div className="rounded-3xl border border-gold/40 bg-white/5 p-6 backdrop-blur-sm space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gold flex items-center gap-1.5">
                <FileText size={14} /> Quotation Generator
              </h3>
              {booking.quotation && (
                <span className="text-[10px] text-emerald-400 font-bold uppercase">
                  {booking.quotation.status}
                </span>
              )}
            </div>

            <form onSubmit={handleSaveQuotation} className="space-y-3 text-xs">
              <div>
                <label className="block text-white/60 mb-1">Base Vehicle Fare (₹) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-mono text-white outline-none focus:border-gold"
                  value={baseFare}
                  onChange={(e) => setBaseFare(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-white/60 mb-1">Driver Allowance (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-mono text-white outline-none focus:border-gold"
                    value={driverAllowance}
                    onChange={(e) => setDriverAllowance(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-white/60 mb-1">Tolls & Taxes (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-mono text-white outline-none focus:border-gold"
                    value={tollAndTaxes}
                    onChange={(e) => setTollAndTaxes(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-white/60 mb-1">Night Charges (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-mono text-white outline-none focus:border-gold"
                    value={nightCharges}
                    onChange={(e) => setNightCharges(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-white/60 mb-1">Discount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-mono text-white outline-none focus:border-gold"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-gold mb-1 font-bold">
                  Token Deposit Required (₹) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  className="w-full rounded-xl border border-gold/40 bg-gold/10 px-3 py-2 font-mono font-bold text-gold outline-none"
                  value={tokenAmountRequired}
                  onChange={(e) => setTokenAmountRequired(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-white/60 mb-1">Terms & Route Conditions</label>
                <textarea
                  rows={2}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-gold resize-y"
                  placeholder="Extra km beyond 500 km charged at ₹16/km..."
                  value={termsAndConditions}
                  onChange={(e) => setTermsAndConditions(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={quotationUpdating}
                className="w-full rounded-full bg-gold py-3 text-xs font-bold text-ink hover:bg-white transition shadow-md disabled:opacity-60"
              >
                {quotationUpdating ? "Saving Quotation..." : "Save & Issue Quotation"}
              </button>
            </form>

            {whatsappQuoteLink && (
              <div className="pt-2">
                <a
                  href={whatsappQuoteLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] py-2.5 text-xs font-bold text-white shadow"
                >
                  <MessageCircle size={15} /> Send Quote on WhatsApp
                </a>
              </div>
            )}
          </div>

          {/* Offline Payment Recording */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <CreditCard size={14} /> Record Offline Payment
            </h3>
            <p className="text-[11px] text-white/50">
              Record manual token payments (UPI transfer, Cash, Bank NEFT) directly.
            </p>

            <form onSubmit={handleRecordOfflinePayment} className="space-y-3 text-xs">
              <div>
                <label className="block text-white/60 mb-1">Amount Paid (₹) *</label>
                <input
                  type="number"
                  required
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-mono text-white outline-none focus:border-gold"
                  value={offlineAmount}
                  onChange={(e) => setOfflineAmount(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-white/60 mb-1">Payment Method</label>
                <select
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-white outline-none focus:border-gold"
                  value={offlineGateway}
                  onChange={(e) => setOfflineGateway(e.target.value)}
                >
                  <option value="OFFLINE_UPI" className="bg-slate-900">Direct UPI Transfer</option>
                  <option value="OFFLINE_BANK" className="bg-slate-900">Bank Transfer / NEFT</option>
                  <option value="OFFLINE_CASH" className="bg-slate-900">Cash Payment</option>
                </select>
              </div>

              <div>
                <label className="block text-white/60 mb-1">Transaction Ref / Note</label>
                <input
                  type="text"
                  placeholder="UTR number or receipt note"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-gold"
                  value={offlineReference}
                  onChange={(e) => setOfflineReference(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={recordingPayment}
                className="w-full rounded-full bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition shadow disabled:opacity-60"
              >
                {recordingPayment ? "Recording..." : "Record Payment & Confirm Trip"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
