"use client";

import { useState, useEffect } from "react";
import { Car, Plus, ShieldCheck, AlertCircle, CheckCircle2, RefreshCw } from "lucide-react";

export default function AdminFleetPage() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Add Vehicle Form State
  const [regNumber, setRegNumber] = useState("");
  const [vehicleName, setVehicleName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [seatingCapacity, setSeatingCapacity] = useState("4");
  const [fuelType, setFuelType] = useState("Diesel");
  const [modelYear, setModelYear] = useState("2023");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchFleet();
  }, []);

  async function fetchFleet() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/fleet");
      if (res.ok) {
        const data = await res.json();
        setVehicles(data.vehicles || []);
        setCategories(data.categories || []);
        if (data.categories?.length > 0 && !categoryId) {
          setCategoryId(data.categories[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddVehicle(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/fleet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationNumber: regNumber,
          name: vehicleName,
          categoryId,
          seatingCapacity: Number(seatingCapacity),
          fuelType,
          modelYear: Number(modelYear),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add vehicle.");

      setSuccessMsg("Vehicle added successfully to fleet!");
      setShowAddModal(false);
      setRegNumber("");
      setVehicleName("");
      fetchFleet();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to add vehicle.");
    } finally {
      setSubmitting(false);
    }
  }

  async function updateVehicleStatus(id: string, status: string) {
    try {
      const res = await fetch("/api/admin/fleet", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        fetchFleet();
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
            Fleet Inventory
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Fleet & Categories Management
          </h1>
          <p className="mt-1 text-xs text-white/60">
            Maintain registered vehicles, seating capacities, and active maintenance statuses.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-bold text-ink hover:bg-white transition shadow-sm"
        >
          <Plus size={15} />
          <span>Add New Vehicle</span>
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

      {/* Vehicles Table */}
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Car size={18} className="text-gold" />
          <span>Registered Fleet Vehicles ({vehicles.length})</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-white/80">
            <thead>
              <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-white/40 font-mono">
                <th className="py-3 px-3">Vehicle Details</th>
                <th className="py-3 px-3">Registration Plate</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Seating</th>
                <th className="py-3 px-3">Fuel</th>
                <th className="py-3 px-3">Operational Status</th>
                <th className="py-3 px-3 text-right">Quick Toggle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {vehicles.map((v) => (
                <tr key={v.id} className="hover:bg-white/[0.02]">
                  <td className="py-3.5 px-3">
                    <strong className="block text-white font-medium">{v.name}</strong>
                    <span className="text-[10px] text-white/50">{v.modelYear || "2023"} Model</span>
                  </td>
                  <td className="py-3.5 px-3 font-mono font-bold text-gold">
                    {v.registrationNumber}
                  </td>
                  <td className="py-3.5 px-3">{v.category?.name}</td>
                  <td className="py-3.5 px-3">{v.seatingCapacity} Passengers</td>
                  <td className="py-3.5 px-3">{v.fuelType}</td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                        v.status === "AVAILABLE"
                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                          : v.status === "IN_SERVICE"
                          ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                          : "bg-amber-500/20 text-amber-300 border-amber-500/30"
                      }`}
                    >
                      {v.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <select
                      className="rounded-lg border border-white/10 bg-slate-900 px-2 py-1 text-[11px] text-white outline-none"
                      value={v.status}
                      onChange={(e) => updateVehicleStatus(v.id, e.target.value)}
                    >
                      <option value="AVAILABLE" className="bg-slate-900">AVAILABLE</option>
                      <option value="IN_SERVICE" className="bg-slate-900">IN SERVICE</option>
                      <option value="MAINTENANCE" className="bg-slate-900">MAINTENANCE</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Vehicle Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-ink p-7 text-white shadow-2xl">
            <h3 className="text-lg font-bold text-gold">Register New Fleet Vehicle</h3>
            <p className="mt-1 text-xs text-white/60">
              Add a commercial vehicle to your operations roster.
            </p>

            <form onSubmit={handleAddVehicle} className="mt-6 space-y-4 text-xs">
              <div>
                <label className="block text-white/80 mb-1">Registration Number (Plate) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DL 01 AB 1234"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-white font-mono uppercase focus:border-gold outline-none"
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-white/80 mb-1">Vehicle Make / Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Swift Dzire VXi White"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-white focus:border-gold outline-none"
                  value={vehicleName}
                  onChange={(e) => setVehicleName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-white/80 mb-1">Vehicle Category *</label>
                <select
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-white focus:border-gold outline-none"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id} className="bg-slate-900">
                      {c.name} ({c.seatingCapacity} Seats)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/80 mb-1">Seating Capacity</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-white outline-none"
                    value={seatingCapacity}
                    onChange={(e) => setSeatingCapacity(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-white/80 mb-1">Fuel Type</label>
                  <select
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-white outline-none"
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value)}
                  >
                    <option value="Diesel" className="bg-slate-900">Diesel</option>
                    <option value="Petrol" className="bg-slate-900">Petrol</option>
                    <option value="CNG" className="bg-slate-900">CNG</option>
                    <option value="Electric" className="bg-slate-900">Electric</option>
                  </select>
                </div>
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
                  {submitting ? "Saving..." : "Add Vehicle"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
