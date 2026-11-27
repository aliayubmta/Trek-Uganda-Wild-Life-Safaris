import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { asc, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import {
  administrators,
  blogPosts,
  bookings,
  customers,
  destinations,
  enquiries,
  experiences,
  gallery,
  itineraries,
  itineraryDays,
  notifications,
  payments,
  safariPackages,
  siteSettings,
  testimonials,
} from './src/db/schema.ts';
import { ensureSeeded } from './src/db/seed.ts';
import {
  findAdminForUser,
  getAdminCount,
  requireAdmin,
  requireAuth,
  requireRole,
  type AuthRequest,
} from './src/server/auth.ts';
import { notifyBookingConfirmed, notifyNewBookingOrEnquiry } from './src/server/notifications.ts';
import {
  initiateFlutterwavePayment,
  isFlutterwaveConfigured,
  verifyFlutterwaveTransaction,
  verifyWebhookSignature,
} from './src/server/payments.ts';

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    frameguard: false,
    crossOriginEmbedderPolicy: false,
  })
);
app.use(express.json({ limit: '2mb' }));

const publicFormLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this device. Please wait a moment and try again.' },
});

function getAppUrl(req: express.Request): string {
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return process.env.APP_URL.replace(/\/$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000';
  return `${proto}://${host}`;
}

function generateBookingReference(): string {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `TUG-${new Date().getFullYear().toString().slice(-2)}${rand}`;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function escapeCsvCell(val: unknown): string {
  const s = String(val ?? '');
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replaceAll('"', '""')}"`;
}

// ============================================================================
// SEO ROUTES
// ============================================================================

app.get('/robots.txt', (req, res) => {
  const baseUrl = getAppUrl(req);
  res.type('text/plain').send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /api/',
      `Sitemap: ${baseUrl}/sitemap.xml`,
    ].join('\n')
  );
});

