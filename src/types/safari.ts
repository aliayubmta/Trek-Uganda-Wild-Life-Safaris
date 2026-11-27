export interface SafariPackage {
  id: string;
  slug: string;
  title: string;
  durationDays: number;
  destinationsSummary: string;
  shortDescription: string;
  overview: string;
  heroImage: string;
  priceUsd: string;
  priceUgx: number;
  isSamplePrice: boolean;
  pricingNote: string;
  accommodationOptions: string[];
  inclusions: string[];
  exclusions: string[];
  importantInfo: string[];
  experienceTags: string[];
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  days?: ItineraryDay[];
}

export interface Itinerary {
  id: string;
  packageId: string;
  title: string;
  notes: string | null;
}

export interface ItineraryDay {
  id: string;
  itineraryId: string;
  dayNumber: number;
  title: string;
  description: string;
  meals: string | null;
  accommodation: string | null;
  activities: string[];
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  region: string;
  shortDescription: string;
  description: string;
  heroImage: string;
  wildlifeHighlights: string[];
  activities: string[];
  bestTimeToVisit: string;
  latitude: string;
  longitude: string;
  isFeatured: boolean;
  sortOrder: number;
}

export interface Experience {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  image: string;
  highlights: string[];
  sortOrder: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  caption: string | null;
  location: string | null;
  isFeatured: boolean;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  seoTitle: string;
  metaDescription: string;
  authorName: string;
  readTimeMinutes: number;
  isPublished: boolean;
  publishedAt: string | null;
}

export interface Testimonial {
  id: string;
  guestName: string;
  guestOrigin: string;
  safariTaken: string;
  quote: string;
  rating: number;
  isPlaceholder: boolean;
  isPublished: boolean;
}

export type SiteSettingsMap = Record<string, string>;

export interface CustomerRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  notes: string | null;
  createdAt: string;
}

export interface BookingRecord {
  id: string;
  reference: string;
  packageId: string | null;
  packageTitleSnapshot: string;
  customerId: string;
  bookingType: 'enquiry' | 'payment';
  status: 'new_enquiry' | 'pending_payment' | 'confirmed' | 'completed' | 'cancelled';
  travelDate: string;
  adults: number;
  children: number;
  accommodationPreference: string;
  additionalServices: string[];
  specialRequests: string | null;
  additionalInfo: string | null;
  currency: 'USD' | 'UGX';
  estimatedTotal: string;
  internalNotes: string | null;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  bookingId: string;
  txRef: string;
  flwTransactionId: string | null;
  provider: string;
  amount: string;
  currency: string;
  status: 'pending' | 'successful' | 'failed' | 'refunded';
  paymentMethod: string | null;
  customerEmail: string;
  verifiedAt: string | null;
  createdAt: string;
}

export interface EnquiryRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  country: string | null;
  subject: string;
  message: string;
  preferredDate: string | null;
  travellers: number | null;
  status: 'new' | 'in_progress' | 'resolved';
  internalNotes: string | null;
  createdAt: string;
}

export interface AdminUserRecord {
  id: string;
  email: string;
  fullName: string | null;
  role: 'super_admin' | 'admin' | 'editor' | 'operations';
  isActive: boolean;
  createdAt: string;
}
