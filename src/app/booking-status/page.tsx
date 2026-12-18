"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Script from "next/script";
import {
  Search,
  CheckCircle2,
  Clock,
  Car,
  MapPin,
  Calendar,
  CreditCard,
  AlertCircle,
  ShieldCheck,
  MessageCircle,
  FileText,
  UserCheck,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { formatINR } from "@/lib/pricing";
import { formatWhatsAppUrl, defaultConfig } from "@/lib/config";

declare global {
  interface Window {
    Razorpay: any;
  }
}

function StatusTrackerContent() {
  const searchParams = useSearchParams();
  const [reference, setReference] = useState(searchParams.get("ref") || "");
  const [phone, setPhone] = useState(searchParams.get("phone") || "");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [booking, setBooking] = useState<any | null>(null);

  // Payment states
  const [paying, setPaying] = useState(false);
  const [paymentSuccessMsg, setPaymentSuccessMsg] = useState<string | null>(null);

  // If query params are present on initial load, auto-fetch
  useEffect(() => {
    const qRef = searchParams.get("ref");
    const qPhone = searchParams.get("phone");
    if (qRef && qPhone) {
      lookupBooking(qRef, qPhone);
    }
  }, [searchParams]);

  async function lookupBooking(refToSearch: string, phoneToSearch: string) {
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/bookings/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: refToSearch.trim(),
          phone: phoneToSearch.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Booking not found.");
      }

      setBooking(data.booking);
    } catch (err: any) {
      setBooking(null);
      setErrorMsg(err.message || "Failed to find booking.");
    } finally {
      setLoading(false);
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!reference.trim() || !phone.trim()) {
      setErrorMsg("Please enter both the booking reference code and your mobile number.");
      return;
    }
    lookupBooking(reference, phone);
  }

  // Handle Razorpay Payment for Token
  async function handlePayToken() {
    if (!booking || !booking.quotation) return;
    setPaying(true);
    setErrorMsg(null);

    try {
      // 1. Create order on server
      const orderRes = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: booking.id,
          amount: booking.quotation.tokenAmountRequired,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData.error || "Unable to initiate payment.");
      }

      // If Razorpay SDK is available on window
      if (typeof window.Razorpay !== "undefined" && !orderData.isTestMock) {
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_placeholder_key",
          amount: orderData.amount,
          currency: orderData.currency,
          name: defaultConfig.name,
          description: `Token Deposit for Trip #${booking.reference}`,
          order_id: orderData.orderId,
          handler: async function (response: any) {
            // Verify signature on server
            const verifyRes = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                bookingId: booking.id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyRes.ok) {
              setPaymentSuccessMsg("Token payment verified successfully! Your booking is now CONFIRMED.");
              // Reload booking status
              lookupBooking(reference, phone);
            } else {
              setErrorMsg(verifyData.error || "Payment verification failed.");
            }
          },
          prefill: {
            name: booking.customer.name,
            contact: phone,
          },
          theme: {
            color: "#c9a96e",
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        // Safe development simulation mode (when running with test credentials)
        const mockPaymentId = `pay_mock_${Date.now()}`;
        const mockSignature = `mock_sig_${orderData.orderId}_${mockPaymentId}`;

        const verifyRes = await fetch("/api/payments/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingId: booking.id,
            razorpayOrderId: orderData.orderId,
            razorpayPaymentId: mockPaymentId,
            razorpaySignature: mockSignature,
          }),
        });

        const verifyData = await verifyRes.json();
        if (verifyRes.ok) {
          setPaymentSuccessMsg(
            "Test Mode Payment: Token recorded and signature verified! Booking updated to CONFIRMED."
          );
          lookupBooking(reference, phone);
        } else {
          setErrorMsg(verifyData.error || "Simulation failed.");
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Payment process failed.");
    } finally {
      setPaying(false);
    }
  }

  // Status mapping
  const statusLabels: Record<string, { label: string; color: string; desc: string }> = {
    PENDING_REVIEW: {
      label: "Pending Operations Review",
      color: "bg-amber-100 text-amber-800 border-amber-300",
      desc: "Our travel desk is verifying fleet availability and preparing your quotation.",
    },
    QUOTATION_SENT: {
      label: "Quotation Ready",
      color: "bg-blue-100 text-blue-800 border-blue-300",
      desc: "Your quotation has been prepared. Review the fare breakdown below.",
    },
    AWAITING_TOKEN: {
      label: "Awaiting Token Deposit",
      color: "bg-purple-100 text-purple-800 border-purple-300",
      desc: "Quotation accepted. Please pay the token deposit to guarantee your fleet.",
    },
    CONFIRMED: {
      label: "Booking Confirmed",
      color: "bg-emerald-100 text-emerald-800 border-emerald-300",
      desc: "Token received! Your vehicles and chauffeur are locked in.",
    },
    IN_PROGRESS: {
      label: "Trip in Progress",
      color: "bg-indigo-100 text-indigo-800 border-indigo-300",
      desc: "Your journey is active. Safe travels!",
    },
    COMPLETED: {
      label: "Trip Completed",
      color: "bg-slate-100 text-slate-800 border-slate-300",
      desc: "Thank you for travelling with us.",
    },
    CANCELLED: {
      label: "Cancelled",
      color: "bg-red-100 text-red-800 border-red-300",
      desc: "This booking request was cancelled.",
    },
  };

  const steps = ["PENDING_REVIEW", "QUOTATION_SENT", "CONFIRMED", "COMPLETED"];
  const currentStepIndex = steps.indexOf(booking?.status) !== -1 ? steps.indexOf(booking?.status) : 1;

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      {/* Header Banner */}
      <section className="bg-ink text-white py-14 border-b border-white/10">
        <div className="container-shell">
          <p className="eyebrow text-gold font-bold">Secure Verification</p>
          <h1 className="mt-2 text-3xl sm:text-5xl font-semibold tracking-tight">
            Track Booking & View Quotation
          </h1>
          <p className="mt-3 text-xs sm:text-sm text-white/70 max-w-2xl leading-relaxed">
            Enter your unique Booking Reference (e.g. TT-2026-1001) and registered 10-digit mobile number to track status and review quotations.
          </p>
        </div>
      </section>

      {/* Lookup Form */}
      <section className="container-shell py-12">
        <div className="max-w-2xl mx-auto rounded-3xl border border-black/8 bg-white p-6 sm:p-8 shadow-soft">
          <form onSubmit={handleSearchSubmit} className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Booking Reference Code *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. TT-2026-1001"
                className="w-full rounded-xl border border-black/10 px-3.5 py-2.5 text-sm uppercase font-mono tracking-wider outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
                value={reference}
                onChange={(e) => setReference(e.target.value.toUpperCase())}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Registered Mobile Number *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs font-semibold text-slate-400">
                  +91
                </span>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="98765 43210"
                  className="w-full rounded-xl border border-black/10 pl-11 pr-3.5 py-2.5 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                />
              </div>
            </div>

            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-xs font-bold text-white hover:bg-slate-800 transition disabled:opacity-60 shadow-md"
              >
                {loading ? (
                  <span>Checking Records...</span>
                ) : (
                  <>
                    <Search size={14} />
                    <span>Retrieve Booking Details</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {errorMsg && (
            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
              <AlertCircle size={16} className="shrink-0 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {paymentSuccessMsg && (
            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800">
              <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
              <span>{paymentSuccessMsg}</span>
            </div>
          )}
        </div>

        {/* BOOKING DETAILS DISPLAY */}
        {booking && (
          <div className="max-w-4xl mx-auto mt-12 space-y-8 animate-in fade-in duration-300">
            {/* Status Header Card */}
            <div className="rounded-3xl border border-black/8 bg-white p-6 sm:p-8 shadow-soft">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-black/8">
                <div>
                  <span className="text-xs uppercase tracking-widest text-slate-400 font-mono">
                    Reference #{booking.reference}
                  </span>
                  <h2 className="mt-1 text-2xl font-bold text-ink">
                    Trip Status Overview
                  </h2>
                </div>

                <div className="self-start sm:self-center">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold border ${
                      statusLabels[booking.status]?.color || "bg-slate-100 text-slate-800"
                    }`}
                  >
                    <Clock size={13} />
                    {statusLabels[booking.status]?.label || booking.status}
                  </span>
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-600">
                {statusLabels[booking.status]?.desc}
              </p>

              {/* Progress Steps */}
              <div className="mt-8 grid grid-cols-4 gap-2 pt-2 text-center text-xs">
                {["Review", "Quotation", "Confirmed", "Completed"].map((st, i) => {
                  const isDone = i <= currentStepIndex;
                  return (
                    <div key={st} className="flex flex-col items-center">
                      <div
                        className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs mb-1.5 transition ${
                          isDone ? "bg-gold text-ink" : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {isDone ? <CheckCircle2 size={16} /> : i + 1}
                      </div>
                      <span className={`text-[11px] font-semibold ${isDone ? "text-ink" : "text-slate-400"}`}>
                        {st}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Itinerary & Vehicle Card */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-3xl border border-black/8 bg-white p-6 shadow-soft space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gold flex items-center gap-2">
                  <MapPin size={15} /> Itinerary & Route
                </h3>

                <div className="space-y-3 text-xs text-slate-700">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Service Type</span>
                    <strong className="text-sm capitalize text-ink">
                      {booking.serviceType.replace("_", " ")} ({booking.tripType.replace("_", " ")})
                    </strong>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Pickup Point</span>
                    <p className="font-medium text-ink">{booking.pickupLocation}</p>
                  </div>

                  {booking.dropLocation && (
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase">Destination</span>
                      <p className="font-medium text-ink">{booking.dropLocation}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-black/5">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase">Departure</span>
                      <p className="font-medium text-ink">
                        {new Date(booking.pickupDateTime).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase">Duration</span>
                      <p className="font-medium text-ink">{booking.durationDays} Day(s)</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-black/8 bg-white p-6 shadow-soft space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gold flex items-center gap-2">
                  <Car size={15} /> Vehicles & Chauffeurs
                </h3>

                <div className="space-y-3 text-xs text-slate-700">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Requested Fleet</span>
                    <ul className="mt-1 space-y-1">
                      {booking.vehicleRequirements?.map((v: any, idx: number) => (
                        <li key={idx} className="font-semibold text-ink">
                          • {v.quantity}x {v.categoryName} {v.notes ? `(${v.notes})` : ""}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {booking.assignedVehicles && booking.assignedVehicles.length > 0 ? (
                    <div className="pt-2 border-t border-black/5">
                      <span className="text-slate-400 block text-[10px] uppercase mb-1">
                        Allocated Fleet & Drivers
                      </span>
                      <div className="space-y-2">
                        {booking.assignedVehicles.map((av: any, i: number) => (
                          <div key={i} className="bg-cream p-2.5 rounded-xl border border-black/5">
                            <p className="font-bold text-ink">
                              {av.vehicleName} ({av.registrationNumber})
                            </p>
                            <p className="text-[11px] text-slate-500">
                              Driver: {av.driverName} • {av.driverPhone}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-black/5 text-slate-500 text-[11px]">
                      Specific driver and vehicle registration details are allocated once the quotation is confirmed.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* QUOTATION & PAYMENT CARD */}
            {booking.quotation ? (
              <div className="rounded-3xl border border-gold/40 bg-white p-6 sm:p-8 shadow-soft">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2 text-gold font-bold text-xs uppercase tracking-wider">
                    <FileText size={16} />
                    <span>Approved Fare Quotation</span>
                  </div>
                  <a
                    href={`/api/bookings/invoice?ref=${booking.reference}&phone=${phone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-bold text-ink hover:border-gold hover:text-gold transition shadow-sm self-start sm:self-auto"
                  >
                    <FileText size={13} className="text-gold" />
                    <span>Print / Download PDF Invoice</span>
                  </a>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-ink">
                  Detailed Quotation Breakdown
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Itemized rates calculated by operations desk for your itinerary.
                </p>

                <div className="mt-6 rounded-2xl bg-cream/70 p-5 space-y-2.5 text-xs text-slate-700">
                  <div className="flex justify-between">
                    <span>Base Vehicle Hire Fare:</span>
                    <span className="font-semibold text-ink">{formatINR(booking.quotation.baseFare)}</span>
                  </div>
                  {booking.quotation.driverAllowance > 0 && (
                    <div className="flex justify-between">
                      <span>Driver Daily Allowance:</span>
                      <span className="font-semibold text-ink">{formatINR(booking.quotation.driverAllowance)}</span>
                    </div>
                  )}
                  {booking.quotation.tollAndTaxes > 0 && (
                    <div className="flex justify-between">
                      <span>Estimated Tolls & Highway Taxes:</span>
                      <span className="font-semibold text-ink">{formatINR(booking.quotation.tollAndTaxes)}</span>
                    </div>
                  )}
                  {booking.quotation.nightCharges > 0 && (
                    <div className="flex justify-between">
                      <span>Night Driving Charges:</span>
                      <span className="font-semibold text-ink">{formatINR(booking.quotation.nightCharges)}</span>
                    </div>
                  )}
                  {booking.quotation.discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Promotional Discount:</span>
                      <span className="font-semibold">-{formatINR(booking.quotation.discount)}</span>
                    </div>
                  )}

                  <div className="pt-3 border-t border-black/10 flex justify-between text-base font-bold text-ink">
                    <span>Total Trip Amount:</span>
                    <span className="text-gold font-mono">{formatINR(booking.quotation.totalAmount)}</span>
                  </div>

                  <div className="pt-2 flex justify-between text-xs text-slate-600 font-medium">
                    <span>Token Advance to Confirm Booking:</span>
                    <span className="text-ink font-bold font-mono">
                      {formatINR(booking.quotation.tokenAmountRequired)}
                    </span>
                  </div>
                </div>

                {booking.quotation.termsAndConditions && (
                  <p className="mt-4 text-[11px] leading-5 text-slate-500">
                    <strong>Note:</strong> {booking.quotation.termsAndConditions}
                  </p>
                )}

                {/* PAYMENT SECTION */}
                {booking.status === "CONFIRMED" || booking.status === "COMPLETED" ? (
                  <div className="mt-6 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-800 flex items-center gap-3">
                    <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
                    <div>
                      <strong>Token Advance Received & Verified!</strong>
                      <p className="mt-0.5 text-[11px]">
                        Remaining balance of{" "}
                        {formatINR(booking.quotation.totalAmount - booking.quotation.tokenAmountRequired)}{" "}
                        is payable to the chauffeur or company upon journey completion.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="mt-6 pt-4 border-t border-black/8 flex flex-col sm:flex-row gap-3 items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-ink">Ready to confirm your vehicles?</p>
                      <p className="text-[11px] text-slate-500">
                        Pay the {formatINR(booking.quotation.tokenAmountRequired)} advance online via Razorpay.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handlePayToken}
                      disabled={paying}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-xs font-bold text-ink hover:bg-white hover:border-gold border border-transparent transition shadow-md disabled:opacity-60"
                    >
                      <CreditCard size={15} />
                      <span>{paying ? "Processing Payment..." : `Pay Token ${formatINR(booking.quotation.tokenAmountRequired)}`}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-3xl border border-black/8 bg-white p-8 text-center shadow-soft space-y-3">
                <Clock size={32} className="mx-auto text-gold" />
                <h4 className="text-base font-bold text-ink">Quotation in Progress</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto leading-5">
                  Our operations team is calculating your itinerary fare. You will receive an update once the quote is ready.
                </p>
                <div className="pt-2 flex flex-col items-center gap-1.5">
                  <a
                    href={formatWhatsAppUrl(
                      defaultConfig.whatsapp,
                      `Hello Sonu Raj Tour and Travels! I am following up on booking #${booking.reference} (Customer: ${booking.customer.name}). Could you share an update on the quotation?`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-bold text-white shadow hover:opacity-95"
                  >
                    <MessageCircle size={15} /> Inquire on WhatsApp (+91 7979053656)
                  </a>
                  <span className="text-[10px] text-slate-400">
                    (Press Send in WhatsApp to deliver your inquiry to our Rajgir desk)
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <WhatsAppFloat />
      <Footer />
    </>
  );
}

export default function BookingStatusPage() {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />
      <Suspense fallback={<div className="p-12 text-center">Loading tracker...</div>}>
        <StatusTrackerContent />
      </Suspense>
    </div>
  );
}
