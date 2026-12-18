"use client";

import { useState, useEffect } from "react";
import { Users, Plus, ShieldCheck, AlertCircle, CheckCircle2, Phone } from "lucide-react";

export default function AdminDriversPage() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [alternatePhone, setAlternatePhone] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [experienceYears, setExperienceYears] = useState("5");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchDrivers();
  }, []);

  async function fetchDrivers() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/drivers");
      if (res.ok) {
        const data = await res.json();
        setDrivers(data.drivers || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddDriver(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/drivers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          alternatePhone: alternatePhone || undefined,
          licenseNumber,
          experienceYears: Number(experienceYears),
          notes: notes || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add driver.");

      setSuccessMsg("Driver added successfully to operations roster!");
      setShowAddModal(false);
      setName("");
      setPhone("");
      setLicenseNumber("");
      fetchDrivers();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to add driver.");
    } finally {
      setSubmitting(false);
    }
  }

  async function updateDriverStatus(id: string, status: string) {
    try {
      const res = await fetch("/api/admin/drivers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        fetchDrivers();
      }
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="p-6 sm:p-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <span className="text-xs uppercase tracking-widest text-gold font-mono">
            Chauffeur Roster
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Chauffeurs & Drivers Management
          </h1>
          <p className="mt-1 text-xs text-white/60">
            Maintain verified commercial drivers, license details, and duty statuses.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-bold text-ink hover:bg-white transition shadow-sm"
        >
          <Plus size={15} />
          <span>Register New Driver</span>
        </button>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
          <AlertCircle size={15} /> <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
          <CheckCircle2 size={15} /> <span>{successMsg}</span>
        </div>
      )}

      {/* Drivers List */}
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Users size={18} className="text-gold" />
          <span>Registered Chauffeurs ({drivers.length})</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-white/80">
            <thead>
              <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-white/40 font-mono">
                <th className="py-3 px-3">Chauffeur Name</th>
                <th className="py-3 px-3">Contact Mobile</th>
                <th className="py-3 px-3">Commercial License No.</th>
                <th className="py-3 px-3">Experience</th>
                <th className="py-3 px-3">Duty Status</th>
                <th className="py-3 px-3 text-right">Quick Toggle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {drivers.map((d) => (
                <tr key={d.id} className="hover:bg-white/[0.02]">
                  <td className="py-3.5 px-3">
                    <strong className="block text-white font-medium">{d.name}</strong>
                    {d.notes && <span className="text-[10px] text-white/40">{d.notes}</span>}
                  </td>
                  <td className="py-3.5 px-3">
                    <a href={`tel:${d.phone}`} className="text-gold hover:underline">
                      {d.phone}
                    </a>
                  </td>
                  <td className="py-3.5 px-3 font-mono text-white/80">{d.licenseNumber}</td>
                  <td className="py-3.5 px-3">{d.experienceYears} Years</td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                        d.status === "AVAILABLE"
                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                          : d.status === "ON_TRIP"
                          ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                          : "bg-slate-500/20 text-slate-300 border-slate-500/30"
                      }`}
                    >
                      {d.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <select
                      className="rounded-lg border border-white/10 bg-slate-900 px-2 py-1 text-[11px] text-white outline-none"
                      value={d.status}
                      onChange={(e) => updateDriverStatus(d.id, e.target.value)}
                    >
                      <option value="AVAILABLE" className="bg-slate-900">AVAILABLE</option>
                      <option value="ON_TRIP" className="bg-slate-900">ON TRIP</option>
                      <option value="OFF_DUTY" className="bg-slate-900">OFF DUTY</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Driver Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-ink p-7 text-white shadow-2xl">
            <h3 className="text-lg font-bold text-gold">Register Commercial Chauffeur</h3>
            <p className="mt-1 text-xs text-white/60">
              Add a verified driver to your roster for vehicle assignments.
            </p>

            <form onSubmit={handleAddDriver} className="mt-6 space-y-4 text-xs">
              <div>
                <label className="block text-white/80 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-white focus:border-gold outline-none"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-white/80 mb-1">Primary Phone Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98111 22233"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-white focus:border-gold outline-none"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-white/80 mb-1">Commercial License Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DL-1420110012345"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-white font-mono uppercase focus:border-gold outline-none"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-white/80 mb-1">Years of Driving Experience</label>
                <input
                  type="number"
                  min="1"
                  max="40"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-white outline-none"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-white/80 mb-1">Route Specialization / Notes</label>
                <input
                  type="text"
                  placeholder="E.g. Delhi-Agra expressway expert, Airport specialist..."
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-white outline-none"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="pt-3 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 rounded-full border border-white/20 py-2.5 text-xs text-white/70 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-full bg-gold py-2.5 text-xs font-bold text-ink hover:bg-white transition"
                >
                  {submitting ? "Saving..." : "Register Driver"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
