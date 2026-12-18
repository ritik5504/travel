import Link from "next/link";
import HeroVideoSlider from "@/components/HeroVideoSlider";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bus,
  CalendarCheck,
  CarFront,
  Check,
  Clock,
  Headphones,
  MapPin,
  MessageCircle,
  Phone,
  Plane,
  ShieldCheck,
  Users,
  WalletCards,
  Sparkles,
  Navigation,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BookingForm from "@/components/BookingForm";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { defaultConfig, formatWhatsAppUrl, getGoogleMapsDirectionsUrl } from "@/lib/config";
import { prisma } from "@/lib/prisma";

export const revalidate = 60; // 60 seconds ISR

const services = [
  {
    icon: Plane,
    title: "Airport & Railway Transfers",
    text: "Punctual chauffeur pickups for Patna Airport (Jay Prakash Narayan), Gaya International Airport, Rajgir & Patna railway stations.",
    href: "/services#airport",
  },
  {
    icon: CarFront,
    title: "Rajgir & Nalanda Sightseeing",
    text: "Explore Rajgir Ropeway, Vulture's Peak (Gridhrakuta), Hot Springs (Brahmakund), Nalanda Ancient University ruins, and Pavapuri.",
    href: "/services#local",
  },
  {
    icon: CalendarCheck,
    title: "Weddings & Family Celebrations",
    text: "End-to-end wedding fleet logistics. Bridal luxury cars, family Innova Crystas, and coordinated guest shuttles across Bihar.",
    href: "/services#weddings",
  },
  {
    icon: Bus,
    title: "Bodh Gaya & Outstation Highway Trips",
    text: "Multi-day tourist expeditions and pilgrimage packages to Bodh Gaya, Varanasi, Kolkata, Ranchi, and outstation pan-India.",
    href: "/services#outstation",
  },
];

const benefits = [
  {
    icon: ShieldCheck,
    title: "Driver Always Included",
    text: "Every vehicle is operated by a licensed, courteous chauffeur experienced with Bihar highways, ghat sections, and heritage routes.",
  },
  {
    icon: WalletCards,
    title: "Clear, Upfront Quotation",
    text: "No hidden charges or surprise surge rates. Every quotation is verified by our travel desk before you confirm.",
  },
  {
    icon: BadgeCheck,
    title: "Single Cars to 100-Vehicle Fleets",
    text: "From an executive sedan for a day trip to massive 100-vehicle convoys for VIP delegations and destination weddings.",
  },
  {
    icon: Headphones,
    title: "Direct WhatsApp & Phone Support",
    text: "Personal attention from our Rajgir travel desk (+91 9905870990) to adjust routes, timing, and vehicle models.",
  },
];

const faqs = [
  {
    q: "Where is Sonu Raj Tour and Travels located?",
    a: "Our office and staging hub is situated at Bus Stand, Rajgir, Nalanda, Bihar, India. You can get directions using Google Maps or contact us via WhatsApp.",
  },
  {
    q: "What is the official WhatsApp number for enquiries?",
    a: "Our official WhatsApp number is +91 9905870990. Please note that when you click our WhatsApp links, a pre-filled message opens and you must press Send in WhatsApp to deliver your enquiry to our team.",
  },
  {
    q: "Is a driver included with every vehicle?",
    a: "Yes, absolutely. Sonu Raj Tour and Travels operates exclusively as a chauffeur-driven transportation service. Every car, SUV, Tempo Traveller, or bus comes with an experienced commercial driver.",
  },
  {
    q: "How does the booking process work?",
    a: "1. Submit your trip details online or via WhatsApp. 2. Our team reviews fleet availability and sends you an itemized quotation. 3. Upon your approval, a token advance confirms your booking.",
  },
  {
    q: "Do you arrange vehicles for Rajgir, Nalanda, and Bodh Gaya tours?",
    a: "Yes! We specialize in Buddhist circuit tours (Rajgir, Nalanda, Bodh Gaya, Vaishali), Patna airport transfers, family vacations, wedding guest transport, and outstation highway travel across India.",
  },
  {
    q: "Can I book multiple vehicles for a wedding or event?",
    a: "Yes. Our platform supports bulk fleet bookings up to 100 vehicles in a single enquiry (e.g. 10 Innovas + 4 Tempo Travellers + 2 Luxury Buses).",
  },
];

