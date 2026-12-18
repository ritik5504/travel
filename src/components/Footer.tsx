import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck, MessageCircle, Navigation } from "lucide-react";
import { defaultConfig, formatWhatsAppUrl, getGoogleMapsDirectionsUrl } from "@/lib/config";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const waFooterUrl = formatWhatsAppUrl(
    defaultConfig.whatsapp,
    "Hello Sonu Raj Tour and Travels! I would like to inquire about your chauffeur services from Rajgir."
  );
  const directionsUrl = getGoogleMapsDirectionsUrl();

  return (
    <footer className="border-t border-black/10 bg-ink text-white pt-16 pb-12">
      <div className="container-shell">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4 pb-12 border-b border-white/10">
          {/* Col 1: Brand & Identity */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold text-ink font-bold shadow-md">
                <span className="font-serif font-black text-lg">SR</span>
              </div>
              <div>
                <span className="block text-sm font-bold tracking-[.12em] text-white">
                  SONU RAJ
                </span>
                <span className="block text-[10px] tracking-[.18em] text-gold font-semibold uppercase">
                  TOUR AND TRAVELS
                </span>
              </div>
            </Link>
            <p className="text-xs leading-6 text-white/65">
              Premier chauffeur-driven travel service based in Rajgir, Nalanda, Bihar. We provide executive sedans, Innova Crystas, Tempo Travellers, and buses for local sightseeing, Bodh Gaya trips, Patna airport transfers, weddings, and outstation journeys pan-India.
            </p>
            <div className="flex items-center gap-2 pt-1 text-[11px] text-white/50">
              <ShieldCheck size={14} className="text-gold shrink-0" />
              <span>Chauffeur Included on Every Trip • Verified Permits</span>
            </div>
          </div>

          {/* Col 2: Services */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[.18em] text-gold mb-4">
              Chauffeur Services
            </h4>
            <ul className="space-y-2.5 text-xs text-white/70">
              <li>
                <Link href="/services#airport" className="hover:text-gold transition">
                  Patna & Gaya Airport Transfers
                </Link>
              </li>
              <li>
                <Link href="/services#local" className="hover:text-gold transition">
                  Rajgir & Nalanda Sightseeing Packages
                </Link>
              </li>
              <li>
                <Link href="/services#outstation" className="hover:text-gold transition">
                  Outstation Highway Trips (Pan-India)
                </Link>
              </li>
              <li>
                <Link href="/services#weddings" className="hover:text-gold transition">
                  Weddings & Family Celebrations
                </Link>
              </li>
              <li>
                <Link href="/services#tempo" className="hover:text-gold transition">
                  Tempo Traveller Rental (12 to 26 Seater)
                </Link>
              </li>
              <li>
                <Link href="/services#bulk" className="hover:text-gold transition">
                  Large Bulk Fleet (Up to 100 Vehicles)
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Fleet & Tracking */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[.18em] text-gold mb-4">
              Explore & Track
            </h4>
            <ul className="space-y-2.5 text-xs text-white/70">
              <li>
                <Link href="/fleet" className="hover:text-gold transition">
                  Executive Sedans (Dzire, Etios)
                </Link>
              </li>
              <li>
                <Link href="/fleet" className="hover:text-gold transition">
                  Premium SUVs (Innova Crysta, Ertiga)
                </Link>
              </li>
              <li>
                <Link href="/fleet" className="hover:text-gold transition">
                  Luxury Tempo Travellers
                </Link>
              </li>
              <li>
                <Link href="/fleet" className="hover:text-gold transition">
                  Luxury Touring Coaches & Buses
                </Link>
              </li>
              <li>
                <Link href="/booking-status" className="text-gold hover:underline font-semibold">
                  Track Your Booking Status ↗
                </Link>
              </li>
              <li>
                <Link href="/policies" className="hover:text-gold transition">
                  Terms, Cancellation & Policies
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Official Address & Contact */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[.18em] text-gold mb-4">
              Official Location & Contact
            </h4>
            <ul className="space-y-3.5 text-xs text-white/75">
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="text-gold shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-white font-medium">Sonu Raj Tour and Travels</strong>
                  <span>Bus Stand, Rajgir, Nalanda, Bihar, India</span>
                  <div className="mt-2">
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold/10 px-3 py-1 text-[11px] font-semibold text-gold hover:bg-gold hover:text-ink transition"
                    >
                      <Navigation size={11} />
                      <span>Get Directions</span>
                    </a>
                  </div>
                </div>
              </li>

              <li className="flex items-center gap-2.5">
                <MessageCircle size={15} className="text-[#25D366] shrink-0" />
                <div>
                  <span className="text-[10px] uppercase text-white/50 block font-mono">WhatsApp Enquiry</span>
                  <a
                    href={waFooterUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-gold font-bold text-[#25D366]"
                  >
                    +91 9939541964 / +91 7979053656
                  </a>
                  <p className="mt-1 text-xs text-gold/90 font-medium">
                    आप डायरेक्ट बुकिंग के लिए इस नंबर पर संपर्क करें: 9939541964 / 7979053656
                  </p>
                </div>
              </li>

              <li className="flex items-center gap-2.5">
                <Phone size={14} className="text-gold shrink-0" />
                <a href={`tel:${defaultConfig.phone.replace(/\s+/g, "")}`} className="hover:text-gold font-medium">
                  +91 7979053656
                </a>
              </li>

              <li className="flex items-center gap-2.5">
                <Mail size={14} className="text-gold shrink-0" />
                <a href={`mailto:${defaultConfig.email}`} className="hover:text-gold">
                  {defaultConfig.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-white/50">
          <p>© {currentYear} {defaultConfig.name}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/policies#terms" className="hover:text-gold transition">Terms of Service</Link>
            <Link href="/policies#cancellation" className="hover:text-gold transition">Cancellation & Refund Policy</Link>
            <Link href="/policies#privacy" className="hover:text-gold transition">Privacy Policy</Link>
            <Link href="/admin/login" className="hover:text-white transition">Admin Portal</Link>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-white/5 text-[10px] text-white/40 text-center sm:text-left leading-relaxed">
          *Notice: All online requests represent booking enquiries subject to manual review of vehicle availability and owner quotation by Sonu Raj Tour and Travels. No booking is confirmed solely upon form submission. When contacting via WhatsApp, please press Send in WhatsApp to deliver your trip request.
        </div>
      </div>
    </footer>
  );
}
