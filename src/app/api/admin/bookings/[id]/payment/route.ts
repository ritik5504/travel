import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/auth";
import { offlinePaymentSchema } from "@/lib/schemas";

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

  const parsed = offlinePaymentSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid offline payment details." },
      { status: 400 }
    );
  }

  const { amount, gateway, offlineReference, notes } = parsed.data;

  const booking = await prisma.booking.findUnique({
    where: { id },
  });

  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  // Determine status transition
  let nextStatus = booking.status;
  if (booking.status === "AWAITING_TOKEN" || booking.status === "QUOTATION_SENT") {
    nextStatus = "CONFIRMED";
  }

  const payment = await prisma.$transaction(async (tx) => {
    const createdPayment = await tx.payment.create({
      data: {
        bookingId: booking.id,
        amount: Number(amount),
        currency: "INR",
        gateway,
        offlineReference,
        notes: notes || `Recorded by operations: ${admin.name}`,
        status: "SUCCESS",
        verifiedAt: new Date(),
      },
    });

    await tx.booking.update({
      where: { id: booking.id },
      data: {
        status: nextStatus,
        auditLogs: {
          create: {
            entityType: "PAYMENT",
            entityId: createdPayment.id,
            action: "OFFLINE_PAYMENT_RECORDED",
            performedBy: admin.email,
            details: JSON.stringify({
              amount,
              gateway,
              offlineReference,
              nextStatus,
              notes,
            }),
          },
        },
      },
    });

    return createdPayment;
  });

  return NextResponse.json({ success: true, payment });
}
