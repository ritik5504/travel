import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/auth";
import { vehicleSchema } from "@/lib/schemas";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const vehicles = await prisma.vehicle.findMany({
    include: {
      category: true,
      assignments: {
        include: {
          booking: {
            select: {
              id: true,
              reference: true,
              status: true,
              pickupDateTime: true,
              returnDateTime: true,
              durationDays: true,
              pickupLocation: true,
              dropLocation: true,
            },
          },
          driver: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const categories = await prisma.vehicleCategory.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  return NextResponse.json({ vehicles, categories });
}

export async function POST(req: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rawBody = await req.json();
    const parsed = vehicleSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Check unique registration
    const existing = await prisma.vehicle.findUnique({
      where: { registrationNumber: data.registrationNumber },
    });

    if (existing) {
      return NextResponse.json(
        { error: `Vehicle with registration '${data.registrationNumber}' already exists.` },
        { status: 409 }
      );
    }

    const vehicle = await prisma.vehicle.create({
      data: {
        registrationNumber: data.registrationNumber,
        name: data.name,
        categoryId: data.categoryId,
        modelYear: data.modelYear,
        seatingCapacity: data.seatingCapacity,
        luggageCapacity: data.luggageCapacity,
        acAvailable: data.acAvailable,
        fuelType: data.fuelType,
        status: data.status,
        ownershipType: data.ownershipType,
        ownerName: data.ownerName || null,
        ownerPhone: data.ownerPhone || null,
        imageUrl: data.imageUrl || null,
        notes: data.notes || null,
        isActive: data.isActive,
      },
      include: {
        category: true,
      },
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        entityType: "FLEET",
        entityId: vehicle.id,
        action: "CREATED",
        performedBy: admin.email,
        details: JSON.stringify({
          registration: vehicle.registrationNumber,
          name: vehicle.name,
          ownershipType: vehicle.ownershipType,
        }),
      },
    });

    return NextResponse.json({ success: true, vehicle }, { status: 201 });
  } catch (error: any) {
    console.error("Fleet POST Error:", error);
    return NextResponse.json(
      { error: "Failed to create vehicle record." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rawBody = await req.json();
    const { id, ...updates } = rawBody;

    if (!id) {
      return NextResponse.json({ error: "Vehicle ID is required." }, { status: 400 });
    }

    const existing = await prisma.vehicle.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Vehicle not found." }, { status: 404 });
    }

    const updated = await prisma.vehicle.update({
      where: { id },
      data: {
        registrationNumber: updates.registrationNumber
          ? updates.registrationNumber.trim().toUpperCase()
          : undefined,
        name: updates.name ? updates.name.trim() : undefined,
        categoryId: updates.categoryId || undefined,
        modelYear: updates.modelYear !== undefined ? Number(updates.modelYear) : undefined,
        seatingCapacity: updates.seatingCapacity !== undefined ? Number(updates.seatingCapacity) : undefined,
        luggageCapacity: updates.luggageCapacity !== undefined ? Number(updates.luggageCapacity) : undefined,
        acAvailable: updates.acAvailable !== undefined ? Boolean(updates.acAvailable) : undefined,
        fuelType: updates.fuelType || undefined,
        status: updates.status || undefined,
        ownershipType: updates.ownershipType || undefined,
        ownerName: updates.ownerName !== undefined ? updates.ownerName : undefined,
        ownerPhone: updates.ownerPhone !== undefined ? updates.ownerPhone : undefined,
        imageUrl: updates.imageUrl !== undefined ? updates.imageUrl : undefined,
        notes: updates.notes !== undefined ? updates.notes : undefined,
        isActive: updates.isActive !== undefined ? Boolean(updates.isActive) : undefined,
      },
      include: {
        category: true,
      },
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        entityType: "FLEET",
        entityId: updated.id,
        action: "UPDATED",
        performedBy: admin.email,
        details: JSON.stringify(updates),
      },
    });

    return NextResponse.json({ success: true, vehicle: updated });
  } catch (error: any) {
    console.error("Fleet PATCH Error:", error);
    return NextResponse.json(
      { error: "Failed to update vehicle record." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Vehicle ID is required." }, { status: 400 });
    }

    // Check if vehicle has active trip assignments
    const activeAssignment = await prisma.bookingVehicleAssignment.findFirst({
      where: {
        vehicleId: id,
        booking: {
          status: { in: ["CONFIRMED", "IN_PROGRESS"] },
        },
      },
      include: { booking: true },
    });

    if (activeAssignment) {
      return NextResponse.json(
        {
          error: `Cannot delete vehicle currently assigned to active trip #${activeAssignment.booking.reference}.`,
        },
        { status: 400 }
      );
    }

    // Soft delete by setting isActive: false and status: INACTIVE
    const deactivated = await prisma.vehicle.update({
      where: { id },
      data: {
        isActive: false,
        status: "INACTIVE",
      },
    });

    await prisma.auditLog.create({
      data: {
        entityType: "FLEET",
        entityId: id,
        action: "DEACTIVATED",
        performedBy: admin.email,
        details: JSON.stringify({ registrationNumber: deactivated.registrationNumber }),
      },
    });

    return NextResponse.json({ success: true, message: "Vehicle deactivated successfully." });
  } catch (error: any) {
    console.error("Fleet DELETE Error:", error);
    return NextResponse.json(
      { error: "Failed to delete or deactivate vehicle." },
      { status: 500 }
    );
  }
}