app.get('/sitemap.xml', async (req, res) => {
  try {
    await ensureSeeded();
    const baseUrl = getAppUrl(req);
    const [pkgs, dests, posts] = await Promise.all([
      db.select({ slug: safariPackages.slug, updatedAt: safariPackages.updatedAt }).from(safariPackages).where(eq(safariPackages.isPublished, true)),
      db.select({ slug: destinations.slug }).from(destinations),
      db.select({ slug: blogPosts.slug, updatedAt: blogPosts.updatedAt }).from(blogPosts).where(eq(blogPosts.isPublished, true)),
    ]);

    const staticPaths = ['', '/about', '/safaris', '/destinations', '/experiences', '/gallery', '/blog', '/contact', '/book', '/privacy-policy', '/terms'];
    const urls = [
      ...staticPaths.map((p) => `<url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq><priority>${p === '' ? '1.0' : '0.8'}</priority></url>`),
      ...pkgs.map((p) => `<url><loc>${baseUrl}/safaris/${p.slug}</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>`),
      ...dests.map((d) => `<url><loc>${baseUrl}/destinations/${d.slug}</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>`),
      ...posts.map((b) => `<url><loc>${baseUrl}/blog/${b.slug}</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>`),
    ];

    res
      .type('application/xml')
      .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`);
  } catch (error) {
    console.error('Sitemap generation failed:', error);
    res.status(500).send('Unable to generate sitemap');
  }
});

// ============================================================================
// PUBLIC CATALOG & CONTENT APIs (Strictly non-PII)
// ============================================================================

app.get('/api/public/bootstrap', async (_req, res) => {
  try {
    await ensureSeeded();
    const [settingsRows, pkgRows, destRows, expRows, galleryRows, blogRows, testimonialRows] =
      await Promise.all([
        db.select().from(siteSettings),
        db
          .select()
          .from(safariPackages)
          .where(eq(safariPackages.isPublished, true))
          .orderBy(asc(safariPackages.sortOrder), asc(safariPackages.durationDays)),
        db.select().from(destinations).orderBy(asc(destinations.sortOrder)),
        db.select().from(experiences).orderBy(asc(experiences.sortOrder)),
        db.select().from(gallery).orderBy(desc(gallery.createdAt)),
        db
          .select()
          .from(blogPosts)
          .where(eq(blogPosts.isPublished, true))
          .orderBy(desc(blogPosts.publishedAt)),
        db
          .select()
          .from(testimonials)
          .where(eq(testimonials.isPublished, true))
          .orderBy(desc(testimonials.createdAt)),
      ]);

    const settings: Record<string, string> = {};
    for (const row of settingsRows) {
      settings[row.key] = row.value;
    }

    res.json({
      settings,
      packages: pkgRows,
      destinations: destRows,
      experiences: expRows,
      gallery: galleryRows,
      blogPosts: blogRows,
      testimonials: testimonialRows,
      paymentGatewayConfigured: isFlutterwaveConfigured(),
    });
  } catch (error) {
    console.error('Public bootstrap failed:', error);
    res.status(500).json({ error: 'Unable to load safari catalog right now.' });
  }
});

app.get('/api/packages/:slug', async (req, res) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(safariPackages)
      .where(eq(safariPackages.slug, req.params.slug))
      .limit(1);

    if (rows.length === 0 || !rows[0].isPublished) {
      res.status(404).json({ error: 'Safari package not found.' });
      return;
    }

    const pkg = rows[0];
    const itinRows = await db
      .select()
      .from(itineraries)
      .where(eq(itineraries.packageId, pkg.id))
      .limit(1);

    let days: Array<typeof itineraryDays.$inferSelect> = [];
    if (itinRows.length > 0) {
      days = await db
        .select()
        .from(itineraryDays)
        .where(eq(itineraryDays.itineraryId, itinRows[0].id))
        .orderBy(asc(itineraryDays.dayNumber));
    }

    const similar = await db
      .select()
      .from(safariPackages)
      .where(eq(safariPackages.isPublished, true))
      .orderBy(asc(safariPackages.sortOrder));

    res.json({
      package: pkg,
      itinerary: itinRows[0] || null,
      days,
      similarPackages: similar.filter((p) => p.id !== pkg.id).slice(0, 3),
    });
  } catch (error) {
    console.error('Package detail fetch failed:', error);
    res.status(500).json({ error: 'Unable to load safari package details.' });
  }
});

app.get('/api/destinations/:slug', async (req, res) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(destinations)
      .where(eq(destinations.slug, req.params.slug))
      .limit(1);

    if (rows.length === 0) {
      res.status(404).json({ error: 'Destination not found.' });
      return;
    }

    const dest = rows[0];
    const allPkgs = await db
      .select()
      .from(safariPackages)
      .where(eq(safariPackages.isPublished, true))
      .orderBy(asc(safariPackages.sortOrder));

    const firstWord = dest.name.split(' ')[0].toLowerCase();
    const relatedPackages = allPkgs.filter(
      (p) =>
        p.destinationsSummary.toLowerCase().includes(firstWord) ||
        p.overview.toLowerCase().includes(firstWord) ||
        p.slug === 'custom-uganda-safari'
    );

    res.json({
      destination: dest,
      relatedPackages: relatedPackages.slice(0, 3),
    });
  } catch (error) {
    console.error('Destination detail fetch failed:', error);
    res.status(500).json({ error: 'Unable to load destination details.' });
  }
});

app.get('/api/blog/:slug', async (req, res) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.slug, req.params.slug))
      .limit(1);

    if (rows.length === 0 || !rows[0].isPublished) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }

    res.json({ post: rows[0] });
  } catch (error) {
    console.error('Blog detail fetch failed:', error);
    res.status(500).json({ error: 'Unable to load article.' });
  }
});

// ============================================================================
// BOOKINGS, ENQUIRIES & PAYMENT APIs
// ============================================================================

const createBookingSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(5).max(40),
  country: z.string().trim().min(2).max(80),
  packageId: z.string().uuid().optional().nullable(),
  packageSlug: z.string().trim().optional(),
  travelDate: z.string().trim().min(4).max(40),
  adults: z.number().int().min(1).max(30),
  children: z.number().int().min(0).max(20),
  accommodationPreference: z.string().trim().min(2).max(80),
  additionalServices: z.array(z.string().trim().max(80)).max(12).default([]),
  specialRequests: z.string().trim().max(2000).optional().default(''),
  additionalInfo: z.string().trim().max(2000).optional().default(''),
  bookingType: z.enum(['enquiry', 'payment']),
  currency: z.enum(['USD', 'UGX']).default('USD'),
});

const SERVICE_ADDON_PRICES_USD: Record<string, number> = {
  'Airport VIP Meet & Greet': 65,
  'Domestic Fly-In Charter / Scheduled Flight': 480,
  'Private Photographer / Birding Guide': 180,
  'Extra Night in Entebbe': 160,
  'Gorilla Habituation Permit Upgrade': 700,
};

function getAccommodationMultiplier(pref: string): number {
  const lower = pref.toLowerCase();
  if (lower.includes('luxury') || lower.includes('premier')) return 1.25;
  if (lower.includes('budget') || lower.includes('banda') || lower.includes('adventure')) return 0.85;
  return 1.0;
}

app.post('/api/bookings', publicFormLimiter, async (req, res) => {
  try {
    await ensureSeeded();
    const parsed = createBookingSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all required booking fields accurately.', details: parsed.error.flatten() });
      return;
    }

    const input = parsed.data;

    let pkg: typeof safariPackages.$inferSelect | null = null;
    if (input.packageId) {
      const rows = await db.select().from(safariPackages).where(eq(safariPackages.id, input.packageId)).limit(1);
      pkg = rows[0] || null;
    } else if (input.packageSlug) {
      const rows = await db.select().from(safariPackages).where(eq(safariPackages.slug, input.packageSlug)).limit(1);
      pkg = rows[0] || null;
    }

    const baseUsd = pkg ? Number(pkg.priceUsd) : 0;
    const baseUgx = pkg ? Number(pkg.priceUgx) : 0;
    const packageTitleSnapshot = pkg ? pkg.title : 'Custom Uganda Safari';

    const mult = getAccommodationMultiplier(input.accommodationPreference);
    const addonTotalUsd = input.additionalServices.reduce(
      (sum, svc) => sum + (SERVICE_ADDON_PRICES_USD[svc] ?? 0) * (input.adults + input.children),
      0
    );

    let estimatedTotal = 0;
    if (baseUsd > 0) {
      const travellerUnits = input.adults + input.children * 0.65;
      if (input.currency === 'UGX') {
        const ugxRate = baseUgx > 0 ? baseUgx : Math.round(baseUsd * 3700);
        estimatedTotal = Math.round(ugxRate * travellerUnits * mult + addonTotalUsd * 3700);
      } else {
        estimatedTotal = Math.round(baseUsd * travellerUnits * mult + addonTotalUsd);
      }
    }

    if (input.bookingType === 'payment' && estimatedTotal <= 0) {
      res.status(400).json({
        error: 'Custom Quote packages must be submitted as an Enquiry first so our team can confirm final pricing.',
      });
      return;
    }

    // Upsert/create customer record
    const existingCustomers = await db
      .select()
      .from(customers)
      .where(eq(customers.email, input.email.toLowerCase()))
      .limit(1);

    let customerId: string;
    if (existingCustomers.length > 0) {
      customerId = existingCustomers[0].id;
      await db
        .update(customers)
        .set({
          fullName: input.fullName,
          phone: input.phone,
          country: input.country,
          updatedAt: new Date(),
        })
        .where(eq(customers.id, customerId));
    } else {
      const [newCust] = await db
        .insert(customers)
        .values({
          fullName: input.fullName,
          email: input.email.toLowerCase(),
          phone: input.phone,
          country: input.country,
        })
        .returning();
      customerId = newCust.id;
    }

    const reference = generateBookingReference();
    const initialStatus = input.bookingType === 'payment' ? 'pending_payment' : 'new_enquiry';

    const [createdBooking] = await db
      .insert(bookings)
      .values({
        reference,
        packageId: pkg?.id ?? null,
        packageTitleSnapshot,
        customerId,
        bookingType: input.bookingType,
        status: initialStatus,
        travelDate: input.travelDate,
        adults: input.adults,
        children: input.children,
        accommodationPreference: input.accommodationPreference,
        additionalServices: input.additionalServices,
        specialRequests: input.specialRequests || null,
        additionalInfo: input.additionalInfo || null,
        currency: input.currency,
        estimatedTotal: estimatedTotal.toFixed(2),
      })
      .returning();

    await notifyNewBookingOrEnquiry({
      customerName: input.fullName,
      customerEmail: input.email.toLowerCase(),
      customerPhone: input.phone,
      reference,
      packageTitle: packageTitleSnapshot,
      travelDate: input.travelDate,
      travellersText: `${input.adults} adult(s)${input.children > 0 ? `, ${input.children} child(ren)` : ''}`,
      bookingType: input.bookingType,
      currency: input.currency,
      estimatedTotal: estimatedTotal.toFixed(2),
    });

    res.status(201).json({
      bookingId: createdBooking.id,
      reference: createdBooking.reference,
      status: createdBooking.status,
      currency: createdBooking.currency,
      estimatedTotal: createdBooking.estimatedTotal,
      packageTitle: createdBooking.packageTitleSnapshot,
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ error: 'Unable to process your booking request. Please try again.' });
  }
});

const createEnquirySchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(5).max(40),
  country: z.string().trim().max(80).optional().default(''),
  subject: z.string().trim().min(2).max(160),
  message: z.string().trim().min(5).max(3000),
  packageId: z.string().uuid().optional().nullable(),
  preferredDate: z.string().trim().max(40).optional().default(''),
  travellers: z.number().int().min(1).max(50).optional().nullable(),
});

app.post('/api/enquiries', publicFormLimiter, async (req, res) => {
  try {
    await ensureSeeded();
    const parsed = createEnquirySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all required enquiry fields.' });
      return;
    }

    const input = parsed.data;
    const [created] = await db
      .insert(enquiries)
      .values({
        fullName: input.fullName,
        email: input.email.toLowerCase(),
        phone: input.phone,
        country: input.country || null,
        subject: input.subject,
        message: input.message,
        packageId: input.packageId ?? null,
        preferredDate: input.preferredDate || null,
        travellers: input.travellers ?? null,
        status: 'new',
      })
      .returning();

    await notifyNewBookingOrEnquiry({
      customerName: input.fullName,
      customerEmail: input.email.toLowerCase(),
      customerPhone: input.phone,
      reference: `ENQ-${created.id.slice(0, 8).toUpperCase()}`,
      packageTitle: input.subject,
      travelDate: input.preferredDate || 'Flexible',
      travellersText: input.travellers ? `${input.travellers} traveller(s)` : 'Not specified',
      bookingType: 'enquiry',
      currency: 'USD',
      estimatedTotal: '0.00',
    });

    res.status(201).json({
      enquiryId: created.id,
      status: 'received',
    });
  } catch (error) {
    console.error('Enquiry creation error:', error);
    res.status(500).json({ error: 'Failed to submit enquiry.' });
  }
});

// ============================================================================
// PAYMENTS & WEBHOOKS (Flutterwave Server-Side Only)
// ============================================================================

const initiatePaymentSchema = z.object({
  bookingId: z.string().uuid(),
});

app.post('/api/payments/initiate', publicFormLimiter, async (req, res) => {
  try {
    const parsed = initiatePaymentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid booking reference.' });
      return;
    }
    const result = await initiateFlutterwavePayment({
      bookingId: parsed.data.bookingId,
      appUrl: getAppUrl(req),
    });
    res.json(result);
  } catch (error: unknown) {
    console.error('Payment initiation error:', error);
    const msg = error instanceof Error ? error.message : 'Unable to initiate payment.';
    res.status(400).json({ error: msg });
  }
});

const verifyPaymentSchema = z.object({
  txRef: z.string().trim().min(4).max(120),
  transactionId: z.string().trim().optional(),
  sandboxOutcome: z.enum(['successful', 'failed']).optional(),
  sandboxMethod: z.string().trim().max(80).optional(),
});

app.post('/api/payments/verify', publicFormLimiter, async (req, res) => {
  try {
    const parsed = verifyPaymentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid payment verification parameters.' });
      return;
    }

    const result = await verifyFlutterwaveTransaction(parsed.data);
    res.json({
      verified: result.verified,
      status: result.status,
      mode: result.mode,
      txRef: result.payment.txRef,
      amount: result.payment.amount,
      currency: result.payment.currency,
      paymentMethod: result.payment.paymentMethod,
      bookingReference: result.booking.reference,
      bookingStatus: result.booking.status,
      packageTitle: result.booking.packageTitleSnapshot,
      travelDate: result.booking.travelDate,
    });
  } catch (error: unknown) {
    console.error('Payment verification error:', error);
    const msg = error instanceof Error ? error.message : 'Unable to verify transaction.';
    res.status(400).json({ error: msg });
  }
});

app.get('/api/payments/status/:txRef', async (req, res) => {
  try {
    const paymentRows = await db
      .select()
      .from(payments)
      .where(eq(payments.txRef, req.params.txRef))
      .limit(1);

    if (paymentRows.length === 0) {
      res.status(404).json({ error: 'Payment reference not found.' });
      return;
    }

    const payment = paymentRows[0];
    const bookingRows = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, payment.bookingId))
      .limit(1);
    const booking = bookingRows[0];

    res.json({
      txRef: payment.txRef,
      status: payment.status,
      amount: payment.amount,
      currency: payment.currency,
      paymentMethod: payment.paymentMethod,
      bookingReference: booking?.reference || '',
      bookingStatus: booking?.status || '',
      packageTitle: booking?.packageTitleSnapshot || '',
      travelDate: booking?.travelDate || '',
      gatewayConfigured: isFlutterwaveConfigured(),
    });
  } catch (error) {
    console.error('Payment status lookup failed:', error);
    res.status(500).json({ error: 'Unable to check payment status.' });
  }
});

app.post('/api/webhooks/flutterwave', async (req, res) => {
  const sig = req.headers['verif-hash'] as string | undefined;
  if (!verifyWebhookSignature(sig)) {
    res.status(401).json({ error: 'Invalid webhook signature.' });
    return;
  }

  try {
    const payload = req.body as { data?: { tx_ref?: string; id?: number | string } };
    const txRef = payload?.data?.tx_ref;
    const txId = payload?.data?.id ? String(payload.data.id) : undefined;

    if (txRef) {
      await verifyFlutterwaveTransaction({ txRef, transactionId: txId });
    }
    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook handling failed:', error);
    res.status(500).json({ error: 'Webhook processing error.' });
  }
});

// ============================================================================
// ADMIN AUTHENTICATION & BOOTSTRAP
// ============================================================================

app.get('/api/admin/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const adminUser = await findAdminForUser(req.user!);
    const totalAdmins = await getAdminCount();

    res.json({
      authenticated: true,
      email: req.user?.email || '',
      fullName: req.user?.name || '',
      isAdmin: Boolean(adminUser),
      admin: adminUser,
      canBootstrap: !adminUser && totalAdmins === 0,
    });
  } catch (error) {
    console.error('Admin session check failed:', error);
    res.status(500).json({ error: 'Failed to inspect administrator status.' });
  }
});

app.post('/api/admin/bootstrap', requireAuth, async (req: AuthRequest, res) => {
  try {
    const totalAdmins = await getAdminCount();
    if (totalAdmins > 0) {
      res.status(403).json({
        error: 'An administrator account already exists. Ask an existing Super Admin to grant your email access.',
      });
      return;
    }

    const email = (req.user?.email || '').toLowerCase();
    if (!email) {
      res.status(400).json({ error: 'Your Google account must include a verified email address.' });
      return;
    }

    const [created] = await db
      .insert(administrators)
      .values({
        uid: req.user!.uid,
        email,
        fullName: req.user?.name || null,
        role: 'super_admin',
        isActive: true,
      })
      .returning();

    res.status(201).json({ admin: created });
  } catch (error) {
    console.error('Admin bootstrap failed:', error);
    res.status(500).json({ error: 'Unable to claim administrator workspace.' });
  }
});

// ============================================================================
// PROTECTED ADMIN DASHBOARD MODULES (1 - 10)
// ============================================================================

app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const [allBookings, allPayments, allEnquiries] = await Promise.all([
      db.select().from(bookings).orderBy(desc(bookings.createdAt)),
      db.select().from(payments).orderBy(desc(payments.createdAt)),
      db.select().from(enquiries).orderBy(desc(enquiries.createdAt)),
    ]);

    const totalBookings = allBookings.length;
    const newEnquiries =
      allBookings.filter((b) => b.status === 'new_enquiry').length +
      allEnquiries.filter((e) => e.status === 'new').length;
    const confirmedBookings = allBookings.filter((b) => b.status === 'confirmed' || b.status === 'completed').length;
    const pendingPayments = allPayments.filter((p) => p.status === 'pending').length;
    const completedPayments = allPayments.filter((p) => p.status === 'successful').length;

    const revenueUsd = allPayments
      .filter((p) => p.status === 'successful' && p.currency === 'USD')
      .reduce((sum, p) => sum + Number(p.amount), 0);
    const revenueUgx = allPayments
      .filter((p) => p.status === 'successful' && p.currency === 'UGX')
      .reduce((sum, p) => sum + Number(p.amount), 0);

    res.json({
      metrics: {
        totalBookings,
        newEnquiries,
        confirmedBookings,
        pendingPayments,
        completedPayments,
        revenueUsd,
        revenueUgx,
      },
      recentBookings: allBookings.slice(0, 6),
      recentEnquiries: allEnquiries.slice(0, 6),
    });
  } catch (error) {
    console.error('Admin overview failed:', error);
    res.status(500).json({ error: 'Unable to load dashboard overview.' });
  }
});

// MODULE 1: BOOKING MANAGEMENT
app.get(
  '/api/admin/bookings',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'operations']),
  async (req: AuthRequest, res) => {
    try {
      const rows = await db
        .select({
          booking: bookings,
          customer: customers,
        })
        .from(bookings)
        .innerJoin(customers, eq(bookings.customerId, customers.id))
        .orderBy(desc(bookings.createdAt));

      const search = String(req.query.search || '').trim().toLowerCase();
      const status = String(req.query.status || '').trim();
      const pkgId = String(req.query.packageId || '').trim();
      const date = String(req.query.date || '').trim();

      const filtered = rows.filter(({ booking, customer }) => {
        if (status && booking.status !== status) return false;
        if (pkgId && booking.packageId !== pkgId) return false;
        if (date && booking.travelDate !== date) return false;
        if (search) {
          const hay = `${booking.reference} ${booking.packageTitleSnapshot} ${customer.fullName} ${customer.email} ${customer.country}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      });

      res.json({ bookings: filtered });
    } catch (error) {
      console.error('Admin bookings fetch failed:', error);
      res.status(500).json({ error: 'Unable to load bookings.' });
    }
  }
);

