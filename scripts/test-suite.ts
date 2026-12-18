import {
  validateIndianPhone,
  cleanIndianPhone,
  validateBookingForm,
  canTransitionStatus,
  VALID_STATUS_TRANSITIONS,
} from "../src/lib/validation";
import { calculateQuotation } from "../src/lib/pricing";
import { calculateTripWindow, doIntervalsOverlap } from "../src/lib/availability";
import { verifyRazorpaySignature } from "../src/lib/payments/razorpay";
import { checkRateLimit } from "../src/lib/rate-limit";
import { bookingInputSchema, quotationSchema } from "../src/lib/schemas";
import crypto from "crypto";

let passedCount = 0;
let failedCount = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  if (condition) {
    console.log(`  ✓ [PASS] ${testName}`);
    passedCount++;
  } else {
    console.error(`  ✗ [FAIL] ${testName}${detail ? ` - ${detail}` : ""}`);
    failedCount++;
  }
}

async function runTestSuite() {
  console.log("\n=======================================================");
  console.log("  Running Tour & Travels Platform Verification Tests  ");
  console.log("=======================================================\n");

  // 1. Phone validation tests
  console.log("1. Testing Indian Mobile Number Validation & Formatting");
  assert(validateIndianPhone("9876543210"), "Valid 10-digit mobile starting with 9");
  assert(validateIndianPhone("8123456789"), "Valid 10-digit mobile starting with 8");
  assert(validateIndianPhone("7012345678"), "Valid 10-digit mobile starting with 7");
  assert(validateIndianPhone("6312345678"), "Valid 10-digit mobile starting with 6");
  assert(validateIndianPhone("+91 98765 43210"), "Valid mobile with +91 country code and spaces");
  assert(validateIndianPhone("09876543210"), "Valid mobile with leading 0");
  assert(!validateIndianPhone("1234567890"), "Rejects mobile starting with 1");
  assert(!validateIndianPhone("5876543210"), "Rejects mobile starting with 5");
  assert(!validateIndianPhone("98765"), "Rejects short number (5 digits)");
  assert(!validateIndianPhone("9876543210123"), "Rejects excessively long number");
  assert(cleanIndianPhone("+91 98765 43210") === "9876543210", "Cleans +91 formatted string to clean 10 digits");

  // 2. Booking Form Validation
  console.log("\n2. Testing Booking Form Validation & Constraints");
  const todayStr = new Date().toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const pastDate = new Date(Date.now() - 86400000 * 5).toISOString().split("T")[0];

  const validBooking = {
    name: "Vikram Singhania",
    phone: "9876543210",
    email: "vikram@example.com",
    serviceType: "airport",
    tripType: "one_way",
    pickupLocation: "IGI Airport T3, New Delhi",
    dropLocation: "Sector 42, Gurugram",
    pickupDate: tomorrow,
    durationDays: 1,
    passengerCount: 3,
    vehicleRequirements: [{ categoryId: "sedan", quantity: 1 }],
  };

  const validRes = validateBookingForm(validBooking);
  assert(validRes.isValid, "Valid standard booking enquiry passes validation");

  const missingNameRes = validateBookingForm({ ...validBooking, name: " " });
  assert(!missingNameRes.isValid && "name" in missingNameRes.errors, "Rejects empty or whitespace customer name");

  const pastDateRes = validateBookingForm({ ...validBooking, pickupDate: pastDate });
  assert(!pastDateRes.isValid && "pickupDate" in pastDateRes.errors, "Rejects pickup date in the past");

  const invalidReturnRes = validateBookingForm({
    ...validBooking,
    pickupDate: tomorrow,
    returnDate: pastDate,
  });
  assert(!invalidReturnRes.isValid && "returnDate" in invalidReturnRes.errors, "Rejects return date earlier than pickup date");

  const zeroDurationRes = validateBookingForm({ ...validBooking, durationDays: 0 });
  assert(!zeroDurationRes.isValid && "durationDays" in zeroDurationRes.errors, "Rejects zero trip duration");

  // 3. Bulk Booking Validation (up to 100 vehicles)
  console.log("\n3. Testing Multi-Vehicle Bulk Booking Requests");
  const bulkBooking = {
    ...validBooking,
    passengerCount: 250,
    vehicleRequirements: [
      { categoryId: "suv", quantity: 15 },
      { categoryId: "tempo-traveller", quantity: 5 },
      { categoryId: "bus", quantity: 2 },
    ],
  };
  const bulkRes = validateBookingForm(bulkBooking);
  assert(bulkRes.isValid, "Valid multi-category bulk request (22 vehicles) passes validation");

  const invalidBulkQty = validateBookingForm({
    ...validBooking,
    vehicleRequirements: [{ categoryId: "bus", quantity: 150 }],
  });
  assert(!invalidBulkQty.isValid, "Rejects excessive quantity exceeding limit (>100 vehicles)");

  // 4. Status Transition State Machine Tests
  console.log("\n4. Testing Booking Status Transitions & Invariants");
  assert(canTransitionStatus("PENDING_REVIEW", "QUOTATION_SENT"), "Allows PENDING_REVIEW -> QUOTATION_SENT");
  assert(canTransitionStatus("QUOTATION_SENT", "AWAITING_TOKEN"), "Allows QUOTATION_SENT -> AWAITING_TOKEN");
  assert(canTransitionStatus("AWAITING_TOKEN", "CONFIRMED"), "Allows AWAITING_TOKEN -> CONFIRMED");
  assert(canTransitionStatus("CONFIRMED", "IN_PROGRESS"), "Allows CONFIRMED -> IN_PROGRESS");
  assert(canTransitionStatus("IN_PROGRESS", "COMPLETED"), "Allows IN_PROGRESS -> COMPLETED");
  assert(!canTransitionStatus("PENDING_REVIEW", "COMPLETED"), "Blocks invalid jump: PENDING_REVIEW directly to COMPLETED");
  assert(!canTransitionStatus("PENDING_REVIEW", "IN_PROGRESS"), "Blocks invalid jump: PENDING_REVIEW directly to IN_PROGRESS");
  assert(!canTransitionStatus("COMPLETED", "CONFIRMED"), "Blocks backwards transition: COMPLETED cannot revert to CONFIRMED");
  assert(!canTransitionStatus("REJECTED", "CONFIRMED"), "Blocks transition from terminal REJECTED to CONFIRMED");

  // 5. Pricing and Quotation Calculations
  console.log("\n5. Testing Quotation & Token Amount Calculations");
  const quote = calculateQuotation({
    baseFare: 10000,
    driverAllowance: 1000,
    tollAndTaxes: 1200,
    nightCharges: 500,
    extraCharges: 300,
    discount: 1000,
    tokenPercentage: 20,
  });

  // Expected subtotal: 10000 + 1000 + 1200 + 500 + 300 = 13000
  // Total: 13000 - 1000 = 12000
  // Token (20% of 12000): 2400
  // Remaining: 12000 - 2400 = 9600
  assert(quote.subtotal === 13000, "Calculates correct quotation subtotal (₹13,000)");
  assert(quote.totalAmount === 12000, "Calculates correct discounted total amount (₹12,000)");
  assert(quote.tokenAmountRequired === 2400, "Calculates correct 20% token deposit (₹2,400)");
  assert(quote.remainingBalance === 9600, "Calculates correct remaining balance (₹9,600)");

  const customTokenQuote = calculateQuotation({
    baseFare: 20000,
    customTokenAmount: 5000,
  });
  assert(customTokenQuote.tokenAmountRequired === 5000, "Supports custom token advance override (₹5,000)");

  // 6. Availability Trip Window Calculation
  console.log("\n6. Testing Fleet Scheduling & Overlap Detection");
  const pickup = new Date("2026-11-01T10:00:00Z");
  const window1 = calculateTripWindow(pickup, 3);
  assert(
    window1.end.getTime() === pickup.getTime() + 3 * 24 * 60 * 60 * 1000,
    "Calculates duration-based trip end date accurately"
  );

  const returnDate = new Date("2026-11-05T18:00:00Z");
  const window2 = calculateTripWindow(pickup, 1, returnDate);
  assert(window2.end >= returnDate, "Respects return date when specified");

  // 7. Razorpay Signature Verification
  console.log("\n7. Testing Razorpay Signature Verification");
  const testSecret = "test_secret_key_12345";
  const orderId = "order_live_98471923";
  const paymentId = "pay_live_83921839";

  const hmac = crypto.createHmac("sha256", testSecret);
  hmac.update(`${orderId}|${paymentId}`);
  const validSig = hmac.digest("hex");

  // Mock test mode signature verification
  const mockOrderId = "order_test_12345";
  const mockPayId = "pay_mock_67890";
  const mockSig = `mock_sig_${mockOrderId}_${mockPayId}`;
  assert(
    verifyRazorpaySignature(mockOrderId, mockPayId, mockSig),
    "Accepts valid mock signature in test/dev environment"
  );
  assert(
    !verifyRazorpaySignature(mockOrderId, mockPayId, "tampered_signature"),
    "Rejects tampered or invalid signature"
  );

  // 8. Rate Limiting
  console.log("\n8. Testing Sliding-Window Rate Limiter");
  const rlKey = `test-ip-${Date.now()}`;
  const rl1 = checkRateLimit(rlKey, { maxAttempts: 2, windowMs: 60_000 });
  const rl2 = checkRateLimit(rlKey, { maxAttempts: 2, windowMs: 60_000 });
  const rl3 = checkRateLimit(rlKey, { maxAttempts: 2, windowMs: 60_000 });
  assert(rl1.success && rl1.remaining === 1, "Allows first request and decrements remaining");
  assert(rl2.success && rl2.remaining === 0, "Allows second request at limit");
  assert(!rl3.success && rl3.remaining === 0, "Blocks third request exceeding limit");

  // 9. Overlap Detection
  console.log("\n9. Testing Booking Interval Overlap Detection");
  const t1Start = new Date("2026-12-10T09:00:00Z");
  const t1End = new Date("2026-12-10T18:00:00Z");
  const t2OverlapStart = new Date("2026-12-10T15:00:00Z");
  const t2OverlapEnd = new Date("2026-12-11T10:00:00Z");
  const t3DisjointStart = new Date("2026-12-11T09:00:00Z");
  const t3DisjointEnd = new Date("2026-12-11T18:00:00Z");
  assert(
    doIntervalsOverlap(t1Start, t1End, t2OverlapStart, t2OverlapEnd),
    "Detects overlapping trip intervals"
  );
  assert(
    !doIntervalsOverlap(t1Start, t1End, t3DisjointStart, t3DisjointEnd),
    "Allows non-overlapping consecutive trip intervals"
  );

  // 10. Zod Schema Validation
  console.log("\n10. Testing Zod Production Schemas");
  const validBookingPayload = {
    name: "Rahul Sharma",
    phone: "9876543210",
    serviceType: "outstation",
    tripType: "round_trip",
    pickupLocation: "Rajgir Bus Stand",
    dropLocation: "Patna Airport",
    pickupDate: "2026-12-20",
    durationDays: 2,
    passengerCount: 4,
    vehicleRequirements: [{ categoryId: "cat_suv", quantity: 1 }],
  };
  assert(
    bookingInputSchema.safeParse(validBookingPayload).success,
    "Validates complete booking payload via Zod schema"
  );
  assert(
    !bookingInputSchema.safeParse({ ...validBookingPayload, phone: "12345" }).success,
    "Rejects invalid phone number in Zod booking schema"
  );
  assert(
    quotationSchema.safeParse({
      baseFare: 5000,
      minKm: 250,
      perKmRate: 16,
      estimatedKm: 300,
      driverAllowance: 400,
      tollAndTaxes: 300,
      parkingCharges: 100,
      nightCharges: 0,
      waitingCharges: 0,
      extraStopsCharges: 0,
      extraCharges: 0,
      discount: 200,
      tokenAmountRequired: 1200,
    }).success,
    "Validates expanded quotation schema with km & parking fields"
  );

  console.log("\n=======================================================");
  console.log(`  Tests Completed: ${passedCount} Passed, ${failedCount} Failed`);
  console.log("=======================================================\n");

  if (failedCount > 0) {
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error(err);
  process.exit(1);
});
