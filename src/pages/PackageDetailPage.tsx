import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Info,
  MapPin,
  MessageCircle,
  MinusCircle,
} from 'lucide-react';
import type { Itinerary, ItineraryDay, SafariPackage } from '../types/safari';
import { ResilientImage } from '../components/ResilientImage';
import { PackageCard } from '../components/PackageCard';
import { buildWhatsAppSafariUrl } from '../components/WhatsAppFloatingButton';
import { useCatalog } from '../context/CatalogContext';
import { getStaticPackageDetail } from '../data/staticCatalog';

export function PackageDetailPage() {
  const { slug } = useParams();
  const { settings } = useCatalog();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pkg, setPkg] = useState<SafariPackage | null>(null);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [days, setDays] = useState<ItineraryDay[]>([]);
  const [similar, setSimilar] = useState<SafariPackage[]>([]);
  const [currency, setCurrency] = useState<'USD' | 'UGX'>('USD');

  useEffect(() => {
    let active = true;
    const staticDetail = getStaticPackageDetail(slug || '');
    if (staticDetail) {
      setPkg(staticDetail.package);
      setItinerary(staticDetail.itinerary);
      setDays(staticDetail.days);
      setSimilar(staticDetail.similarPackages);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setError(null);

    fetch(`/api/packages/${encodeURIComponent(slug || '')}`)
      .then(async (res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          throw new Error('Static fallback');
        }
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        setPkg(data.package);
        setItinerary(data.itinerary);
        setDays(data.days || []);
        setSimilar(data.similarPackages || []);
      })
      .catch(() => {
        if (!active || staticDetail) return;
        setError('Safari package not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="pt-24 pb-20 max-w-[1200px] mx-auto px-4 space-y-6">
        <div className="h-[420px] rounded-xl bg-[#E8E3D5] animate-pulse" />
        <div className="h-40 rounded-xl bg-[#E8E3D5] animate-pulse" />
      </div>
    );
  }

  if (error || !pkg) {
    return (
      <div className="pt-28 pb-20 max-w-xl mx-auto px-4 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#102D22]">Package Not Found</h1>
        <p className="mt-3 text-sm text-[#1B2921]/80">{error}</p>
        <Link
          to="/safaris"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#102D22] text-[#F5F2E9] text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Safari Packages
        </Link>
      </div>
    );
  }

  const usd = Number(pkg.priceUsd);
  const ugx = Number(pkg.priceUgx);
  const isQuote = usd <= 0;

  const whatsappUrl = buildWhatsAppSafariUrl({
    whatsappNumber: settings.whatsapp_number,
    packageName: pkg.title,
    enquiry: 'Please share availability and a tailored quote for this itinerary.',
  });

  return (
    <div className="bg-[#F5F2E9] min-h-screen pb-20">
      {/* Hero Banner */}
      <section className="relative min-h-[58vh] flex items-end pt-28 pb-12 bg-[#102D22]">
        <div className="absolute inset-0">
          <ResilientImage
            src={pkg.heroImage}
            alt={pkg.title}
            loading="eager"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#102D22] via-[#102D22]/55 to-[#102D22]/40" />
        </div>
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 w-full text-[#F5F2E9]">
          <Link
            to="/safaris"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D6A84E] hover:underline mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Safari Packages
          </Link>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#F5F2E9]/85 mb-2">
            <span>{pkg.durationDays} Days</span>
            <span aria-hidden="true">·</span>
            <span>{pkg.destinationsSummary}</span>
            {pkg.isSamplePrice && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#D6A84E]">Sample Itinerary</span>
              </>
            )}
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F5F2E9] max-w-4xl text-balance">
            {pkg.title}
          </h1>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Main Editorial Column */}
          <div className="lg:col-span-8 space-y-12">
            {/* Overview */}
            <section className="bg-white rounded-xl p-6 sm:p-8 border border-[#102D22]/10">
              <h2 className="font-display text-2xl font-semibold text-[#102D22] mb-4">
                Safari Overview
              </h2>
              <p className="text-base leading-relaxed text-[#1B2921]/85">{pkg.overview}</p>
              <div className="mt-6 pt-5 border-t border-[#102D22]/10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#183D2E]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#D6A84E]" />
                  {pkg.durationDays} Days
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#D6A84E]" />
                  {pkg.destinationsSummary}
                </span>
              </div>
              {pkg.experienceTags.length > 0 && (
                <div className="mt-4 text-xs text-[#1B2921]/75">
                  <span className="font-semibold text-[#102D22]">Activities: </span>
                  {pkg.experienceTags.join(' · ')}
                </div>
              )}
            </section>

            {/* Day-by-Day Itinerary */}
            <section className="bg-white rounded-xl p-6 sm:p-8 border border-[#102D22]/10">
              <div className="mb-6">
                <h2 className="font-display text-2xl font-semibold text-[#102D22]">
                  Day-by-Day Itinerary
                </h2>
                {itinerary?.notes && (
                  <p className="mt-1.5 text-xs text-[#1B2921]/70">{itinerary.notes}</p>
                )}
              </div>

              <div className="divide-y divide-[#102D22]/10">
                {days.map((day) => (
                  <div key={day.id} className="py-6 first:pt-0 last:pb-0 space-y-2.5">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#183D2E]">
                        Day {String(day.dayNumber).padStart(2, '0')}
                      </span>
                      <h3 className="font-display text-xl font-semibold text-[#102D22]">
                        {day.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-[#1B2921]/85">{day.description}</p>
                    <div className="pt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#1B2921]/70">
                      {day.accommodation && (
                        <span>
                          <strong className="text-[#102D22]">Stay:</strong> {day.accommodation}
                        </span>
                      )}
                      {day.meals && (
                        <span>
                          <strong className="text-[#102D22]">Meals:</strong> {day.meals}
                        </span>
                      )}
                      {day.activities.length > 0 && (
                        <span>
                          <strong className="text-[#102D22]">Highlights:</strong>{' '}
                          {day.activities.join(' · ')}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Accommodation Options */}
            {pkg.accommodationOptions.length > 0 && (
              <section className="bg-white rounded-xl p-6 sm:p-8 border border-[#102D22]/10">
                <h2 className="font-display text-2xl font-semibold text-[#102D22] mb-4">
                  Accommodation Options
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {pkg.accommodationOptions.map((opt) => (
                    <div
                      key={opt}
                      className="p-4 rounded-lg bg-[#F5F2E9] border border-[#102D22]/10 text-sm font-medium text-[#102D22]"
                    >
                      {opt}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Inclusions & Exclusions */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl p-6 border border-[#102D22]/10">
                <h3 className="font-display text-xl font-semibold text-[#102D22] mb-4">
                  What’s Included
                </h3>
                <ul className="space-y-2.5 text-sm text-[#1B2921]/85">
                  {pkg.inclusions.map((inc) => (
                    <li key={inc} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#183D2E] shrink-0 mt-0.5" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-xl p-6 border border-[#102D22]/10">
                <h3 className="font-display text-xl font-semibold text-[#102D22] mb-4">
                  What’s Excluded
                </h3>
                <ul className="space-y-2.5 text-sm text-[#1B2921]/85">
                  {pkg.exclusions.map((exc) => (
                    <li key={exc} className="flex items-start gap-2.5">
                      <MinusCircle className="w-4 h-4 text-[#1B2921]/45 shrink-0 mt-0.5" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Important Travel Information */}
            {pkg.importantInfo.length > 0 && (
              <section className="bg-[#E8E3D5] rounded-xl p-6 sm:p-8 border border-[#102D22]/10">
                <h3 className="font-display text-xl font-semibold text-[#102D22] mb-4 flex items-center gap-2">
                  <Info className="w-5 h-5 text-[#183D2E]" />
                  Important Travel Information
                </h3>
                <ul className="space-y-2 text-sm text-[#1B2921]/85">
                  {pkg.importantInfo.map((info) => (
                    <li key={info}>· {info}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Sticky Booking Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-xl p-6 sm:p-7 border border-[#102D22]/15 shadow-sm space-y-6">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#183D2E]">
                  Pricing &amp; Currency
                </span>
                {!isQuote && (
                  <div className="inline-flex rounded-md bg-[#F5F2E9] p-0.5 border border-[#102D22]/10">
                    {(['USD', 'UGX'] as const).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCurrency(c)}
                        className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors ${
                          currency === c ? 'bg-[#102D22] text-[#F5F2E9]' : 'text-[#1B2921]/70'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {isQuote ? (
                <p className="font-display text-3xl font-semibold text-[#102D22]">
                  Request a Quote
                </p>
              ) : (
                <p className="font-mono-tabular text-3xl font-semibold text-[#102D22]">
                  {currency === 'USD'
                    ? `$${usd.toLocaleString()} USD`
                    : `UGX ${ugx.toLocaleString()}`}
                </p>
              )}
              <p className="mt-2 text-xs text-[#1B2921]/75 leading-relaxed">{pkg.pricingNote}</p>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#102D22]/10">
              <Link
                to={`/book?package=${encodeURIComponent(pkg.slug)}&currency=${currency}`}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded bg-[#102D22] text-[#F5F2E9] text-sm font-semibold hover:bg-[#183D2E] transition-colors"
              >
                Book This Safari
                <ArrowRight className="w-4 h-4 text-[#D6A84E]" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded border border-[#102D22]/25 text-[#102D22] text-sm font-semibold hover:border-[#102D22] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#183D2E]" />
                Book Through WhatsApp
              </a>
            </div>

            <div className="pt-4 border-t border-[#102D22]/10 text-xs text-[#1B2921]/75 space-y-1.5">
              <p>
                <strong>Direct Desk:</strong> {settings.contact_phone || '+256 779 026325'}
              </p>
              <p>Enquire with zero obligation or connect directly with our safari desk on WhatsApp.</p>
            </div>
          </aside>
        </div>

        {/* Similar Packages */}
        {similar.length > 0 && (
          <section className="mt-20 pt-12 border-t border-[#102D22]/10">
            <h2 className="font-display text-3xl font-semibold text-[#102D22] mb-8">
              Similar Uganda Safari Packages
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {similar.map((s) => (
                <PackageCard key={s.id} pkg={s} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