app.patch(
  '/api/admin/bookings/:id',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'operations']),
  async (req: AuthRequest, res) => {
    try {
      const schema = z.object({
        status: z.enum(['new_enquiry', 'pending_payment', 'confirmed', 'completed', 'cancelled']).optional(),
        internalNotes: z.string().max(4000).optional(),
        estimatedTotal: z.number().min(0).optional(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid booking update payload.' });
        return;
      }

      const existingRows = await db.select().from(bookings).where(eq(bookings.id, req.params.id)).limit(1);
      if (existingRows.length === 0) {
        res.status(404).json({ error: 'Booking not found.' });
        return;
      }
      const existing = existingRows[0];

      const updateValues: Partial<typeof bookings.$inferInsert> = { updatedAt: new Date() };
      if (parsed.data.status !== undefined) updateValues.status = parsed.data.status;
      if (parsed.data.internalNotes !== undefined) updateValues.internalNotes = parsed.data.internalNotes;
      if (parsed.data.estimatedTotal !== undefined) {
        updateValues.estimatedTotal = parsed.data.estimatedTotal.toFixed(2);
      }

      const [updated] = await db
        .update(bookings)
        .set(updateValues)
        .where(eq(bookings.id, req.params.id))
        .returning();

      if (parsed.data.status === 'confirmed' && existing.status !== 'confirmed') {
        const custRows = await db.select().from(customers).where(eq(customers.id, updated.customerId)).limit(1);
        if (custRows[0]) {
          await notifyBookingConfirmed({
            customerName: custRows[0].fullName,
            customerEmail: custRows[0].email,
            reference: updated.reference,
            packageTitle: updated.packageTitleSnapshot,
            travelDate: updated.travelDate,
            currency: updated.currency,
            amount: updated.estimatedTotal,
          });
        }
      }

      res.json({ booking: updated });
    } catch (error) {
      console.error('Admin booking update failed:', error);
      res.status(500).json({ error: 'Unable to update booking.' });
    }
  }
);

app.get(
  '/api/admin/bookings/export/csv',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'operations']),
  async (_req: AuthRequest, res) => {
    try {
      const rows = await db
        .select({ booking: bookings, customer: customers })
        .from(bookings)
        .innerJoin(customers, eq(bookings.customerId, customers.id))
        .orderBy(desc(bookings.createdAt));

      const header = [
        'Reference',
        'Status',
        'Type',
        'Package',
        'Travel Date',
        'Adults',
        'Children',
        'Currency',
        'Estimated Total',
        'Customer Name',
        'Email',
        'Phone',
        'Country',
        'Created At',
      ];

      const lines = [
        header.map(escapeCsvCell).join(','),
        ...rows.map(({ booking, customer }) =>
          [
            booking.reference,
            booking.status,
            booking.bookingType,
            booking.packageTitleSnapshot,
            booking.travelDate,
            booking.adults,
            booking.children,
            booking.currency,
            booking.estimatedTotal,
            customer.fullName,
            customer.email,
            customer.phone,
            customer.country,
            booking.createdAt.toISOString(),
          ]
            .map(escapeCsvCell)
            .join(',')
        ),
      ];

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="trek-uganda-bookings.csv"');
      res.send(lines.join('\n'));
    } catch (error) {
      console.error('CSV export failed:', error);
      res.status(500).json({ error: 'Unable to export bookings CSV.' });
    }
  }
);

