import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CalendarCheck,
  Compass,
  CreditCard,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  MessageSquareQuote,
  Settings,
  Shield,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCatalog } from '../../context/CatalogContext';
import { BrandLogo } from '../../components/BrandLogo';
import { AdminBookingsModule } from './AdminBookingsModule';
import { AdminPackagesModule } from './AdminPackagesModule';
import {
  AdminBlogModule,
  AdminDestinationsModule,
  AdminGalleryModule,
  AdminTestimonialsModule,
} from './AdminContentModules';
import {
  AdminCustomersModule,
  AdminPaymentsModule,
  AdminSettingsRbacModule,
  AdminSiteSettingsModule,
} from './AdminOperationsModules';
import type { BookingRecord, EnquiryRecord } from '../../types/safari';

type ModuleKey =
  | 'overview'
  | 'bookings'
  | 'packages'
  | 'destinations'
  | 'gallery'
  | 'blog'
  | 'testimonials'
  | 'customers'
  | 'payments'
  | 'notifications'
  | 'content'
  | 'settings';

interface OverviewPayload {
  metrics: {
    totalBookings: number;
    newEnquiries: number;
    confirmedBookings: number;
    pendingPayments: number;
    completedPayments: number;
    revenueUsd: number;
    revenueUgx: number;
  };
  recentBookings: BookingRecord[];
  recentEnquiries: EnquiryRecord[];
}

interface NotificationLog {
  id: string;
  recipientEmail: string;
  subject: string;
  channel: string;
  status: string;
  relatedBookingRef: string | null;
  createdAt: string;
}

const MODULES: Array<{ key: ModuleKey; label: string; icon: typeof LayoutDashboard }> = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'bookings', label: 'Bookings & Enquiries', icon: CalendarCheck },
  { key: 'packages', label: 'Safari Packages', icon: Compass },
  { key: 'destinations', label: 'Destinations', icon: MapPin },
  { key: 'gallery', label: 'Gallery Media', icon: ImageIcon },
  { key: 'blog', label: 'Blog & Guides', icon: BookOpen },
  { key: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { key: 'customers', label: 'Customers', icon: Users },
  { key: 'payments', label: 'Payments', icon: CreditCard },
  { key: 'notifications', label: 'Email Logs', icon: Mail },
  { key: 'content', label: 'Website Content', icon: FileText },
  { key: 'settings', label: 'Admin & Roles', icon: Settings },
];

