import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cleanIndianPhone } from "@/lib/validation";
import { defaultConfig } from "@/lib/config";
import { formatINR } from "@/lib/pricing";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const ref = searchParams.get("ref");
    const phone = searchParams.get("phone");

    if (!ref || !phone) {
      return new NextResponse("Booking reference and mobile number are required to view invoice.", {
        status: 400,
        headers: { "Content-Type": "text/plain" },
      });
    }

    const cleanRef = ref.trim().toUpperCase();
    const cleanPh = cleanIndianPhone(phone);

    const booking = await prisma.booking.findUnique({
      where: { reference: cleanRef },
      include: {
        customer: true,
        quotation: true,
        vehicleRequirements: {
          include: { category: true },
        },
        vehicleAssignments: {
          include: { vehicle: true, driver: true },
        },
        payments: {
          where: { status: "SUCCESS" },
        },
      },
    });

    if (!booking || booking.customer.phone !== cleanPh) {
      return new NextResponse("Unauthorized or booking not found.", {
        status: 404,
        headers: { "Content-Type": "text/plain" },
      });
    }

    if (!booking.quotation) {
      return new NextResponse("Quotation has not been approved or generated for this booking yet.", {
        status: 400,
        headers: { "Content-Type": "text/plain" },
      });
    }

    const q = booking.quotation;
    const totalPaid = booking.payments.reduce((acc, p) => acc + p.amount, 0);
    const remainingBalance = Math.max(0, q.totalAmount - totalPaid);

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Quotation & Invoice — #${booking.reference} | ${defaultConfig.name}</title>
  <style>
    @page { size: A4; margin: 15mm; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #111;
      background: #fff;
      margin: 0;
      padding: 24px;
      font-size: 13px;
      line-height: 1.5;
    }
    .header {
      border-bottom: 2px solid #C5A059;
      padding-bottom: 16px;
      margin-bottom: 24px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .brand h1 { margin: 0; font-size: 24px; color: #111; letter-spacing: -0.5px; }
    .brand p { margin: 4px 0 0; color: #555; font-size: 12px; }
    .inv-title { text-align: right; }
    .inv-title h2 { margin: 0; font-size: 20px; color: #C5A059; text-transform: uppercase; }
    .inv-title p { margin: 2px 0; font-size: 12px; color: #666; font-family: monospace; }
    .grid { display: flex; justify-content: space-between; margin-bottom: 24px; gap: 24px; }
    .card { flex: 1; background: #fafafa; border: 1px solid #eee; border-radius: 8px; padding: 14px; }
    .card h3 { margin: 0 0 8px; font-size: 12px; text-transform: uppercase; color: #C5A059; letter-spacing: 0.5px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    th { background: #111; color: #fff; text-align: left; padding: 10px 12px; font-size: 12px; text-transform: uppercase; }
    td { padding: 10px 12px; border-bottom: 1px solid #eee; font-size: 13px; }
    .totals { width: 320px; margin-left: auto; margin-bottom: 24px; }
    .totals-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px dashed #ddd; font-size: 13px; }
    .totals-row.grand { border-bottom: 2px solid #111; font-weight: bold; font-size: 15px; color: #111; padding: 8px 0; }
    .totals-row.paid { color: #16a34a; font-weight: bold; }
    .totals-row.due { color: #dc2626; font-weight: bold; }
    .terms { background: #fafafa; border: 1px solid #eee; border-radius: 8px; padding: 14px; font-size: 11px; color: #555; margin-top: 24px; }
    .print-btn {
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: #C5A059;
      color: #111;
      font-weight: bold;
      border: none;
      padding: 12px 24px;
      border-radius: 30px;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      font-size: 14px;
    }
    @media print {
      .print-btn { display: none; }
      body { padding: 0; }
    }
  </style>
</head>
<body>
  <button class="print-btn" onclick="window.print()">🖨️ Print / Save as PDF</button>

  <div class="header">
    <div class="brand">
      <h1>${defaultConfig.name}</h1>
      <p>${defaultConfig.address}</p>
      <p>Phone / WhatsApp: ${defaultConfig.phone} | Email: ${defaultConfig.email}</p>
      <p>GPS Pin: 25.026201, 85.417431 (Bus Stand, Rajgir, Nalanda)</p>
    </div>
    <div class="inv-title">
      <h2>Official Travel Quotation</h2>
      <p>REF: #${booking.reference}</p>
      <p>DATE: ${new Date().toLocaleDateString("en-IN")}</p>
      <p>STATUS: ${booking.status}</p>
    </div>
  </div>

  <div class="grid">
    <div class="card">
      <h3>Customer Information</h3>
      <p><strong>Name:</strong> ${booking.customer.name}</p>
      <p><strong>Mobile:</strong> +91 ${booking.customer.phone}</p>
      ${booking.customer.email ? `<p><strong>Email:</strong> ${booking.customer.email}</p>` : ""}
      <p><strong>Service:</strong> ${booking.serviceType.toUpperCase()}</p>
    </div>
    <div class="card">
      <h3>Trip Details</h3>
      <p><strong>Pickup:</strong> ${booking.pickupLocation}</p>
      ${booking.dropLocation ? `<p><strong>Destination:</strong> ${booking.dropLocation}</p>` : ""}
      <p><strong>Pickup Date:</strong> ${booking.pickupDateTime.toLocaleString("en-IN")}</p>
      ${booking.returnDateTime ? `<p><strong>Return Date:</strong> ${booking.returnDateTime.toLocaleString("en-IN")}</p>` : ""}
      <p><strong>Duration:</strong> ${booking.durationDays} Day(s) | <strong>Passengers:</strong> ${booking.passengerCount}</p>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Vehicle Requirement</th>
        <th>Quantity</th>
        <th>Capacity per Vehicle</th>
        <th>Chauffeur Service</th>
      </tr>
    </thead>
    <tbody>
      ${booking.vehicleRequirements
        .map(
          (req) => `
        <tr>
          <td><strong>${req.category.name}</strong> (${req.category.tagline})</td>
          <td>${req.quantity}</td>
          <td>${req.category.seatingCapacity} Passengers</td>
          <td>Uniformed Commercial Driver Included</td>
        </tr>
      `
        )
        .join("")}
    </tbody>
  </table>

  <table>
    <thead>
      <tr>
        <th>Itemized Fare Breakdown</th>
        <th style="text-align: right;">Amount (INR)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Base Vehicle Rental Fare</td>
        <td style="text-align: right;">${formatINR(q.baseFare)}</td>
      </tr>
      ${q.estimatedKm > 0 ? `
      <tr>
        <td>Distance Rate (${q.estimatedKm} km @ ₹${q.perKmRate}/km)</td>
        <td style="text-align: right;">${formatINR(Math.max(0, (q.estimatedKm - q.minKm) * q.perKmRate))}</td>
      </tr>` : ""}
      ${q.driverAllowance > 0 ? `
      <tr>
        <td>Driver Day & Food Allowance</td>
        <td style="text-align: right;">${formatINR(q.driverAllowance)}</td>
      </tr>` : ""}
      ${q.tollAndTaxes > 0 ? `
      <tr>
        <td>Estimated Highway Tolls & State Border Permit Taxes</td>
        <td style="text-align: right;">${formatINR(q.tollAndTaxes)}</td>
      </tr>` : ""}
      ${q.parkingCharges > 0 ? `
      <tr>
        <td>Airport / Monument Parking Fees</td>
        <td style="text-align: right;">${formatINR(q.parkingCharges)}</td>
      </tr>` : ""}
      ${q.nightCharges > 0 ? `
      <tr>
        <td>Night Driving Surcharge (22:00 – 06:00)</td>
        <td style="text-align: right;">${formatINR(q.nightCharges)}</td>
      </tr>` : ""}
      ${q.waitingCharges > 0 ? `
      <tr>
        <td>Waiting Charges</td>
        <td style="text-align: right;">${formatINR(q.waitingCharges)}</td>
      </tr>` : ""}
      ${q.extraStopsCharges > 0 ? `
      <tr>
        <td>Additional En-route Sightseeing Stops</td>
        <td style="text-align: right;">${formatINR(q.extraStopsCharges)}</td>
      </tr>` : ""}
      ${q.extraCharges > 0 ? `
      <tr>
        <td>Miscellaneous Services</td>
        <td style="text-align: right;">${formatINR(q.extraCharges)}</td>
      </tr>` : ""}
      ${q.discount > 0 ? `
      <tr style="color: #16a34a;">
        <td>Special Promotional Discount</td>
        <td style="text-align: right;">- ${formatINR(q.discount)}</td>
      </tr>` : ""}
    </tbody>
  </table>

  <div class="totals">
    <div class="totals-row grand">
      <span>Total Trip Amount:</span>
      <span>${formatINR(q.totalAmount)}</span>
    </div>
    <div class="totals-row">
      <span>Token Advance Required:</span>
      <span>${formatINR(q.tokenAmountRequired)}</span>
    </div>
    <div class="totals-row paid">
      <span>Total Paid to Date:</span>
      <span>${formatINR(totalPaid)}</span>
    </div>
    <div class="totals-row due">
      <span>Remaining Balance Due:</span>
      <span>${formatINR(remainingBalance)}</span>
    </div>
  </div>

  <div class="terms">
    <strong>Terms & Operating Policies:</strong>
    <p>${q.termsAndConditions || "All vehicles are commercial permit vehicles with comprehensive passenger insurance. Token advance confirms vehicle and driver allocation. Balance is payable directly to operations upon trip completion. Driver accommodation & parking at outstation destinations are coordinated as per approved itinerary."}</p>
    <p>Sonu Raj Tour and Travels • Bus Stand, Rajgir, Nalanda, Bihar • WhatsApp: +91 7979053656</p>
  </div>
</body>
</html>`;

    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
      },
    });
  } catch (error: any) {
    console.error("Invoice Generation Error:", error);
    return new NextResponse("Failed to generate quotation invoice.", { status: 500 });
  }
}