// MODULE 2: SAFARI PACKAGE MANAGEMENT
const packageUpsertSchema = z.object({
  title: z.string().trim().min(3).max(160),
  slug: z.string().trim().min(3).max(160).optional(),
  durationDays: z.number().int().min(1).max(60),
  destinationsSummary: z.string().trim().min(2).max(300),
  shortDescription: z.string().trim().min(10).max(500),
  overview: z.string().trim().min(10).max(4000),
  heroImage: z.string().trim().min(1).max(600),
  priceUsd: z.number().min(0),
  priceUgx: z.number().int().min(0),
  isSamplePrice: z.boolean().default(true),
  pricingNote: z.string().trim().max(300).default('Indicative sample pricing per person sharing.'),
  accommodationOptions: z.array(z.string().trim()).default([]),
  inclusions: z.array(z.string().trim()).default([]),
  exclusions: z.array(z.string().trim()).default([]),
  importantInfo: z.array(z.string().trim()).default([]),
  experienceTags: z.array(z.string().trim()).default([]),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  days: z
    .array(
      z.object({
        dayNumber: z.number().int().min(1),
        title: z.string().trim().min(2),
        description: z.string().trim().min(2),
        meals: z.string().trim().optional().default(''),
        accommodation: z.string().trim().optional().default(''),
        activities: z.array(z.string().trim()).default([]),
      })
    )
    .optional(),
});

