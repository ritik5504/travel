"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Clock,
  Navigation,
  CheckCircle2,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { defaultConfig, formatWhatsAppUrl, getGoogleMapsDirectionsUrl } from "@/lib/config";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const waUrl = formatWhatsAppUrl(
    defaultConfig.whatsapp,
    "Hello Sonu Raj Tour and Travels! I am reaching out from your website contact page regarding vehicle hire."
  );

  const directionsUrl =
    "https://www.google.com/maps/dir/?api=1&destination=25.02620107568841,85.4174316913603";

  const mapUrl =
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d909.3204524735947!2d85.4174316913603!3d25.02620107568841!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39f2eff5239d2a17%3A0xe4620df965763243!2sMaa%20Laxmi%20Mobile%20Centre!5e0!3m2!1sen!2sin!4v1793534139193!5m2!1sen!2sin";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      {/* Header */}
      <section className="bg-ink text-white py-16 border-b border-white/10">
        <div className="container-shell">
          <p className="eyebrow text-gold font-bold">Official Business Contact</p>
          <h1 className="mt-2 text-3xl sm:text-5xl font-semibold tracking-tight">
            Contact Sonu Raj Tour and Travels
          </h1>
          <p className="mt-3 text-xs sm:text-sm text-white/70 max-w-2xl leading-relaxed">
            Based at Bus Stand, Rajgir, Nalanda, Bihar. Reach out for vehicle bookings, local sightseeing packages, airport transfers, weddings, and outstation trips.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="container-shell py-16">
        {/* Official Details Highlight Card */}
        <div className="mb-12 rounded-3xl border border-gold/40 bg-ink p-8 text-white shadow-soft">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <span className="text-xs uppercase tracking-widest text-gold font-mono block mb-1">
                Headquarters & Travel Desk
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Sonu Raj Tour and Travels
              </h2>
              <div className="mt-4 space-y-2 text-sm text-white/80">
                <p className="flex items-start gap-2">
                  <MapPin size={18} className="text-gold shrink-0 mt-0.5" />
                  <span>
                    <strong>Address:</strong> Bus Stand, Rajgir, Nalanda, Bihar, India
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <MessageCircle size={18} className="text-[#25D366] shrink-0" />
                  <span>
                    <strong>WhatsApp / Enquiry:</strong> +91 9905870990
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone size={18} className="text-gold shrink-0" />
                  <span>
                    <strong>Phone Call:</strong> +91 9905870990
                  </span>
                </p>
              </div>
            </div>

            {/* 4 Required Action Buttons */}
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 md:justify-end">
              <Link
                href="/book"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gold px-6 py-3.5 text-xs font-bold text-ink hover:bg-white transition shadow-md"
              >
                <span>Book a Vehicle</span>
                <ArrowUpRight size={14} />
              </Link>

              <Link
                href="/book"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-xs font-semibold text-white hover:border-gold hover:text-gold transition"
              >
                <span>Get a Quote</span>
              </Link>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-xs font-bold text-white hover:opacity-90 transition shadow-md"
              >
                <MessageCircle size={15} />
                <span>Contact on WhatsApp</span>
              </a>

              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-gold/50 bg-gold/10 px-6 py-3.5 text-xs font-semibold text-gold hover:bg-gold hover:text-ink transition"
              >
                <Navigation size={14} />
                <span>Get Directions</span>
              </a>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-white/10 text-xs text-white/60 flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
            <span>
              <strong>Note on WhatsApp:</strong> Clicking will open the chat with your enquiry message pre-filled. You must press <strong>Send</strong> in WhatsApp to submit your message.
            </span>
          </div>
        </div>

        {/* Detailed Grid */}
        <div className="grid gap-12 lg:grid-cols-2 items-start">
          {/* Left Column: Direct Info */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-black/8 bg-white p-7 shadow-soft space-y-6">
              <h3 className="text-xl font-bold text-ink">Office & Channels</h3>

              <div className="space-y-4 text-xs text-slate-700">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-gold">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Location Address</span>
                    <strong className="text-sm text-ink block">Sonu Raj Tour and Travels</strong>
                    <p className="text-xs text-slate-700">Bus Stand, Rajgir, Nalanda, Bihar, India</p>
                    <div className="mt-2">
                      <a
                        href={directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-gold/10 px-3 py-1 text-xs font-bold text-gold hover:bg-gold hover:text-ink transition"
                      >
                        <Navigation size={12} /> Get Directions on Google Maps
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-[#25D366]">
                    <MessageCircle size={18} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">WhatsApp Enquiries</span>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-base font-bold text-[#25D366] hover:underline"
                    >
                      +91 9905870990
                    </a>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Chat directly with our Rajgir operations team. (Press Send in WhatsApp to deliver).
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-gold">
                    <Phone size={18} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Voice Calling</span>
                    <a
                      href={`tel:${defaultConfig.phone.replace(/\s+/g, "")}`}
                      className="text-sm font-bold text-ink hover:text-gold transition"
                    >
                      +91 9905870990
                    </a>
                    <p className="text-[11px] text-slate-500 mt-0.5">Direct phone call for booking enquiries and dispatch updates.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-gold">
                    <Mail size={18} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Email Address</span>
                    <a
                      href={`mailto:${defaultConfig.email}`}
                      className="text-sm font-bold text-ink hover:text-gold transition"
                    >
                      {defaultConfig.email}
                    </a>
                    <p className="text-[11px] text-slate-500 mt-0.5">Formal tour quotations and corporate booking requests.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-black/8 bg-white p-7 shadow-soft space-y-3 text-xs text-slate-600">
              <div className="flex items-center gap-2 text-gold font-bold text-sm">
                <ShieldCheck size={18} />
                <span>Operating Standards</span>
              </div>
              <p>
                All vehicles booked with Sonu Raj Tour and Travels include an experienced commercial driver with All-India tourist permits, comprehensive passenger insurance, and verified background checks.
              </p>
              <p>
                Submitting a request creates an enquiry reviewed by our desk. Final quotations are confirmed with you prior to token advance payment.
              </p>
            </div>
          </div>

          {/* Right Column: Contact Message Form */}
          <div className="rounded-3xl border border-black/8 bg-white p-7 sm:p-9 shadow-soft">
            <h3 className="text-xl font-bold text-ink">Send a Message to Sonu Raj Travels</h3>
            <p className="mt-1 text-xs text-slate-500">
              Leave your contact details and message below. Our Rajgir desk will follow up promptly:
            </p>

            {submitted ? (
              <div className="mt-8 rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-emerald-800 text-center space-y-2">
                <CheckCircle2 size={36} className="mx-auto text-emerald-600" />
                <h4 className="text-base font-bold">Message Received!</h4>
                <p className="text-xs text-slate-600">
                  Thank you, {name}. Our team from Bus Stand, Rajgir will contact you at <strong>+91 {phone}</strong> shortly.
                </p>
                <div className="pt-3">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-bold text-white shadow"
                  >
                    <MessageCircle size={14} /> Also Message on WhatsApp (+91 9905870990)
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Full name"
                    className="w-full rounded-xl border border-black/10 px-3.5 py-2.5 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-black/10 px-3.5 py-2.5 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Message / Trip Enquiry *
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Describe your travel plan, vehicle requirement, dates or questions..."
                    className="w-full rounded-xl border border-black/10 px-3.5 py-2.5 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-full bg-ink py-3 text-xs font-bold text-white hover:bg-slate-800 transition shadow-md"
                >
                  Send Message to Travel Desk
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Interactive Google Map Section */}
      <section className="container-shell pb-16">
        <div className="overflow-hidden rounded-3xl border border-black/8 bg-white shadow-soft">
          <div className="p-6 border-b border-black/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold mb-1">
                <MapPin size={15} />
                <span>Visit Our Office</span>
              </div>
              <h3 className="text-xl font-bold text-ink">Sonu Raj Tour and Travels Location</h3>
              <p className="text-xs text-slate-500 mt-0.5">Bus Stand, Rajgir, Nalanda, Bihar, India</p>
            </div>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-bold text-ink hover:bg-ink hover:text-white transition shadow-sm self-start sm:self-auto"
            >
              <Navigation size={14} />
              <span>Get Directions on Google Maps</span>
            </a>
          </div>
          <div className="w-full bg-slate-100">
            <iframe
              src={mapUrl}
              width="100%"
              height="450"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              title="Sonu Raj Tour and Travels Office Location"
              className="w-full"
            />
          </div>
        </div>
      </section>

      <WhatsAppFloat />
      <Footer />
    </div>
  );
}
