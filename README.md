# Trek Uganda Wildlife Safaris

Luxury Uganda wildlife safari website, bespoke itinerary explorer, end-to-end booking & online payment platform, and role-based administrator dashboard.

## Architecture Overview

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion, Lucide React, React Router, Leaflet Interactive Map.
- **Backend**: Express + Vite full-stack server (`server.ts`) running on port `3000`.
- **Database**: PostgreSQL (Cloud SQL) via Drizzle ORM (`src/db/schema.ts`).
- **Authentication**: Firebase Authentication (Google Sign-In) with PostgreSQL profile sync and role-based administrator control (`super_admin`, `admin`, `operations`, `editor`).
- **Payments**: Flutterwave hosted checkout with server-side transaction verification and `verif-hash` webhook signature validation (plus automatic sandbox test-mode fallback when `FLW_SECRET_KEY` is unset).
- **Email Notifications**: Resend transactional email integration with persistent PostgreSQL notification audit logs.

## Environment Configuration

See `.env.example` for optional third-party integration keys:

- `FLW_SECRET_KEY` — Flutterwave secret key (server-side only).
- `FLW_PUBLIC_KEY` — Flutterwave public key.
- `FLW_SECRET_HASH` — Flutterwave webhook verification hash.
- `RESEND_API_KEY` — Resend transactional email API key.
- `RESEND_FROM_EMAIL` — Verified sender address for outbound customer confirmations.
- `ADMIN_NOTIFICATION_EMAIL` — Destination email for new enquiry/booking alerts.
- `ADMIN_EMAILS` — Comma-separated list of pre-authorized Google account emails for Super Admin access.

## Installation & Local Commands

```bash
npm install
npm run dev      # Start full-stack Express + Vite server on port 3000
npm run lint     # TypeScript verification
npm run build    # Build production frontend bundle into dist/
npm run start    # Serve production build & APIs with Node.js
```

## Production & Custom Domain Deployment

1. Build the frontend bundle: `npm run build`.
2. Configure environment variables (`APP_URL` set to your custom domain, e.g. `https://www.trekugandasafaris.com`, plus Flutterwave, Resend, and `ADMIN_EMAILS`).
3. Point your custom domain DNS to your Cloud Run / Node host and configure the Flutterwave webhook URL to `https://<your-domain>/api/webhooks/flutterwave`.
4. Visit `/admin`, sign in with Google, and update official email, physical address, logo URL (`Website Content`), and verified safari package rates.

## Verified End-to-End Workflows

1. **Public Catalog & Search**: Visitors browse homepage sections, filter packages by park/experience/duration, inspect day-by-day itineraries, and explore all 9 parks on the interactive Uganda Leaflet map.
2. **Enquiry & WhatsApp Booking**: Submitting the booking form creates `customers` and `bookings` rows in PostgreSQL and logs customer + admin notifications. Clicking **Book Through WhatsApp** pre-fills `https://wa.me/256779026325` with package, date, and traveller count.
3. **Online Payment Verification**: Initiating payment generates a server-side `payments` row (`tx_ref`), launches Flutterwave checkout (or Sandbox Test Mode when keys are unset), verifies amount/currency/reference server-side via `/api/payments/verify`, and marks the booking `confirmed`.
4. **Admin Management**: `/admin` verifies Firebase ID tokens + RBAC roles for booking management (with CSV export), package/itinerary builder, destinations, gallery, SEO blog, testimonials, customers, payments, site settings, and staff roles.
