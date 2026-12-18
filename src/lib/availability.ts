import { prisma } from "./prisma";

export interface AvailabilityWindow {
  startTime: Date;
  endTime: Date;
  excludeBookingId?: string;
}

export interface VehicleWithStatus {
  id: string;
  registrationNumber: string;
  name: string;
  categoryId: string;
  seatingCapacity: number;
  status: string; // AVAILABLE, IN_SERVICE, MAINTENANCE, INACTIVE
  ownershipType: string;
  isAssignedInWindow: boolean;
  conflictingBookingReference?: string;
}

/**
 * Calculates trip window (start and end dates) based on pickupDateTime, duration, and returnDateTime.
 * Adds a 2-hour buffer window for vehicle inspection and turnaround between bookings.
 */
export function calculateTripWindow(
  pickupDate: Date,
  durationDays: number,
  returnDate?: Date | null,
  includeBuffer: boolean = false
): { start: Date; end: Date } {
  const start = new Date(pickupDate);
  let end: Date;

  if (returnDate) {
    end = new Date(returnDate);
    // If time was not explicitly set on returnDate, set to end-of-day
    if (end.getHours() === 0 && end.getMinutes() === 0) {
      end.setHours(23, 59, 59, 999);
    }
  } else {
    end = new Date(start.getTime() + Math.max(1, durationDays) * 24 * 60 * 60 * 1000);
  }

  if (includeBuffer) {
    // 2-hour post-trip buffer for detailing & turnaround
    end = new Date(end.getTime() + 2 * 60 * 60 * 1000);
  }

  return { start, end };
}

/**
 * Determines whether two time intervals overlap
 */
export function doIntervalsOverlap(
  startA: Date,
  endA: Date,
  startB: Date,
  endB: Date
): boolean {
  return startA < endB && endA > startB;
}

/**
 * Checks if a specific vehicle is free for the given date window
 */
export async function isVehicleAvailable(
  vehicleId: string,
  start: Date,
  end: Date,
  excludeBookingId?: string
): Promise<{ available: boolean; conflictReason?: string }> {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id: vehicleId },
    include: {
      assignments: {
        include: {
          booking: true,
        },
      },
    },
  });

  if (!vehicle) {
    return { available: false, conflictReason: "Vehicle not found in registry." };
  }

  if (!vehicle.isActive || vehicle.status !== "AVAILABLE") {
    return {
      available: false,
      conflictReason: `Vehicle is currently marked as ${vehicle.status}${!vehicle.isActive ? " (Inactive)" : ""}.`,
    };
  }

  // Active booking statuses that lock a vehicle
  const occupyingStatuses = ["CONFIRMED", "IN_PROGRESS"];

  for (const assignment of vehicle.assignments) {
    const booking = assignment.booking;
    if (excludeBookingId && booking.id === excludeBookingId) continue;
    if (!occupyingStatuses.includes(booking.status)) continue;

    const { start: bStart, end: bEnd } = calculateTripWindow(
      booking.pickupDateTime,
      booking.durationDays,
      booking.returnDateTime
    );

    if (doIntervalsOverlap(start, end, bStart, bEnd)) {
      return {
        available: false,
        conflictReason: `Already assigned to trip #${booking.reference} (${bStart.toLocaleDateString("en-IN")} to ${bEnd.toLocaleDateString("en-IN")})`,
      };
    }
  }

  return { available: true };
}

/**
 * Checks if a specific driver is free for the given date window
 */
export async function isDriverAvailable(
  driverId: string,
  start: Date,
  end: Date,
  excludeBookingId?: string
): Promise<{ available: boolean; conflictReason?: string }> {
  const driver = await prisma.driver.findUnique({
    where: { id: driverId },
    include: {
      assignments: {
        include: {
          booking: true,
        },
      },
    },
  });

  if (!driver) {
    return { available: false, conflictReason: "Driver not found in roster." };
  }

  if (!driver.isActive || driver.status !== "AVAILABLE") {
    return {
      available: false,
      conflictReason: `Driver is currently ${driver.status}${!driver.isActive ? " (Inactive)" : ""}.`,
    };
  }

  const occupyingStatuses = ["CONFIRMED", "IN_PROGRESS"];

  for (const assignment of driver.assignments) {
    const booking = assignment.booking;
    if (excludeBookingId && booking.id === excludeBookingId) continue;
    if (!occupyingStatuses.includes(booking.status)) continue;

    const { start: bStart, end: bEnd } = calculateTripWindow(
      booking.pickupDateTime,
      booking.durationDays,
      booking.returnDateTime
    );

    if (doIntervalsOverlap(start, end, bStart, bEnd)) {
      return {
        available: false,
        conflictReason: `Driver already on trip #${booking.reference} (${bStart.toLocaleDateString("en-IN")} – ${bEnd.toLocaleDateString("en-IN")})`,
      };
    }
  }

  return { available: true };
}
