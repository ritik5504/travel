import crypto from "crypto";
import Razorpay from "razorpay";

const keyId = process.env.RAZORPAY_KEY_ID || "";
const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "";

export const isRazorpayConfigured = Boolean(
  keyId &&
    keySecret &&
    !keyId.includes("placeholder") &&
    !keySecret.includes("placeholder")
);

export function getRazorpayClient(): Razorpay | null {
  if (!isRazorpayConfigured) return null;
  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}

export interface CreateOrderParams {
  amountInRupees: number;
  receipt: string;
  notes?: Record<string, string>;
}

export interface RazorpayOrderResult {
  orderId: string;
  amount: number;
  currency: string;
  isTestMock: boolean;
}

/**
 * Creates an order either via Razorpay SDK or safe test simulation mode
 */
export async function createPaymentOrder(params: CreateOrderParams): Promise<RazorpayOrderResult> {
  const amountInPaise = Math.round(params.amountInRupees * 100);

  if (isRazorpayConfigured) {
    const client = getRazorpayClient();
    if (!client) throw new Error("Razorpay client failed to initialize.");

    const order = await client.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: params.receipt,
      notes: params.notes,
    });

    return {
      orderId: order.id,
      amount: Number(order.amount),
      currency: order.currency,
      isTestMock: false,
    };
  }

  // Safe development / mock test simulation mode when API keys are placeholders
  const mockOrderId = `order_test_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  return {
    orderId: mockOrderId,
    amount: amountInPaise,
    currency: "INR",
    isTestMock: true,
  };
}

/**
 * Verifies Razorpay payment signature using HMAC SHA-256
 */
export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  if (!orderId || !paymentId || !signature) return false;

  // In test sandbox mock mode
  if (!isRazorpayConfigured && orderId.startsWith("order_test_")) {
    return signature === `mock_sig_${orderId}_${paymentId}`;
  }

  try {
    const hmac = crypto.createHmac("sha256", keySecret);
    hmac.update(`${orderId}|${paymentId}`);
    const generatedSignature = hmac.digest("hex");
    return crypto.timingSafeEqual(
      Buffer.from(generatedSignature, "hex"),
      Buffer.from(signature, "hex")
    );
  } catch (err) {
    console.error("Signature verification error:", err);
    return false;
  }
}

/**
 * Verifies Razorpay Webhook signature using HMAC SHA-256 on the raw request body
 */
export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  if (!rawBody || !signature) return false;

  const secretToUse = webhookSecret || keySecret;
  if (!secretToUse) return false;

  // Safe mock test mode check
  if (!isRazorpayConfigured && signature === "mock_webhook_signature") {
    return true;
  }

  try {
    const hmac = crypto.createHmac("sha256", secretToUse);
    hmac.update(rawBody);
    const generatedSignature = hmac.digest("hex");

    return crypto.timingSafeEqual(
      Buffer.from(generatedSignature, "hex"),
      Buffer.from(signature, "hex")
    );
  } catch (err) {
    console.error("Webhook signature verification error:", err);
    return false;
  }
}
