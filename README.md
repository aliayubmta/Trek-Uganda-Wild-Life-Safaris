# Trek Uganda Wildlife Safaris

Luxury Uganda wildlife safari website, bespoke itinerary explorer, enquiry & WhatsApp booking platform, and optional full-stack administrator dashboard.

## Architecture Overview

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion, Lucide React, React Router (auto-switches to `HashRouter` on static hosts such as GitHub Pages), Google Maps Platform (`@vis.gl/react-google-maps`).
- **Static Hosting Fallback**: Bundled catalog data (`src/data/staticCatalog.ts`) and `localStorage` enquiry/booking fallback allow the website to run smoothly on static hosts (like GitHub Pages) without requiring backend payment or API servers.
- **Full-Stack Backend (Optional)**: Express + Vite server (`server.ts`) running on port `3000` with PostgreSQL (Cloud SQL) via Drizzle ORM (`src/db/schema.ts`), Firebase Authentication (Google Sign-In), and Resend email notifications.

## Environment Configuration

See `.env.example` for optional full-stack / API keys:

- `VITE_GOOGLE_MAPS_API_KEY` — Google Maps Platform browser API key for the Interactive Uganda Safari Map.
- `RESEND_API_KEY` — Optional Resend transactional email API key (server-side only).
- `RESEND_FROM_EMAIL` — Verified sender address for outbound customer confirmations.
- `ADMIN_NOTIFICATION_EMAIL` — Destination email for new enquiry/booking alerts.
- `ADMIN_EMAILS` — Comma-separated list of pre-authorized Google account emails for Super Admin access.

## Installation & Build Commands

```bash
npm install
npm run dev            # Start full-stack Express + Vite server on port 3000
npm run lint           # TypeScript verification
npm run build          # Build production bundle into dist/ (root "/")
npm run build:gh-pages # Build static bundle into dist/ with relative paths ("./") for GitHub Pages
npm run start          # Serve production build & APIs with Node.js
```

## GitHub Pages & Custom Domain Deployment

1. For **GitHub Pages** (`https://<user>.github.io/<repo>/`): run `npm run build:gh-pages` and publish the `dist/` directory. The app automatically uses bundled safari data, relative asset paths, `HashRouter`, and WhatsApp / enquiry booking without requiring live backend APIs.
2. For **Custom Domain / Full-Stack Node Hosting**: run `npm run build`, configure `APP_URL`, database credentials, Resend, and `ADMIN_EMAILS`, then run `npm run start`.
