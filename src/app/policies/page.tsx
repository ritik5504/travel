import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { defaultConfig } from "@/lib/config";
import { ShieldAlert, FileText, RefreshCw, Lock } from "lucide-react";

export const revalidate = 60;

export default function PoliciesPage() {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      <section className="bg-ink text-white py-14 border-b border-white/10">
        <div className="container-shell">
          <p className="eyebrow text-gold font-bold">Legal & Operating Guidelines</p>
          <h1 className="mt-2 text-3xl sm:text-5xl font-semibold tracking-tight">
            Terms, Cancellation & Policies
          </h1>
          <p className="mt-3 text-xs sm:text-sm text-white/70 max-w-2xl leading-relaxed">
            Important terms and conditions governing chauffeur vehicle bookings, token deposits, cancellation timelines, and refund procedures.
          </p>
        </div>
      </section>

      <section className="container-shell py-16 max-w-4xl space-y-12">
        {/* Important Disclaimer Banner */}
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-xs text-amber-900 flex items-start gap-3">
          <ShieldAlert size={20} className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong className="block text-sm font-bold text-amber-950 mb-1">
              Business Policy Placeholder Notice
            </strong>
            <span>
              The policies outlined below represent our standard operating framework. Specific commercial parameters (exact cancellation cutoffs and token percentages) are subject to final review and mutual confirmation on your quotation.
            </span>
          </div>
        </div>

        {/* Section 1: Terms of Service */}
        <div id="terms" className="rounded-3xl border border-black/8 bg-white p-7 sm:p-9 shadow-soft space-y-4">
          <div className="flex items-center gap-2 text-gold font-bold text-xs uppercase tracking-wider">
            <FileText size={16} />
            <span>General Terms</span>
          </div>
          <h2 className="text-2xl font-bold text-ink">1. Terms of Service</h2>
          <div className="space-y-3 text-xs leading-6 text-slate-600">
            <p>
              1.1 <strong>Chauffeur Service Only:</strong> All vehicles booked through {defaultConfig.name} are provided exclusively with a commercial driver. We do not offer self-drive rentals under any circumstances.
            </p>
            <p>
              1.2 <strong>Enquiry vs. Confirmation:</strong> Submission of an online booking form constitutes a trip enquiry and does not guarantee vehicle availability until reviewed by our operations desk and confirmed via quotation.
            </p>
            <p>
              1.3 <strong>Statutory Compliance:</strong> Passengers are required to comply with traffic safety regulations, including wearing seatbelts. Consumption of alcohol or illegal substances inside commercial vehicles is strictly prohibited.
            </p>
            <p>
              1.4 <strong>Luggage Limits:</strong> Vehicles must adhere to passenger and boot space capacities as defined in our specifications to avoid overcrowding and highway safety violations.
            </p>
          </div>
        </div>

        {/* Section 2: Token Deposit & Payments */}
        <div id="token" className="rounded-3xl border border-black/8 bg-white p-7 sm:p-9 shadow-soft space-y-4">
          <div className="flex items-center gap-2 text-gold font-bold text-xs uppercase tracking-wider">
            <Lock size={16} />
            <span>Payment Framework</span>
          </div>
          <h2 className="text-2xl font-bold text-ink">2. Token Deposit & Payment Terms</h2>
          <div className="space-y-3 text-xs leading-6 text-slate-600">
            <p>
              2.1 <strong>Token Requirement:</strong> To confirm a booking, an advance token (typically 20% of the total estimated fare, or as specified in the quotation) must be paid.
            </p>
            <p>
              2.2 <strong>Payment Gateway:</strong> Online token payments are processed securely via Razorpay. We do not store card details, CVVs, or UPI PINs on our servers.
            </p>
            <p>
              2.3 <strong>Balance Settlement:</strong> The remaining trip balance is payable upon trip commencement or completion, as agreed in the quotation terms.
            </p>
          </div>
        </div>

        {/* Section 3: Cancellation & Refunds */}
        <div id="cancellation" className="rounded-3xl border border-black/8 bg-white p-7 sm:p-9 shadow-soft space-y-4">
          <div className="flex items-center gap-2 text-gold font-bold text-xs uppercase tracking-wider">
            <RefreshCw size={16} />
            <span>Refund Rules</span>
          </div>
          <h2 className="text-2xl font-bold text-ink">3. Cancellation & Refund Policy</h2>
          <div className="space-y-3 text-xs leading-6 text-slate-600">
            <p>
              3.1 <strong>Cancellation by Customer:</strong>
              <br />• More than 48 hours before pickup: 100% token refund (less standard payment gateway processing fee).
              <br />• Between 24 to 48 hours before pickup: 50% token refund.
              <br />• Less than 24 hours before pickup: Token deposit is non-refundable due to vehicle staging and driver assignment.
            </p>
            <p>
              3.2 <strong>Bulk & Wedding Bookings:</strong> For fleet bookings of 3 or more vehicles, cancellations must be made at least 7 days in advance for a full refund due to fleet blocking.
            </p>
            <p>
              3.3 <strong>Refund Processing:</strong> Approved refunds are credited back to the original payment source within 5 to 7 business days via Razorpay.
            </p>
          </div>
        </div>
      </section>

      <WhatsAppFloat />
      <Footer />
    </div>
  );
}
