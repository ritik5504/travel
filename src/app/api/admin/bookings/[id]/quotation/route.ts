import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/auth";
import { calculateQuotation } from "@/lib/pricing";
import { quotationSchema } from "@/lib/schemas";
import { buildQuotationWhatsAppMessage, logNotificationEvent } from "@/lib/notifications";
import { defaultConfig, formatWhatsAppUrl } from "@/lib/config";

interface RouteProps {
  params: Promise<{ id: string }>;
}

export async function POST(req: NextRequest, { params }: RouteProps) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const rawBody = await req.json();

  const parsed = quotationSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed for quotation details." },
      { status: 400 }
    );
  }

  const body = parsed.data;

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      customer: true,
      quotation: true,
    },
  });

  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  // Calculate pricing breakdown with granular fields
  const calc = calculateQuotation({
    baseFare: body.baseFare,
    minKm: body.minKm,
    perKmRate: body.perKmRate,
    estimatedKm: body.estimatedKm,
    driverAllowance: body.driverAllowance,
    tollAndTaxes: body.tollAndTaxes,
    parkingCharges: body.parkingCharges,
    nightCharges: body.nightCharges,
    waitingCharges: body.waitingCharges,
    extraStopsCharges: body.extraStopsCharges,
    extraCharges: body.extraCharges,
    discount: body.discount,
    customTokenAmount: body.tokenAmountRequired,
  });

  const validityHours = body.validityHours || 24;
  const paymentDeadline = new Date(Date.now() + validityHours * 60 * 60 * 1000);

  // Execute atomic update
  const quotation = await prisma.$transaction(async (tx) => {
    const upserted = await tx.quotation.upsert({
      where: { bookingId: booking.id },
      update: {
        baseFare: calc.baseFare,
        minKm: calc.minKm,
        perKmRate: calc.perKmRate,
        estimatedKm: calc.estimatedKm,
        driverAllowance: calc.driverAllowance,
        tollAndTaxes: calc.tollAndTaxes,
        parkingCharges: calc.parkingCharges,
        nightCharges: calc.nightCharges,
        waitingCharges: calc.waitingCharges,
        extraStopsCharges: calc.extraStopsCharges,
        extraCharges: calc.extraCharges,
        discount: calc.discount,
        totalAmount: calc.totalAmount,
        tokenAmountRequired: calc.tokenAmountRequired,
        validityHours,
        paymentDeadline,
        termsAndConditions: body.termsAndConditions || null,
        status: "SENT",
      },
      create: {
        bookingId: booking.id,
        baseFare: calc.baseFare,
        minKm: calc.minKm,
        perKmRate: calc.perKmRate,
        estimatedKm: calc.estimatedKm,
        driverAllowance: calc.driverAllowance,
        tollAndTaxes: calc.tollAndTaxes,
        parkingCharges: calc.parkingCharges,
        nightCharges: calc.nightCharges,
        waitingCharges: calc.waitingCharges,
        extraStopsCharges: calc.extraStopsCharges,
        extraCharges: calc.extraCharges,
        discount: calc.discount,
        totalAmount: calc.totalAmount,
        tokenAmountRequired: calc.tokenAmountRequired,
        validityHours,
        paymentDeadline,
        termsAndConditions: body.termsAndConditions || null,
        status: "SENT",
      },
    });

    // Advance booking status to QUOTATION_SENT if currently PENDING_REVIEW
    if (booking.status === "PENDING_REVIEW") {
      await tx.booking.update({
        where: { id: booking.id },
        data: {
          status: "QUOTATION_SENT",
        },
      });
    }

    // Audit log
    await tx.auditLog.create({
      data: {
        entityType: "QUOTATION",
        entityId: upserted.id,
        bookingId: booking.id,
        action: "QUOTATION_SENT",
        performedBy: admin.email,
        details: JSON.stringify({
          subtotal: calc.subtotal,
          totalAmount: calc.totalAmount,
          tokenAmountRequired: calc.tokenAmountRequired,
          validityHours,
        }),
      },
    });

    return upserted;
  });

  // Build WhatsApp Quotation link
  const trackingUrl = `${defaultConfig.appUrl}/booking-status?ref=${booking.reference}&phone=${booking.customer.phone}`;
  const whatsAppMessage = buildQuotationWhatsAppMessage(
    {
      reference: booking.reference,
      customerName: booking.customer.name,
      customerPhone: booking.customer.phone,
      serviceType: booking.serviceType,
      pickupLocation: booking.pickupLocation,
      dropLocation: booking.dropLocation,
      pickupDate: booking.pickupDateTime.toLocaleDateString("en-IN"),
      totalVehicles: booking.totalVehicles,
      totalAmount: calc.totalAmount,
      tokenAmount: calc.tokenAmountRequired,
    },
    trackingUrl
  );

  const customerWhatsAppLink = formatWhatsAppUrl(booking.customer.phone, whatsAppMessage);

  // Log Notification event
  await logNotificationEvent({
    bookingId: booking.id,
    channel: "WHATSAPP",
    recipient: booking.customer.phone,
    content: whatsAppMessage,
    status: "LOGGED",
  });

  return NextResponse.json({
    success: true,
    quotation,
    customerWhatsAppLink,
    calculation: calc,
  });
}
