"use client";

import { useState } from "react";
import { Settings, ShieldCheck, CheckCircle2 } from "lucide-react";
import { defaultConfig } from "@/lib/config";

export default function AdminSettingsPage() {
  const [businessName, setBusinessName] = useState(defaultConfig.name);
  const [tagline, setTagline] = useState(defaultConfig.tagline);
  const [phone, setPhone] = useState(defaultConfig.phone);
  const [whatsapp, setWhatsapp] = useState(defaultConfig.whatsapp);
  const [email, setEmail] = useState(defaultConfig.email);
  const [serviceAreas, setServiceAreas] = useState(defaultConfig.serviceAreas);
  const [tokenPct, setTokenPct] = useState(String(defaultConfig.defaultTokenPercentage));

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(false);

    try {
      const settingsPayload = [
        { key: "BUSINESS_NAME", value: businessName },
        { key: "BUSINESS_TAGLINE", value: tagline },
        { key: "BUSINESS_PHONE", value: phone },
        { key: "WHATSAPP_NUMBER", value: whatsapp },
        { key: "BUSINESS_EMAIL", value: email },
        { key: "SERVICE_AREAS", value: serviceAreas },
        { key: "DEFAULT_TOKEN_PERCENTAGE", value: tokenPct },
      ];

      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: settingsPayload }),
      });

      if (res.ok) {
        setSavedMsg(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-6 sm:p-10 space-y-8 max-w-4xl">
      <div className="pb-6 border-b border-white/10">
        <span className="text-xs uppercase tracking-widest text-gold font-mono">
          System Configuration
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Business & Operations Settings
        </h1>
        <p className="mt-1 text-xs text-white/60">
          Configure business placeholders, contact channels, and quotation rules.
        </p>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>Business settings saved to database successfully!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur-sm space-y-4 text-xs">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gold flex items-center gap-2">
            <Settings size={15} /> Brand & Contact Information
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-white/70 mb-1">Business Name *</label>
              <input
                type="text"
                required
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-white outline-none focus:border-gold"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-white/70 mb-1">Tagline</label>
              <input
                type="text"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-white outline-none focus:border-gold"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-white/70 mb-1">Contact Phone</label>
              <input
                type="text"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-white outline-none focus:border-gold"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-white/70 mb-1">WhatsApp Number (with country code)</label>
              <input
                type="text"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-white outline-none focus:border-gold"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-white/70 mb-1">Support Email</label>
              <input
                type="email"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-white outline-none focus:border-gold"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-white/70 mb-1">Operating Service Areas</label>
            <input
              type="text"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-white outline-none focus:border-gold"
              value={serviceAreas}
              onChange={(e) => setServiceAreas(e.target.value)}
            />
          </div>
        </div>

        {/* Quotation Rules */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur-sm space-y-4 text-xs">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gold flex items-center gap-2">
            <ShieldCheck size={15} /> Quotation & Payment Defaults
          </h2>

          <div className="max-w-xs">
            <label className="block text-white/70 mb-1">Default Token Advance (%)</label>
            <div className="relative">
              <input
                type="number"
                min="5"
                max="100"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-white outline-none focus:border-gold"
                value={tokenPct}
                onChange={(e) => setTokenPct(e.target.value)}
              />
              <span className="absolute right-3.5 top-2.5 text-white/40 font-bold">%</span>
            </div>
            <p className="mt-1 text-[11px] text-white/40">
              Default percentage of total fare required as advance token deposit upon quotation approval.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-gold px-8 py-3 text-xs font-bold text-ink hover:bg-white transition shadow-md disabled:opacity-60"
        >
          {saving ? "Saving Changes..." : "Save Business Settings"}
        </button>
      </form>
    </div>
  );
}
