"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  Phone,
  X,
  ArrowUpRight,
  Search,
  ShieldCheck,
  MessageCircle,
  MapPin,
} from "lucide-react";
import { defaultConfig, formatWhatsAppUrl } from "@/lib/config";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Our Fleet", href: "/fleet" },
  { name: "Services", href: "/services" },
  { name: "Book a Vehicle", href: "/book" },
  { name: "Track Status", href: "/booking-status" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const waHeaderUrl = formatWhatsAppUrl(
    defaultConfig.whatsapp,
    "Hello Sonu Raj Tour and Travels! I would like to enquire about vehicle booking."
  );

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#D4AF37]/20 bg-[#080808]/95 text-white backdrop-blur-md">
      {/* Top Banner */}
      <div className="border-b border-white/10 bg-black/40 py-1.5 text-[11px] text-white/75">
        <div className="container-shell flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin size={12} className="text-gold shrink-0" />
            <span className="font-medium text-white/90">
              Bus Stand, Rajgir, Nalanda, Bihar
            </span>
            <span className="hidden sm:inline text-white/30">•</span>
            <span className="hidden sm:inline text-gold font-medium">
              Chauffeur-Driven Travel Across Bihar & Pan-India
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <a
              href={waHeaderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[#25D366] hover:underline font-semibold"
            >
              <MessageCircle size={12} />
              <span>WhatsApp: +91 7979053656</span>
            </a>
            <span className="text-white/30">|</span>
            <Link
              href="/booking-status"
              className="flex items-center gap-1 text-white/80 hover:text-gold transition"
            >
              <Search size={11} className="text-gold" />
              <span>Track Booking</span>
            </Link>
            <Link
              href="/admin/login"
              className="hidden md:flex items-center gap-1 text-[10px] text-white/40 hover:text-white transition"
              title="Operations Admin Login"
            >
              <ShieldCheck size={11} />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="container-shell flex h-20 items-center justify-between gap-4">
        {/* Brand: Clean Text-based Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold/50 bg-gradient-to-br from-gold via-[#b89555] to-[#8c6c32] text-ink shadow-md transition duration-300 group-hover:scale-105">
            <span className="font-serif font-black text-lg tracking-tight text-ink">SR</span>
          </div>
          <div>
            <span className="block text-sm sm:text-base font-bold tracking-[.12em] text-white group-hover:text-gold transition font-sans">
              SONU RAJ
            </span>
            <span className="block text-[10px] sm:text-[11px] tracking-[.20em] text-gold font-semibold uppercase -mt-0.5">
              TOUR AND TRAVELS
            </span>
            <span className="block text-[8px] tracking-[.16em] text-white/50 uppercase">
              RAJGIR • NALANDA • BIHAR
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-white/80">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-colors py-1 ${
                  isActive
                    ? "text-gold font-semibold border-b-2 border-gold"
                    : "hover:text-gold text-white/75"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Action CTAs */}
        <div className="hidden sm:flex items-center gap-2.5">
          <a
            href={waHeaderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-full border border-[#25D366]/40 bg-[#25D366]/10 px-3.5 py-2 text-xs font-semibold text-[#25D366] hover:bg-[#25D366] hover:text-white transition"
          >
            <MessageCircle size={14} />
            <span className="hidden xl:inline">WhatsApp</span>
          </a>

          <a
            href={`tel:${defaultConfig.phone.replace(/\s+/g, "")}`}
            className="hidden xl:flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-medium text-white/90 hover:border-gold hover:text-gold transition"
          >
            <Phone size={13} className="text-gold" />
            <span>+91 9939541964</span>
          </a>

          <Link
            href="/book"
            className="flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-bold text-ink hover:bg-white transition shadow-md"
          >
            <span>Request Quote</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 text-white/80 hover:text-white rounded-lg focus:outline-none"
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-ink px-6 py-6 text-white space-y-4 animate-in fade-in duration-200">
          <div className="pb-3 border-b border-white/10 text-xs text-white/70">
            <strong className="text-gold block font-semibold text-sm">Sonu Raj Tour and Travels</strong>
            <span>Bus Stand, Rajgir, Nalanda, Bihar</span>
          </div>

          <nav className="flex flex-col space-y-2.5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`py-2 text-base font-medium transition ${
                  pathname === link.href ? "text-gold font-semibold" : "text-white/80 hover:text-gold"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="pt-4 border-t border-white/10 flex flex-col gap-2.5">
            <a
              href={waHeaderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 text-sm font-bold text-white shadow"
            >
              <MessageCircle size={17} /> Contact on WhatsApp (+91 7979053656)
            </a>

            <Link
              href="/book"
              onClick={() => setMobileMenuOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3 text-sm font-bold text-ink"
            >
              Request a Quote <ArrowUpRight size={16} />
            </Link>

            <a
              href={`tel:${defaultConfig.phone.replace(/\s+/g, "")}`}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 py-2.5 text-xs font-medium text-white"
            >
              <Phone size={14} className="text-gold" /> Call: +91 9939541964
            </a>

            <Link
              href="/admin/login"
              onClick={() => setMobileMenuOpen(false)}
              className="text-center text-[11px] text-white/40 hover:text-white pt-1"
            >
              Operations Admin Access
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
