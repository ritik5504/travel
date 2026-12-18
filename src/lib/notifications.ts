import { prisma } from "./prisma";
import { defaultConfig, formatWhatsAppUrl } from "./config";

export interface BookingNotificationContext {
  reference: string;
  customerName: string;
  customerPhone: string;
  serviceType: string;
  pickupLocation: string;
  dropLocation?: string | null;
  pickupDate: string;
  totalVehicles: number;
  totalAmount?: number | null;
  tokenAmount?: number | null;
}

/**
 * 1. CLIENT CLICK-TO-CHAT HELPERS
 * NOTE: Click-to-chat links open WhatsApp on the customer/admin device with pre-filled text.
 * They require the user to tap "Send" in the app. They do NOT send automated background messages.
 */

export function buildCustomerWhatsAppEnquiry(ctx: BookingNotificationContext): string {
  const lines = [
    `*Trip Enquiry — Ref: #${ctx.reference}*`,
    `Business: ${defaultConfig.name}`,
    ``,
    `*Customer:* ${ctx.customerName}`,
    `*Mobile:* +91 ${ctx.customerPhone}`,
    `*Service:* ${ctx.serviceType.toUpperCase()}`,
    `*Pickup:* ${ctx.pickupLocation}`,
    ctx.dropLocation ? `*Destination:* ${ctx.dropLocation}` : null,
    `*Pickup Date:* ${ctx.pickupDate}`,
    `*Vehicles Requested:* ${ctx.totalVehicles}`,
    ``,
    `Hello Sonu Raj Tour and Travels! I submitted this travel request on your website. Please check fleet availability and send me an itemized quotation.`,
  ].filter(Boolean);

  return lines.join("\n");
}

export function getWhatsAppClickToChatUrl(ctx: BookingNotificationContext): string {
  const text = buildCustomerWhatsAppEnquiry(ctx);
  return formatWhatsAppUrl(defaultConfig.whatsapp, text);
}

export function buildQuotationWhatsAppMessage(ctx: BookingNotificationContext, quotationUrl: string): string {
  const lines = [
    `*Quotation Ready — Ref: #${ctx.reference}*`,
    `Dear ${ctx.customerName},`,
    `Greetings from ${defaultConfig.name}!`,
    ``,
    `We have prepared your itemized travel quotation for ${ctx.pickupDate}:`,
    ctx.totalAmount ? `*Total Trip Fare:* ₹${ctx.totalAmount.toLocaleString("en-IN")}` : null,
    ctx.tokenAmount ? `*Token Deposit to Confirm:* ₹${ctx.tokenAmount.toLocaleString("en-IN")}` : null,
    ``,
    `View quotation details, fare breakdown, and confirm your booking here:`,
    quotationUrl,
    ``,
    `Our office at Bus Stand, Rajgir is ready to answer any questions. Reply directly to this chat!`,
  ].filter(Boolean);

  return lines.join("\n");
}

export function buildBookingConfirmedWhatsAppMessage(ctx: BookingNotificationContext, trackingUrl: string): string {
  const lines = [
    `*Booking Confirmed — Ref: #${ctx.reference}*`,
    `Dear ${ctx.customerName},`,
    `Your token payment has been verified and your booking with ${defaultConfig.name} is now CONFIRMED!`,
    ``,
    `*Pickup:* ${ctx.pickupLocation}`,
    `*Date:* ${ctx.pickupDate}`,
    `*Vehicles:* ${ctx.totalVehicles}`,
    ``,
    `Track trip status and chauffeur assignment details here:`,
    trackingUrl,
    ``,
    `Thank you for choosing Sonu Raj Tour and Travels, Rajgir!`,
  ].filter(Boolean);

  return lines.join("\n");
}

/**
 * 2. DATABASE AUDIT & NOTIFICATION LOGGING
 */
export async function logNotificationEvent(params: {
  bookingId?: string;
  channel: "WHATSAPP" | "EMAIL" | "SMS";
  recipient: string;
  subject?: string;
  content: string;
  status?: "LOGGED" | "SENT" | "FAILED";
  providerRef?: string;
}): Promise<void> {
  try {
    await prisma.notification.create({
      data: {
        bookingId: params.bookingId,
        channel: params.channel,
        recipient: params.recipient,
        subject: params.subject,
        content: params.content,
        status: params.status || "LOGGED",
        providerRef: params.providerRef || null,
      },
    });
  } catch (error) {
    console.error("Failed to log notification event:", error);
  }
}

/**
 * 3. AUTOMATED SERVER-SIDE OUTBOUND NOTIFICATION INTERFACE
 * Pluggable for Twilio, Meta WhatsApp Business Cloud API, Gupshup, or Webhooks.
 */
export interface AutomatedOutboundMessage {
  toPhone: string; // E.164 format, e.g. +919905870990
  message: string;
  templateName?: string;
}

export async function sendAutomatedOutboundAlert(msg: AutomatedOutboundMessage): Promise<{ success: boolean; providerId?: string; error?: string }> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_FROM_NUMBER;

  if (!accountSid || !authToken || !fromNumber) {
    // Automated gateway is not configured; message is safely recorded in the database
    return {
      success: false,
      error: "Automated SMS/WhatsApp gateway credentials not configured in environment.",
    };
  }

  try {
    // Dynamic import to keep bundle lightweight if unused
    const twilioModule = await import("twilio");
    const client = twilioModule.default(accountSid, authToken);

    const sent = await client.messages.create({
      body: msg.message,
      from: fromNumber,
      to: msg.toPhone,
    });

    return {
      success: true,
      providerId: sent.sid,
    };
  } catch (err: any) {
    console.error("Outbound notification failed:", err.message);
    return {
      success: false,
      error: err.message,
    };
  }
}

export async function sendAdminAlert(ctx: BookingNotificationContext): Promise<void> {
  const adminPhone = process.env.ADMIN_PHONE || defaultConfig.phone;
  const alertText = `🚗 New Travel Request #${ctx.reference}\nCustomer: ${ctx.customerName} (+91 ${ctx.customerPhone})\nService: ${ctx.serviceType}\nPickup: ${ctx.pickupLocation} on ${ctx.pickupDate}\nVehicles: ${ctx.totalVehicles}`;

  const result = await sendAutomatedOutboundAlert({
    toPhone: adminPhone,
    message: alertText,
  });

  await logNotificationEvent({
    channel: "SMS",
    recipient: adminPhone,
    subject: `New Travel Request #${ctx.reference}`,
    content: alertText,
    status: result.success ? "SENT" : "LOGGED",
    providerRef: result.providerId,
  });
}
