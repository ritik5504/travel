import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createPaymentOrder } from "@/lib/payments/razorpay";

export async function POST(req: NextRequest) {
  try {
    const { bookingId, amount } = await req.json();

    if (!bookingId || !amount || amount <= 0) {
      return NextResponse.json(
        { error: "Invalid booking ID or payment amount." },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        quotation: true,
        customer: true,
      },
    });

    if (!booking || !booking.quotation) {
      return NextResponse.json(
        { error: "Booking or approved quotation not found." },
        { status: 404 }
      );
    }

    // Ensure payment amount matches quotation token required
    if (Math.round(amount) !== Math.round(booking.quotation.tokenAmountRequired)) {
      return NextResponse.json(
        { error: "Payment amount must match the approved quotation token deposit." },
        { status: 400 }
      );
    }

    // Check if booking already confirmed or paid
    if (booking.status === "CONFIRMED" || booking.status === "COMPLETED") {
      return NextResponse.json(
        { error: "This booking has already been confirmed." },
        { status: 400 }
      );
    }

    const orderResult = await createPaymentOrder({
      amountInRupees: booking.quotation.tokenAmountRequired,
      receipt: `rcpt_${booking.reference}`,
      notes: {
        bookingReference: booking.reference,
        customerName: booking.customer.name,
        customerPhone: booking.customer.phone,
      },
    });

    // Record pending payment entry
    await prisma.payment.create({
      data: {
        bookingId: booking.id,
        amount: booking.quotation.tokenAmountRequired,
        currency: "INR",
        gateway: "RAZORPAY",
        razorpayOrderId: orderResult.orderId,
        status: "PENDING",
        notes: `Order created for token deposit: ${booking.reference}`,
      },
    });

    return NextResponse.json(orderResult);
  } catch (error: any) {
    console.error("Payment Order Error:", error);
    return NextResponse.json(
      { error: "Failed to initiate payment order." },
      { status: 500 }
    );
  }
}
