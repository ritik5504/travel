export interface QuotationCalculationInput {
  baseFare: number;
  minKm?: number;
  perKmRate?: number;
  estimatedKm?: number;
  driverAllowance?: number;
  tollAndTaxes?: number;
  parkingCharges?: number;
  nightCharges?: number;
  waitingCharges?: number;
  extraStopsCharges?: number;
  extraCharges?: number;
  discount?: number;
  tokenPercentage?: number; // e.g. 20%
  customTokenAmount?: number;
}

export interface QuotationSummary {
  baseFare: number;
  minKm: number;
  perKmRate: number;
  estimatedKm: number;
  kmCost: number;
  driverAllowance: number;
  tollAndTaxes: number;
  parkingCharges: number;
  nightCharges: number;
  waitingCharges: number;
  extraStopsCharges: number;
  extraCharges: number;
  discount: number;
  subtotal: number;
  totalAmount: number;
  tokenAmountRequired: number;
  remainingBalance: number;
}

export function calculateQuotation(input: QuotationCalculationInput): QuotationSummary {
  const baseFare = Math.max(0, Number(input.baseFare) || 0);
  const minKm = Math.max(0, Number(input.minKm) || 0);
  const perKmRate = Math.max(0, Number(input.perKmRate) || 0);
  const estimatedKm = Math.max(0, Number(input.estimatedKm) || 0);

  // If per-km pricing is used, calculate excess km beyond minKm
  let kmCost = 0;
  if (perKmRate > 0 && estimatedKm > 0) {
    const chargeableKm = Math.max(0, estimatedKm - minKm);
    kmCost = chargeableKm * perKmRate;
  }

  const driverAllowance = Math.max(0, Number(input.driverAllowance) || 0);
  const tollAndTaxes = Math.max(0, Number(input.tollAndTaxes) || 0);
  const parkingCharges = Math.max(0, Number(input.parkingCharges) || 0);
  const nightCharges = Math.max(0, Number(input.nightCharges) || 0);
  const waitingCharges = Math.max(0, Number(input.waitingCharges) || 0);
  const extraStopsCharges = Math.max(0, Number(input.extraStopsCharges) || 0);
  const extraCharges = Math.max(0, Number(input.extraCharges) || 0);
  const discount = Math.max(0, Number(input.discount) || 0);

  const subtotal =
    baseFare +
    kmCost +
    driverAllowance +
    tollAndTaxes +
    parkingCharges +
    nightCharges +
    waitingCharges +
    extraStopsCharges +
    extraCharges;

  const totalAmount = Math.max(0, subtotal - discount);

  let tokenAmountRequired: number;
  if (input.customTokenAmount !== undefined && input.customTokenAmount > 0) {
    tokenAmountRequired = Math.min(totalAmount, Math.max(0, Number(input.customTokenAmount)));
  } else {
    const pct = input.tokenPercentage ?? 20;
    tokenAmountRequired = Math.round((totalAmount * pct) / 100);
  }

  const remainingBalance = Math.max(0, totalAmount - tokenAmountRequired);

  return {
    baseFare,
    minKm,
    perKmRate,
    estimatedKm,
    kmCost,
    driverAllowance,
    tollAndTaxes,
    parkingCharges,
    nightCharges,
    waitingCharges,
    extraStopsCharges,
    extraCharges,
    discount,
    subtotal,
    totalAmount,
    tokenAmountRequired,
    remainingBalance,
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
