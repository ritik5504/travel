export interface BusinessConfig {
  name: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  serviceAreas: string;
  address: string;
  googleMapsDirectionsUrl: string;
  googleMapsEmbedUrl: string;
  appUrl: string;
  defaultTokenPercentage: number;
}

const OFFICIAL_ADDRESS = "Bus Stand, Rajgir, Nalanda, Bihar, India";

export const defaultConfig: BusinessConfig = {
  name: process.env.NEXT_PUBLIC_BUSINESS_NAME || "Sonu Raj Tour and Travels",
  tagline: process.env.NEXT_PUBLIC_BUSINESS_TAGLINE || "Chauffeur-Driven Cars, Tempo Travellers & Event Travel",
  phone: process.env.NEXT_PUBLIC_BUSINESS_PHONE || "+91 9939541964",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "917979053656",
  email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL || "contact@sonurajtravels.com",
  serviceAreas:
    process.env.NEXT_PUBLIC_SERVICE_AREAS ||
    "Rajgir, Nalanda, Patna, Bodh Gaya, Bihar & Outstation Pan-India",
  address: process.env.NEXT_PUBLIC_BUSINESS_ADDRESS || OFFICIAL_ADDRESS,
  googleMapsDirectionsUrl:
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL ||
    "https://www.google.com/maps/dir/?api=1&destination=25.02391577782236,85.41540737539792",
  googleMapsEmbedUrl:
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL ||
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3615.299274920351!2d85.41540737539792!3d25.02391577782236!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39f2eff52378610f%3A0xf07a6fd6d337966e!2sSonu%20Raj%20Tour%20%26%20Travels!5e0!3m2!1sen!2sin!4v1797586803950!5m2!1sen!2sin",
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  defaultTokenPercentage: 20, // 20% token deposit upon quotation approval
};

export function cleanPhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function formatWhatsAppUrl(phone: string, text: string): string {
  const clean = cleanPhone(phone) || defaultConfig.whatsapp;
  return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
}

export function getGoogleMapsDirectionsUrl(destinationAddress = defaultConfig.address): string {
  if (process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL) {
    return process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL;
  }
  return "https://www.google.com/maps/dir/?api=1&destination=25.02620107568841,85.4174316913603";
}
