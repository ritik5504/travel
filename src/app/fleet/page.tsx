import Link from "next/link";
import { Users, Briefcase, Check, ArrowUpRight, Wind, ShieldCheck, MessageCircle, MapPin } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { prisma } from "@/lib/prisma";
import { defaultConfig, formatWhatsAppUrl } from "@/lib/config";

export const revalidate = 60;

export default async function FleetPage() {
  let categories: any[] = [];
  try {
    categories = await prisma.vehicleCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        vehicles: true,
      },
    });
  } catch {
    categories = [];
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      {/* Header Banner */}
      <section className="bg-ink text-white py-16 sm:py-20 border-b border-white/10">
        <div className="container-shell">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/5 px-3.5 py-1 text-xs text-gold mb-3">
            <MapPin size={13} />
            <span>Sonu Raj Tour and Travels &bull; Bus Stand, Rajgir, Nalanda, Bihar</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight">
            Our Chauffeur Fleet Categories
          </h1>
          <p className="mt-4 max-w-2xl text-xs sm:text-sm text-white/70 leading-relaxed">
            Spotless, climate-controlled, commercial-permit vehicles driven by professional uniformed chauffeurs. Choose from executive sedans, premium SUVs & MUVs, and tempo travellers & buses for Rajgir sightseeing, airport transfers, weddings, and outstation trips.
          </p>
        </div>
      </section>

      {/* Fleet Grid */}
      <section className="container-shell py-16">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const features = cat.features ? cat.features.split(",").map((f: string) => f.trim()) : [];
            const waCatUrl = formatWhatsAppUrl(
              defaultConfig.whatsapp,
              `Hello Sonu Raj Tour and Travels! I would like to inquire about booking the ${cat.name} (${cat.seatingCapacity} Seats) from Rajgir.`
            );

            return (
              <div
                key={cat.slug}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-black/8 bg-white shadow-soft transition duration-300 hover:-translate-y-1"
              >
                <div>
                  {/* Image */}
                  <div className="relative h-64 overflow-hidden bg-slate-100">
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute top-4 left-4 flex gap-2">
                      <span className="rounded-full bg-ink/85 px-3 py-1 text-[10px] font-bold tracking-wider text-gold uppercase backdrop-blur-sm">
                        Chauffeur Driven
                      </span>
                      {cat.isIllustrative && (
                        <span className="rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-semibold text-slate-600 backdrop-blur-sm">
                          Category Photo
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-xl font-bold text-ink">{cat.name}</h2>
                        <p className="text-xs text-slate-500 font-medium">{cat.tagline}</p>
                      </div>
                    </div>

                    <p className="mt-4 text-xs leading-5 text-slate-600">
                      {cat.description}
                    </p>

                    {/* Specs Pills */}
                    <div className="mt-5 grid grid-cols-3 gap-2 border-y border-black/5 py-3 text-center text-xs text-slate-600 font-medium">
                      <div className="flex flex-col items-center gap-1">
                        <Users size={16} className="text-gold" />
                        <span className="text-[11px]">
                          {cat.slug === "tempo-traveller"
                            ? "9–45 Seats"
                            : cat.slug === "suv"
                            ? "6–7 Seats"
                            : `${cat.seatingCapacity} Seats`}
                        </span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <Briefcase size={16} className="text-gold" />
                        <span className="text-[11px]">
                          {cat.slug === "tempo-traveller"
                            ? "Large Hold"
                            : `${cat.luggageCapacity} Bags`}
                        </span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <Wind size={16} className="text-gold" />
                        <span className="text-[11px]">Climate AC</span>
                      </div>
                    </div>

                    {/* Features List */}
                    {features.length > 0 && (
                      <div className="mt-5 space-y-1.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Vehicle Amenities:
                        </p>
                        <ul className="space-y-1 text-xs text-slate-600">
                          {features.slice(0, 4).map((f: string, i: number) => (
                            <li key={i} className="flex items-center gap-2">
                              <Check size={13} className="text-gold shrink-0" />
                              <span className="line-clamp-1">{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Footer CTAs */}
                <div className="p-6 pt-0 border-t border-black/5 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-3 pt-4">
                    <Link
                      href={`/fleet/${cat.slug}`}
                      className="text-xs font-semibold text-slate-500 hover:text-ink transition"
                    >
                      View Specs ↗
                    </Link>
                    <Link
                      href={`/book?category=${cat.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-bold text-ink hover:bg-white hover:border-gold border border-transparent transition shadow-sm"
                    >
                      <span>Request Quote</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  </div>

                  <a
                    href={waCatUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366]/10 border border-[#25D366]/30 py-2 text-[11px] font-bold text-[#25D366] hover:bg-[#25D366] hover:text-white transition"
                  >
                    <MessageCircle size={13} />
                    <span>WhatsApp Enquiry for this Vehicle</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Note */}
        <div className="mt-12 rounded-2xl border border-black/5 bg-white p-6 text-xs text-slate-500 flex items-start gap-3">
          <ShieldCheck size={20} className="text-gold shrink-0 mt-0.5" />
          <div>
            <strong className="block text-slate-800 text-sm">Sonu Raj Tour and Travels &bull; Fleet Standards:</strong>
            <span>
              All fleet vehicles carry commercial yellow plates, All-India Tourist Permits, GPS tracking, and comprehensive passenger insurance. Operations are managed directly from our hub at Bus Stand, Rajgir, Nalanda, Bihar.
            </span>
          </div>
        </div>
      </section>

      <WhatsAppFloat />
      <Footer />
    </div>
  );
}
