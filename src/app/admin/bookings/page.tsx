"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  Download,
  CalendarCheck,
  Clock,
  Car,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { formatINR } from "@/lib/pricing";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [serviceFilter, setServiceFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const statusOptions = [
    { value: "ALL", label: "All Statuses" },
    { value: "PENDING_REVIEW", label: "Pending Review" },
    { value: "QUOTATION_SENT", label: "Quotation Sent" },
    { value: "AWAITING_TOKEN", label: "Awaiting Token" },
    { value: "CONFIRMED", label: "Confirmed" },
    { value: "IN_PROGRESS", label: "In Progress" },
    { value: "COMPLETED", label: "Completed" },
    { value: "CANCELLED", label: "Cancelled" },
  ];

  const serviceOptions = [
    { value: "ALL", label: "All Services" },
    { value: "airport", label: "Airport Transfer" },
    { value: "railway", label: "Railway Station" },
    { value: "local", label: "Local Rental" },
    { value: "outstation", label: "Outstation" },
    { value: "wedding_event", label: "Wedding / Event" },
    { value: "corporate_bulk", label: "Corporate Bulk" },
  ];

// eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    fetchBookings();
  }, [statusFilter, serviceFilter, fromDate, toDate]);

  async function fetchBookings() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (serviceFilter !== "ALL") params.set("serviceType", serviceFilter);
      if (searchQuery.trim()) params.set("search", searchQuery.trim());
      if (fromDate) params.set("fromDate", fromDate);
      if (toDate) params.set("toDate", toDate);

      const res = await fetch(`/api/admin/bookings?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    fetchBookings();
  }

  function exportCSV() {
    if (bookings.length === 0) return;

    const headers = [
      "Reference",
      "Customer Name",
      "Customer Phone",
      "Service",
      "Trip Type",
      "Pickup Location",
      "Destination",
      "Pickup Date",
      "Duration (Days)",
      "Passengers",
      "Vehicles Count",
      "Status",
      "Quotation Total",
      "Token Required",
    ];

    const rows = bookings.map((b) => [
      b.reference,
      `"${b.customer.name}"`,
      b.customer.phone,
      b.serviceType,
      b.tripType,
      `"${b.pickupLocation}"`,
      `"${b.dropLocation || ""}"`,
      new Date(b.pickupDateTime).toLocaleDateString("en-IN"),
      b.durationDays,
      b.passengerCount,
      b.totalVehicles,
      b.status,
      b.quotation ? b.quotation.totalAmount : 0,
      b.quotation ? b.quotation.tokenAmountRequired : 0,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `bookings-export-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const statusBadges: Record<string, string> = {
    PENDING_REVIEW: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    QUOTATION_SENT: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    AWAITING_TOKEN: "bg-purple-500/20 text-purple-300 border-purple-500/30",
    CONFIRMED: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    IN_PROGRESS: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
    COMPLETED: "bg-slate-500/20 text-slate-300 border-slate-500/30",
    CANCELLED: "bg-red-500/20 text-red-300 border-red-500/30",
  };

  return (
    <div className="p-6 sm:p-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <span className="text-xs uppercase tracking-widest text-gold font-mono">
            Booking Operations
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Bookings & Trip Enquiries
          </h1>
          <p className="mt-1 text-xs text-white/60">
            Search, filter, quote, and allocate vehicles for all customer requests.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:border-gold hover:text-gold transition"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
          <button
            onClick={fetchBookings}
            className="p-2.5 rounded-full border border-white/10 text-white/60 hover:text-white hover:bg-white/5 transition"
            title="Refresh bookings"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm grid gap-3 md:grid-cols-12 items-center">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="md:col-span-5 relative">
          <Search size={14} className="absolute left-3.5 top-3 text-white/40" />
          <input
            type="text"
            placeholder="Search reference, customer name, mobile..."
            className="w-full rounded-xl border border-white/10 bg-white/5 pl-9 pr-4 py-2 text-xs text-white outline-none focus:border-gold"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        {/* Status Filter */}
        <div className="md:col-span-4">
          <select
            className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-gold"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-slate-900">
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Service Filter */}
        <div className="md:col-span-3">
          <select
            className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-gold"
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
          >
            {serviceOptions.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-slate-900">
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range Filters */}
        <div className="md:col-span-6 flex items-center gap-2">
          <label className="text-[11px] text-white/50 whitespace-nowrap">From:</label>
          <input
            type="date"
            className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-1.5 text-xs text-white outline-none focus:border-gold"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
          <label className="text-[11px] text-white/50 whitespace-nowrap">To:</label>
          <input
            type="date"
            className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-1.5 text-xs text-white outline-none focus:border-gold"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
          {(fromDate || toDate) && (
            <button
              type="button"
              onClick={() => {
                setFromDate("");
                setToDate("");
              }}
              className="text-[11px] text-gold hover:underline whitespace-nowrap"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Bookings Table */}
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-white/80">
            <thead>
              <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-white/40 font-mono">
                <th className="py-3 px-3">Ref Code</th>
                <th className="py-3 px-3">Customer Details</th>
                <th className="py-3 px-3">Service & Route</th>
                <th className="py-3 px-3">Fleet Request</th>
                <th className="py-3 px-3">Pickup Date</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Quotation / Token</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-white/40">
                    {loading ? "Loading bookings..." : "No booking records match your criteria."}
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-white/[0.02] transition">
                    <td className="py-3.5 px-3 font-mono font-bold text-gold">
                      {b.reference}
                    </td>
                    <td className="py-3.5 px-3">
                      <strong className="block text-white">{b.customer.name}</strong>
                      <span className="text-[11px] text-white/50">+91 {b.customer.phone}</span>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="capitalize text-white font-medium block">
                        {b.serviceType.replace("_", " ")}
                      </span>
                      <span className="text-[11px] text-white/50 line-clamp-1">
                        {b.pickupLocation} {b.dropLocation ? `→ ${b.dropLocation}` : ""}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="font-semibold text-white">
                        {b.totalVehicles} Vehicle{b.totalVehicles > 1 ? "s" : ""}
                      </span>
                      <span className="text-[10px] text-white/50 block">
                        {b.vehicleRequirements.map((r: any) => `${r.quantity}x ${r.category.name}`).join(", ")}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap text-white/70">
                      {new Date(b.pickupDateTime).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                          statusBadges[b.status] || "bg-slate-500/20 text-white"
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      {b.quotation ? (
                        <div>
                          <strong className="text-white block font-mono">
                            {formatINR(b.quotation.totalAmount)}
                          </strong>
                          <span className="text-[10px] text-gold font-mono">
                            Token: {formatINR(b.quotation.tokenAmountRequired)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-amber-400">Needs Quote</span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <Link
                        href={`/admin/bookings/${b.id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-gold/90 px-3 py-1.5 text-[11px] font-bold text-ink hover:bg-white transition"
                      >
                        <span>Manage</span>
                        <ArrowRight size={12} />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
