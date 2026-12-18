import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cleanIndianPhone } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";

    // Rate limiting: 15 lookups per IP per 10 minutes to prevent brute-force enumeration
    const limit = checkRateLimit(`track_ip:${ip}`, {
      windowMs: 10 * 60 * 1000,
      maxAttempts: 15,
    });

    if (!limit.success) {
      return NextResponse.json(
        {
          error: "Too many lookup attempts. Please wait a few minutes before searching again.",
        },
        { status: 429 }
      );
    }

    const { reference, phone } = await req.json();

    if (!reference || !phone) {
      return NextResponse.json(
        { error: "Booking reference and registered mobile number are required." },
        { status: 400 }
      );
    }

    const clean = cleanIndianPhone(phone);
    const cleanRef = reference.trim().toUpperCase();

    const booking = await prisma.booking.findUnique({
      where: { reference: cleanRef },
      include: {
        customer: true,
        vehicleRequirements: {
          include: {
            category: true,
          },
        },
        vehicleAssignments: {
          include: {
            vehicle: true,
            driver: true,
          },
        },
        quotation: true,
        payments: {
          where: { status: "SUCCESS" },
        },
      },
    });

    // Timing-safe response: return 404 whether reference not found or phone does not match
    if (!booking || booking.customer.phone !== clean) {
      return NextResponse.json(
        { error: "No booking found matching this reference code and phone number." },
        { status: 404 }
      );
    }

    // Mask sensitive details for privacy
    const maskedCustomer = {
      name: booking.customer.name,
      phone: `${clean.slice(0, 2)}******${clean.slice(-2)}`,
    };

    return NextResponse.json({
      booking: {
        id: booking.id,
        reference: booking.reference,
        status: booking.status,
        serviceType: booking.serviceType,
        tripType: booking.tripType,
        pickupLocation: booking.pickupLocation,
        dropLocation: booking.dropLocation,
        pickupDateTime: booking.pickupDateTime,
        returnDateTime: booking.returnDateTime,
        durationDays: booking.durationDays,
        passengerCount: booking.passengerCount,
        totalVehicles: booking.totalVehicles,
        specialRequests: booking.specialRequests,
        createdAt: booking.createdAt,
        customer: maskedCustomer,
        rawPhone: clean, // returned to the verified user to enable invoice download link
        vehicleRequirements: booking.vehicleRequirements.map((r) => ({
          categoryName: r.category.name,
          quantity: r.quantity,
          notes: r.notes,
        })),
        assignedVehicles: booking.vehicleAssignments.map((a) => ({
          vehicleName: a.vehicle.name,
          registrationNumber: a.vehicle.registrationNumber,
          driverName: a.driver?.name || "Assigned by Operations",
          driverPhone: a.driver?.phone || "Shared before departure",
        })),
        quotation: booking.quotation
          ? {
              baseFare: booking.quotation.baseFare,
              driverAllowance: booking.quotation.driverAllowance,
              tollAndTaxes: booking.quotation.tollAndTaxes,
              nightCharges: booking.quotation.nightCharges,
              discount: booking.quotation.discount,
              totalAmount: booking.quotation.totalAmount,
              tokenAmountRequired: booking.quotation.tokenAmountRequired,
              status: booking.quotation.status,
              paymentDeadline: booking.quotation.paymentDeadline,
              termsAndConditions: booking.quotation.termsAndConditions,
            }
          : null,
        payments: booking.payments.map((p) => ({
          id: p.id,
          amount: p.amount,
          gateway: p.gateway,
          status: p.status,
          verifiedAt: p.verifiedAt,
          offlineReference: p.offlineReference,
        })),
      },
    });
  } catch (error: any) {
    console.error("Booking Tracking Error:", error);
    return NextResponse.json(
      { error: "Internal server error while searching for booking." },
      { status: 500 }
    );
  }
}
