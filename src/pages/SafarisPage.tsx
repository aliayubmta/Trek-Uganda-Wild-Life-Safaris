import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { PackageCard } from '../components/PackageCard';

export function SafarisPage() {
  const { packages, destinations, experiences, loading } = useCatalog();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('destination') || '');
  const [experienceFilter, setExperienceFilter] = useState(searchParams.get('experience') || '');
  const [durationFilter, setDurationFilter] = useState<'all' | 'short' | 'medium' | 'extended'>('all');

  const filtered = useMemo(() => {
    return packages.filter((pkg) => {
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${pkg.title} ${pkg.destinationsSummary} ${pkg.shortDescription} ${pkg.overview}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (experienceFilter) {
        const expLower = experienceFilter.toLowerCase();
        const matchesExp = pkg.experienceTags.some((t) => t.toLowerCase().includes(expLower));
        if (!matchesExp && !pkg.title.toLowerCase().includes(expLower)) return false;
      }
      if (durationFilter === 'short' && pkg.durationDays > 4) return false;
      if (durationFilter === 'medium' && (pkg.durationDays < 5 || pkg.durationDays > 7)) return false;
      if (durationFilter === 'extended' && pkg.durationDays < 8) return false;
      return true;
    });
  }, [packages, query, experienceFilter, durationFilter]);

  return (
    <div className="pt-24 pb-20 bg-[#F5F2E9] min-h-screen">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#183D2E] mb-2">
            Safari Packages
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#102D22] text-balance">
            Curated Uganda Safari Itineraries
          </h1>
          <p className="mt-4 text-base text-[#1B2921]/80 leading-relaxed">
            Explore sample safari routes across Bwindi, Murchison Falls, Kibale, Queen Elizabeth, Lake Mburo, and Kidepo Valley. Every route can be customized to your dates and lodge preferences.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-xl border border-[#102D22]/10 p-5 mb-10 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="md:col-span-2">
            <label htmlFor="pkg-search" className="block text-xs font-semibold text-[#102D22] mb-1.5">
              Search Park or Keyword
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#183D2E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="pkg-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. Bwindi, Murchison, Gorilla, Kibale..."
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pkg-exp" className="block text-xs font-semibold text-[#102D22] mb-1.5">
              Experience
            </label>
            <select
              id="pkg-exp"
              value={experienceFilter}
              onChange={(e) => setExperienceFilter(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
            >
              <option value="">All Experiences</option>
              {experiences.map((e) => (
                <option key={e.id} value={e.title}>
                  {e.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pkg-dur" className="block text-xs font-semibold text-[#102D22] mb-1.5">
              Duration
            </label>
            <select
              id="pkg-dur"
              value={durationFilter}
              onChange={(e) => setDurationFilter(e.target.value as 'all' | 'short' | 'medium' | 'extended')}
              className="w-full px-3 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
            >
              <option value="all">Any Duration</option>
              <option value="short">3 – 4 Days</option>
              <option value="medium">5 – 7 Days</option>
              <option value="extended">8+ Days</option>
            </select>
          </div>
        </div>

        {/* Quick Destination Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#183D2E] mr-2">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Quick park filter:
          </span>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setExperienceFilter('');
              setDurationFilter('all');
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              !query && !experienceFilter && durationFilter === 'all'
                ? 'bg-[#102D22] text-[#F5F2E9]'
                : 'bg-[#E8E3D5] text-[#1B2921] hover:bg-[#102D22]/10'
            }`}
          >
            All Packages
          </button>
          {destinations.slice(0, 6).map((d) => {
            const word = d.name.split(' ')[0];
            const active = query.toLowerCase() === word.toLowerCase();
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setQuery(active ? '' : word)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  active
                    ? 'bg-[#102D22] text-[#F5F2E9]'
                    : 'bg-[#E8E3D5] text-[#1B2921] hover:bg-[#102D22]/10'
                }`}
              >
                {d.name.replace(' National Park', '')}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-[460px] rounded-xl bg-[#E8E3D5] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#102D22]/10 p-12 text-center">
            <h2 className="font-display text-2xl font-semibold text-[#102D22]">
              No exact sample routes match that filter
            </h2>
            <p className="mt-2 text-sm text-[#1B2921]/75 max-w-md mx-auto">
              Every Trek Uganda itinerary can be custom-built around your dates and preferred national parks.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setExperienceFilter('');
                  setDurationFilter('all');
                }}
                className="px-4 py-2.5 text-sm font-semibold rounded border border-[#102D22]/20 text-[#102D22]"
              >
                Reset Filters
              </button>
              <Link
                to="/book?package=custom-uganda-safari"
                className="px-5 py-2.5 text-sm font-semibold rounded bg-[#102D22] text-[#F5F2E9]"
              >
                Request Custom Safari
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
