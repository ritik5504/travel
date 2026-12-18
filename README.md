# Sonu Raj Tour and Travels — Chauffeur-Driven Vehicle Hire Platform

A production-ready, responsive, luxury web platform designed for **Sonu Raj Tour and Travels**, based at Bus Stand, Rajgir, Nalanda, Bihar, India.

The platform provides a premium booking experience, relational database persistence, fleet and driver scheduling with overlap-conflict prevention, an itemized quotation engine, an operations admin console, Google Maps GPS navigation, and Razorpay online token payment integration.

---

## 1. Business & Operational Model

- **Business Name**: Sonu Raj Tour and Travels
- **Headquarters**: Bus Stand, Rajgir, Nalanda, Bihar, India
- **Contact & WhatsApp**: +91 9905870990
- **Service Areas**: Rajgir, Nalanda, Patna, Bodh Gaya, Gaya, Bihar & Outstation Pan-India
- **GPS Coordinates**: `25.02620107568841, 85.4174316913603` ([Open in Google Maps](https://maps.app.goo.gl/PkV7Zh89hAkeQHfD7))
- **100% Chauffeur-Driven**: Every car, SUV, Tempo Traveller, or bus includes a licensed commercial driver. Self-drive rentals are not provided.
- **Enquiry-First Workflow**: Submitting a booking request creates a `PENDING_REVIEW` record. No booking is confirmed without manual availability verification.
- **Manual Review & Quotation**: Operations desk reviews route logistics, tolls, and driver allowances to prepare an itemized quotation.
- **Online Token Payments**: Customers confirm bookings by paying a configured token deposit (default 20%) online via Razorpay or direct offline UPI. The remaining balance is payable upon trip completion.
- **Fleet Scale (1 to 100 Vehicles)**: Supports individual transfers as well as bulk event transport (weddings, pilgrimages, corporate delegations) in a single enquiry.

---

## 2. Three Fleet Categories

The platform features **exactly three** core vehicle categories with luxury cards, specifications, and direct quotation links:

```
┌─────────────────────────────────┬─────────────────────────────────┬─────────────────────────────────┐
│       1. Executive Sedan        │     2. Premium SUV & MUV        │   3. Tempo Travellers & Buses   │
├─────────────────────────────────┼─────────────────────────────────┼─────────────────────────────────┤
│ • Maruti Suzuki Swift Dzire     │ • Toyota Innova Crysta          │ • 9, 12, 17, 20-Seater Travellers│
│ • Hyundai Aura                  │ • Toyota Rumion                 │ • 26-Seater Mini Bus            │
│ • Toyota Etios                  │ • Maruti Suzuki Ertiga          │ • 32-Seater Tourist Bus         │
│ • Or equivalent sedans          │ • Mahindra Scorpio Classic      │ • 45-Seater Luxury Bus          │
│                                 │                                 │                                 │
│ Specs:                          │ Specs:                          │ Specs:                          │
│ • 4 Passengers                  │ • 6–7 Passengers                │ • Multiple Seating (9–45 Seats) │
│ • Air Conditioned               │ • Air Conditioned               │ • Air Conditioned               │
│ • Chauffeur Driven              │ • Chauffeur Driven              │ • Chauffeur Driven              │
│                                 │                                 │                                 │
│ ↗ Specs: /fleet/sedan           │ ↗ Specs: /fleet/suv             │ ↗ Specs: /fleet/tempo-traveller │
│ ↗ Book:  /book?category=sedan   │ ↗ Book:  /book?category=suv     │ ↗ Book:  /book?category=tempo-..│
└─────────────────────────────────┴─────────────────────────────────┴─────────────────────────────────┘
```

> **Note**: Legacy "Luxury Saloon" (Mercedes/BMW/Audi) has been completely removed from public-facing pages, booking dropdowns, and seed data.

---

## 3. Technology Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript (Strict Mode), Tailwind CSS, Lucide React icons.
- **Backend**: Next.js Server Route Handlers, server-side validation, secure cookie session management.
- **Database & ORM**: Prisma ORM with relational schema (`User`, `Customer`, `VehicleCategory`, `Vehicle`, `Driver`, `Booking`, `BookingVehicleRequirement`, `BookingVehicleAssignment`, `Quotation`, `Payment`, `AuditLog`, `BusinessSetting`, `Notification`).
  - **Local Development**: SQLite (`file:./dev.db`) for zero-config execution.
  - **Production Ready**: Managed PostgreSQL template (`prisma/schema.postgresql.prisma`) for Neon / Supabase / AWS RDS.
- **Security**: Password hashing with `bcryptjs`, JWT verification with `jose`, HMAC SHA-256 payment signature verification, rate-limiting & phone masking.
- **Integrations**: Razorpay SDK (with test-mode simulation fallback), Google Maps interactive embed & directions routing, WhatsApp click-to-chat deep links.

---

## 4. Quick Start & Local Execution

### Prerequisites
- Node.js 20+
- npm 10+

### Steps

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   ```bash
   cp .env.example .env.local
   ```
   *(By default, `.env` and `.env.local` are pre-configured with local SQLite, Sonu Raj Tour and Travels details, and Google Maps coordinates).*

3. **Initialize & Seed Database**:
   ```bash
   npm run db:push
   npm run db:seed
   ```
   *Seeds the admin account, the 3 vehicle categories, 14 fleet vehicles, 4 experienced drivers, and sample bookings.*

4. **Run Verification Test Suite**:
   ```bash
   npm test
   ```
   *(Executes 36 automated unit & invariant tests: mobile validation, booking rules, status transitions, quotation calculations, and signature verification).*

5. **Start Development Server**:
   ```bash
   npm run dev
   ```

6. **Open in Browser**:
   - Public Website: [http://localhost:3000](http://localhost:3000)
   - Complete Fleet Catalogue: [http://localhost:3000/fleet](http://localhost:3000/fleet)
   - Booking Page: [http://localhost:3000/book](http://localhost:3000/book)
   - Track Booking: [http://localhost:3000/booking-status](http://localhost:3000/booking-status)
   - Contact & Map: [http://localhost:3000/contact](http://localhost:3000/contact)
   - Operations Admin Console: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## 5. Operations Admin Credentials

For managing bookings, quotations, fleet, and driver allocation:
- **URL**: `/admin/login`
- **Email**: `admin@royalchauffeur.com`
- **Password**: `Admin@1234`

---

## 6. Public Pages & Routes

| Route | Description |
|---|---|
| `/` | Luxury Home page: Hero with quick CTAs, 3 core pillars, services, 3-category fleet highlights, bulk booking banner, 4-step workflow, FAQs, location address, and footer. |
| `/fleet` | Complete Fleet Catalogue: Exactly three category cards (Executive Sedan, Premium SUV & MUV, Tempo Travellers & Buses) with seating, luggage, and AC amenities. |
| `/fleet/[slug]` | Vehicle Details Page: Full specifications, trip suitability, and embedded booking form for `/fleet/sedan`, `/fleet/suv`, and `/fleet/tempo-traveller`. |
| `/services` | Comprehensive Mobility Services: Airport transfers (Patna PAT & Gaya GAY), railway pickups, local Rajgir/Nalanda sightseeing, outstation trips, weddings, and corporate delegations. |
| `/book` | Dedicated Booking Engine: Single vehicle mode or bulk event mode (up to 100 vehicles across multiple categories) with real-time Indian mobile validation. |
| `/booking-status` | Secure Booking Status Tracker: Lookup by Reference (`TT-2026-XXXX`) + registered mobile number. Live timeline, itemized quotation breakdown, and Razorpay online token payment. |
| `/contact` | Contact Page: Direct phone (+91 9905870990), WhatsApp chat link, email, operating areas, general inquiry form, and **embedded interactive Google Map** with direct **Get Directions** button. |
| `/policies` | Operating Policies: Terms of Service, Cancellation & Refund policy, Token policy. |

---

## 7. Admin Operations Console Features

Access at `/admin` (requires login):
- **Executive Dashboard (`/admin`)**: Live metrics on total enquiries, pending reviews, quotes awaiting token, confirmed bookings, and token revenue collected.
- **Bookings Operations (`/admin/bookings`)**: Search by reference/name/mobile, filter by status and service, CSV export.
- **Booking Management Console (`/admin/bookings/[id]`)**:
  - Customer contact and multi-vehicle request review.
  - Strict Status Transition Controller (`PENDING_REVIEW` → `QUOTATION_SENT` → `AWAITING_TOKEN` → `CONFIRMED` → `IN_PROGRESS` → `COMPLETED`).
  - Itemized Quotation Builder: base fare, driver allowance, tolls, night charges, discounts, and token amount calculation.
  - Automatic Customer WhatsApp Quotation Link generator.
  - Physical Fleet & Driver Allocation with real-time overlap and double-booking conflict detection.
  - Offline Token Payment Recorder (Cash, UPI UTR, Bank Transfer).
  - Complete immutable Audit Log history.
- **Fleet Registry (`/admin/fleet`)**: View registered vehicles across all 3 categories, add new vehicles, toggle maintenance status.
- **Chauffeur Roster (`/admin/drivers`)**: Commercial license records, years of experience, duty toggles.
- **Business Settings (`/admin/settings`)**: Configurable business name, phone, WhatsApp number, email, and service areas.

---

## 8. Environment Variables Reference

| Variable | Description | Current Value / Default |
|---|---|---|
| `DATABASE_URL` | SQLite path for dev, or PostgreSQL URL for production. | `file:./dev.db` |
| `NEXT_PUBLIC_BUSINESS_NAME` | Business brand name. | `Sonu Raj Tour and Travels` |
| `NEXT_PUBLIC_BUSINESS_TAGLINE` | Brand tagline. | `Chauffeur-Driven Cars, Tempo Travellers & Event Travel` |
| `NEXT_PUBLIC_BUSINESS_PHONE` | Primary business phone number. | `+91 9905870990` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | WhatsApp number with country code (no spaces). | `919905870990` |
| `NEXT_PUBLIC_BUSINESS_EMAIL` | Business contact email. | `contact@sonurajtravels.com` |
| `NEXT_PUBLIC_BUSINESS_ADDRESS` | Headquarters address. | `Bus Stand, Rajgir, Nalanda, Bihar, India` |
| `NEXT_PUBLIC_GOOGLE_MAPS_URL` | Direct Google Maps navigation URL. | `https://www.google.com/maps/dir/?api=1&destination=25.02620107568841,85.4174316913603` |
| `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL` | Google Maps iframe embed URL. | `https://www.google.com/maps/embed?pb=...` |
| `NEXT_PUBLIC_SERVICE_AREAS` | Operating service regions. | `Rajgir, Nalanda, Patna, Bodh Gaya, Gaya, Bihar & Outstation Pan-India` |
| `NEXT_PUBLIC_APP_URL` | Public application URL. | `http://localhost:3000` |
| `JWT_SECRET` | 32+ character secret for signing admin session cookies. | *(Preconfigured dev secret)* |
| `RAZORPAY_KEY_ID` | Razorpay Key ID (Dashboard). | `rzp_test_placeholder_key` |
| `RAZORPAY_KEY_SECRET` | Razorpay Key Secret (Server-only). | `placeholder_secret` |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Public Razorpay Key ID for client checkout. | `rzp_test_placeholder_key` |

---

## 9. Google Maps & Location Integration

- **Office Address**: Bus Stand, Rajgir, Nalanda, Bihar, India
- **Map Embed**: Embedded in [`src/app/contact/page.tsx`](src/app/contact/page.tsx) with a responsive 450px iframe.
- **Navigation URL**: `https://www.google.com/maps/dir/?api=1&destination=25.02620107568841,85.4174316913603`
- **Shortlink**: [https://maps.app.goo.gl/PkV7Zh89hAkeQHfD7](https://maps.app.goo.gl/PkV7Zh89hAkeQHfD7)
- **Buttons Activated**:
  - Homepage Hero: "Get Directions"
  - Homepage Travel Desk: "Get Directions"
  - Contact Page: Top card "Get Directions" + Map card "Get Directions on Google Maps"
  - Booking Page: Sidebar "Get Directions to Rajgir Office"
  - Footer: Location address link

---

## 10. Production Checklist

1. **Custom Fleet Photos**: Replace Unsplash vehicle images in `prisma/seed.ts` or via `/admin/fleet` with high-resolution photos of your actual fleet.
2. **Razorpay Live Keys**: Replace `rzp_test_...` placeholders in `.env.local` with your verified Razorpay live production API keys.
3. **Managed PostgreSQL**: For deployment on Vercel/Netlify/AWS, set `DATABASE_URL` to your hosted PostgreSQL database (e.g., Supabase, Neon) using `prisma/schema.postgresql.prisma`.
4. **Google Business Profile**: If you register an official "Sonu Raj Tour and Travels" profile on Google Maps, you can update `NEXT_PUBLIC_GOOGLE_MAPS_URL` with your direct Place ID anytime.

---

## 11. Production Readiness Upgrade Summary

### Security & Authentication
- **Env-Var Admin Credentials**: Default `admin@royalchauffeur.com` removed. Admin credentials are now configured via `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` (hashed with bcrypt rounds = 12).
- **Rate Limiting**: Sliding-window rate limiting on `/api/admin/login` (5 attempts/15m), `/api/bookings` (anti-spam), and `/api/bookings/track`.
- **Zod Validation**: Strict server-side Zod schemas (`src/lib/schemas.ts`) for bookings, quotations, fleet, drivers, and offline payments.
- **Security Headers**: Configured in `next.config.ts` (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Strict-Transport-Security`).

### New Production Endpoints
- `GET /api/health` — Database connectivity and service health check.
- `GET /api/bookings/invoice?ref=TT-XXXX&phone=XXXXXXXXXX` — Printable HTML/PDF itemized quotation & invoice.
- `POST /api/payments/razorpay/webhook` — Idempotent Razorpay webhook handler (`payment.captured`, `order.paid`, `refund.processed`) verified with `RAZORPAY_WEBHOOK_SECRET`.
- `GET /api/admin/bookings?export=csv&fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD` — Date-filtered bookings and CSV export.

### PostgreSQL & Vercel Deployment
1. Copy `.env.example` to `.env` (or configure in Vercel Project Settings).
2. Point `DATABASE_URL` to your Neon or Supabase PostgreSQL connection string.
3. Run `npx prisma db push --schema=prisma/schema.postgresql.prisma` and `npm run db:seed`.
4. Configure Razorpay Webhook URL in Razorpay Dashboard: `https://yourdomain.com/api/payments/razorpay/webhook`.
