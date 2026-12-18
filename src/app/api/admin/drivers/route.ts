import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/auth";
import { driverSchema } from "@/lib/schemas";
import { cleanIndianPhone } from "@/lib/validation";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const drivers = await prisma.driver.findMany({
    include: {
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
          vehicle: {
            select: {
              id: true,
              name: true,
              registrationNumber: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ drivers });
}

export async function POST(req: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rawBody = await req.json();
    const parsed = driverSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const cleanPhone = cleanIndianPhone(data.phone);

    // Check unique license number
    const existingLicense = await prisma.driver.findUnique({
      where: { licenseNumber: data.licenseNumber },
    });

    if (existingLicense) {
      return NextResponse.json(
        { error: `Driver with license number '${data.licenseNumber}' already exists.` },
        { status: 409 }
      );
    }

    const driver = await prisma.driver.create({
      data: {
        name: data.name,
        phone: cleanPhone,
        alternatePhone: data.alternatePhone || null,
        licenseNumber: data.licenseNumber,
        licenseExpiryDate: data.licenseExpiryDate ? new Date(data.licenseExpiryDate) : null,
        experienceYears: data.experienceYears,
        status: data.status,
        isActive: data.isActive,
        notes: data.notes || null,
      },
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        entityType: "FLEET",
        entityId: driver.id,
        action: "DRIVER_ADDED",
        performedBy: admin.email,
        details: JSON.stringify({
          name: driver.name,
          phone: driver.phone,
          license: driver.licenseNumber,
        }),
      },
    });

    return NextResponse.json({ success: true, driver }, { status: 201 });
  } catch (error: any) {
    console.error("Driver POST Error:", error);
    return NextResponse.json(
      { error: "Failed to create driver record." },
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
      return NextResponse.json({ error: "Driver ID is required." }, { status: 400 });
    }

    const existing = await prisma.driver.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Driver not found." }, { status: 404 });
    }

    const updated = await prisma.driver.update({
      where: { id },
      data: {
        name: updates.name ? updates.name.trim() : undefined,
        phone: updates.phone ? cleanIndianPhone(updates.phone) : undefined,
        alternatePhone: updates.alternatePhone !== undefined ? updates.alternatePhone : undefined,
        licenseNumber: updates.licenseNumber ? updates.licenseNumber.trim().toUpperCase() : undefined,
        licenseExpiryDate: updates.licenseExpiryDate !== undefined
          ? (updates.licenseExpiryDate ? new Date(updates.licenseExpiryDate) : null)
          : undefined,
        experienceYears: updates.experienceYears !== undefined ? Number(updates.experienceYears) : undefined,
        status: updates.status || undefined,
        isActive: updates.isActive !== undefined ? Boolean(updates.isActive) : undefined,
        notes: updates.notes !== undefined ? updates.notes : undefined,
      },
    });

    await prisma.auditLog.create({
      data: {
        entityType: "FLEET",
        entityId: updated.id,
        action: "DRIVER_UPDATED",
        performedBy: admin.email,
        details: JSON.stringify(updates),
      },
    });

    return NextResponse.json({ success: true, driver: updated });
  } catch (error: any) {
    console.error("Driver PATCH Error:", error);
    return NextResponse.json(
      { error: "Failed to update driver record." },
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
      return NextResponse.json({ error: "Driver ID is required." }, { status: 400 });
    }

    // Check if driver has active assignments
    const activeAssignment = await prisma.bookingVehicleAssignment.findFirst({
      where: {
        driverId: id,
        booking: {
          status: { in: ["CONFIRMED", "IN_PROGRESS"] },
        },
      },
      include: { booking: true },
    });

    if (activeAssignment) {
      return NextResponse.json(
        {
          error: `Cannot deactivate driver currently assigned to active trip #${activeAssignment.booking.reference}.`,
        },
        { status: 400 }
      );
    }

    const deactivated = await prisma.driver.update({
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
        action: "DRIVER_DEACTIVATED",
        performedBy: admin.email,
        details: JSON.stringify({ name: deactivated.name, phone: deactivated.phone }),
      },
    });

    return NextResponse.json({ success: true, message: "Driver deactivated successfully." });
  } catch (error: any) {
    console.error("Driver DELETE Error:", error);
    return NextResponse.json(
      { error: "Failed to deactivate driver." },
      { status: 500 }
    );
  }
}