export default async function HomePage() {
  // Fetch active categories from database
  let categories: any[] = [];
  try {
    categories = await prisma.vehicleCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
  } catch {
    categories = [];
  }

  const waHeroUrl = formatWhatsAppUrl(
    defaultConfig.whatsapp,
    "Hello Sonu Raj Tour and Travels! I am planning a journey from Rajgir / Bihar and would like to check vehicle availability and rates."
  );

  const directionsUrl = getGoogleMapsDirectionsUrl();

  return (
    <div className="min-h-screen bg-cream text-white">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative flex min-h-[740px] items-center overflow-hidden bg-ink pb-20 pt-16 text-white sm:min-h-[800px]">
        {/* Moving Car Background Video Slider (Hill, Traffic/Highway, Wedding) */}
        <HeroVideoSlider />
        {/* Dark Gradient Overlay for Text Readability */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(10,17,23,.88) 0%, rgba(10,17,23,.58) 48%, rgba(10,17,23,.18) 100%)",
          }}
          aria-hidden="true"
        />
        <div className="container-shell relative z-10 grid items-center gap-12 lg:grid-cols-[1.15fr_.85fr]">
          <div className="max-w-2xl py-6 animate-fade-up">
            {/* Location Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-ink/75 px-4 py-1.5 text-xs text-gold backdrop-blur-md mb-6">
              <MapPin size={14} className="text-gold" />
              <span>Bus Stand, Rajgir, Nalanda, Bihar • Chauffeur-Driven Travel</span>
            </div>

            <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-.02em] sm:text-6xl lg:text-7xl font-serif">
              Travel in Comfort. <br />
              <span className="italic font-normal text-gold">Arrive in Style.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-[#A3A3A3] sm:text-lg">
              Experience comfortable, reliable and premium journeys with Sonu Raj Tour &amp; Travels. Based at Bus Stand, Rajgir &mdash; serving Nalanda, Patna, Bodh Gaya, and journeys across India.
            </p>

            {/* Required Action Buttons: Book a Vehicle, Get a Quote, Contact on WhatsApp, Get Directions */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-xs sm:text-sm font-bold text-[#080808] shadow-lg transition hover:bg-[#191919]"
              >
                <span>Book a Vehicle</span>
                <ArrowUpRight size={16} />
              </Link>

              <a
                href="#booking"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-xs sm:text-sm font-semibold text-white backdrop-blur-md transition hover:border-gold hover:text-gold"
              >
                <span>Get a Quote</span>
                <ArrowRight size={16} />
              </a>

              <a
                href={waHeroUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3.5 text-xs sm:text-sm font-bold text-white shadow-md transition hover:opacity-90"
              >
                <MessageCircle size={16} />
                <span>Contact on WhatsApp</span>
              </a>

              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-ink/80 px-5 py-3.5 text-xs sm:text-sm font-semibold text-gold hover:bg-gold hover:text-[#080808] transition"
              >
                <Navigation size={15} />
                <span>Get Directions</span>
              </a>
            </div>

            {/* Quick Metrics */}
            <div className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/15 pt-6">
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-gold">Rajgir</p>
                <p className="mt-1 text-xs text-white/70 font-medium">Headquartered at Bus Stand</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-gold">01–100</p>
                <p className="mt-1 text-xs text-white/70 font-medium">Vehicles for Events</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-gold">100%</p>
                <p className="mt-1 text-xs text-white/70 font-medium">Chauffeur Included</p>
              </div>
            </div>
          </div>

          {/* OFFICIAL BUSINESS CARD WIDGET */}
          <div className="hidden lg:block">
            <div className="ml-auto max-w-[390px] rounded-3xl border border-gold/40 bg-ink/85 p-7 shadow-2xl backdrop-blur-md text-white space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold text-[#080808] font-serif font-black text-lg">
                  SR
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-wide">
                    Sonu Raj Tour and Travels
                  </h3>
                  <span className="text-[10px] text-gold tracking-widest uppercase font-medium">
                    Official Travel Desk
                  </span>
                </div>
              </div>

              <div className="space-y-3.5 text-xs text-white/80">
                <div className="flex items-start gap-2.5">
                  <MapPin size={15} className="text-gold shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] uppercase text-white/50 block font-mono">Location</span>
                    <strong className="text-white">Bus Stand, Rajgir, Nalanda, Bihar, India</strong>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MessageCircle size={15} className="text-[#25D366] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] uppercase text-white/50 block font-mono">WhatsApp Enquiries</span>
                    <a
                      href={waHeroUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-base font-bold text-[#25D366] hover:underline"
                    >
                      +91 9905870990
                    </a>
                    <span className="block text-[10px] text-white/50 mt-0.5">
                      (Press Send in WhatsApp after clicking)
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Clock size={15} className="text-gold shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] uppercase text-white/50 block font-mono">Service Availability</span>
                    <span>24/7 Chauffeur Bookings & Travel Coordination</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 rounded-full border border-gold/60 py-2.5 text-xs font-semibold text-gold hover:bg-gold hover:text-[#080808] transition"
                >
                  <Navigation size={13} />
                  <span>Get Directions on Google Maps</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OFFICIAL DETAILS BANNER STRIP */}
      <section className="bg-ink text-white border-y border-gold/30 py-6">
        <div className="container-shell flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center md:text-left">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold text-[#080808] font-bold">
              <MapPin size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-white">
                Sonu Raj Tour and Travels &bull; Bus Stand, Rajgir, Nalanda, Bihar, India
              </p>
              <p className="text-xs text-white/70">
                Official WhatsApp Enquiry: <strong className="text-gold font-mono">+91 9905870990</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/book"
              className="rounded-full bg-gold px-4 py-2 text-xs font-bold text-[#080808] hover:bg-[#191919] transition"
            >
              Book a Vehicle
            </Link>
            <a
              href="#booking"
              className="rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white hover:text-gold hover:border-gold transition"
            >
              Get a Quote
            </a>
            <a
              href={waHeroUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#25D366] px-4 py-2 text-xs font-bold text-white hover:opacity-90 transition flex items-center gap-1.5"
            >
              <MessageCircle size={13} />
              <span>Contact on WhatsApp</span>
            </a>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-gold/50 px-4 py-2 text-xs font-semibold text-gold hover:bg-gold hover:text-[#080808] transition flex items-center gap-1.5"
            >
              <Navigation size={12} />
              <span>Get Directions</span>
            </a>
          </div>
        </div>
      </section>

      {/* 3 CORE PILLARS BANNER */}
      <section className="relative z-10 -mt-2">
        <div className="container-shell">
          <div className="grid overflow-hidden rounded-2xl bg-[#191919] shadow-soft sm:grid-cols-3 border border-black/5">
            {[
              {
                title: "Rajgir & Nalanda Specialists",
                text: "Local heritage routes, ropeway access, hot springs, and Buddhist circuit trips.",
              },
              {
                title: "Weddings & Large Delegations",
                text: "Single cars to 100-vehicle convoys across Bihar for grand functions and VIPs.",
              },
              {
                title: "Verified Commercial Chauffeurs",
                text: "All vehicles include licensed commercial drivers trained in highway and tourist protocol.",
              },
            ].map((item, i) => (
              <div
                key={item.title}
                className={`flex gap-3.5 p-6 ${
                  i ? "border-t border-black/5 sm:border-l sm:border-t-0" : ""
                }`}
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream text-gold">
                  <Check size={18} />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-white">{item.title}</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-500">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section id="services" className="container-shell py-24">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-gold font-bold">Chauffeur Mobility Services</p>
            <h2 className="mt-2 text-3xl sm:text-5xl font-semibold tracking-tight">
              Whatever your journey,{" "}
              <span className="font-serif italic font-normal">we have the right vehicle.</span>
            </h2>
          </div>
          <p className="max-w-sm text-xs sm:text-sm leading-6 text-slate-500">
            From Patna airport transfers to multi-day wedding fleets in Rajgir and outstation journeys, we handle every detail with care.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({ icon: Icon, title, text, href }, i) => (
            <article
              key={title}
              className="group rounded-2xl border border-black/8 bg-[#191919] p-7 transition duration-300 hover:-translate-y-1 hover:shadow-soft flex flex-col justify-between"
            >
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-gold transition group-hover:bg-gold group-hover:text-[#080808]">
                  <Icon size={22} />
                </div>
                <p className="mt-6 text-xs font-bold text-gold font-mono">0{i + 1}</p>
                <h3 className="mt-2 text-lg font-bold text-white">{title}</h3>
                <p className="mt-3 text-xs leading-6 text-slate-500">{text}</p>
              </div>

              <Link
                href={href}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-white transition group-hover:text-gold"
              >
                <span>Learn more</span>
                <ArrowRight size={14} />
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* FEATURED FLEET SECTION */}
      <section id="fleet" className="bg-[#191919] py-24 border-y border-black/5">
        <div className="container-shell">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="eyebrow text-gold font-bold">Sonu Raj Tour and Travels Fleet</p>
              <h2 className="mt-2 text-3xl sm:text-5xl font-semibold tracking-tight">
                Designed for comfort,{" "}
                <span className="font-serif italic font-normal">maintained for reliability.</span>
              </h2>
            </div>
            <Link
              href="/fleet"
              className="inline-flex items-center gap-1 text-xs font-bold text-gold hover:underline"
            >
              <span>View all categories & fleet</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {categories.slice(0, 3).map((car) => (
              <article
                key={car.slug}
                className="group overflow-hidden rounded-2xl border border-black/8 bg-cream flex flex-col"
              >
                <div className="relative h-60 overflow-hidden bg-slate-200">
                  <img
                    src={car.imageUrl}
                    alt={car.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-ink/85 px-3 py-1.5 text-[10px] font-bold tracking-[.14em] text-gold uppercase">
                    Chauffeur Driven
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-white">{car.name}</h3>
                    <p className="mt-1 text-xs text-slate-500">{car.tagline}</p>
                    <p className="mt-3 text-xs leading-5 text-slate-600 line-clamp-2">
                      {car.description}
                    </p>
                    <div className="mt-4 flex items-center gap-3 text-xs text-slate-600 font-medium">
                      <span className="flex items-center gap-1.5">
                        <Users size={14} className="text-gold" />
                        {car.slug === "tempo-traveller"
                          ? "Multiple Seating Options"
                          : car.slug === "suv"
                          ? "6–7 Passengers"
                          : `${car.seatingCapacity} Passengers`}
                      </span>
                      <span>•</span>
                      <span>Air Conditioned</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-black/8 flex items-center justify-between">
                    <Link
                      href={`/fleet/${car.slug}`}
                      className="text-xs font-semibold text-slate-500 hover:text-white"
                    >
                      Specifications ↗
                    </Link>
                    <Link
                      href={`/book?category=${car.slug}`}
                      className="rounded-full bg-ink px-4 py-2 text-xs font-bold text-white hover:bg-gold hover:text-[#080808] transition"
                    >
                      Book Category
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            *Vehicle photos are illustrative placeholders of our modern vehicle classes. Commercial registered vehicles are allocated upon quotation acceptance.
          </p>
        </div>
      </section>

      {/* WEDDING & CORPORATE BULK FLEET HIGHLIGHT */}
      <section className="bg-ink py-20 text-white">
        <div className="container-shell grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/5 px-3.5 py-1 text-xs text-gold mb-4">
              <span>Up to 100 Vehicles for Grand Events</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight leading-tight">
              Planning a Grand Wedding or <span className="font-serif italic font-normal text-gold">Corporate Event in Bihar?</span>
            </h2>
            <p className="mt-5 text-sm leading-7 text-white/75">
              Handling complex guest logistics across Patna Airport, Gaya, Nalanda, and Rajgir banquet lawns is our specialty. Sonu Raj Tour and Travels provides coordinated fleet management, staging, and continuous guest shuttles.
            </p>

            <ul className="mt-6 space-y-3 text-xs text-white/80">
              <li className="flex items-center gap-2.5">
                <Check size={16} className="text-gold" /> Dedicated operations supervisor on ground in Rajgir.
              </li>
              <li className="flex items-center gap-2.5">
                <Check size={16} className="text-gold" /> Mixed fleet: Sedans, Premium SUVs, Tempo Travellers & Buses.
              </li>
              <li className="flex items-center gap-2.5">
                <Check size={16} className="text-gold" /> Clear quotation and advance token booking workflow.
              </li>
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-xs font-bold text-[#080808] hover:bg-[#191919] transition shadow-md"
              >
                <span>Book Event Vehicles</span>
                <ArrowUpRight size={15} />
              </Link>
              <a
                href={waHeroUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3.5 text-xs font-bold text-white hover:opacity-90 transition shadow-md"
              >
                <MessageCircle size={15} />
                <span>Enquire via WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-md">
            <h3 className="text-lg font-bold text-gold">4-Step Booking Process</h3>
            <p className="mt-1 text-xs text-white/60">
              Transparent, verified, and managed by our Rajgir desk:
            </p>

            <div className="mt-6 space-y-5 text-xs text-white/80">
              <div className="flex gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold font-bold text-[#080808]">
                  1
                </div>
                <div>
                  <strong className="block text-white text-sm">Submit Trip Requirements</strong>
                  <span>Share your dates, pickup location, passenger count, and required vehicle categories.</span>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold font-bold text-[#080808]">
                  2
                </div>
                <div>
                  <strong className="block text-white text-sm">Review & Custom Quotation</strong>
                  <span>Our desk verifies vehicle availability and prepares an itemized, all-inclusive fare.</span>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold font-bold text-[#080808]">
                  3
                </div>
                <div>
                  <strong className="block text-white text-sm">Token Advance Confirmation</strong>
                  <span>Confirm your fleet by paying a secure token deposit online once you accept the quotation.</span>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold font-bold text-[#080808]">
                  4
                </div>
                <div>
                  <strong className="block text-white text-sm">Chauffeur Dispatch & Journey</strong>
                  <span>Receive chauffeur details and vehicle registration numbers prior to your departure.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="container-shell py-24">
        <div className="max-w-2xl">
          <p className="eyebrow text-gold font-bold">The Sonu Raj Standard</p>
          <h2 className="mt-2 text-3xl sm:text-5xl font-semibold tracking-tight">
            Why travelers trust <span className="font-serif italic font-normal">Sonu Raj Tour and Travels.</span>
          </h2>
          <p className="mt-4 text-sm text-slate-500 leading-6">
            We are rooted at Bus Stand, Rajgir, with intimate knowledge of local roads, scenic viewpoints, tourist attractions, and highway routes.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border-t-2 border-gold bg-[#191919] p-6 shadow-sm">
              <Icon size={24} className="text-gold" />
              <h3 className="mt-4 text-base font-bold text-white">{title}</h3>
              <p className="mt-2 text-xs leading-6 text-slate-500">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* BOOKING SECTION */}
      <section id="booking" className="bg-[#ede7dc] py-20 border-t border-black/5">
        <div className="container-shell grid gap-12 lg:grid-cols-[.7fr_1.1fr] lg:items-start">
          <div>
            <p className="eyebrow text-gold font-bold">Ready to travel?</p>
            <h2 className="mt-2 text-3xl sm:text-5xl font-semibold tracking-tight text-white">
              Request a quote. <span className="font-serif italic font-normal">We&apos;ll handle the rest.</span>
            </h2>
            <p className="mt-4 text-sm leading-6 text-slate-600">
              Share your route, dates, and group size. The Sonu Raj Tour and Travels team in Rajgir will check availability and prepare a quotation.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#191919] text-[#25D366] shadow-sm">
                  <MessageCircle size={19} />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-white">WhatsApp Enquiries</h4>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Your details are formatted into a WhatsApp message. Remember to press Send in WhatsApp to deliver your enquiry!
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#191919] text-gold shadow-sm">
                  <ShieldCheck size={19} />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-white">Approval Before Token Payment</h4>
                  <p className="mt-0.5 text-xs text-slate-500">
                    We never take payment before verifying that the right vehicle and chauffeur are ready for your dates.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-2xl bg-ink p-6 text-white shadow-md space-y-3">
              <p className="text-xs font-bold text-gold uppercase tracking-wider">Official Location & Contact</p>
              <p className="text-sm font-bold text-white">Sonu Raj Tour and Travels</p>
              <p className="text-xs text-white/70">Bus Stand, Rajgir, Nalanda, Bihar, India</p>
              <p className="text-xs text-white/70">
                WhatsApp / Call: <strong className="text-gold font-mono">+91 9905870990</strong>
              </p>

              <div className="pt-2 flex flex-wrap gap-2">
                <a
                  href={`tel:${defaultConfig.phone.replace(/\s+/g, "")}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-bold text-[#080808] hover:bg-[#191919] transition"
                >
                  <Phone size={13} /> Call Us
                </a>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 px-4 py-2 text-xs font-semibold text-gold hover:bg-gold hover:text-[#080808] transition"
                >
                  <Navigation size={12} /> Get Directions
                </a>
              </div>
            </div>
          </div>

          <BookingForm categories={categories} />
        </div>
      </section>

      {/* FAQS */}
      <section className="container-shell py-24">
        <div className="max-w-2xl mx-auto text-center">
          <p className="eyebrow text-gold font-bold">Frequently Asked Questions</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight">
            Planning your trip with Sonu Raj Tour and Travels
          </h2>
        </div>

        <div className="mt-12 max-w-3xl mx-auto space-y-4">
          {faqs.map((faq) => (
            <div
              key={faq.q}
              className="rounded-2xl border border-black/8 bg-[#191919] p-6 shadow-sm"
            >
              <h3 className="text-sm font-bold text-white">{faq.q}</h3>
              <p className="mt-2 text-xs leading-6 text-slate-600">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      <WhatsAppFloat />
      <Footer />
    </div>
  );
}
