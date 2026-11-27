import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const profiles = pgTable('profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  fullName: text('full_name'),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const administrators = pgTable('administrators', {
  id: uuid('id').defaultRandom().primaryKey(),
  profileId: uuid('profile_id').references(() => profiles.id, { onDelete: 'set null' }),
  uid: text('uid').unique(),
  email: text('email').notNull().unique(),
  fullName: text('full_name'),
  role: text('role').notNull().default('admin'), // super_admin | admin | editor | operations
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const safariPackages = pgTable(
  'safari_packages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    durationDays: integer('duration_days').notNull(),
    destinationsSummary: text('destinations_summary').notNull(),
    shortDescription: text('short_description').notNull(),
    overview: text('overview').notNull(),
    heroImage: text('hero_image').notNull(),
    priceUsd: numeric('price_usd', { precision: 10, scale: 2 }).notNull(),
    priceUgx: integer('price_ugx').notNull(),
    isSamplePrice: boolean('is_sample_price').notNull().default(true),
    pricingNote: text('pricing_note').notNull().default('Indicative sample pricing per person sharing; confirm final quote on enquiry.'),
    accommodationOptions: jsonb('accommodation_options').$type<string[]>().notNull(),
    inclusions: jsonb('inclusions').$type<string[]>().notNull(),
    exclusions: jsonb('exclusions').$type<string[]>().notNull(),
    importantInfo: jsonb('important_info').$type<string[]>().notNull(),
    experienceTags: jsonb('experience_tags').$type<string[]>().notNull(),
    isFeatured: boolean('is_featured').notNull().default(false),
    isPublished: boolean('is_published').notNull().default(true),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_packages_slug').on(table.slug),
    index('idx_packages_published').on(table.isPublished),
  ]
);

