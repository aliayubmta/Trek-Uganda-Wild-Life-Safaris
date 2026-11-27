import { useCallback, useEffect, useState } from 'react';
import { Download, Search } from 'lucide-react';
import type { BookingRecord, CustomerRecord, EnquiryRecord, SafariPackage } from '../../types/safari';

interface EnrichedBooking {
  booking: BookingRecord;
  customer: CustomerRecord;
}

interface AdminBookingsModuleProps {
  getToken: () => Promise<string | null>;
  packages: SafariPackage[];
}

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'new_enquiry', label: 'New Enquiry' },
  { value: 'pending_payment', label: 'Pending Payment' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function AdminBookingsModule({ getToken, packages }: AdminBookingsModuleProps) {
  const [subTab, setSubTab] = useState<'bookings' | 'enquiries'>('bookings');
  const [rows, setRows] = useState<EnrichedBooking[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [packageFilter, setPackageFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const [selected, setSelected] = useState<EnrichedBooking | null>(null);
  const [editStatus, setEditStatus] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    const token = await getToken();
    if (!token) return;
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (statusFilter) params.set('status', statusFilter);
    if (packageFilter) params.set('packageId', packageFilter);
    if (dateFilter) params.set('date', dateFilter);

    const [bRes, eRes] = await Promise.all([
      fetch(`/api/admin/bookings?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      fetch('/api/admin/enquiries', {
        headers: { Authorization: `Bearer ${token}` },
      }),
    ]);

    if (bRes.ok) {
      const bJson = await bRes.json();
      setRows(bJson.bookings || []);
    }
    if (eRes.ok) {
      const eJson = await eRes.json();
      setEnquiries(eJson.enquiries || []);
    }
    setLoading(false);
  }, [getToken, search, statusFilter, packageFilter, dateFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSaveBooking = async () => {
    if (!selected) return;
    setSaving(true);
    const token = await getToken();
    if (!token) return;
    const res = await fetch(`/api/admin/bookings/${selected.booking.id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: editStatus,
        internalNotes: editNotes,
      }),
    });
    if (res.ok) {
      await loadData();
      setSelected(null);
    }
    setSaving(false);
  };

  const handleExportCsv = async () => {
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/bookings/export/csv', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'trek-uganda-bookings.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const updateEnquiryStatus = async (id: string, status: string) => {
    const token = await getToken();
    if (!token) return;
    await fetch(`/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    await loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex bg-white p-1 rounded-lg border border-[#102D22]/10">
          <button
            type="button"
            onClick={() => setSubTab('bookings')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md ${
              subTab === 'bookings' ? 'bg-[#102D22] text-[#F5F2E9]' : 'text-[#1B2921]/70'
            }`}
          >
            Safari Bookings ({rows.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('enquiries')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md ${
              subTab === 'enquiries' ? 'bg-[#102D22] text-[#F5F2E9]' : 'text-[#1B2921]/70'
            }`}
          >
            General Enquiries ({enquiries.length})
          </button>
        </div>

        {subTab === 'bookings' && (
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#102D22] text-[#F5F2E9] text-xs font-semibold hover:bg-[#183D2E]"
          >
            <Download className="w-3.5 h-3.5 text-[#D6A84E]" />
            Export CSV
          </button>
        )}
      </div>

      {subTab === 'bookings' ? (
        <>
          <div className="bg-white p-4 rounded-xl border border-[#102D22]/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#183D2E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ref, guest, email..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg"
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <select
              value={packageFilter}
              onChange={(e) => setPackageFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg"
            >
              <option value="">All Packages</option>
              {packages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg"
            />
          </div>

          <div className="bg-white rounded-xl border border-[#102D22]/10 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#102D22]/10 text-[#183D2E] bg-[#F5F2E9]/50">
                  <th className="py-3 px-4 font-semibold">Reference</th>
                  <th className="py-3 px-4 font-semibold">Guest</th>
                  <th className="py-3 px-4 font-semibold">Safari Package</th>
                  <th className="py-3 px-4 font-semibold">Travel Date</th>
                  <th className="py-3 px-4 font-semibold text-right">Estimate</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#102D22]/10">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[#1B2921]/60">
                      Loading bookings...
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[#1B2921]/60">
                      No safari bookings match your current filter.
                    </td>
                  </tr>
                ) : (
                  rows.map(({ booking, customer }) => (
                    <tr key={booking.id} className="hover:bg-[#F5F2E9]/40">
                      <td className="py-3 px-4 font-mono-tabular font-semibold text-[#102D22]">
                        {booking.reference}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#102D22]">{customer.fullName}</div>
                        <div className="text-[#1B2921]/65">{customer.email}</div>
                      </td>
                      <td className="py-3 px-4">{booking.packageTitleSnapshot}</td>
                      <td className="py-3 px-4 font-mono-tabular">{booking.travelDate}</td>
                      <td className="py-3 px-4 text-right font-mono-tabular font-semibold">
                        {booking.currency} {Number(booking.estimatedTotal).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 capitalize font-medium text-[#183D2E]">
                        {booking.status.replaceAll('_', ' ')}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelected({ booking, customer });
                            setEditStatus(booking.status);
                            setEditNotes(booking.internalNotes || '');
                          }}
                          className="px-3 py-1 rounded border border-[#102D22]/20 font-semibold text-[#102D22] hover:bg-[#102D22] hover:text-[#F5F2E9]"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="bg-white rounded-xl border border-[#102D22]/10 divide-y divide-[#102D22]/10">
          {enquiries.length === 0 ? (
            <p className="p-8 text-center text-xs text-[#1B2921]/60">No contact enquiries recorded yet.</p>
          ) : (
            enquiries.map((enq) => (
              <div key={enq.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-[#183D2E] font-medium">
                    {enq.fullName} · {enq.email} · {enq.phone}
                  </p>
                  <h4 className="font-display text-base font-semibold text-[#102D22]">
                    {enq.subject}
                  </h4>
                  <p className="text-xs text-[#1B2921]/80">{enq.message}</p>
                </div>
                <select
                  value={enq.status}
                  onChange={(e) => updateEnquiryStatus(enq.id, e.target.value)}
                  className="px-3 py-1.5 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg shrink-0"
                >
                  <option value="new">New</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono-tabular text-xs font-semibold text-[#183D2E]">
                  {selected.booking.reference}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#102D22]">
                  {selected.booking.packageTitleSnapshot}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-xs font-semibold text-[#1B2921]/70 hover:text-[#102D22]"
              >
                Close
              </button>
            </div>

            <div className="bg-[#F5F2E9] rounded-lg p-4 text-xs space-y-1.5">
              <p><strong>Guest:</strong> {selected.customer.fullName} ({selected.customer.country})</p>
              <p><strong>Email / Phone:</strong> {selected.customer.email} · {selected.customer.phone}</p>
              <p><strong>Date &amp; Travellers:</strong> {selected.booking.travelDate} · {selected.booking.adults} Adults, {selected.booking.children} Children</p>
              <p><strong>Accommodation:</strong> {selected.booking.accommodationPreference}</p>
              {selected.booking.additionalServices.length > 0 && (
                <p><strong>Add-ons:</strong> {selected.booking.additionalServices.join(', ')}</p>
              )}
              {selected.booking.specialRequests && (
                <p><strong>Special Requests:</strong> {selected.booking.specialRequests}</p>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#102D22] mb-1">
                  Booking Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg"
                >
                  {STATUS_OPTIONS.filter((o) => o.value).map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#102D22] mb-1">
                  Internal Staff Notes
                </label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 text-xs font-semibold rounded border border-[#102D22]/20"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveBooking}
                className="px-5 py-2 text-xs font-semibold rounded bg-[#102D22] text-[#F5F2E9]"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