app.get('/api/admin/packages', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const pkgs = await db.select().from(safariPackages).orderBy(asc(safariPackages.sortOrder));
    const itins = await db.select().from(itineraries);
    const days = await db.select().from(itineraryDays).orderBy(asc(itineraryDays.dayNumber));

    const enriched = pkgs.map((pkg) => {
      const itin = itins.find((i) => i.packageId === pkg.id);
      const pkgDays = itin ? days.filter((d) => d.itineraryId === itin.id) : [];
      return { ...pkg, days: pkgDays };
    });

    res.json({ packages: enriched });
  } catch (error) {
    console.error('Admin packages fetch failed:', error);
    res.status(500).json({ error: 'Unable to load packages.' });
  }
});

app.post(
  '/api/admin/packages',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'editor']),
  async (req, res) => {
    try {
      const parsed = packageUpsertSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid package fields.', details: parsed.error.flatten() });
        return;
      }
      const d = parsed.data;
      const slug = slugify(d.slug || d.title);

      const [created] = await db
        .insert(safariPackages)
        .values({
          slug,
          title: d.title,
          durationDays: d.durationDays,
          destinationsSummary: d.destinationsSummary,
          shortDescription: d.shortDescription,
          overview: d.overview,
          heroImage: d.heroImage,
          priceUsd: d.priceUsd.toFixed(2),
          priceUgx: d.priceUgx,
          isSamplePrice: d.isSamplePrice,
          pricingNote: d.pricingNote,
          accommodationOptions: d.accommodationOptions,
          inclusions: d.inclusions,
          exclusions: d.exclusions,
          importantInfo: d.importantInfo,
          experienceTags: d.experienceTags,
          isFeatured: d.isFeatured,
          isPublished: d.isPublished,
        })
        .returning();

      if (d.days && d.days.length > 0) {
        const [itin] = await db
          .insert(itineraries)
          .values({ packageId: created.id, title: `${created.title} – Itinerary` })
          .returning();
        await db.insert(itineraryDays).values(
          d.days.map((day) => ({
            itineraryId: itin.id,
            dayNumber: day.dayNumber,
            title: day.title,
            description: day.description,
            meals: day.meals,
            accommodation: day.accommodation,
            activities: day.activities,
          }))
        );
      }

      res.status(201).json({ package: created });
    } catch (error) {
      console.error('Create package failed:', error);
      res.status(500).json({ error: 'Unable to create safari package.' });
    }
  }
);

