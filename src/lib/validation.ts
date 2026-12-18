export interface BookingInput {
  name: string;
  phone: string;
  email?: string;
  serviceType: string;
  tripType: string;
  pickupLocation: string;
  dropLocation?: string;
  pickupDate: string;
  pickupTime?: string;
  returnDate?: string;
  returnTime?: string;
  durationDays: number;
  passengerCount: number;
  vehicleRequirements: Array<{
    categoryId: string;
    quantity: number;
    notes?: string;
  }>;
  specialRequests?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export function validateIndianPhone(phone: string): boolean {
  if (!phone) return false;
  // Strip non-digits
  const clean = phone.replace(/\D/g, "");
  // If 12 digits starting with 91, extract last 10
  if (clean.length === 12 && clean.startsWith("91")) {
    const mobile = clean.slice(2);
    return /^[6-9]\d{9}$/.test(mobile);
  }
  // If 11 digits starting with 0
  if (clean.length === 11 && clean.startsWith("0")) {
    const mobile = clean.slice(1);
    return /^[6-9]\d{9}$/.test(mobile);
  }
  // Standard 10 digit Indian mobile starting with 6, 7, 8, 9
  return /^[6-9]\d{9}$/.test(clean);
}

export function cleanIndianPhone(phone: string): string {
  const clean = phone.replace(/\D/g, "");
  if (clean.length === 12 && clean.startsWith("91")) return clean.slice(2);
  if (clean.length === 11 && clean.startsWith("0")) return clean.slice(1);
  return clean;
}

export function validateEmail(email: string): boolean {
  if (!email) return true; // optional
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validateBookingForm(data: BookingInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!data.name || data.name.trim().length < 2) {
    errors.name = "Please provide your full name (at least 2 characters).";
  }

  if (!data.phone || !validateIndianPhone(data.phone)) {
    errors.phone = "Please enter a valid 10-digit Indian mobile number (e.g. 98765 43210).";
  }

  if (data.email && !validateEmail(data.email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!data.serviceType) {
    errors.serviceType = "Please select a service type.";
  }

  if (!data.pickupLocation || data.pickupLocation.trim().length < 3) {
    errors.pickupLocation = "Please specify a pickup location (airport, address or city).";
  }

  if (!data.pickupDate) {
    errors.pickupDate = "Please choose a pickup date.";
  } else {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const pickup = new Date(data.pickupDate);
    if (isNaN(pickup.getTime())) {
      errors.pickupDate = "Invalid pickup date.";
    } else if (pickup < today) {
      errors.pickupDate = "Pickup date cannot be in the past.";
    }
  }

  if (data.returnDate && data.pickupDate) {
    const pickup = new Date(data.pickupDate);
    const returnD = new Date(data.returnDate);
    if (returnD < pickup) {
      errors.returnDate = "Return date must be on or after the pickup date.";
    }
  }

  if (!data.durationDays || data.durationDays < 1 || data.durationDays > 365) {
    errors.durationDays = "Trip duration must be between 1 and 365 days.";
  }

  if (!data.passengerCount || data.passengerCount < 1 || data.passengerCount > 500) {
    errors.passengerCount = "Please enter passenger count between 1 and 500.";
  }

  if (!data.vehicleRequirements || data.vehicleRequirements.length === 0) {
    errors.vehicleRequirements = "At least one vehicle category requirement must be specified.";
  } else {
    const invalidQty = data.vehicleRequirements.some(
      (v) => !v.quantity || v.quantity < 1 || v.quantity > 100
    );
    if (invalidQty) {
      errors.vehicleRequirements = "Vehicle quantity must be between 1 and 100 per category.";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export const VALID_STATUS_TRANSITIONS: Record<string, string[]> = {
  PENDING_REVIEW: ["QUOTATION_SENT", "REJECTED", "CANCELLED"],
  QUOTATION_SENT: ["AWAITING_TOKEN", "CONFIRMED", "REJECTED", "CANCELLED"],
  AWAITING_TOKEN: ["CONFIRMED", "CANCELLED", "REJECTED"],
  CONFIRMED: ["IN_PROGRESS", "CANCELLED", "REFUND_PENDING"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  REJECTED: [],
  CANCELLED: ["REFUND_PENDING"],
  REFUND_PENDING: ["REFUNDED"],
  REFUNDED: [],
};

export function canTransitionStatus(currentStatus: string, nextStatus: string): boolean {
  if (currentStatus === nextStatus) return true;
  const allowed = VALID_STATUS_TRANSITIONS[currentStatus] || [];
  return allowed.includes(nextStatus);
}
