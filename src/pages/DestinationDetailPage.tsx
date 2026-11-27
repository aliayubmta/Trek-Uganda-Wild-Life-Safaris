import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, MapPin } from 'lucide-react';
import type { Destination, SafariPackage } from '../types/safari';
import { ResilientImage } from '../components/ResilientImage';
import { PackageCard } from '../components/PackageCard';
import { getStaticDestinationDetail } from '../data/staticCatalog';

export function DestinationDetailPage() {
  const { slug } = useParams();
  const [loading, setLoading] = useState(true);
  const [destination, setDestination] = useState<Destination | null>(null);
  const [relatedPackages, setRelatedPackages] = useState<SafariPackage[]>([]);

  useEffect(() => {
    let active = true;
    const staticDetail = getStaticDestinationDetail(slug || '');
    if (staticDetail) {
      setDestination(staticDetail.destination);
      setRelatedPackages(staticDetail.relatedPackages);
      setLoading(false);
    } else {
      setLoading(true);
    }

    fetch(`/api/destinations/${encodeURIComponent(slug || '')}`)
      .then((res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          return Promise.reject(new Error('Static fallback'));
        }
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        setDestination(data.destination);
        setRelatedPackages(data.relatedPackages || []);
      })
      .catch(() => {
        if (active && !staticDetail) setDestination(null);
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
      <div className="pt-28 pb-20 max-w-[1200px] mx-auto px-4">
        <div className="h-[400px] rounded-xl bg-[#E8E3D5] animate-pulse" />
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="pt-28 pb-20 max-w-xl mx-auto px-4 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#102D22]">Destination Not Found</h1>
        <Link to="/destinations" className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#102D22] text-[#F5F2E9] text-sm font-semibold">
          <ArrowLeft className="w-4 h-4" />
          Back to Destinations
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F2E9] min-h-screen pb-20">
      <section className="relative min-h-[56vh] flex items-end pt-28 pb-12 bg-[#102D22]">
        <div className="absolute inset-0">
          <ResilientImage
            src={destination.heroImage}
            alt={destination.name}
            loading="eager"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#102D22] via-[#102D22]/55 to-[#102D22]/40" />
        </div>
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 w-full text-[#F5F2E9]">
          <Link
            to="/destinations"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D6A84E] hover:underline mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Uganda Destinations
          </Link>
          <p className="text-xs font-medium text-[#D6A84E] flex items-center gap-1.5 mb-2">
            <MapPin className="w-3.5 h-3.5" />
            {destination.region}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F5F2E9] text-balance">
            {destination.name}
          </h1>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-white rounded-xl p-6 sm:p-8 border border-[#102D22]/10 space-y-6">
            <h2 className="font-display text-2xl font-semibold text-[#102D22]">
              About {destination.name}
            </h2>
            <p className="text-base leading-relaxed text-[#1B2921]/85">{destination.description}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#102D22]/10">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#183D2E] mb-3">
                  Wildlife Highlights
                </h3>
                <ul className="space-y-2 text-sm text-[#1B2921]/85">
                  {destination.wildlifeHighlights.map((w) => (
                    <li key={w}>· {w}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#183D2E] mb-3">
                  Recommended Activities
                </h3>
                <ul className="space-y-2 text-sm text-[#1B2921]/85">
                  {destination.activities.map((a) => (
                    <li key={a}>· {a}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 bg-white rounded-xl p-6 border border-[#102D22]/10 space-y-5 h-fit">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#183D2E] mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#D6A84E]" />
                Best Time to Visit
              </h3>
              <p className="text-sm text-[#1B2921]/85">{destination.bestTimeToVisit}</p>
            </div>
            <div className="pt-4 border-t border-[#102D22]/10">
              <p className="text-xs text-[#1B2921]/70 mb-4">
                Include {destination.name} in a private tailor-made itinerary or join one of our sample safari circuits.
              </p>
              <Link
                to={`/book?destination=${encodeURIComponent(destination.name)}`}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-[#102D22] text-[#F5F2E9] text-sm font-semibold hover:bg-[#183D2E] transition-colors"
              >
                Plan a Trip Here
                <ArrowRight className="w-4 h-4 text-[#D6A84E]" />
              </Link>
            </div>
          </aside>
        </div>

        {relatedPackages.length > 0 && (
          <section>
            <h2 className="font-display text-3xl font-semibold text-[#102D22] mb-8">
              Safaris Visiting {destination.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {relatedPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