app.put(
  '/api/admin/packages/:id',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'editor']),
  async (req, res) => {
    try {
      const parsed = packageUpsertSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid package fields.' });
        return;
      }
      const d = parsed.data;
      const [updated] = await db
        .update(safariPackages)
        .set({
          title: d.title,
          durationDays: d.durationDays,
          destinationsSummary: d.destinationsSummary,
          shortDescription: d.shortDescription,
          overview: d.overview,
          heroImage: d.heroImage,
          priceUsd: d.priceUsd.toFixed(2),
          priceUgx: d.priceUgx,
          isSamplePrice: d.isSamplePrice,
          pricingNote: d.pricingNote,
          accommodationOptions: d.accommodationOptions,
          inclusions: d.inclusions,
          exclusions: d.exclusions,
          importantInfo: d.importantInfo,
          experienceTags: d.experienceTags,
          isFeatured: d.isFeatured,
          isPublished: d.isPublished,
          updatedAt: new Date(),
        })
        .where(eq(safariPackages.id, req.params.id))
        .returning();

      if (!updated) {
        res.status(404).json({ error: 'Package not found.' });
        return;
      }

      if (d.days) {
        const existingItin = await db
          .select()
          .from(itineraries)
          .where(eq(itineraries.packageId, updated.id))
          .limit(1);
        let itinId = existingItin[0]?.id;
        if (!itinId) {
          const [newItin] = await db
            .insert(itineraries)
            .values({ packageId: updated.id, title: `${updated.title} – Itinerary` })
            .returning();
          itinId = newItin.id;
        }
        await db.delete(itineraryDays).where(eq(itineraryDays.itineraryId, itinId));
        if (d.days.length > 0) {
          await db.insert(itineraryDays).values(
            d.days.map((day) => ({
              itineraryId: itinId!,
              dayNumber: day.dayNumber,
              title: day.title,
              description: day.description,
              meals: day.meals,
              accommodation: day.accommodation,
              activities: day.activities,
            }))
          );
        }
      }

      res.json({ package: updated });
    } catch (error) {
      console.error('Update package failed:', error);
      res.status(500).json({ error: 'Unable to update safari package.' });
    }
  }
);

app.delete(
  '/api/admin/packages/:id',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin']),
  async (req, res) => {
    try {
      await db.delete(safariPackages).where(eq(safariPackages.id, req.params.id));
      res.json({ deleted: true });
    } catch (error) {
      console.error('Delete package failed:', error);
      res.status(500).json({ error: 'Unable to delete package.' });
    }
  }
);

// MODULE 3: DESTINATION MANAGEMENT
const destSchema = z.object({
  name: z.string().trim().min(2).max(140),
  region: z.string().trim().min(2).max(120),
  shortDescription: z.string().trim().min(5).max(500),
  description: z.string().trim().min(10).max(4000),
  heroImage: z.string().trim().min(1).max(600),
  wildlifeHighlights: z.array(z.string().trim()).default([]),
  activities: z.array(z.string().trim()).default([]),
  bestTimeToVisit: z.string().trim().min(2).max(200),
  latitude: z.number(),
  longitude: z.number(),
  isFeatured: z.boolean().default(true),
});

app.get('/api/admin/destinations', requireAuth, requireAdmin, async (_req, res) => {
  const rows = await db.select().from(destinations).orderBy(asc(destinations.sortOrder));
  res.json({ destinations: rows });
});

app.post(
  '/api/admin/destinations',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'editor']),
  async (req, res) => {
    const parsed = destSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid destination fields.' });
      return;
    }
    const d = parsed.data;
    const [created] = await db
      .insert(destinations)
      .values({
        slug: slugify(d.name),
        name: d.name,
        region: d.region,
        shortDescription: d.shortDescription,
        description: d.description,
        heroImage: d.heroImage,
        wildlifeHighlights: d.wildlifeHighlights,
        activities: d.activities,
        bestTimeToVisit: d.bestTimeToVisit,
        latitude: d.latitude.toFixed(6),
        longitude: d.longitude.toFixed(6),
        isFeatured: d.isFeatured,
      })
      .returning();
    res.status(201).json({ destination: created });
  }
);

