import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { bookingInputSchema } from "@/lib/schemas";
import { cleanIndianPhone } from "@/lib/validation";
import { logNotificationEvent, sendAdminAlert } from "@/lib/notifications";
import { checkRateLimit } from "@/lib/rate-limit";

function generateBookingReference(): string {
  const year = new Date().getFullYear();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `TT-${year}-${randomSuffix}`;
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";

    // Rate limiting: max 10 booking enquiries per IP per 10 minutes
    const ipLimit = checkRateLimit(`booking_ip:${ip}`, {
      windowMs: 10 * 60 * 1000,
      maxAttempts: 10,
    });

    if (!ipLimit.success) {
      return NextResponse.json(
        {
          error: "You have submitted multiple enquiries recently. Please wait a few moments before trying again or contact us directly on WhatsApp.",
        },
        { status: 429 }
      );
    }

    const rawBody = await req.json();

    // 1. Zod Validation
    const parsed = bookingInputSchema.safeParse(rawBody);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const err of parsed.error.issues) {
        const fieldName = err.path.join(".");
        fieldErrors[fieldName] = err.message;
      }
      return NextResponse.json(
        { error: "Validation failed", details: fieldErrors },
        { status: 400 }
      );
    }

    const body = parsed.data;
    const cleanPhone = cleanIndianPhone(body.phone);

    // 2. Validate dates & logical invariants
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const pickupDateObj = new Date(body.pickupDate);
    if (isNaN(pickupDateObj.getTime()) || pickupDateObj < today) {
      return NextResponse.json(
        { error: "Pickup date cannot be in the past." },
        { status: 400 }
      );
    }

    if (body.returnDate) {
      const returnDateObj = new Date(body.returnDate);
      if (isNaN(returnDateObj.getTime()) || returnDateObj < pickupDateObj) {
        return NextResponse.json(
          { error: "Return date must be on or after the pickup date." },
          { status: 400 }
        );
      }
    }

    // 3. Prevent duplicate accidental double-submissions within 60 seconds
    const duplicateKeyRaw = `${cleanPhone}|${body.pickupDate}|${body.pickupLocation.toLowerCase().trim()}|${body.serviceType}`;
    const duplicateHash = crypto.createHash("md5").update(duplicateKeyRaw).digest("hex");

    const recentDuplicate = await prisma.booking.findFirst({
      where: {
        duplicateHash,
        createdAt: {
          gte: new Date(Date.now() - 60 * 1000), // last 60 seconds
        },
      },
    });

    if (recentDuplicate) {
      return NextResponse.json({
        success: true,
        reference: recentDuplicate.reference,
        id: recentDuplicate.id,
        isDuplicate: true,
        message: "Your booking enquiry was already received. Reference: #" + recentDuplicate.reference,
      });
    }

    // 4. Resolve Vehicle Categories
    const allCategories = await prisma.vehicleCategory.findMany({
      where: { isActive: true },
    });

    const requirementsToCreate: Array<{ categoryId: string; quantity: number; notes?: string }> = [];
    let totalVehicles = 0;
    let totalSeatingCapacity = 0;

    for (const reqItem of body.vehicleRequirements) {
      const match = allCategories.find(
        (c) => c.id === reqItem.categoryId || c.slug === reqItem.categoryId
      );
      if (match) {
        requirementsToCreate.push({
          categoryId: match.id,
          quantity: reqItem.quantity,
          notes: reqItem.notes,
        });
        totalVehicles += reqItem.quantity;
        totalSeatingCapacity += match.seatingCapacity * reqItem.quantity;
      }
    }

    if (requirementsToCreate.length === 0 && allCategories.length > 0) {
      requirementsToCreate.push({
        categoryId: allCategories[0].id,
        quantity: 1,
      });
      totalVehicles = 1;
      totalSeatingCapacity = allCategories[0].seatingCapacity;
    }

    // 5. Generate unique booking reference with collision retry
    let reference = generateBookingReference();
    let collision = await prisma.booking.findUnique({ where: { reference } });
    let attempts = 0;
    while (collision && attempts < 5) {
      reference = generateBookingReference();
      collision = await prisma.booking.findUnique({ where: { reference } });
      attempts++;
    }

    // Parse pickup and return dates
    const pickupDateTime = new Date(`${body.pickupDate}T${body.pickupTime || "09:00"}:00`);
    let returnDateTime: Date | null = null;
    if (body.returnDate) {
      returnDateTime = new Date(`${body.returnDate}T${body.returnTime || "20:00"}:00`);
    }

    // 6. Execute atomic database transaction
    const booking = await prisma.$transaction(async (tx) => {
      // Upsert Customer
      const customer = await tx.customer.upsert({
        where: { phone: cleanPhone },
        update: {
          name: body.name.trim(),
          email: body.email?.trim() || undefined,
        },
        create: {
          name: body.name.trim(),
          phone: cleanPhone,
          email: body.email?.trim() || null,
        },
      });

      // Create Booking
      const newBooking = await tx.booking.create({
        data: {
          reference,
          customerId: customer.id,
          serviceType: body.serviceType,
          tripType: body.tripType,
          pickupLocation: body.pickupLocation.trim(),
          dropLocation: body.dropLocation?.trim() || null,
          pickupDateTime,
          returnDateTime,
          durationDays: body.durationDays,
          passengerCount: body.passengerCount,
          totalVehicles,
          specialRequests: body.specialRequests?.trim() || null,
          duplicateHash,
          status: "PENDING_REVIEW", // Strict requirement: initial status
          vehicleRequirements: {
            create: requirementsToCreate,
          },
          auditLogs: {
            create: [
              {
                entityType: "BOOKING",
                entityId: reference,
                action: "CREATED",
                performedBy: "CUSTOMER",
                details: JSON.stringify({
                  source: "WEB_FORM",
                  customerName: body.name.trim(),
                  phone: cleanPhone,
                  totalVehicles,
                  totalSeatingCapacity,
                  serviceType: body.serviceType,
                  tripType: body.tripType,
                  ip,
                }),
              },
            ],
          },
        },
      });

      return newBooking;
    });

    // 7. Log Notification Event (Asynchronous, outside transaction)
    await logNotificationEvent({
      bookingId: booking.id,
      channel: "WHATSAPP",
      recipient: cleanPhone,
      content: `Booking enquiry received with reference #${reference}. Our desk at Bus Stand, Rajgir is reviewing route details.`,
      status: "LOGGED",
    });

    // Send admin alert (email/SMS/Twilio if configured)
    await sendAdminAlert({
      reference,
      customerName: body.name.trim(),
      customerPhone: cleanPhone,
      serviceType: body.serviceType,
      pickupLocation: body.pickupLocation,
      dropLocation: body.dropLocation,
      pickupDate: body.pickupDate,
      totalVehicles,
    });

    return NextResponse.json(
      {
        success: true,
        reference: booking.reference,
        id: booking.id,
        message: "Booking enquiry submitted successfully. Our team will review and share a quotation.",
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Booking Creation API Error:", error);
    return NextResponse.json(
      { error: "Internal server error while processing your travel enquiry." },
      { status: 500 }
    );
  }
}
