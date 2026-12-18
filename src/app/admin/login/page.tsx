"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CarFront, Lock, Mail, AlertCircle, ArrowRight, ShieldCheck } from "lucide-react";
import { defaultConfig } from "@/lib/config";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      router.push("/admin");
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to log in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-ink text-white flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-gold/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/40 bg-gradient-to-br from-gold to-[#a9884c] text-ink shadow-lg">
              <CarFront size={26} className="stroke-[2.2]" />
            </div>
            <div className="text-left">
              <span className="block text-base font-bold tracking-[.14em] text-white">
                {defaultConfig.name.toUpperCase()}
              </span>
              <span className="block text-[10px] tracking-[.22em] text-gold font-medium">
                OPERATIONS PORTAL
              </span>
            </div>
          </Link>
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-white">
            Operations Management Console
          </h1>
          <p className="mt-1.5 text-xs text-white/60">
            Sign in with authorized operations credentials to manage bookings and fleet.
          </p>
        </div>

        {/* Login Box */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-7 sm:p-9 shadow-2xl backdrop-blur-xl">
          {errorMsg && (
            <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-300">
              <AlertCircle size={16} className="shrink-0 text-red-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">
                Admin Email Address
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-3 text-gold" />
                <input
                  type="email"
                  required
                  placeholder="admin@sonurajtravels.com"
                  className="w-full rounded-xl border border-white/15 bg-white/5 pl-10 pr-4 py-2.5 text-sm text-white outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">
                Secure Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-3 text-gold" />
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-white/15 bg-white/5 pl-10 pr-4 py-2.5 text-sm text-white outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full flex items-center justify-center gap-2 rounded-full bg-gold py-3.5 text-xs font-bold text-ink hover:bg-white transition shadow-md disabled:opacity-60"
            >
              {loading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>Sign In to Console</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          {/* Security Notice */}
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-white/70 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-gold text-[11px] uppercase tracking-wider">
              <ShieldCheck size={14} />
              <span>Authorized Personnel Only</span>
            </div>
            <p className="text-[11px] text-white/60">
              Access is restricted to verified Sonu Raj Tour and Travels operations personnel. All authentication events are rate-limited and audit-logged.
            </p>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-white/40">
          <Link href="/" className="hover:text-gold transition">
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
