import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyWebhookSignature } from "@/lib/payments/razorpay";
import { logNotificationEvent } from "@/lib/notifications";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");

    if (!signature) {
      return NextResponse.json({ error: "Missing webhook signature header" }, { status: 400 });
    }

    // 1. Verify Webhook Signature
    const isValid = verifyWebhookSignature(rawBody, signature);
    if (!isValid) {
      console.warn("Unauthorized Razorpay webhook attempt - invalid signature.");
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event;
    const eventId = payload.event_id || payload.payload?.payment?.entity?.id || `evt_${Date.now()}`;

    // 2. Idempotency Check: prevent processing duplicate events
    const existingPaymentWithEvent = await prisma.payment.findFirst({
      where: { webhookEventId: eventId },
    });

    if (existingPaymentWithEvent) {
      return NextResponse.json({ status: "ok", message: "Event already processed previously" });
    }

    // 3. Handle Events
    if (event === "payment.captured" || event === "order.paid") {
      const paymentEntity = payload.payload?.payment?.entity;
      const orderId = paymentEntity?.order_id;
      const paymentId = paymentEntity?.id;
      const amount = paymentEntity?.amount ? paymentEntity.amount / 100 : 0;
      const bookingRef = paymentEntity?.notes?.bookingReference;

      if (!orderId && !bookingRef) {
        return NextResponse.json({ status: "ignored", reason: "No order or booking ref" });
      }

      // Find booking
      const booking = await prisma.booking.findFirst({
        where: {
          OR: [
            orderId ? { payments: { some: { razorpayOrderId: orderId } } } : undefined,
            bookingRef ? { reference: bookingRef } : undefined,
          ].filter(Boolean) as any,
        },
        include: { quotation: true, customer: true },
      });

      if (booking) {
        await prisma.$transaction(async (tx) => {
          // Record or update payment
          const existing = await tx.payment.findFirst({
            where: { razorpayOrderId: orderId },
          });

          if (existing) {
            await tx.payment.update({
              where: { id: existing.id },
              data: {
                razorpayPaymentId: paymentId,
                status: "SUCCESS",
                webhookEventId: eventId,
                verifiedAt: new Date(),
              },
            });
          } else {
            await tx.payment.create({
              data: {
                bookingId: booking.id,
                amount: amount || booking.quotation?.tokenAmountRequired || 0,
                currency: "INR",
                gateway: "RAZORPAY",
                razorpayOrderId: orderId,
                razorpayPaymentId: paymentId,
                status: "SUCCESS",
                webhookEventId: eventId,
                verifiedAt: new Date(),
              },
            });
          }

          // Advance status to CONFIRMED if not already completed/confirmed
          if (booking.status !== "CONFIRMED" && booking.status !== "COMPLETED") {
            await tx.booking.update({
              where: { id: booking.id },
              data: {
                status: "CONFIRMED",
                quotation: booking.quotation
                  ? {
                      update: { status: "ACCEPTED" },
                    }
                  : undefined,
                auditLogs: {
                  create: {
                    entityType: "PAYMENT",
                    entityId: paymentId || orderId,
                    action: "WEBHOOK_VERIFIED",
                    performedBy: "RAZORPAY_WEBHOOK",
                    details: JSON.stringify({ event, orderId, paymentId, amount }),
                  },
                },
              },
            });
          }
        });

        await logNotificationEvent({
          bookingId: booking.id,
          channel: "WHATSAPP",
          recipient: booking.customer.phone,
          content: `Payment webhook verified: Token advance for booking #${booking.reference} confirmed.`,
          status: "LOGGED",
        });
      }
    } else if (event === "refund.processed" || event === "refund.created") {
      const refundEntity = payload.payload?.refund?.entity;
      const paymentId = refundEntity?.payment_id;
      const refundAmount = refundEntity?.amount ? refundEntity.amount / 100 : 0;

      if (paymentId) {
        const payment = await prisma.payment.findFirst({
          where: { razorpayPaymentId: paymentId },
          include: { booking: true },
        });

        if (payment) {
          await prisma.$transaction(async (tx) => {
            await tx.payment.update({
              where: { id: payment.id },
              data: {
                status: "REFUNDED",
                refundAmount,
                refundedAt: new Date(),
                webhookEventId: eventId,
                refundReason: refundEntity?.notes?.reason || "Processed via Razorpay",
              },
            });

            await tx.booking.update({
              where: { id: payment.bookingId },
              data: {
                status: "REFUNDED",
                auditLogs: {
                  create: {
                    entityType: "PAYMENT",
                    entityId: payment.id,
                    action: "REFUNDED",
                    performedBy: "RAZORPAY_WEBHOOK",
                    details: JSON.stringify({ refundAmount, paymentId }),
                  },
                },
              },
            });
          });
        }
      }
    }

    return NextResponse.json({ status: "ok" });
  } catch (error: any) {
    console.error("Razorpay Webhook Error:", error);
    return NextResponse.json({ error: "Internal webhook processing error" }, { status: 500 });
  }
}
