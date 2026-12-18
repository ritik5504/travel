import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { defaultConfig } from "@/lib/config";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#101820",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: `${defaultConfig.name} | Chauffeur-Driven Travel | Rajgir, Nalanda, Bihar`,
  description: `${defaultConfig.name}, Bus Stand, Rajgir, Nalanda, Bihar, India. Premium chauffeur-driven sedans, Innova Crysta SUVs, Tempo Travellers, and buses for Rajgir tourism, Nalanda sightseeing, airport transfers, weddings, and outstation journeys.`,
  keywords: [
    "Sonu Raj Tour and Travels",
    "Tour and Travels Rajgir",
    "Travel Agency Rajgir Nalanda",
    "Car rental with driver Rajgir",
    "Tempo Traveller Rajgir Bihar",
    "Patna airport taxi to Rajgir",
    "Nalanda sightseeing cab",
    "Bodh Gaya to Rajgir car rental",
    "Wedding car booking Bihar",
    "Chauffeur driven cars Rajgir",
  ],
  openGraph: {
    title: `${defaultConfig.name} | Bus Stand, Rajgir, Nalanda, Bihar`,
    description: `Official website of ${defaultConfig.name}. Chauffeur-driven executive cars, Innova Crystas, Tempo Travellers, and luxury coaches. Request an upfront travel quotation.`,
    type: "website",
    locale: "en_IN",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  "name": defaultConfig.name,
  "description": "Chauffeur-driven transportation services for tours, weddings, corporate events, airport transfers, and outstation trips.",
  "telephone": "+919905870990",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Bus Stand",
    "addressLocality": "Rajgir",
    "addressRegion": "Bihar",
    "addressCountry": "IN",
  },
  "url": defaultConfig.appUrl,
  "hasMap": defaultConfig.googleMapsDirectionsUrl,
  "areaServed": [
    "Rajgir",
    "Nalanda",
    "Patna",
    "Bodh Gaya",
    "Gaya",
    "Bihar",
    "India",
  ],
  "priceRange": "$$",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`scroll-smooth ${inter.variable} ${playfair.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="antialiased bg-[#080808] text-white font-sans">{children}</body>
    </html>
  );
}
