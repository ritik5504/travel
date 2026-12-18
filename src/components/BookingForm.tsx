"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Car,
  Layers,
  MessageCircle,
  Search,
  Plus,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  Users,
} from "lucide-react";
import { formatWhatsAppUrl, defaultConfig } from "@/lib/config";

interface VehicleCategoryOption {
  id: string;
  slug: string;
  name: string;
  tagline: string;
}

interface BookingFormProps {
  categories?: VehicleCategoryOption[];
  preselectedCategorySlug?: string;
  preselectedService?: string;
}

const defaultCategories: VehicleCategoryOption[] = [
  { id: "sedan", slug: "sedan", name: "Executive Sedan", tagline: "Swift Dzire, Etios, Aura (4 Seats)" },
  { id: "suv", slug: "suv", name: "Premium SUV & MUV", tagline: "Innova Crysta, Ertiga, Rumion (6-7 Seats)" },
  { id: "tempo-traveller", slug: "tempo-traveller", name: "Tempo Travellers & Buses", tagline: "9-45 Seater Tempo Travellers & Tourist Buses" },
];

const serviceTypes = [
  { value: "airport", label: "Airport Transfer (Pickup / Drop)" },
  { value: "railway", label: "Railway Station Transfer" },
  { value: "local", label: "Local City Rental (Hourly / Full Day)" },
  { value: "outstation", label: "Outstation Trip" },
  { value: "wedding_event", label: "Wedding & Family Celebration" },
  { value: "corporate_bulk", label: "Corporate Event & Bulk Delegation" },
];

const tripTypes = [
  { value: "one_way", label: "One Way" },
  { value: "round_trip", label: "Round Trip" },
  { value: "local_hourly", label: "Local (Hourly / Day)" },
  { value: "multi_day", label: "Multi-Day Journey" },
];