export function AdminDashboardPage() {
  const {
    user,
    loading: authLoading,
    adminSession,
    authError,
    signInWithGoogle,
    logout,
    claimBootstrapAdmin,
    getFreshToken,
  } = useAuth();
  const { packages, settings, refresh: refreshCatalog } = useCatalog();

  const [activeModule, setActiveModule] = useState<ModuleKey>('overview');
  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);

  const loadOverview = useCallback(async () => {
    const token = await getFreshToken();
    if (!token || !adminSession?.isAdmin) return;
    const [ovRes, notRes] = await Promise.all([
      fetch('/api/admin/overview', { headers: { Authorization: `Bearer ${token}` } }),
      fetch('/api/admin/notifications', { headers: { Authorization: `Bearer ${token}` } }),
    ]);
    if (ovRes.ok) setOverview(await ovRes.json());
    if (notRes.ok) setNotifications((await notRes.json()).notifications || []);
  }, [getFreshToken, adminSession?.isAdmin]);

  useEffect(() => {
    if (adminSession?.isAdmin) {
      void loadOverview();
    }
  }, [adminSession?.isAdmin, loadOverview, activeModule]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F5F2E9] flex items-center justify-center p-6">
        <p className="text-sm text-[#102D22]">Verifying administrator session...</p>
      </div>
    );
  }

  // Unauthenticated view
  if (!user) {
    return (
      <div className="min-h-screen bg-[#102D22] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl p-8 space-y-6 shadow-xl">
          <div className="space-y-4">
            <BrandLogo logoUrl={settings.logo_url} />
            <h1 className="font-display text-3xl font-semibold text-[#102D22]">
              Administrator Portal
            </h1>
            <p className="text-sm text-[#1B2921]/75">
              Sign in with your authorised Google account to manage bookings, safari itineraries, payments, and website content.
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full py-3 px-5 rounded-lg bg-[#102D22] text-[#F5F2E9] text-sm font-semibold hover:bg-[#183D2E] transition-colors"
          >
            Sign in with Google
          </button>

          <div className="pt-4 border-t border-[#102D22]/10 text-center">
            <Link to="/" className="text-xs font-medium text-[#183D2E] hover:underline">
              ← Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated, first-run bootstrap claim
  if (adminSession?.canBootstrap) {
    return (
      <div className="min-h-screen bg-[#102D22] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl p-8 space-y-5 shadow-xl">
          <Shield className="w-10 h-10 text-[#D6A84E]" />
          <h1 className="font-display text-2xl font-semibold text-[#102D22]">
            Claim Initial Super Admin Workspace
          </h1>
          <p className="text-sm text-[#1B2921]/80 leading-relaxed">
            Signed in as <strong>{user.email}</strong>. No administrators are registered yet. Activate this Google account as the primary Super Admin; once claimed, future staff must be invited inside Module 10.
          </p>
          {authError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {authError}
            </div>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => void claimBootstrapAdmin()}
              className="flex-1 py-3 px-4 rounded-lg bg-[#102D22] text-[#F5F2E9] text-sm font-semibold hover:bg-[#183D2E]"
            >
              Activate Super Admin
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="px-4 py-3 rounded-lg border border-[#102D22]/20 text-xs font-semibold"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Signed in, not authorized
  if (!adminSession?.isAdmin) {
    return (
      <div className="min-h-screen bg-[#F5F2E9] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl p-8 border border-[#102D22]/15 space-y-4 text-center">
          <h1 className="font-display text-2xl font-semibold text-[#102D22]">
            Access Restricted
          </h1>
          <p className="text-sm text-[#1B2921]/80">
            Your account (<strong>{user.email}</strong>) does not have administrator permissions for Trek Uganda Wildlife Safaris.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void logout()}
              className="px-4 py-2 rounded bg-[#102D22] text-[#F5F2E9] text-xs font-semibold"
            >
              Sign Out
            </button>
            <Link
              to="/"
              className="px-4 py-2 rounded border border-[#102D22]/20 text-xs font-semibold text-[#102D22]"
            >
              Public Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F2E9] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-[260px] bg-[#102D22] text-[#F5F2E9] shrink-0 flex flex-col justify-between">
        <div>
          <div className="px-5 py-5 border-b border-white/10 space-y-3">
            <BrandLogo logoUrl={settings.logo_url} light size="sm" />
            <div>
              <p className="text-[11px] uppercase tracking-widest text-[#D6A84E] font-semibold">
                Staff Workspace
              </p>
              <p className="text-xs text-[#F5F2E9]/70 truncate mt-0.5">
                {adminSession.admin?.email} · {adminSession.admin?.role}
              </p>
            </div>
          </div>

          <nav className="p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
            {MODULES.map((m) => {
              const Icon = m.icon;
              const active = activeModule === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setActiveModule(m.key)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-medium text-left transition-colors ${
                    active
                      ? 'bg-[#D6A84E] text-[#102D22] font-semibold'
                      : 'text-[#F5F2E9]/80 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{m.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            to="/"
            className="block w-full text-center py-2 px-3 rounded border border-white/20 text-xs font-medium text-[#F5F2E9] hover:bg-white/10"
          >
            View Public Website
          </Link>
          <button
            type="button"
            onClick={() => void logout()}
            className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded text-xs font-medium text-[#F5F2E9]/80 hover:text-[#D6A84E]"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-8 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#102D22]/10">
          <div>
            <p className="text-xs text-[#183D2E] font-medium">
              Admin / {MODULES.find((m) => m.key === activeModule)?.label}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#102D22]">
              {MODULES.find((m) => m.key === activeModule)?.label}
            </h2>
          </div>
        </header>

        {activeModule === 'overview' && overview && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
              {[
                { label: 'Total Bookings', value: overview.metrics.totalBookings },
                { label: 'New Enquiries', value: overview.metrics.newEnquiries },
                { label: 'Confirmed', value: overview.metrics.confirmedBookings },
                { label: 'Pending Payments', value: overview.metrics.pendingPayments },
                { label: 'Paid Transactions', value: overview.metrics.completedPayments },
                {
                  label: 'Recorded Revenue (USD)',
                  value: `$${overview.metrics.revenueUsd.toLocaleString()}`,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white rounded-xl p-4 border border-[#102D22]/10"
                >
                  <p className="text-[11px] font-medium text-[#183D2E]">{stat.label}</p>
                  <p className="font-mono-tabular text-2xl font-semibold text-[#102D22] mt-1">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {overview.metrics.revenueUgx > 0 && (
              <div className="bg-white rounded-xl p-4 border border-[#102D22]/10 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#183D2E]">
                  Recorded Revenue (UGX)
                </span>
                <span className="font-mono-tabular text-lg font-semibold text-[#102D22]">
                  UGX {overview.metrics.revenueUgx.toLocaleString()}
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl p-5 border border-[#102D22]/10">
                <h3 className="font-display text-lg font-semibold text-[#102D22] mb-4">
                  Recent Safari Bookings
                </h3>
                {overview.recentBookings.length === 0 ? (
                  <p className="text-xs text-[#1B2921]/60 py-4">No bookings submitted yet.</p>
                ) : (
                  <div className="divide-y divide-[#102D22]/10 text-xs">
                    {overview.recentBookings.map((b) => (
                      <div key={b.id} className="py-3 flex justify-between gap-2">
                        <div>
                          <span className="font-mono-tabular font-semibold text-[#102D22]">
                            {b.reference}
                          </span>
                          <p className="text-[#1B2921]/80">{b.packageTitleSnapshot}</p>
                        </div>
                        <div className="text-right">
                          <span className="capitalize font-medium text-[#183D2E]">
                            {b.status.replaceAll('_', ' ')}
                          </span>
                          <p className="font-mono-tabular text-[#1B2921]/70">
                            {b.currency} {Number(b.estimatedTotal).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-xl p-5 border border-[#102D22]/10">
                <h3 className="font-display text-lg font-semibold text-[#102D22] mb-4">
                  Recent Contact Enquiries
                </h3>
                {overview.recentEnquiries.length === 0 ? (
                  <p className="text-xs text-[#1B2921]/60 py-4">No enquiries received yet.</p>
                ) : (
                  <div className="divide-y divide-[#102D22]/10 text-xs">
                    {overview.recentEnquiries.map((e) => (
                      <div key={e.id} className="py-3 flex justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[#102D22]">{e.subject}</p>
                          <p className="text-[#1B2921]/70">{e.fullName} · {e.email}</p>
                        </div>
                        <span className="capitalize font-medium text-[#183D2E]">{e.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeModule === 'bookings' && (
          <AdminBookingsModule getToken={getFreshToken} packages={packages} />
        )}
        {activeModule === 'packages' && (
          <AdminPackagesModule getToken={getFreshToken} onCatalogUpdated={refreshCatalog} />
        )}
        {activeModule === 'destinations' && (
          <AdminDestinationsModule getToken={getFreshToken} onCatalogUpdated={refreshCatalog} />
        )}
        {activeModule === 'gallery' && (
          <AdminGalleryModule getToken={getFreshToken} onCatalogUpdated={refreshCatalog} />
        )}
        {activeModule === 'blog' && (
          <AdminBlogModule getToken={getFreshToken} onCatalogUpdated={refreshCatalog} />
        )}
        {activeModule === 'testimonials' && (
          <AdminTestimonialsModule getToken={getFreshToken} onCatalogUpdated={refreshCatalog} />
        )}
        {activeModule === 'customers' && <AdminCustomersModule getToken={getFreshToken} />}
        {activeModule === 'payments' && <AdminPaymentsModule getToken={getFreshToken} />}
        {activeModule === 'notifications' && (
          <div className="bg-white rounded-xl border border-[#102D22]/10 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#102D22]/10 text-[#183D2E] bg-[#F5F2E9]/50">
                  <th className="py-3 px-4 font-semibold">Recipient</th>
                  <th className="py-3 px-4 font-semibold">Subject</th>
                  <th className="py-3 px-4 font-semibold">Channel</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Booking Ref</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#102D22]/10">
                {notifications.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#1B2921]/60">
                      No transactional notifications logged yet.
                    </td>
                  </tr>
                ) : (
                  notifications.map((n) => (
                    <tr key={n.id}>
                      <td className="py-3 px-4">{n.recipientEmail}</td>
                      <td className="py-3 px-4 font-medium text-[#102D22]">{n.subject}</td>
                      <td className="py-3 px-4">{n.channel}</td>
                      <td className="py-3 px-4 capitalize">{n.status}</td>
                      <td className="py-3 px-4 font-mono-tabular">{n.relatedBookingRef || '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
        {activeModule === 'content' && (
          <AdminSiteSettingsModule getToken={getFreshToken} onCatalogUpdated={refreshCatalog} />
        )}
        {activeModule === 'settings' && <AdminSettingsRbacModule getToken={getFreshToken} />}
      </main>
    </div>
  );
}
