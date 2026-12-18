import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const search = searchParams.get("search");
  const serviceType = searchParams.get("serviceType");
  const fromDate = searchParams.get("fromDate");
  const toDate = searchParams.get("toDate");
  const exportFormat = searchParams.get("export");

  const where: Record<string, unknown> = {};

  if (status && status !== "ALL") {
    where.status = status;
  }

  if (serviceType && serviceType !== "ALL") {
    where.serviceType = serviceType;
  }

  if (fromDate || toDate) {
    const dateFilter: Record<string, Date> = {};
    if (fromDate) {
      const parsedFrom = new Date(fromDate);
      if (!isNaN(parsedFrom.getTime())) {
        dateFilter.gte = parsedFrom;
      }
    }
    if (toDate) {
      const parsedTo = new Date(toDate);
      if (!isNaN(parsedTo.getTime())) {
        parsedTo.setHours(23, 59, 59, 999);
        dateFilter.lte = parsedTo;
      }
    }
    if (Object.keys(dateFilter).length > 0) {
      where.pickupDateTime = dateFilter;
    }
  }

  if (search && search.trim()) {
    const q = search.trim();
    where.OR = [
      { reference: { contains: q } },
      { customer: { name: { contains: q } } },
      { customer: { phone: { contains: q } } },
      { pickupLocation: { contains: q } },
      { dropLocation: { contains: q } },
    ];
  }

  const bookings = await prisma.booking.findMany({
    where,
    orderBy: { createdAt: "desc" },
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
      payments: true,
    },
  });

  if (exportFormat === "csv") {
    const csvHeaders = [
      "Reference",
      "Status",
      "Customer Name",
      "Phone",
      "Service Type",
      "Trip Type",
      "Pickup Location",
      "Drop Location",
      "Pickup Date",
      "Duration Days",
      "Passengers",
      "Quotation Total (INR)",
      "Token Paid (INR)",
      "Created At",
    ];

    const escapeCsv = (val: string | number | null | undefined) => {
      const str = String(val ?? "");
      if (str.includes(",") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = bookings.map((b) => {
      const tokenPaid = b.payments
        .filter((p) => p.status === "SUCCESS")
        .reduce((sum, p) => sum + p.amount, 0);

      return [
        b.reference,
        b.status,
        b.customer.name,
        b.customer.phone,
        b.serviceType,
        b.tripType,
        b.pickupLocation,
        b.dropLocation || "",
        b.pickupDateTime.toISOString(),
        b.durationDays,
        b.passengerCount,
        b.quotation?.totalAmount ?? "",
        tokenPaid,
        b.createdAt.toISOString(),
      ]
        .map(escapeCsv)
        .join(",");
    });

    const csvContent = [csvHeaders.join(","), ...rows].join("\n");

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="sonuraj-bookings-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  }

  return NextResponse.json({ bookings });
}
