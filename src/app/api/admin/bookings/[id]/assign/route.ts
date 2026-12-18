import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/auth";
import { calculateTripWindow, isVehicleAvailable, isDriverAvailable } from "@/lib/availability";

interface RouteProps {
  params: Promise<{ id: string }>;
}

export async function POST(req: NextRequest, { params }: RouteProps) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { vehicleId, driverId, notes } = await req.json();

  if (!vehicleId) {
    return NextResponse.json({ error: "Vehicle is required for assignment." }, { status: 400 });
  }

  const booking = await prisma.booking.findUnique({
    where: { id },
  });

  if (!booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  const { start, end } = calculateTripWindow(
    booking.pickupDateTime,
    booking.durationDays,
    booking.returnDateTime
  );

  // 1. Check Vehicle Availability & Conflicts
  const vehicleCheck = await isVehicleAvailable(vehicleId, start, end, booking.id);
  if (!vehicleCheck.available) {
    return NextResponse.json(
      {
        error: `Vehicle Allocation Conflict: ${vehicleCheck.conflictReason}`,
      },
      { status: 409 }
    );
  }

  // 2. Check Driver Availability if provided
  if (driverId) {
    const driverCheck = await isDriverAvailable(driverId, start, end, booking.id);
    if (!driverCheck.available) {
      return NextResponse.json(
        {
          error: `Driver Allocation Conflict: ${driverCheck.conflictReason}`,
        },
        { status: 409 }
      );
    }
  }

  // 3. Atomic Assignment & Audit Log
  const assignment = await prisma.$transaction(async (tx) => {
    const created = await tx.bookingVehicleAssignment.create({
      data: {
        bookingId: booking.id,
        vehicleId,
        driverId: driverId || null,
        notes: notes || null,
      },
      include: {
        vehicle: true,
        driver: true,
      },
    });

    await tx.auditLog.create({
      data: {
        entityType: "FLEET",
        entityId: vehicleId,
        bookingId: booking.id,
        action: "ALLOCATED",
        performedBy: admin.email,
        details: JSON.stringify({
          vehicle: created.vehicle.name,
          registration: created.vehicle.registrationNumber,
          driver: created.driver?.name || "Unassigned",
          tripWindow: { start, end },
        }),
      },
    });

    return created;
  });

  return NextResponse.json({
    success: true,
    assignment,
  });
}

export async function DELETE(req: NextRequest, { params }: RouteProps) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { assignmentId } = await req.json();

  if (!assignmentId) {
    return NextResponse.json({ error: "assignmentId is required." }, { status: 400 });
  }

  await prisma.$transaction(async (tx) => {
    const existing = await tx.bookingVehicleAssignment.findUnique({
      where: { id: assignmentId },
      include: { vehicle: true, driver: true },
    });

    if (existing) {
      await tx.auditLog.create({
        data: {
          entityType: "FLEET",
          entityId: existing.vehicleId,
          bookingId: id,
          action: "UNALLOCATED",
          performedBy: admin.email,
          details: JSON.stringify({
            vehicle: existing.vehicle.name,
            driver: existing.driver?.name || "None",
          }),
        },
      });

      await tx.bookingVehicleAssignment.delete({
        where: { id: assignmentId },
      });
    }
  });

  return NextResponse.json({ success: true, message: "Assignment removed." });
}
