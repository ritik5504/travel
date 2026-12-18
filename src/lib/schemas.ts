import { z } from "zod";
import { validateIndianPhone } from "./validation";

// Indian Phone validation
export const phoneSchema = z
  .string()
  .trim()
  .refine((val) => validateIndianPhone(val), {
    message: "Please enter a valid 10-digit Indian mobile number (e.g. 9876543210 or +91 98765 43210).",
  });

// Admin Login Schema
export const adminLoginSchema = z.object({
  email: z.string().trim().email("Please provide a valid email address.").toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters long."),
});

// Customer Booking Input Schema
export const bookingInputSchema = z.object({
  name: z.string().trim().min(2, "Customer name must be at least 2 characters.").max(100),
  phone: phoneSchema,
  email: z.string().trim().email("Invalid email address.").optional().or(z.literal("")),
  serviceType: z.enum([
    "airport",
    "railway",
    "local",
    "outstation",
    "wedding_event",
    "corporate_bulk",
  ]).refine((v) => v !== undefined, { message: "Please select a valid service type." }),
  tripType: z.enum(["one_way", "round_trip", "local_hourly", "multi_day"]).refine(
    (v) => v !== undefined,
    { message: "Please select a valid trip type." }
  ),
  pickupLocation: z.string().trim().min(3, "Pickup location must be at least 3 characters.").max(200),
  dropLocation: z.string().trim().max(200).optional().or(z.literal("")),
  pickupDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid pickup date format (YYYY-MM-DD)."),
  pickupTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Invalid pickup time format (HH:MM).").optional(),
  returnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid return date format (YYYY-MM-DD).").optional().or(z.literal("")),
  returnTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Invalid return time format (HH:MM).").optional(),
  durationDays: z.number().int().min(1, "Duration must be at least 1 day.").max(365),
  passengerCount: z.number().int().min(1, "Passenger count must be at least 1.").max(500),
  vehicleRequirements: z
    .array(
      z.object({
        categoryId: z.string().min(1, "Category ID is required."),
        quantity: z.number().int().min(1, "Quantity must be at least 1.").max(100),
        notes: z.string().max(300).optional(),
      })
    )
    .min(1, "At least one vehicle requirement is required."),
  specialRequests: z.string().max(1000).optional().or(z.literal("")),
});

// Status Transition Schema
export const statusTransitionSchema = z.object({
  status: z.enum([
    "PENDING_REVIEW",
    "QUOTATION_SENT",
    "AWAITING_TOKEN",
    "CONFIRMED",
    "IN_PROGRESS",
    "COMPLETED",
    "CANCELLED",
    "REJECTED",
    "REFUND_PENDING",
    "REFUNDED",
  ]),
  reason: z.string().max(500).optional(),
  internalNotes: z.string().max(2000).optional(),
});

// Quotation Edit Schema
export const quotationSchema = z.object({
  baseFare: z.number().min(0, "Base fare cannot be negative."),
  minKm: z.number().min(0).default(0),
  perKmRate: z.number().min(0).default(0),
  estimatedKm: z.number().min(0).default(0),
  driverAllowance: z.number().min(0).default(0),
  tollAndTaxes: z.number().min(0).default(0),
  parkingCharges: z.number().min(0).default(0),
  nightCharges: z.number().min(0).default(0),
  waitingCharges: z.number().min(0).default(0),
  extraStopsCharges: z.number().min(0).default(0),
  extraCharges: z.number().min(0).default(0),
  discount: z.number().min(0).default(0),
  tokenAmountRequired: z.number().min(0, "Token amount cannot be negative."),
  validityHours: z.number().int().min(1).max(720).default(24),
  termsAndConditions: z.string().max(2000).optional(),
});

// Vehicle Management Schema
export const vehicleSchema = z.object({
  id: z.string().optional(),
  registrationNumber: z
    .string()
    .trim()
    .toUpperCase()
    .min(5, "Registration number must be at least 5 characters.")
    .max(20),
  name: z.string().trim().min(2, "Vehicle name must be at least 2 characters.").max(100),
  categoryId: z.string().min(1, "Vehicle category is required."),
  modelYear: z.number().int().min(2010).max(new Date().getFullYear() + 1).optional(),
  seatingCapacity: z.number().int().min(1).max(100),
  luggageCapacity: z.number().int().min(0).max(50).default(3),
  acAvailable: z.boolean().default(true),
  fuelType: z.enum(["Diesel", "Petrol", "CNG", "Electric", "Hybrid"]).default("Diesel"),
  status: z.enum(["AVAILABLE", "IN_SERVICE", "MAINTENANCE", "INACTIVE"]).default("AVAILABLE"),
  ownershipType: z.enum(["COMPANY", "ATTACHED_THIRD_PARTY"]).default("COMPANY"),
  ownerName: z.string().trim().max(100).optional().or(z.literal("")),
  ownerPhone: z.string().trim().max(20).optional().or(z.literal("")),
  imageUrl: z.string().url("Please provide a valid image URL.").optional().or(z.literal("")),
  notes: z.string().max(500).optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

// Driver Management Schema
export const driverSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Driver name must be at least 2 characters.").max(100),
  phone: phoneSchema,
  alternatePhone: z.string().trim().max(20).optional().or(z.literal("")),
  licenseNumber: z
    .string()
    .trim()
    .toUpperCase()
    .min(5, "Commercial driving license number is required.")
    .max(30),
  licenseExpiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date (YYYY-MM-DD).").optional().or(z.literal("")),
  experienceYears: z.number().int().min(0).max(60).default(5),
  status: z.enum(["AVAILABLE", "ON_TRIP", "OFF_DUTY", "INACTIVE"]).default("AVAILABLE"),
  notes: z.string().max(500).optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

// Offline Payment Schema
export const offlinePaymentSchema = z.object({
  amount: z.number().positive("Payment amount must be greater than zero."),
  gateway: z.enum(["OFFLINE_CASH", "OFFLINE_UPI", "OFFLINE_BANK"]),
  offlineReference: z.string().trim().min(3, "UTR / Receipt Reference is required.").max(100),
  notes: z.string().max(500).optional(),
});
