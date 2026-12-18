"use client";

import { MessageCircle } from "lucide-react";
import { defaultConfig, formatWhatsAppUrl } from "@/lib/config";

export default function WhatsAppFloat() {
  if (!defaultConfig.whatsapp) return null;

  const url = formatWhatsAppUrl(
    defaultConfig.whatsapp,
    "Hello Sonu Raj Tour and Travels! I am planning a journey and would like to check vehicle availability and pricing."
  );

  return (
    <aside
      aria-label="WhatsApp quick chat"
      className="fixed bottom-6 right-6 z-30 flex flex-col items-end group"
    >
      <div className="hidden sm:block mb-2 rounded-2xl bg-ink/95 px-3.5 py-2 text-xs text-white shadow-xl backdrop-blur-md border border-white/10 max-w-[220px] text-right pointer-events-none transition duration-300 opacity-90 group-hover:opacity-100">
        <span className="font-bold text-gold block text-[11px]">Sonu Raj Tour and Travels</span>
        <span className="text-[10px] text-white/80 block">WhatsApp: +91 7979053656</span>
        <span className="text-[9px] text-white/50 block mt-0.5">(Press Send in WhatsApp to enquire)</span>
      </div>

      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Sonu Raj Tour and Travels on WhatsApp (+91 7979053656)"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-2xl transition-all duration-300 hover:scale-110 hover:shadow-[0_0_25px_rgba(37,211,102,0.6)] focus:outline-none focus:ring-4 focus:ring-[#25D366]/40"
      >
        <MessageCircle size={30} className="fill-current" />
      </a>
    </aside>
  );
}