export const itineraries = pgTable('itineraries', {
  id: uuid('id').defaultRandom().primaryKey(),
  packageId: uuid('package_id')
    .references(() => safariPackages.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const itineraryDays = pgTable(
  'itinerary_days',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    itineraryId: uuid('itinerary_id')
      .references(() => itineraries.id, { onDelete: 'cascade' })
      .notNull(),
    dayNumber: integer('day_number').notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    meals: text('meals'),
    accommodation: text('accommodation'),
    activities: jsonb('activities').$type<string[]>().notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_itinerary_days_itinerary').on(table.itineraryId)]
);

export const destinations = pgTable(
  'destinations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    region: text('region').notNull(),
    shortDescription: text('short_description').notNull(),
    description: text('description').notNull(),
    heroImage: text('hero_image').notNull(),
    wildlifeHighlights: jsonb('wildlife_highlights').$type<string[]>().notNull(),
    activities: jsonb('activities').$type<string[]>().notNull(),
    bestTimeToVisit: text('best_time_to_visit').notNull(),
    latitude: numeric('latitude', { precision: 9, scale: 6 }).notNull(),
    longitude: numeric('longitude', { precision: 9, scale: 6 }).notNull(),
    isFeatured: boolean('is_featured').notNull().default(true),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_destinations_slug').on(table.slug)]
);

export const experiences = pgTable('experiences', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  shortDescription: text('short_description').notNull(),
  description: text('description').notNull(),
  image: text('image').notNull(),
  highlights: jsonb('highlights').$type<string[]>().notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const customers = pgTable(
  'customers',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    fullName: text('full_name').notNull(),
    email: text('email').notNull(),
    phone: text('phone').notNull(),
    country: text('country').notNull(),
    notes: text('notes'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('idx_customers_email').on(table.email)]
);

export const bookings = pgTable(
  'bookings',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    reference: text('reference').notNull().unique(),
    packageId: uuid('package_id').references(() => safariPackages.id, { onDelete: 'set null' }),
    packageTitleSnapshot: text('package_title_snapshot').notNull(),
    customerId: uuid('customer_id')
      .references(() => customers.id, { onDelete: 'cascade' })
      .notNull(),
    bookingType: text('booking_type').notNull(), // enquiry | payment
    status: text('status').notNull().default('new_enquiry'), // new_enquiry | pending_payment | confirmed | completed | cancelled
    travelDate: text('travel_date').notNull(),
    adults: integer('adults').notNull().default(2),
    children: integer('children').notNull().default(0),
    accommodationPreference: text('accommodation_preference').notNull(),
    additionalServices: jsonb('additional_services').$type<string[]>().notNull(),
    specialRequests: text('special_requests'),
    additionalInfo: text('additional_info'),
    currency: text('currency').notNull().default('USD'),
    estimatedTotal: numeric('estimated_total', { precision: 12, scale: 2 }).notNull(),
    internalNotes: text('internal_notes'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_bookings_status').on(table.status),
    index('idx_bookings_customer').on(table.customerId),
    index('idx_bookings_package').on(table.packageId),
  ]
);

export const payments = pgTable(
  'payments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    bookingId: uuid('booking_id')
      .references(() => bookings.id, { onDelete: 'cascade' })
      .notNull(),
    txRef: text('tx_ref').notNull().unique(),
    flwTransactionId: text('flw_transaction_id'),
    provider: text('provider').notNull().default('flutterwave'),
    amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
    currency: text('currency').notNull().default('USD'),
    status: text('status').notNull().default('pending'), // pending | successful | failed | refunded
    paymentMethod: text('payment_method'),
    customerEmail: text('customer_email').notNull(),
    rawResponse: jsonb('raw_response').$type<Record<string, unknown>>(),
    verifiedAt: timestamp('verified_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_payments_booking').on(table.bookingId),
    index('idx_payments_tx_ref').on(table.txRef),
  ]
);

export const gallery = pgTable('gallery', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(), // Wildlife | Gorilla Trekking | Landscapes | Safari Adventures | Cultural Experiences | Accommodation
  mediaType: text('media_type').notNull().default('image'), // image | video
  mediaUrl: text('media_url').notNull(),
  caption: text('caption'),
  location: text('location'),
  isFeatured: boolean('is_featured').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const blogPosts = pgTable(
  'blog_posts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    category: text('category').notNull(),
    excerpt: text('excerpt').notNull(),
    content: text('content').notNull(),
    featuredImage: text('featured_image').notNull(),
    seoTitle: text('seo_title').notNull(),
    metaDescription: text('meta_description').notNull(),
    authorName: text('author_name').notNull(),
    readTimeMinutes: integer('read_time_minutes').notNull().default(5),
    isPublished: boolean('is_published').notNull().default(true),
    publishedAt: timestamp('published_at').defaultNow(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('idx_blog_slug').on(table.slug)]
);

export const testimonials = pgTable('testimonials', {
  id: uuid('id').defaultRandom().primaryKey(),
  guestName: text('guest_name').notNull(),
  guestOrigin: text('guest_origin').notNull(),
  safariTaken: text('safari_taken').notNull(),
  quote: text('quote').notNull(),
  rating: integer('rating').notNull().default(5),
  isPlaceholder: boolean('is_placeholder').notNull().default(true),
  isPublished: boolean('is_published').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const enquiries = pgTable('enquiries', {
  id: uuid('id').defaultRandom().primaryKey(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  country: text('country'),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  packageId: uuid('package_id').references(() => safariPackages.id, { onDelete: 'set null' }),
  preferredDate: text('preferred_date'),
  travellers: integer('travellers'),
  status: text('status').notNull().default('new'), // new | in_progress | resolved
  internalNotes: text('internal_notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  recipientEmail: text('recipient_email').notNull(),
  subject: text('subject').notNull(),
  channel: text('channel').notNull(), // email | admin_alert
  status: text('status').notNull(), // sent | queued | simulated | failed
  relatedBookingRef: text('related_booking_ref'),
  payloadSummary: text('payload_summary'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const siteSettings = pgTable('site_settings', {
  id: uuid('id').defaultRandom().primaryKey(),
  key: text('key').notNull().unique(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Drizzle Relations
export const safariPackagesRelations = relations(safariPackages, ({ many }) => ({
  itineraries: many(itineraries),
  bookings: many(bookings),
}));

export const itinerariesRelations = relations(itineraries, ({ one, many }) => ({
  safariPackage: one(safariPackages, {
    fields: [itineraries.packageId],
    references: [safariPackages.id],
  }),
  days: many(itineraryDays),
}));

export const itineraryDaysRelations = relations(itineraryDays, ({ one }) => ({
  itinerary: one(itineraries, {
    fields: [itineraryDays.itineraryId],
    references: [itineraries.id],
  }),
}));

export const customersRelations = relations(customers, ({ many }) => ({
  bookings: many(bookings),
}));

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  safariPackage: one(safariPackages, {
    fields: [bookings.packageId],
    references: [safariPackages.id],
  }),
  customer: one(customers, {
    fields: [bookings.customerId],
    references: [customers.id],
  }),
  payments: many(payments),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  booking: one(bookings, {
    fields: [payments.bookingId],
    references: [bookings.id],
  }),
}));