app.put(
  '/api/admin/destinations/:id',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'editor']),
  async (req, res) => {
    const parsed = destSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid destination fields.' });
      return;
    }
    const d = parsed.data;
    const [updated] = await db
      .update(destinations)
      .set({
        name: d.name,
        region: d.region,
        shortDescription: d.shortDescription,
        description: d.description,
        heroImage: d.heroImage,
        wildlifeHighlights: d.wildlifeHighlights,
        activities: d.activities,
        bestTimeToVisit: d.bestTimeToVisit,
        latitude: d.latitude.toFixed(6),
        longitude: d.longitude.toFixed(6),
        isFeatured: d.isFeatured,
      })
      .where(eq(destinations.id, req.params.id))
      .returning();
    res.json({ destination: updated });
  }
);

app.delete(
  '/api/admin/destinations/:id',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin']),
  async (req, res) => {
    await db.delete(destinations).where(eq(destinations.id, req.params.id));
    res.json({ deleted: true });
  }
);

// MODULE 4: GALLERY MANAGEMENT
const gallerySchema = z.object({
  title: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(80),
  mediaType: z.enum(['image', 'video']).default('image'),
  mediaUrl: z.string().trim().min(1).max(800),
  caption: z.string().trim().max(500).optional().default(''),
  location: z.string().trim().max(160).optional().default(''),
  isFeatured: z.boolean().default(true),
});

app.get('/api/admin/gallery', requireAuth, requireAdmin, async (_req, res) => {
  const rows = await db.select().from(gallery).orderBy(desc(gallery.createdAt));
  res.json({ items: rows });
});

app.post(
  '/api/admin/gallery',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'editor']),
  async (req, res) => {
    const parsed = gallerySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid gallery media fields.' });
      return;
    }
    const [created] = await db.insert(gallery).values(parsed.data).returning();
    res.status(201).json({ item: created });
  }
);

app.put(
  '/api/admin/gallery/:id',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'editor']),
  async (req, res) => {
    const parsed = gallerySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid gallery media fields.' });
      return;
    }
    const [updated] = await db.update(gallery).set(parsed.data).where(eq(gallery.id, req.params.id)).returning();
    res.json({ item: updated });
  }
);

app.delete(
  '/api/admin/gallery/:id',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'editor']),
  async (req, res) => {
    await db.delete(gallery).where(eq(gallery.id, req.params.id));
    res.json({ deleted: true });
  }
);

// MODULE 5: BLOG MANAGEMENT
const blogSchema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: z.string().trim().optional(),
  category: z.string().trim().min(2).max(80),
  excerpt: z.string().trim().min(10).max(500),
  content: z.string().trim().min(20).max(20000),
  featuredImage: z.string().trim().min(1).max(600),
  seoTitle: z.string().trim().min(3).max(160),
  metaDescription: z.string().trim().min(10).max(320),
  authorName: z.string().trim().min(2).max(100).default('Trek Uganda Editorial Desk'),
  readTimeMinutes: z.number().int().min(1).max(60).default(5),
  isPublished: z.boolean().default(true),
});

app.get('/api/admin/blog', requireAuth, requireAdmin, async (_req, res) => {
  const rows = await db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt));
  res.json({ posts: rows });
});

app.post(
  '/api/admin/blog',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'editor']),
  async (req, res) => {
    const parsed = blogSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid article fields.' });
      return;
    }
    const d = parsed.data;
    const [created] = await db
      .insert(blogPosts)
      .values({
        ...d,
        slug: slugify(d.slug || d.title),
        publishedAt: d.isPublished ? new Date() : null,
      })
      .returning();
    res.status(201).json({ post: created });
  }
);

app.put(
  '/api/admin/blog/:id',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'editor']),
  async (req, res) => {
    const parsed = blogSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid article fields.' });
      return;
    }
    const d = parsed.data;
    const [updated] = await db
      .update(blogPosts)
      .set({
        title: d.title,
        category: d.category,
        excerpt: d.excerpt,
        content: d.content,
        featuredImage: d.featuredImage,
        seoTitle: d.seoTitle,
        metaDescription: d.metaDescription,
        authorName: d.authorName,
        readTimeMinutes: d.readTimeMinutes,
        isPublished: d.isPublished,
        updatedAt: new Date(),
      })
      .where(eq(blogPosts.id, req.params.id))
      .returning();
    res.json({ post: updated });
  }
);

app.delete(
  '/api/admin/blog/:id',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'editor']),
  async (req, res) => {
    await db.delete(blogPosts).where(eq(blogPosts.id, req.params.id));
    res.json({ deleted: true });
  }
);

// MODULE 6: TESTIMONIAL MANAGEMENT
const testimonialSchema = z.object({
  guestName: z.string().trim().min(2).max(120),
  guestOrigin: z.string().trim().min(2).max(120),
  safariTaken: z.string().trim().min(2).max(160),
  quote: z.string().trim().min(10).max(1500),
  rating: z.number().int().min(1).max(5).default(5),
  isPlaceholder: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

app.get('/api/admin/testimonials', requireAuth, requireAdmin, async (_req, res) => {
  const rows = await db.select().from(testimonials).orderBy(desc(testimonials.createdAt));
  res.json({ testimonials: rows });
});

app.post(
  '/api/admin/testimonials',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'editor']),
  async (req, res) => {
    const parsed = testimonialSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid testimonial fields.' });
      return;
    }
    const [created] = await db.insert(testimonials).values(parsed.data).returning();
    res.status(201).json({ testimonial: created });
  }
);

