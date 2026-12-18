import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/pricing";
import {
  CalendarCheck,
  Clock,
  Car,
  CreditCard,
  Users,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  FileText,
} from "lucide-react";

export const revalidate = 0; // dynamic data for operations

export default async function AdminDashboardPage() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  // Fetch metrics in parallel
  const [
    totalBookings,
    pendingBookings,
    quotationSentBookings,
    confirmedBookings,
    completedBookings,
    allPayments,
    recentBookings,
    totalVehicles,
    totalDrivers,
  ] = await Promise.all([
    prisma.booking.count(),
    prisma.booking.count({ where: { status: "PENDING_REVIEW" } }),
    prisma.booking.count({ where: { status: "QUOTATION_SENT" } }),
    prisma.booking.count({ where: { status: "CONFIRMED" } }),
    prisma.booking.count({ where: { status: "COMPLETED" } }),
    prisma.payment.findMany({ where: { status: "SUCCESS" } }),
    prisma.booking.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: {
        customer: true,
        quotation: true,
        vehicleRequirements: {
          include: { category: true },
        },
      },
    }),
    prisma.vehicle.count(),
    prisma.driver.count(),
  ]);

  const totalTokenRevenue = allPayments.reduce((acc, p) => acc + p.amount, 0);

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
    <div className="p-6 sm:p-10 space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <span className="text-xs uppercase tracking-widest text-gold font-mono">
            Operations Center
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-xs text-white/60">
            Real-time fleet enquiries, pending quotations, and active trip schedules.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/bookings"
            className="inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2.5 text-xs font-bold text-ink hover:bg-white transition shadow-sm"
          >
            <span>Manage All Bookings</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-white/50 text-xs mb-2">
            <span>Pending Enquiries</span>
            <Clock size={16} className="text-amber-400" />
          </div>
          <p className="text-3xl font-bold text-amber-400 font-mono">{pendingBookings}</p>
          <span className="text-[11px] text-white/50 mt-1 block">Awaiting review & quote</span>
        </div>

        {/* Metric 2 */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-white/50 text-xs mb-2">
            <span>Quotes Awaiting Token</span>
            <FileText size={16} className="text-blue-400" />
          </div>
          <p className="text-3xl font-bold text-blue-400 font-mono">{quotationSentBookings}</p>
          <span className="text-[11px] text-white/50 mt-1 block">Customer reviewing fare</span>
        </div>

        {/* Metric 3 */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-white/50 text-xs mb-2">
            <span>Confirmed Bookings</span>
            <CheckCircle2 size={16} className="text-emerald-400" />
          </div>
          <p className="text-3xl font-bold text-emerald-400 font-mono">{confirmedBookings}</p>
          <span className="text-[11px] text-white/50 mt-1 block">Token deposit received</span>
        </div>

        {/* Metric 4 */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-white/50 text-xs mb-2">
            <span>Token Revenue</span>
            <CreditCard size={16} className="text-gold" />
          </div>
          <p className="text-2xl font-bold text-gold font-mono">{formatINR(totalTokenRevenue)}</p>
          <span className="text-[11px] text-white/50 mt-1 block">Verified token advances</span>
        </div>
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4 text-xs">
          <span className="text-white/40 block">Total Enquiries Received</span>
          <strong className="text-lg text-white font-mono mt-1 block">{totalBookings}</strong>
        </div>
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4 text-xs">
          <span className="text-white/40 block">Completed Trips</span>
          <strong className="text-lg text-white font-mono mt-1 block">{completedBookings}</strong>
        </div>
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4 text-xs">
          <span className="text-white/40 block">Registered Fleet</span>
          <strong className="text-lg text-white font-mono mt-1 block">{totalVehicles} Vehicles</strong>
        </div>
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4 text-xs">
          <span className="text-white/40 block">Active Chauffeurs</span>
          <strong className="text-lg text-white font-mono mt-1 block">{totalDrivers} Drivers</strong>
        </div>
      </div>

      {/* Recent Enquiries Section */}
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div>
            <h2 className="text-lg font-bold text-white">Recent Enquiries & Bookings</h2>
            <p className="text-xs text-white/60">Manage quotations and allocate fleet vehicles.</p>
          </div>
          <Link
            href="/admin/bookings"
            className="text-xs text-gold hover:underline font-medium"
          >
            View all ({totalBookings}) →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-white/80">
            <thead>
              <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-white/40 font-mono">
                <th className="py-3 px-3">Ref Code</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Service & Route</th>
                <th className="py-3 px-3">Vehicles</th>
                <th className="py-3 px-3">Pickup Date</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {recentBookings.map((b) => (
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
                      {b.vehicleRequirements.map((r) => `${r.quantity}x ${r.category.name}`).join(", ")}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap text-white/70">
                    {new Date(b.pickupDateTime).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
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
                  <td className="py-3.5 px-3 text-right">
                    <Link
                      href={`/admin/bookings/${b.id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-gold hover:text-ink transition"
                    >
                      <span>Manage</span>
                      <ArrowRight size={12} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
