import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type {
  AdminUserRecord,
  BookingRecord,
  CustomerRecord,
  PaymentRecord,
} from '../../types/safari';

interface Props {
  getToken: () => Promise<string | null>;
  onCatalogUpdated?: () => Promise<void>;
}

export function AdminCustomersModule({ getToken }: Props) {
  const [customers, setCustomers] = useState<Array<CustomerRecord & { bookings: BookingRecord[] }>>([]);

  useEffect(() => {
    void (async () => {
      const token = await getToken();
      if (!token) return;
      const res = await fetch('/api/admin/customers', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setCustomers((await res.json()).customers || []);
    })();
  }, [getToken]);

  return (
    <div className="bg-white rounded-xl border border-[#102D22]/10 overflow-x-auto">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="border-b border-[#102D22]/10 text-[#183D2E] bg-[#F5F2E9]/50">
            <th className="py-3 px-4 font-semibold">Guest Name</th>
            <th className="py-3 px-4 font-semibold">Email</th>
            <th className="py-3 px-4 font-semibold">Phone</th>
            <th className="py-3 px-4 font-semibold">Country</th>
            <th className="py-3 px-4 font-semibold text-right">Bookings</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#102D22]/10">
          {customers.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-8 text-center text-[#1B2921]/60">
                No customer records yet.
              </td>
            </tr>
          ) : (
            customers.map((c) => (
              <tr key={c.id}>
                <td className="py-3 px-4 font-medium text-[#102D22]">{c.fullName}</td>
                <td className="py-3 px-4">{c.email}</td>
                <td className="py-3 px-4 font-mono-tabular">{c.phone}</td>
                <td className="py-3 px-4">{c.country}</td>
                <td className="py-3 px-4 text-right font-mono-tabular font-semibold">
                  {c.bookings?.length || 0}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function AdminPaymentsModule({ getToken }: Props) {
  const [rows, setRows] = useState<Array<{ payment: PaymentRecord; booking: BookingRecord; customer: CustomerRecord }>>([]);

  const load = useCallback(async () => {
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/payments', { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setRows((await res.json()).payments || []);
  }, [getToken]);

  useEffect(() => {
    void load();
  }, [load]);

  const updateStatus = async (id: string, status: string) => {
    const token = await getToken();
    if (!token) return;
    await fetch(`/api/admin/payments/${id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await load();
  };

  return (
    <div className="bg-white rounded-xl border border-[#102D22]/10 overflow-x-auto">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="border-b border-[#102D22]/10 text-[#183D2E] bg-[#F5F2E9]/50">
            <th className="py-3 px-4 font-semibold">Payment Ref</th>
            <th className="py-3 px-4 font-semibold">Booking</th>
            <th className="py-3 px-4 font-semibold">Guest</th>
            <th className="py-3 px-4 font-semibold">Provider / Method</th>
            <th className="py-3 px-4 font-semibold text-right">Amount</th>
            <th className="py-3 px-4 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#102D22]/10">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={6} className="py-8 text-center text-[#1B2921]/60">
                No payment transactions recorded yet.
              </td>
            </tr>
          ) : (
            rows.map(({ payment, booking, customer }) => (
              <tr key={payment.id}>
                <td className="py-3 px-4 font-mono-tabular font-semibold text-[#102D22]">{payment.txRef}</td>
                <td className="py-3 px-4 font-mono-tabular">{booking.reference}</td>
                <td className="py-3 px-4">{customer.fullName}</td>
                <td className="py-3 px-4">{payment.paymentMethod || payment.provider}</td>
                <td className="py-3 px-4 text-right font-mono-tabular font-semibold">
                  {payment.currency} {Number(payment.amount).toLocaleString()}
                </td>
                <td className="py-3 px-4">
                  <select
                    value={payment.status}
                    onChange={(e) => updateStatus(payment.id, e.target.value)}
                    className="px-2 py-1 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded"
                  >
                    <option value="pending">Pending</option>
                    <option value="successful">Successful</option>
                    <option value="failed">Failed</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

const SETTING_FIELDS = [
  { key: 'company_name', label: 'Company Name' },
  { key: 'logo_url', label: 'Official Logo URL (replaces default emblem when provided)' },
  { key: 'hero_headline', label: 'Homepage Hero Headline' },
  { key: 'hero_subheadline', label: 'Homepage Hero Supporting Text' },
  { key: 'hero_image', label: 'Homepage Hero Image URL' },
  { key: 'intro_headline', label: 'Introduction Section Headline' },
  { key: 'intro_body', label: 'Introduction Description' },
  { key: 'contact_phone', label: 'Contact Telephone' },
  { key: 'whatsapp_number', label: 'WhatsApp Number (digits only, e.g. 256779026325)' },
  { key: 'contact_email', label: 'Official Email Address' },
  { key: 'physical_address', label: 'Physical Office Address' },
  { key: 'social_instagram', label: 'Instagram URL' },
  { key: 'social_facebook', label: 'Facebook URL' },
  { key: 'social_youtube', label: 'YouTube URL' },
  { key: 'footer_about', label: 'Footer Summary Text' },
];

export function AdminSiteSettingsModule({ getToken, onCatalogUpdated }: Props) {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    void (async () => {
      const token = await getToken();
      if (!token) return;
      const res = await fetch('/api/admin/site-settings', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setSettings((await res.json()).settings || {});
    })();
  }, [getToken]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaved(false);
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/site-settings', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setSaved(true);
      if (onCatalogUpdated) await onCatalogUpdated();
    }
  };

  return (
    <form onSubmit={handleSave} className="bg-white rounded-xl p-6 border border-[#102D22]/10 space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-xl font-semibold text-[#102D22]">Website Content &amp; Branding</h3>
        {saved && <span className="text-xs font-semibold text-[#183D2E]">Changes saved live</span>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SETTING_FIELDS.map((f) => (
          <div key={f.key} className={f.key.includes('body') || f.key.includes('subheadline') ? 'md:col-span-2' : ''}>
            <label className="block text-xs font-semibold text-[#102D22] mb-1">{f.label}</label>
            {f.key.includes('body') || f.key.includes('subheadline') || f.key === 'footer_about' ? (
              <textarea
                rows={3}
                value={settings[f.key] || ''}
                onChange={(e) => setSettings((prev) => ({ ...prev, [f.key]: e.target.value }))}
                className="w-full px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg"
              />
            ) : (
              <input
                value={settings[f.key] || ''}
                onChange={(e) => setSettings((prev) => ({ ...prev, [f.key]: e.target.value }))}
                className="w-full px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg"
              />
            )}
          </div>
        ))}
      </div>

      <button type="submit" className="px-5 py-2.5 rounded bg-[#102D22] text-[#F5F2E9] text-xs font-semibold">
        Save Website Content
      </button>
    </form>
  );
}

export function AdminSettingsRbacModule({ getToken }: Props) {
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'super_admin' | 'admin' | 'editor' | 'operations'>('editor');

  const load = useCallback(async () => {
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/administrators', { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setAdmins((await res.json()).administrators || []);
  }, [getToken]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/administrators', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, fullName, role }),
    });
    if (res.ok) {
      setEmail('');
      setFullName('');
      await load();
    }
  };

  const handleRoleChange = async (id: string, nextRole: string) => {
    const token = await getToken();
    if (!token) return;
    await fetch(`/api/admin/administrators/${id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: nextRole }),
    });
    await load();
  };

  const handleRemove = async (id: string) => {
    const token = await getToken();
    if (!token) return;
    await fetch(`/api/admin/administrators/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    await load();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="bg-white rounded-xl p-6 border border-[#102D22]/10 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#102D22]">Authorise Administrator Account</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input type="email" required placeholder="Google Account Email" value={email} onChange={(e) => setEmail(e.target.value)} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
          <input placeholder="Staff Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
          <select value={role} onChange={(e) => setRole(e.target.value as typeof role)} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg">
            <option value="super_admin">Super Admin (Full Control)</option>
            <option value="admin">Admin</option>
            <option value="operations">Operations (Bookings &amp; Payments)</option>
            <option value="editor">Editor (Content &amp; Packages)</option>
          </select>
        </div>
        <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#102D22] text-[#F5F2E9] text-xs font-semibold">
          <Plus className="w-3.5 h-3.5 text-[#D6A84E]" />
          Grant Access
        </button>
      </form>

      <div className="bg-white rounded-xl border border-[#102D22]/10 divide-y divide-[#102D22]/10">
        {admins.map((a) => (
          <div key={a.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-sm text-[#102D22]">{a.email}</p>
              <p className="text-xs text-[#1B2921]/65">{a.fullName || 'Authorized Staff'}</p>
            </div>
            <div className="flex items-center gap-3">
              <select value={a.role} onChange={(e) => handleRoleChange(a.id, e.target.value)} className="px-2.5 py-1 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded">
                <option value="super_admin">super_admin</option>
                <option value="admin">admin</option>
                <option value="operations">operations</option>
                <option value="editor">editor</option>
              </select>
              <button type="button" onClick={() => handleRemove(a.id)} className="p-1.5 text-red-700 hover:bg-red-50 rounded">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
