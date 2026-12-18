import Link from "next/link";
import {
  Plane,
  Train,
  CarFront,
  Navigation,
  CalendarCheck,
  PartyPopper,
  Building2,
  Bus,
  Layers,
  ArrowRight,
  ShieldCheck,
  Clock,
  MapPin,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";

export const revalidate = 60;

const servicesList = [
  {
    id: "airport",
    title: "Airport Transfers (Patna & Gaya)",
    icon: Plane,
    tag: "FLIGHT TRACKING & TERMINAL PICKUPS",
    description:
      "Comfortable chauffeur-driven transfers between Rajgir/Nalanda and Patna Jay Prakash Narayan Airport (PAT) as well as Gaya International Airport (GAY). We track flight timings and provide smooth terminal pickups.",
    highlights: [
      "Patna Airport (PAT) and Gaya Airport (GAY) transfers",
      "Flight delay tracking at no extra wait penalty",
      "Executive sedans, Innova Crystas, and Tempo Travellers",
    ],
  },
  {
    id: "railway",
    title: "Railway Station Pickups & Drops",
    icon: Train,
    tag: "RAJGIR, PATNA & GAYA JUNCTION",
    description:
      "Arriving at Rajgir Railway Station, Bakhtiyarpur, Gaya Junction, or Patna Junction? Our chauffeurs coordinate in advance with passengers to ensure an effortless transition from train platform to air-conditioned comfort.",
    highlights: [
      "Advance phone check-in prior to train arrival",
      "Comfortable luggage management for family and tourist groups",
      "Available 24/7 across Rajgir, Patna, and Gaya junctions",
    ],
  },
  {
    id: "local",
    title: "Rajgir & Nalanda Sightseeing (Hourly & Day Packages)",
    icon: CarFront,
    tag: "HERITAGE, ROPEWAY & BUDDHIST CIRCUITS",
    description:
      "Dedicated car and driver at your disposal for Rajgir Ropeway, Japanese Peace Pagoda (Vishwa Shanti Stupa), Vulture's Peak (Gridhrakuta), Hot Springs (Brahmakund), Nalanda University ruins, and Pavapuri Jal Mandir.",
    highlights: [
      "Flexible packages (Half Day / Full Day / Multi-Day)",
      "Local route-savvy driver familiar with tourist timings & parking",
      "Ideal for families, Buddhist pilgrims, and tourist groups",
    ],
  },
  {
    id: "outstation",
    title: "Outstation Trips (One-Way & Round Trips)",
    icon: Navigation,
    tag: "INTERCITY HIGHWAY JOURNEYS",
    description:
      "Plan comfortable highway journeys from Rajgir and Nalanda across Bihar, Jharkhand, Uttar Pradesh, West Bengal, and pan-India (Bodh Gaya, Varanasi, Ranchi, Kolkata, Deoghar, and beyond). Experienced highway chauffeurs with commercial permits.",
    highlights: [
      "Transparent toll and state tax calculations",
      "Verified commercial All-India Tourist Permit vehicles",
      "Experienced highway drivers trained in long-distance comfort",
    ],
  },
  {
    id: "weddings",
    title: "Weddings & Family Celebrations",
    icon: CalendarCheck,
    tag: "BRIDAL LUXURY CARS & GUEST SHUTTLES",
    description:
      "Coordinated wedding transportation from beginning to end. Executive sedans, Innova Crystas for close family, and Tempo Travellers & buses for guest shuttles between hotels and banquet lawns.",
    highlights: [
      "Coordinated dispatch for multi-venue ceremonies",
      "Punctual guest shuttles between hotels and wedding venues",
      "Custom decorative flower options available on request",
    ],
  },
  {
    id: "parties",
    title: "Parties & Special Events",
    icon: PartyPopper,
    tag: "SAFE CELEBRATION CHAUFFEUR SERVICE",
    description:
      "Celebrate anniversaries, birthdays, and late-night parties without worrying about driving back. Our professional chauffeurs ensure your loved ones and friends travel safely and return comfortably at any hour.",
    highlights: [
      "Late-night pickups and return trips",
      "Multiple drop-off point coordination",
      "Strict driver sobriety and safety compliance",
    ],
  },
  {
    id: "corporate",
    title: "Corporate Delegations & Business Travel",
    icon: Building2,
    tag: "EXECUTIVE PROTOCOL & COMMUTE",
    description:
      "Executive transportation services for visiting corporate leaders, international delegations, board meetings, and client hospitality. Professional drivers fluent in Hindi and English with corporate billing support.",
    highlights: [
      "Corporate billing with GST-compliant invoices",
      "Spotless vehicles with bottled water & mobile charging",
      "NDA compliance and VIP executive protocol",
    ],
  },
  {
    id: "tempo",
    title: "Luxury Tempo Traveller Hire",
    icon: Bus,
    tag: "12, 17, 20 & 26 SEATER MINI COACHES",
    description:
      "The premier choice for large families, wedding barats, and pilgrimage groups. Featuring 2x1 push-back Maharaja recliners, wide legroom, high roof clearance, LCD entertainment, and dedicated large luggage holds.",
    highlights: [
      "Individual air conditioning vents for each passenger",
      "Reclining push-back seats with armrests",
      "Huge luggage space separate from passenger cabin",
    ],
  },
  {
    id: "bulk",
    title: "Large Group & Bulk Fleet Arrangements (Up to 100 Vehicles)",
    icon: Layers,
    tag: "MEGA EVENT LOGISTICS",
    description:
      "Need 20 SUVs, 10 Sedans, 5 Tempo Travellers, and 3 Luxury Coaches for a 500-guest summit or destination wedding? We manage comprehensive staging, on-site managers, and synchronized fleet deployment.",
    highlights: [
      "On-site fleet operations supervisor",
      "Direct radio and WhatsApp dispatch coordination",
      "Consolidated event billing and multi-day itinerary management",
    ],
  },
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      {/* Header Banner */}
      <section className="bg-ink text-white py-16 sm:py-20 border-b border-white/10">
        <div className="container-shell">
          <p className="eyebrow text-gold font-bold">Comprehensive Chauffeur Mobility</p>
          <h1 className="mt-2 text-3xl sm:text-5xl font-semibold tracking-tight">
            Our Transportation Services
          </h1>
          <p className="mt-4 max-w-2xl text-xs sm:text-sm text-white/70 leading-relaxed">
            From single executive airport pickups to coordinated 100-vehicle wedding fleets, we provide reliable, safe, and premium chauffeur-driven solutions tailored to your schedule.
          </p>
        </div>
      </section>

      {/* Services Breakdown */}
      <section className="container-shell py-16 space-y-12">
        {servicesList.map((service, index) => {
          const Icon = service.icon;
          const isEven = index % 2 === 0;

          return (
            <div
              key={service.id}
              id={service.id}
              className={`rounded-3xl border border-black/8 bg-white p-6 sm:p-10 shadow-soft grid gap-8 lg:grid-cols-12 items-center scroll-mt-28`}
            >
              <div className="lg:col-span-8 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-gold">
                    <Icon size={24} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gold bg-cream px-3 py-1 rounded-full">
                    {service.tag}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold text-ink">{service.title}</h2>

                <p className="text-xs sm:text-sm leading-6 text-slate-600">
                  {service.description}
                </p>

                <div className="pt-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Key Features:
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {service.highlights.map((h, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col justify-center items-start lg:items-end gap-4 border-t lg:border-t-0 lg:border-l border-black/8 pt-6 lg:pt-0 lg:pl-8">
                <div className="text-left lg:text-right">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest block">
                    Chauffeur Included
                  </span>
                  <span className="text-lg font-bold text-ink">Quotation On Request</span>
                </div>

                <Link
                  href={`/book?service=${service.id}`}
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-xs font-bold text-white hover:bg-gold hover:text-ink transition shadow-md"
                >
                  <span>Request Service Quote</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          );
        })}
      </section>

      {/* Safety & Compliance Strip */}
      <section className="bg-white py-12 border-y border-black/5">
        <div className="container-shell grid sm:grid-cols-3 gap-6 text-center sm:text-left">
          <div className="flex items-start gap-3">
            <ShieldCheck size={24} className="text-gold shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-ink">Commercial Tourist Permits</h4>
              <p className="mt-1 text-xs text-slate-500">
                All vehicles operate with authorized yellow commercial number plates and statutory permits.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock size={24} className="text-gold shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-ink">24/7 Operations Desk</h4>
              <p className="mt-1 text-xs text-slate-500">
                Live flight tracking and emergency dispatch support around the clock.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin size={24} className="text-gold shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-ink">Extensive Route Knowledge</h4>
              <p className="mt-1 text-xs text-slate-500">
                Chauffeurs experienced on Golden Triangle, Himalayan circuits, and intercity expressways.
              </p>
            </div>
          </div>
        </div>
      </section>

      <WhatsAppFloat />
      <Footer />
    </div>
  );
}
