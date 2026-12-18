import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/auth";
import { canTransitionStatus } from "@/lib/validation";

interface RouteProps {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: RouteProps) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      customer: true,
      quotation: true,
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
      payments: {
        orderBy: { createdAt: "desc" },
      },
      auditLogs: {
        orderBy: { createdAt: "desc" },
      },
      notifications: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  return NextResponse.json({ booking });
}

export async function PATCH(req: NextRequest, { params }: RouteProps) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { status, internalNotes, reason } = await req.json();

  const booking = await prisma.booking.findUnique({
    where: { id },
  });

  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  // Validate status transition
  if (status && status !== booking.status) {
    if (!canTransitionStatus(booking.status, status)) {
      return NextResponse.json(
        {
          error: `Invalid status transition from '${booking.status}' to '${status}'.`,
        },
        { status: 400 }
      );
    }
  }

  const updated = await prisma.booking.update({
    where: { id },
    data: {
      status: status || booking.status,
      internalNotes: internalNotes !== undefined ? internalNotes : booking.internalNotes,
      auditLogs:
        status && status !== booking.status
          ? {
              create: {
                entityType: "BOOKING",
                entityId: booking.reference,
                action: "STATUS_CHANGED",
                performedBy: admin.email,
                details: JSON.stringify({
                  from: booking.status,
                  to: status,
                  reason: reason || "Manual admin status change",
                }),
              },
            }
          : undefined,
    },
  });

  return NextResponse.json({ success: true, booking: updated });
}
