import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { SafariPackage } from '../../types/safari';

interface DayDraft {
  dayNumber: number;
  title: string;
  description: string;
  meals: string;
  accommodation: string;
}

interface AdminPackagesModuleProps {
  getToken: () => Promise<string | null>;
  onCatalogUpdated: () => Promise<void>;
}

const DEFAULT_HERO = '/src/assets/images/gorilla_bwindi_mist_1795797250481.jpg';

export function AdminPackagesModule({ getToken, onCatalogUpdated }: AdminPackagesModuleProps) {
  const [packages, setPackages] = useState<SafariPackage[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [durationDays, setDurationDays] = useState(3);
  const [destinationsSummary, setDestinationsSummary] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [overview, setOverview] = useState('');
  const [heroImage, setHeroImage] = useState(DEFAULT_HERO);
  const [priceUsd, setPriceUsd] = useState(1450);
  const [priceUgx, setPriceUgx] = useState(5365000);
  const [inclusionsText, setInclusionsText] = useState('');
  const [exclusionsText, setExclusionsText] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [days, setDays] = useState<DayDraft[]>([
    { dayNumber: 1, title: 'Arrival & Safari Transfer', description: '', meals: 'Lunch & Dinner', accommodation: '' },
  ]);
  const [saving, setSaving] = useState(false);

  const loadPackages = useCallback(async () => {
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/packages', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const json = await res.json();
      setPackages(json.packages || []);
    }
  }, [getToken]);

  useEffect(() => {
    void loadPackages();
  }, [loadPackages]);

  const startNew = () => {
    setEditingId(null);
    setTitle('');
    setDurationDays(3);
    setDestinationsSummary('');
    setShortDescription('');
    setOverview('');
    setHeroImage(DEFAULT_HERO);
    setPriceUsd(1450);
    setPriceUgx(5365000);
    setInclusionsText('Private 4x4 safari vehicle\nAccommodation & meals\nPark entry fees');
    setExclusionsText('International flights\nPersonal expenses');
    setIsPublished(true);
    setDays([{ dayNumber: 1, title: 'Day 1 Transfer', description: 'Begin your safari expedition.', meals: 'Lunch & Dinner', accommodation: 'Safari Lodge' }]);
    setShowForm(true);
  };

  const startEdit = (pkg: SafariPackage) => {
    setEditingId(pkg.id);
    setTitle(pkg.title);
    setDurationDays(pkg.durationDays);
    setDestinationsSummary(pkg.destinationsSummary);
    setShortDescription(pkg.shortDescription);
    setOverview(pkg.overview);
    setHeroImage(pkg.heroImage);
    setPriceUsd(Number(pkg.priceUsd));
    setPriceUgx(pkg.priceUgx);
    setInclusionsText((pkg.inclusions || []).join('\n'));
    setExclusionsText((pkg.exclusions || []).join('\n'));
    setIsPublished(pkg.isPublished);
    setDays(
      (pkg.days || []).length > 0
        ? (pkg.days || []).map((d) => ({
            dayNumber: d.dayNumber,
            title: d.title,
            description: d.description,
            meals: d.meals || '',
            accommodation: d.accommodation || '',
          }))
        : [{ dayNumber: 1, title: 'Day 1', description: 'Safari arrival.', meals: '', accommodation: '' }]
    );
    setShowForm(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const token = await getToken();
    if (!token) return;

    const payload = {
      title,
      durationDays: Number(durationDays),
      destinationsSummary,
      shortDescription,
      overview,
      heroImage,
      priceUsd: Number(priceUsd),
      priceUgx: Number(priceUgx),
      isSamplePrice: true,
      accommodationOptions: ['Luxury Lodge', 'Boutique Mid-Range'],
      inclusions: inclusionsText.split('\n').map((s) => s.trim()).filter(Boolean),
      exclusions: exclusionsText.split('\n').map((s) => s.trim()).filter(Boolean),
      importantInfo: ['Confirm permit availability before final booking.'],
      experienceTags: ['Wildlife Safaris'],
      isFeatured: true,
      isPublished,
      days: days.map((d, idx) => ({
        dayNumber: idx + 1,
        title: d.title,
        description: d.description,
        meals: d.meals,
        accommodation: d.accommodation,
        activities: [],
      })),
    };

    const url = editingId ? `/api/admin/packages/${editingId}` : '/api/admin/packages';
    const method = editingId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setShowForm(false);
      await loadPackages();
      await onCatalogUpdated();
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    const token = await getToken();
    if (!token) return;
    await fetch(`/api/admin/packages/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await loadPackages();
    await onCatalogUpdated();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-semibold text-[#102D22]">
          Safari Packages &amp; Itineraries
        </h2>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#102D22] text-[#F5F2E9] text-xs font-semibold"
        >
          <Plus className="w-4 h-4 text-[#D6A84E]" />
          New Safari Package
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="bg-white rounded-xl p-6 border border-[#102D22]/15 space-y-5">
          <div className="flex justify-between items-center">
            <h3 className="font-display text-lg font-semibold text-[#102D22]">
              {editingId ? 'Edit Safari Package' : 'Create Safari Package'}
            </h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-xs text-[#1B2921]/70">
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#102D22] mb-1">Package Title *</label>
              <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#102D22] mb-1">Duration (Days) *</label>
              <input type="number" min={1} max={60} required value={durationDays} onChange={(e) => setDurationDays(Number(e.target.value))} className="w-full px-3 py-2 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#102D22] mb-1">Destinations Summary *</label>
              <input required value={destinationsSummary} onChange={(e) => setDestinationsSummary(e.target.value)} className="w-full px-3 py-2 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#102D22] mb-1">Hero Photograph URL *</label>
              <input required value={heroImage} onChange={(e) => setHeroImage(e.target.value)} className="w-full px-3 py-2 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#102D22] mb-1">Indicative Price (USD)</label>
              <input type="number" min={0} value={priceUsd} onChange={(e) => setPriceUsd(Number(e.target.value))} className="w-full px-3 py-2 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#102D22] mb-1">Indicative Price (UGX)</label>
              <input type="number" min={0} value={priceUgx} onChange={(e) => setPriceUgx(Number(e.target.value))} className="w-full px-3 py-2 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#102D22] mb-1">Short Description *</label>
            <input required value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} className="w-full px-3 py-2 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#102D22] mb-1">Full Overview *</label>
            <textarea required rows={3} value={overview} onChange={(e) => setOverview(e.target.value)} className="w-full px-3 py-2 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#102D22] mb-1">Inclusions (one per line)</label>
              <textarea rows={4} value={inclusionsText} onChange={(e) => setInclusionsText(e.target.value)} className="w-full px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#102D22] mb-1">Exclusions (one per line)</label>
              <textarea rows={4} value={exclusionsText} onChange={(e) => setExclusionsText(e.target.value)} className="w-full px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
            </div>
          </div>

          {/* Day-by-Day Builder */}
          <div className="space-y-3 pt-4 border-t border-[#102D22]/10">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#183D2E]">
                Day-by-Day Itinerary Builder
              </h4>
              <button
                type="button"
                onClick={() =>
                  setDays((prev) => [
                    ...prev,
                    { dayNumber: prev.length + 1, title: `Day ${prev.length + 1}`, description: '', meals: '', accommodation: '' },
                  ])
                }
                className="text-xs font-semibold text-[#102D22] hover:underline"
              >
                + Add Day
              </button>
            </div>
            {days.map((d, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-[#F5F2E9] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-xs font-semibold text-[#183D2E]">
                    Day {idx + 1}
                  </span>
                  {days.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setDays((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-xs text-red-700"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  placeholder="Day Title"
                  required
                  value={d.title}
                  onChange={(e) =>
                    setDays((prev) => prev.map((row, i) => (i === idx ? { ...row, title: e.target.value } : row)))
                  }
                  className="w-full px-3 py-1.5 text-xs bg-white border border-[#102D22]/15 rounded"
                />
                <textarea
                  placeholder="Day Description"
                  required
                  rows={2}
                  value={d.description}
                  onChange={(e) =>
                    setDays((prev) => prev.map((row, i) => (i === idx ? { ...row, description: e.target.value } : row)))
                  }
                  className="w-full px-3 py-1.5 text-xs bg-white border border-[#102D22]/15 rounded"
                />
              </div>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#102D22]">
            <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
            Published on Public Website
          </label>

          <div className="flex justify-end gap-3">
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded bg-[#102D22] text-[#F5F2E9] text-xs font-semibold">
              {saving ? 'Saving Package...' : 'Save Safari Package'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-[#102D22]/10 divide-y divide-[#102D22]/10">
        {packages.map((pkg) => (
          <div key={pkg.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs text-[#183D2E] font-medium">
                {pkg.durationDays} Days · {pkg.isPublished ? 'Published' : 'Draft'} ·{' '}
                <span className="font-mono-tabular">
                  ${Number(pkg.priceUsd).toLocaleString()} USD
                </span>
              </div>
              <h3 className="font-display text-lg font-semibold text-[#102D22]">{pkg.title}</h3>
              <p className="text-xs text-[#1B2921]/70">{pkg.destinationsSummary}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => startEdit(pkg)}
                className="px-3 py-1.5 rounded border border-[#102D22]/20 text-xs font-semibold text-[#102D22]"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(pkg.id)}
                aria-label={`Delete ${pkg.title}`}
                className="p-1.5 rounded border border-red-200 text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
