import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentAdmin } from "@/lib/auth";
import {
  CarFront,
  LayoutDashboard,
  CalendarCheck,
  Car,
  Users,
  Settings,
  LogOut,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { defaultConfig } from "@/lib/config";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const admin = await getCurrentAdmin();

  // If not logged in, allow login page through, else redirect
  // Note: in Next.js App Router, layout wraps login unless route groups are used.
  // We can check if path is login or let client handle or use route group.
  // But wait, if someone is on /admin/login, layout also wraps unless we check or conditionally render!
  // To keep it clean and robust, if admin is null, we can render just children (so /admin/login works cleanly)
  // or redirect to /admin/login if the path is not login!
  // But inside layout, we don't have pathname directly in Server Component.
  // Therefore: if !admin, render a minimal wrapper around children (allowing /admin/login to render its own full-screen page), and if admin is present, render the full admin dashboard shell with navigation!
  if (!admin) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-ink border-b md:border-b-0 md:border-r border-white/10 flex flex-col justify-between shrink-0">
        <div>
          {/* Brand header */}
          <div className="p-6 border-b border-white/10">
            <Link href="/admin" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold text-ink font-bold shadow-md">
                <CarFront size={22} />
              </div>
              <div>
                <span className="block text-sm font-bold tracking-[.14em] text-white">
                  {defaultConfig.name.toUpperCase()}
                </span>
                <span className="block text-[9px] tracking-[.22em] text-gold font-medium">
                  OPERATIONS CONSOLE
                </span>
              </div>
            </Link>
          </div>

          {/* Navigation links */}
          <nav className="p-4 space-y-1.5 text-xs font-semibold">
            <Link
              href="/admin"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-white/80 hover:bg-white/10 hover:text-gold transition"
            >
              <LayoutDashboard size={16} className="text-gold" />
              <span>Operations Dashboard</span>
            </Link>

            <Link
              href="/admin/bookings"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-white/80 hover:bg-white/10 hover:text-gold transition"
            >
              <CalendarCheck size={16} className="text-gold" />
              <span>Bookings & Enquiries</span>
            </Link>

            <Link
              href="/admin/fleet"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-white/80 hover:bg-white/10 hover:text-gold transition"
            >
              <Car size={16} className="text-gold" />
              <span>Fleet & Categories</span>
            </Link>

            <Link
              href="/admin/drivers"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-white/80 hover:bg-white/10 hover:text-gold transition"
            >
              <Users size={16} className="text-gold" />
              <span>Driver Roster</span>
            </Link>

            <Link
              href="/admin/settings"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-white/80 hover:bg-white/10 hover:text-gold transition"
            >
              <Settings size={16} className="text-gold" />
              <span>Business Settings</span>
            </Link>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="flex items-center justify-between px-3.5 py-2 text-xs text-white/60">
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-emerald-400" />
              <span className="truncate max-w-[120px] font-medium text-white">{admin.name}</span>
            </div>
            <span className="text-[10px] text-gold font-mono">{admin.role}</span>
          </div>

          <div className="pt-1 flex items-center justify-between">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-[11px] text-white/50 hover:text-white transition px-2"
            >
              <span>Public Site</span>
              <ExternalLink size={12} />
            </Link>

            <form action="/api/admin/logout" method="POST">
              <button
                type="submit"
                className="inline-flex items-center gap-1 text-[11px] text-red-400 hover:text-red-300 transition px-2 py-1"
              >
                <LogOut size={13} />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 overflow-x-hidden bg-slate-900 min-h-screen">
        {children}
      </main>
    </div>
  );
}
