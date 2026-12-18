import { notFound } from "next/navigation";
import Link from "next/link";
import {
  Users,
  Briefcase,
  Wind,
  Check,
  ShieldCheck,
  ChevronRight,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BookingForm from "@/components/BookingForm";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { prisma } from "@/lib/prisma";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function VehicleDetailPage({ params }: PageProps) {
  const { slug } = await params;

  const category = await prisma.vehicleCategory.findUnique({
    where: { slug },
  });

  if (!category) {
    notFound();
  }

  const allCategories = await prisma.vehicleCategory.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  const features = category.features ? category.features.split(",").map((f) => f.trim()) : [];

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      {/* Breadcrumb Header */}
      <section className="bg-ink text-white py-12 border-b border-white/10">
        <div className="container-shell">
          <div className="flex items-center gap-2 text-xs text-white/50 mb-3">
            <Link href="/" className="hover:text-gold">Home</Link>
            <ChevronRight size={13} />
            <Link href="/fleet" className="hover:text-gold">Fleet</Link>
            <ChevronRight size={13} />
            <span className="text-gold font-medium">{category.name}</span>
          </div>

          <p className="eyebrow text-gold font-bold">Chauffeur Vehicle Specification</p>
          <h1 className="mt-2 text-3xl sm:text-5xl font-semibold tracking-tight">
            {category.name}
          </h1>
          <p className="mt-3 text-sm text-white/70 max-w-2xl">{category.tagline}</p>
        </div>
      </section>

      {/* Details & Form Grid */}
      <section className="container-shell py-16">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_.9fr] items-start">
          {/* Left Column: Details */}
          <div className="space-y-8">
            <div className="overflow-hidden rounded-3xl border border-black/8 bg-white shadow-soft">
              <div className="relative h-80 sm:h-96 w-full overflow-hidden bg-slate-200">
                <img
                  src={category.imageUrl}
                  alt={category.name}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-6 top-6 rounded-full bg-ink/85 px-4 py-2 text-xs font-bold text-gold uppercase tracking-wider backdrop-blur-md">
                  Chauffeur Driven Included
                </span>
              </div>

              <div className="p-6 sm:p-8">
                <h2 className="text-2xl font-bold text-ink">Overview & Comfort</h2>
                <p className="mt-3 text-sm leading-7 text-slate-600">{category.description}</p>

                {/* Specs Box */}
                <div className="mt-8 grid grid-cols-3 gap-4 rounded-2xl bg-cream p-5 text-center">
                  <div>
                    <Users size={20} className="mx-auto text-gold mb-1" />
                    <p className="text-xs text-slate-500 font-medium">Passenger Capacity</p>
                    <p className="text-base font-bold text-ink mt-0.5">
                      {category.slug === "tempo-traveller"
                        ? "9 to 45 Passengers"
                        : category.slug === "suv"
                        ? "6–7 Passengers"
                        : `${category.seatingCapacity} Passengers`}
                    </p>
                  </div>
                  <div>
                    <Briefcase size={20} className="mx-auto text-gold mb-1" />
                    <p className="text-xs text-slate-500 font-medium">Luggage Capacity</p>
                    <p className="text-base font-bold text-ink mt-0.5">
                      {category.slug === "tempo-traveller"
                        ? "Separate Luggage Hold"
                        : `${category.luggageCapacity} Standard Bags`}
                    </p>
                  </div>
                  <div>
                    <Wind size={20} className="mx-auto text-gold mb-1" />
                    <p className="text-xs text-slate-500 font-medium">Air Conditioning</p>
                    <p className="text-base font-bold text-ink mt-0.5">{category.acAvailable ? "Yes, Climate AC" : "Standard"}</p>
                  </div>
                </div>

                {/* Facilities & Features */}
                <div className="mt-8">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-ink mb-4">
                    Key Facilities & In-Cabin Amenities
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-3 text-xs text-slate-700">
                    {features.map((feature, i) => (
                      <div key={i} className="flex items-center gap-2.5 rounded-xl border border-black/5 bg-slate-50 p-3">
                        <Check size={15} className="text-gold shrink-0" />
                        <span className="font-medium">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Trip Suitability */}
                <div className="mt-8 rounded-2xl border border-gold/40 bg-gold/5 p-6">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink mb-2">
                    <Sparkles size={16} className="text-gold" />
                    <span>Trip Suitability</span>
                  </div>
                  <p className="text-xs leading-6 text-slate-700">
                    Perfect for airport transfers, corporate delegations, intercity highway travel, family holidays, and wedding transport. All bookings include an experienced, commercial-licensed chauffeur familiar with highway routes, parking protocols, and hotel reception points.
                  </p>
                </div>
              </div>
            </div>

            {/* Chauffeur Guarantee */}
            <div className="rounded-2xl border border-black/8 bg-white p-6 shadow-sm flex items-start gap-4">
              <ShieldCheck size={28} className="text-gold shrink-0 mt-1" />
              <div>
                <h4 className="text-sm font-bold text-ink">Sonu Raj Tour and Travels Chauffeur Guarantee</h4>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Operated from our hub at Bus Stand, Rajgir, Nalanda, Bihar. Uniformed, courteous chauffeurs trained in highway defensive driving, scenic mountain roads, and Buddhist pilgrimage route knowledge. For quick enquiries, WhatsApp us directly at <strong>+91 9905870990</strong>.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Pre-filled Booking Form */}
          <div className="lg:sticky lg:top-28">
            <BookingForm
              categories={allCategories}
              preselectedCategorySlug={category.slug}
            />
          </div>
        </div>
      </section>

      <WhatsAppFloat />
      <Footer />
    </div>
  );
}