app.put(
  '/api/admin/testimonials/:id',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'editor']),
  async (req, res) => {
    const parsed = testimonialSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid testimonial fields.' });
      return;
    }
    const [updated] = await db
      .update(testimonials)
      .set(parsed.data)
      .where(eq(testimonials.id, req.params.id))
      .returning();
    res.json({ testimonial: updated });
  }
);

app.delete(
  '/api/admin/testimonials/:id',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'editor']),
  async (req, res) => {
    await db.delete(testimonials).where(eq(testimonials.id, req.params.id));
    res.json({ deleted: true });
  }
);

// MODULE 7: CUSTOMER MANAGEMENT
app.get(
  '/api/admin/customers',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'operations']),
  async (_req, res) => {
    const custRows = await db.select().from(customers).orderBy(desc(customers.createdAt));
    const bookRows = await db.select().from(bookings).orderBy(desc(bookings.createdAt));

    const enriched = custRows.map((c) => ({
      ...c,
      bookings: bookRows.filter((b) => b.customerId === c.id),
    }));

    res.json({ customers: enriched });
  }
);

// MODULE 8: PAYMENT & ENQUIRY & NOTIFICATION MANAGEMENT
app.get(
  '/api/admin/payments',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'operations']),
  async (_req, res) => {
    const rows = await db
      .select({
        payment: payments,
        booking: bookings,
        customer: customers,
      })
      .from(payments)
      .innerJoin(bookings, eq(payments.bookingId, bookings.id))
      .innerJoin(customers, eq(bookings.customerId, customers.id))
      .orderBy(desc(payments.createdAt));
    res.json({ payments: rows });
  }
);

app.patch(
  '/api/admin/payments/:id',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin']),
  async (req, res) => {
    const schema = z.object({ status: z.enum(['pending', 'successful', 'failed', 'refunded']) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid payment status.' });
      return;
    }
    const [updated] = await db
      .update(payments)
      .set({ status: parsed.data.status })
      .where(eq(payments.id, req.params.id))
      .returning();
    res.json({ payment: updated });
  }
);

app.get('/api/admin/enquiries', requireAuth, requireAdmin, async (_req, res) => {
  const rows = await db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
  res.json({ enquiries: rows });
});

app.patch('/api/admin/enquiries/:id', requireAuth, requireAdmin, async (req, res) => {
  const schema = z.object({
    status: z.enum(['new', 'in_progress', 'resolved']).optional(),
    internalNotes: z.string().max(2000).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid enquiry update.' });
    return;
  }
  const [updated] = await db.update(enquiries).set(parsed.data).where(eq(enquiries.id, req.params.id)).returning();
  res.json({ enquiry: updated });
});

app.get('/api/admin/notifications', requireAuth, requireAdmin, async (_req, res) => {
  const rows = await db.select().from(notifications).orderBy(desc(notifications.createdAt)).limit(50);
  res.json({ notifications: rows });
});

// MODULE 9: WEBSITE CONTENT MANAGEMENT
app.get('/api/admin/site-settings', requireAuth, requireAdmin, async (_req, res) => {
  const rows = await db.select().from(siteSettings);
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  res.json({ settings: map });
});

app.put(
  '/api/admin/site-settings',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin', 'editor']),
  async (req, res) => {
    const schema = z.record(z.string(), z.string().max(4000));
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid site settings payload.' });
      return;
    }

    for (const [key, value] of Object.entries(parsed.data)) {
      await db
        .insert(siteSettings)
        .values({ key, value, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: siteSettings.key,
          set: { value, updatedAt: new Date() },
        });
    }

    res.json({ updated: true });
  }
);

// MODULE 10: ADMINISTRATOR SETTINGS & RBAC
app.get(
  '/api/admin/administrators',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin']),
  async (_req, res) => {
    const rows = await db.select().from(administrators).orderBy(asc(administrators.createdAt));
    res.json({ administrators: rows });
  }
);

app.post(
  '/api/admin/administrators',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin']),
  async (req, res) => {
    const schema = z.object({
      email: z.string().trim().email(),
      fullName: z.string().trim().max(120).optional().default(''),
      role: z.enum(['super_admin', 'admin', 'editor', 'operations']),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid administrator details.' });
      return;
    }
    const [created] = await db
      .insert(administrators)
      .values({
        email: parsed.data.email.toLowerCase(),
        fullName: parsed.data.fullName || null,
        role: parsed.data.role,
        isActive: true,
      })
      .onConflictDoUpdate({
        target: administrators.email,
        set: { role: parsed.data.role, fullName: parsed.data.fullName || null, isActive: true },
      })
      .returning();
    res.status(201).json({ administrator: created });
  }
);

app.patch(
  '/api/admin/administrators/:id',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin', 'admin']),
  async (req, res) => {
    const schema = z.object({
      role: z.enum(['super_admin', 'admin', 'editor', 'operations']).optional(),
      isActive: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid administrator update.' });
      return;
    }
    const [updated] = await db
      .update(administrators)
      .set(parsed.data)
      .where(eq(administrators.id, req.params.id))
      .returning();
    res.json({ administrator: updated });
  }
);

app.delete(
  '/api/admin/administrators/:id',
  requireAuth,
  requireAdmin,
  requireRole(['super_admin']),
  async (req: AuthRequest, res) => {
    if (req.adminUser?.id === req.params.id) {
      res.status(400).json({ error: 'You cannot remove your own active Super Admin account.' });
      return;
    }
    await db.delete(administrators).where(eq(administrators.id, req.params.id));
    res.json({ deleted: true });
  }
);

// ============================================================================
// VITE DEV / STATIC DIST SERVING ON PORT 3000
// ============================================================================

async function startServer() {
  const port = Number(process.env.PORT || 3000);
  const distDir = path.resolve(process.cwd(), 'dist');

  if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Trek Uganda Wildlife Safaris server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
