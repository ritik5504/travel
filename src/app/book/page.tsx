import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BookingForm from "@/components/BookingForm";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { prisma } from "@/lib/prisma";
import { ShieldCheck, Clock, Phone, MessageCircle } from "lucide-react";
import { defaultConfig, formatWhatsAppUrl } from "@/lib/config";

export const revalidate = 60;

interface PageProps {
  searchParams: Promise<{ category?: string; service?: string }>;
}

async function BookingFormContainer({ searchParams }: PageProps) {
  const { category, service } = await searchParams;

  let categories: any[] = [];
  try {
    categories = await prisma.vehicleCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
  } catch {
    categories = [];
  }

  return (
    <BookingForm
      categories={categories}
      preselectedCategorySlug={category}
      preselectedService={service}
    />
  );
}

export default async function BookingPage(props: PageProps) {
  const waUrl = formatWhatsAppUrl(
    defaultConfig.whatsapp,
    "Hello! I am on your booking page and would like to ask a question before requesting a quote."
  );

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      {/* Header */}
      <section className="bg-ink text-white py-14 border-b border-white/10">
        <div className="container-shell">
          <p className="eyebrow text-gold font-bold">Trip Planning & Reservations</p>
          <h1 className="mt-2 text-3xl sm:text-5xl font-semibold tracking-tight">
            Book a Chauffeur-Driven Vehicle
          </h1>
          <p className="mt-3 text-xs sm:text-sm text-white/70 max-w-2xl leading-relaxed">
            Submit your trip details below. We review real fleet availability, calculate an itemized quotation, and share it with you prior to taking any token payment.
          </p>
        </div>
      </section>

      {/* Form Container */}
      <section className="container-shell py-16">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_.9fr] items-start">
          <div>
            <Suspense fallback={<div className="p-8 text-center bg-white rounded-3xl">Loading form...</div>}>
              <BookingFormContainer {...props} />
            </Suspense>
          </div>

          {/* Right Guidance Column */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-black/8 bg-white p-7 shadow-soft">
              <h3 className="text-base font-bold text-ink">Booking Policy & Clarity</h3>
              <ul className="mt-4 space-y-3.5 text-xs text-slate-600">
                <li className="flex items-start gap-2.5">
                  <ShieldCheck size={16} className="text-gold shrink-0 mt-0.5" />
                  <span>
                    <strong>Driver Always Included:</strong> We provide chauffeur-driven cars, tempo travellers, and buses only. Self-drive rental is not provided.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock size={16} className="text-gold shrink-0 mt-0.5" />
                  <span>
                    <strong>Human Review:</strong> Submitting this form creates an enquiry (`PENDING_REVIEW`). Our team reviews route logistics and availability before confirming.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck size={16} className="text-gold shrink-0 mt-0.5" />
                  <span>
                    <strong>Token Deposit:</strong> Once you accept our quotation, a 20% token deposit (payable online via Razorpay or UPI) confirms your fleet.
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border border-gold/40 bg-ink p-7 text-white shadow-soft">
              <p className="eyebrow text-gold font-bold">Have Questions First?</p>
              <h4 className="mt-2 text-lg font-bold">Direct Assistance</h4>
              <div className="mt-2 text-xs leading-5 text-white/70">
                <div className="space-y-1.5 text-xs text-white/80 border-b border-white/10 pb-3 mb-4">
                  <p className="font-bold text-white">Sonu Raj Tour and Travels</p>
                  <p className="text-[11px] text-white/70">Bus Stand, Rajgir, Nalanda, Bihar, India</p>
                  <p className="text-[11px] text-gold font-mono">WhatsApp: +91 9905870990</p>
                </div>

                If you have complex multi-city schedules, Buddhist circuit tours, or wedding fleet questions, reach out directly:
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white hover:opacity-90 transition shadow-sm"
                >
                  <MessageCircle size={15} /> WhatsApp: +91 9905870990
                </a>
                {defaultConfig.phone && (
                  <a
                    href={`tel:${defaultConfig.phone.replace(/\s+/g, "")}`}
                    className="flex items-center justify-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-gold hover:text-ink transition"
                  >
                    <Phone size={13} className="text-gold" /> Call: {defaultConfig.phone}
                  </a>
                )}
                <a
                  href={defaultConfig.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-full border border-gold/50 px-4 py-2 text-xs font-semibold text-gold hover:bg-gold hover:text-ink transition"
                >
                  <span>Get Directions to Rajgir Office</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WhatsAppFloat />
      <Footer />
    </div>
  );
}