export default function BookingForm({
  categories = defaultCategories,
  preselectedCategorySlug,
  preselectedService,
}: BookingFormProps) {
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{
    reference: string;
    customerName: string;
    phone: string;
    whatsappUrl: string;
  } | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [serviceType, setServiceType] = useState(preselectedService || "airport");
  const [tripType, setTripType] = useState("one_way");
  const [pickupLocation, setPickupLocation] = useState("");
  const [dropLocation, setDropLocation] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [durationDays, setDurationDays] = useState("1");
  const [passengerCount, setPassengerCount] = useState("1");
  const [specialRequests, setSpecialRequests] = useState("");

  // Single Vehicle State
  const defaultCat =
    categories.find((c) => c.slug === preselectedCategorySlug) || categories[0];
  const [singleCategorySlug, setSingleCategorySlug] = useState(defaultCat ? defaultCat.slug : "sedan");
  const [singleQuantity, setSingleQuantity] = useState("1");

  // Bulk Vehicles State
  const [bulkList, setBulkList] = useState<Array<{ slug: string; quantity: number }>>([
    { slug: categories[1]?.slug || "suv", quantity: 2 },
    { slug: categories[3]?.slug || "tempo-traveller", quantity: 1 },
  ]);

  function addBulkRow() {
    if (bulkList.length >= categories.length) return;
    const unusedCat = categories.find((c) => !bulkList.some((b) => b.slug === c.slug));
    if (unusedCat) {
      setBulkList([...bulkList, { slug: unusedCat.slug, quantity: 1 }]);
    }
  }

  function removeBulkRow(index: number) {
    if (bulkList.length <= 1) return;
    setBulkList(bulkList.filter((_, i) => i !== index));
  }

  function updateBulkRow(index: number, slug: string, quantity: number) {
    const next = [...bulkList];
    next[index] = { slug, quantity: Math.max(1, Math.min(100, quantity)) };
    setBulkList(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    // Validation
    const cleanDigits = phone.replace(/\D/g, "");
    if (cleanDigits.length < 10) {
      setErrorMsg("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!pickupDate) {
      setErrorMsg("Please select a pickup date.");
      return;
    }

    // Build vehicle requirements
    const vehicleRequirements = isBulkMode
      ? bulkList.map((item) => {
          const cat = categories.find((c) => c.slug === item.slug);
          return {
            categoryId: cat?.id || item.slug,
            quantity: item.quantity,
          };
        })
      : [
          {
            categoryId:
              categories.find((c) => c.slug === singleCategorySlug)?.id || singleCategorySlug,
            quantity: parseInt(singleQuantity, 10) || 1,
          },
        ];

    setLoading(true);

    try {
      const payload = {
        name: name.trim(),
        phone: cleanDigits,
        email: email.trim() || undefined,
        serviceType,
        tripType,
        pickupLocation: pickupLocation.trim(),
        dropLocation: dropLocation.trim() || undefined,
        pickupDate,
        pickupTime: pickupTime || undefined,
        returnDate: returnDate || undefined,
        durationDays: parseInt(durationDays, 10) || 1,
        passengerCount: parseInt(passengerCount, 10) || 1,
        vehicleRequirements,
        specialRequests: specialRequests.trim() || undefined,
      };

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to submit booking enquiry.");
      }

      // Generate WhatsApp link with full business and trip context
      const waText = [
        `*Trip Enquiry — Ref: #${data.reference}*`,
        `To: Sonu Raj Tour and Travels (Bus Stand, Rajgir, Nalanda, Bihar)`,
        `Customer Name: ${name}`,
        `Contact: +91 ${cleanDigits}`,
        `Service: ${serviceTypes.find((s) => s.value === serviceType)?.label || serviceType}`,
        `Pickup Location: ${pickupLocation}`,
        dropLocation ? `Destination: ${dropLocation}` : null,
        `Date of Travel: ${pickupDate} ${pickupTime ? `at ${pickupTime}` : ""}`,
        `Duration: ${durationDays} day(s)`,
        `Total Passengers: ${passengerCount}`,
        isBulkMode
          ? `Bulk Fleet: ${bulkList.map((b) => `${b.quantity}x ${categories.find((c) => c.slug === b.slug)?.name}`).join(", ")}`
          : `Vehicle Required: ${singleQuantity}x ${categories.find((c) => c.slug === singleCategorySlug)?.name}`,
        specialRequests ? `Special Requests: ${specialRequests}` : null,
        ``,
        `Hello Sonu Raj Travels! I submitted this travel request on your website. Please check vehicle availability and send me an itemized quotation.`,
      ]
        .filter(Boolean)
        .join("\n");

      const waUrl = formatWhatsAppUrl(defaultConfig.whatsapp, waText);

      setSuccessData({
        reference: data.reference,
        customerName: name,
        phone: cleanDigits,
        whatsappUrl: waUrl,
      });
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Success view
  if (successData) {
    return (
      <div className="rounded-3xl border border-black/10 bg-white p-6 sm:p-10 shadow-soft text-ink animate-in fade-in zoom-in-95 duration-200">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-6">
          <CheckCircle2 size={36} />
        </div>

        <span className="inline-block rounded-full bg-gold/20 px-3.5 py-1 text-xs font-bold text-ink uppercase tracking-wider mb-3">
          Enquiry Received
        </span>

        <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight">
          Thank you, {successData.customerName}!
        </h3>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          Your travel request has been logged with Sonu Raj Tour and Travels under Reference ID:
        </p>

        <div className="mt-4 inline-flex items-center gap-3 rounded-2xl border border-gold/40 bg-cream px-5 py-3">
          <span className="text-xs uppercase tracking-widest text-slate-500 font-medium">Reference Code:</span>
          <span className="text-xl font-bold tracking-wider text-ink font-mono">{successData.reference}</span>
        </div>

        <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-200/80 p-5 space-y-2.5 text-xs text-slate-600">
          <p className="font-semibold text-slate-800">What happens next?</p>
          <p>1. Our Rajgir travel desk reviews fleet availability and calculates an itemized quotation.</p>
          <p>2. We will contact you at <strong>+91 {successData.phone}</strong> with the confirmed rate.</p>
          <p>3. Once you accept the quotation, you can pay a token deposit online or via UPI to lock in your vehicles.</p>
        </div>

        {/* WhatsApp Send Alert */}
        <div className="mt-4 rounded-2xl border border-emerald-300 bg-emerald-50/80 p-4 text-xs text-emerald-950 flex items-start gap-2.5">
          <MessageCircle size={18} className="text-[#25D366] shrink-0 mt-0.5" />
          <div>
            <strong className="block font-bold">Important step for WhatsApp enquiries:</strong>
            <span>
              Clicking below opens WhatsApp with your trip details pre-filled. You must press <strong>Send</strong> in WhatsApp to submit your message directly to Sonu Raj Tour and Travels (+91 7979053656).
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <a
            href={successData.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-bold text-white shadow hover:opacity-95 transition"
          >
            <MessageCircle size={18} />
            Send Details on WhatsApp
          </a>

          <Link
            href={`/booking-status?ref=${encodeURIComponent(successData.reference)}&phone=${encodeURIComponent(successData.phone)}`}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-white hover:bg-slate-800 transition"
          >
            <Search size={16} />
            Track Booking Status
          </Link>
        </div>

        <button
          onClick={() => {
            setSuccessData(null);
            setName("");
            setPhone("");
            setSpecialRequests("");
          }}
          className="mt-6 w-full text-center text-xs text-slate-400 hover:text-slate-700 underline"
        >
          Submit another request
        </button>
      </div>
    );
  }

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-gold focus:ring-2 focus:ring-gold/20";
  const labelClass = "block text-xs font-semibold text-ink/80 tracking-wide";

  return (
    <div className="rounded-3xl border border-black/10 bg-white p-5 sm:p-8 shadow-soft">
      {/* Header & Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-black/8">
        <div>
          <p className="eyebrow text-gold font-bold">Trip Enquiry</p>
          <h3 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
            Request a Travel Quotation
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Every booking is reviewed by our team. Chauffeur included in all rides.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex rounded-full bg-cream p-1 border border-black/5 self-start sm:self-center">
          <button
            type="button"
            onClick={() => setIsBulkMode(false)}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              !isBulkMode ? "bg-ink text-white shadow-sm" : "text-slate-600 hover:text-ink"
            }`}
          >
            <Car size={13} /> Single Vehicle
          </button>
          <button
            type="button"
            onClick={() => setIsBulkMode(true)}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              isBulkMode ? "bg-ink text-white shadow-sm" : "text-slate-600 hover:text-ink"
            }`}
          >
            <Layers size={13} /> Bulk / Event Fleet
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
          <AlertCircle size={16} className="shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Contact Info */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-1">
            <label className={labelClass}>
              Full Name *
              <input
                type="text"
                required
                className={inputClass}
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
          </div>
          <div className="sm:col-span-1">
            <label className={labelClass}>
              Mobile Number (India) *
              <div className="relative mt-1.5">
                <span className="absolute left-3 top-2.5 text-xs font-semibold text-slate-500">
                  +91
                </span>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  className="w-full rounded-xl border border-black/10 bg-white pl-12 pr-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-gold focus:ring-2 focus:ring-gold/20"
                  placeholder="98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                />
              </div>
            </label>
          </div>
          <div className="sm:col-span-1">
            <label className={labelClass}>
              Email Address <span className="text-slate-400 font-normal">(Optional)</span>
              <input
                type="email"
                className={inputClass}
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
          </div>
        </div>

        {/* Service and Trip Type */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>
              Service Type *
              <select
                className={inputClass}
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                {serviceTypes.map((st) => (
                  <option key={st.value} value={st.value}>
                    {st.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div>
            <label className={labelClass}>
              Trip Type *
              <select
                className={inputClass}
                value={tripType}
                onChange={(e) => setTripType(e.target.value)}
              >
                {tripTypes.map((tt) => (
                  <option key={tt.value} value={tt.value}>
                    {tt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Pickup & Destination */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>
              <span className="flex items-center gap-1">
                <MapPin size={13} className="text-gold" /> Pickup Location *
              </span>
              <input
                type="text"
                required
                className={inputClass}
                placeholder="Airport Terminal, Hotel, or Address"
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
              />
            </label>
          </div>
          <div>
            <label className={labelClass}>
              <span className="flex items-center gap-1">
                <MapPin size={13} className="text-slate-400" /> Destination / Drop Location
              </span>
              <input
                type="text"
                className={inputClass}
                placeholder="City, Hotel, or Local Area"
                value={dropLocation}
                onChange={(e) => setDropLocation(e.target.value)}
              />
            </label>
          </div>
        </div>

        {/* Schedule & Duration */}
        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label className={labelClass}>
              <span className="flex items-center gap-1">
                <Calendar size={13} className="text-gold" /> Pickup Date *
              </span>
              <input
                type="date"
                required
                min={new Date().toISOString().split("T")[0]}
                className={inputClass}
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
              />
            </label>
          </div>
          <div>
            <label className={labelClass}>
              <span className="flex items-center gap-1">
                <Clock size={13} className="text-slate-400" /> Pickup Time
              </span>
              <input
                type="time"
                className={inputClass}
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
              />
            </label>
          </div>
          <div>
            <label className={labelClass}>
              Trip Duration (Days) *
              <input
                type="number"
                min="1"
                max="365"
                required
                className={inputClass}
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
              />
            </label>
          </div>
          <div>
            <label className={labelClass}>
              <span className="flex items-center gap-1">
                <Users size={13} className="text-gold" /> Total Passengers *
              </span>
              <input
                type="number"
                min="1"
                max="500"
                required
                className={inputClass}
                value={passengerCount}
                onChange={(e) => setPassengerCount(e.target.value)}
              />
            </label>
          </div>
        </div>

        {/* VEHICLE REQUIREMENT SECTION */}
        <div className="rounded-2xl border border-black/8 bg-cream/70 p-4 sm:p-5">
          {!isBulkMode ? (
            /* Single Vehicle Selection */
            <div className="grid gap-4 sm:grid-cols-3 items-end">
              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Preferred Vehicle Category *
                  <select
                    className={inputClass}
                    value={singleCategorySlug}
                    onChange={(e) => setSingleCategorySlug(e.target.value)}
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name} — {c.tagline}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="sm:col-span-1">
                <label className={labelClass}>
                  Number of Vehicles *
                  <input
                    type="number"
                    min="1"
                    max="100"
                    required
                    className={inputClass}
                    value={singleQuantity}
                    onChange={(e) => setSingleQuantity(e.target.value)}
                  />
                </label>
              </div>
            </div>
          ) : (
            /* Bulk Multi-Vehicle Selection */
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-ink">
                    Bulk Vehicle Configuration (Up to 100 Vehicles)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Add different categories required for your wedding or corporate event:
                  </p>
                </div>
                {bulkList.length < categories.length && (
                  <button
                    type="button"
                    onClick={addBulkRow}
                    className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700"
                  >
                    <Plus size={13} /> Add Category
                  </button>
                )}
              </div>

              <div className="space-y-2 pt-1">
                {bulkList.map((row, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row items-center gap-2 bg-white p-2.5 rounded-xl border border-black/5"
                  >
                    <div className="flex-1 w-full">
                      <select
                        className="w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-xs outline-none"
                        value={row.slug}
                        onChange={(e) => updateBulkRow(idx, e.target.value, row.quantity)}
                      >
                        {categories.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name} ({c.tagline})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <span className="text-xs text-slate-500 font-medium">Qty:</span>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        className="w-20 rounded-lg border border-black/10 px-3 py-2 text-xs font-bold text-center outline-none"
                        value={row.quantity}
                        onChange={(e) => updateBulkRow(idx, row.slug, parseInt(e.target.value, 10) || 1)}
                      />
                      {bulkList.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeBulkRow(idx)}
                          className="p-2 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50"
                          title="Remove category"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Notes & Special Requests */}
        <div>
          <label className={labelClass}>
            Special Instructions / Flight Details / Luggage Notes
            <textarea
              rows={2}
              className={`${inputClass} resize-y`}
              placeholder="E.g. Flight AI-102 arriving at 3:00 PM, senior citizens travelling, wedding luggage, child seat needed..."
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
            />
          </label>
        </div>

        {/* Submit Button */}
        <div>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-4 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60 shadow-md"
          >
            {loading ? (
              <span>Submitting Your Travel Request...</span>
            ) : (
              <>
                <span>Request Availability & Quotation</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
          <p className="mt-3 text-center text-[11px] text-slate-500">
            🔒 Strictly an enquiry. No automatic confirmation or advance payment charged at this stage.
          </p>
        </div>
      </form>
    </div>
  );
}
