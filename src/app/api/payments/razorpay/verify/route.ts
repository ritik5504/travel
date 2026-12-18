import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyRazorpaySignature } from "@/lib/payments/razorpay";
import { logNotificationEvent } from "@/lib/notifications";

export async function POST(req: NextRequest) {
  try {
    const { bookingId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = await req.json();

    if (!bookingId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json(
        { error: "Missing required payment verification parameters." },
        { status: 400 }
      );
    }

    // 1. Cryptographically Verify Signature
    const isValid = verifyRazorpaySignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid payment signature. Verification failed." },
        { status: 400 }
      );
    }

    // 2. Fetch Booking
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        customer: true,
        quotation: true,
      },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    // 3. Prevent duplicate token processing
    const existingSuccessPayment = await prisma.payment.findFirst({
      where: {
        bookingId: booking.id,
        status: "SUCCESS",
      },
    });

    if (existingSuccessPayment) {
      return NextResponse.json({
        success: true,
        message: "Payment already recorded previously.",
      });
    }

    // 4. Atomic Transaction: Payment Record + Status Update + Audit Log
    const result = await prisma.$transaction(async (tx) => {
      // Find existing pending payment by orderId if it exists
      const existingPending = await tx.payment.findFirst({
        where: { razorpayOrderId },
      });

      const payment = existingPending
        ? await tx.payment.update({
            where: { id: existingPending.id },
            data: {
              razorpayPaymentId,
              razorpaySignature,
              status: "SUCCESS",
              verifiedAt: new Date(),
            },
          })
        : await tx.payment.create({
            data: {
              bookingId: booking.id,
              amount: booking.quotation?.tokenAmountRequired || 0,
              currency: "INR",
              gateway: "RAZORPAY",
              razorpayOrderId,
              razorpayPaymentId,
              razorpaySignature,
              status: "SUCCESS",
              verifiedAt: new Date(),
            },
          });

      // Update Booking to CONFIRMED and Quotation to ACCEPTED
      const updatedBooking = await tx.booking.update({
        where: { id: booking.id },
        data: {
          status: "CONFIRMED",
          quotation: booking.quotation
            ? {
                update: {
                  status: "ACCEPTED",
                },
              }
            : undefined,
          auditLogs: {
            create: [
              {
                entityType: "PAYMENT",
                entityId: payment.id,
                action: "PAYMENT_VERIFIED",
                performedBy: "SYSTEM",
                details: JSON.stringify({
                  gateway: "RAZORPAY",
                  orderId: razorpayOrderId,
                  paymentId: razorpayPaymentId,
                  amount: payment.amount,
                }),
              },
              {
                entityType: "BOOKING",
                entityId: booking.reference,
                action: "STATUS_CHANGED",
                performedBy: "SYSTEM",
                details: JSON.stringify({
                  from: booking.status,
                  to: "CONFIRMED",
                  reason: "Online token payment verified via Razorpay",
                }),
              },
            ],
          },
        },
      });

      return { payment, updatedBooking };
    });

    // 5. Asynchronous Notification Logging
    await logNotificationEvent({
      bookingId: booking.id,
      channel: "WHATSAPP",
      recipient: booking.customer.phone,
      content: `Token advance for booking #${booking.reference} has been received and verified. Your booking is CONFIRMED.`,
      status: "LOGGED",
    });

    return NextResponse.json({
      success: true,
      message: "Payment verified successfully. Booking is now confirmed.",
      paymentId: result.payment.id,
    });
  } catch (error: any) {
    console.error("Verification Error:", error);
    return NextResponse.json(
      { error: "Internal error during payment verification." },
      { status: 500 }
    );
  }
}
