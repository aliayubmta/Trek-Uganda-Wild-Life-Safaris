import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { ResilientImage } from '../components/ResilientImage';
import { UgandaInteractiveMap } from '../components/UgandaInteractiveMap';

export function DestinationsPage() {
  const { destinations, packages } = useCatalog();

  return (
    <div className="pt-24 pb-20 bg-[#F5F2E9] min-h-screen">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#183D2E] mb-2">
            Destinations
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#102D22] text-balance">
            Uganda’s National Parks &amp; Wild Sanctuaries
          </h1>
          <p className="mt-4 text-base text-[#1B2921]/80 leading-relaxed">
            From mist-wrapped mountain gorilla forests to the thundering Nile and remote Karamoja savannahs, discover every corner of the Pearl of Africa.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
          {destinations.map((dest) => (
            <article
              key={dest.id}
              className="bg-white rounded-xl overflow-hidden border border-[#102D22]/10 flex flex-col justify-between"
            >
              <div>
                <Link to={`/destinations/${dest.slug}`} className="block aspect-[4/3] bg-[#E8E3D5] overflow-hidden">
                  <ResilientImage
                    src={dest.heroImage}
                    alt={dest.name}
                    fallbackTitle={dest.name}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </Link>
                <div className="p-6">
                  <div className="flex items-center gap-1.5 text-xs text-[#183D2E] font-medium mb-2">
                    <MapPin className="w-3.5 h-3.5 text-[#D6A84E]" />
                    <span>{dest.region}</span>
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-[#102D22]">
                    <Link to={`/destinations/${dest.slug}`} className="hover:text-[#183D2E]">
                      {dest.name}
                    </Link>
                  </h2>
                  <p className="mt-2.5 text-sm text-[#1B2921]/80 leading-relaxed">
                    {dest.shortDescription}
                  </p>
                  <p className="mt-3 text-xs text-[#1B2921]/65">
                    <strong>Wildlife:</strong> {dest.wildlifeHighlights.join(' · ')}
                  </p>
                </div>
              </div>
              <div className="px-6 pb-6 pt-3 border-t border-[#102D22]/10">
                <Link
                  to={`/destinations/${dest.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#102D22] hover:text-[#D6A84E]"
                >
                  View Destination Guide
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="pt-12 border-t border-[#102D22]/10">
          <h2 className="font-display text-3xl font-semibold text-[#102D22] mb-6">
            Explore Parks on the Map
          </h2>
          <UgandaInteractiveMap destinations={destinations} packages={packages} />
        </div>
      </div>
    </div>
  );
}
