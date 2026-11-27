import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { ResilientImage } from '../components/ResilientImage';

export function AboutPage() {
  const { settings } = useCatalog();

  return (
    <div className="pt-24 pb-20 bg-[#F5F2E9] min-h-screen">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#183D2E] mb-2">
              About Trek Uganda Wildlife Safaris
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#102D22] leading-tight text-balance">
              Rooted in Uganda. Crafted for Meaningful Journeys.
            </h1>
            <p className="mt-6 text-base leading-relaxed text-[#1B2921]/85">
              {settings.intro_body ||
                'Trek Uganda Wildlife Safaris connects international and Ugandan travellers with Uganda’s extraordinary wildlife, ancient forests, and welcoming communities through thoughtfully paced private safaris.'}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#1B2921]/75">
              Official company registration, licensing references, and physical office details can be updated directly by administrators inside the Website Content module—we never publish unverified claims or placeholder certifications as established facts.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/safaris"
                className="inline-flex items-center gap-2 px-5 py-3 rounded bg-[#102D22] text-[#F5F2E9] text-sm font-semibold hover:bg-[#183D2E]"
              >
                Explore Safari Packages
                <ArrowRight className="w-4 h-4 text-[#D6A84E]" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded border border-[#102D22]/25 text-[#102D22] text-sm font-semibold"
              >
                Contact Our Team
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-xl overflow-hidden min-h-[380px] bg-[#E8E3D5]">
            <ResilientImage
              src="/src/assets/images/kidepo_valley_expedition_1795797252634.jpg"
              alt="Custom 4x4 safari Land Cruiser in Uganda"
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <section className="bg-white rounded-xl p-8 sm:p-10 border border-[#102D22]/10 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#102D22] mb-3">
              International &amp; Local Travellers
            </h2>
            <p className="text-sm leading-relaxed text-[#1B2921]/80">
              Whether travelling from Europe, North America, across Africa, or from right here in Uganda, every itinerary adapts seamlessly to your group size, comfort tier, and preferred currency (USD or UGX).
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-[#102D22] mb-3">
              Conservation &amp; Community Respect
            </h2>
            <ul className="space-y-2 text-sm text-[#1B2921]/80">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#183D2E] shrink-0 mt-0.5" />
                <span>Respectful Uganda Wildlife Authority primate trekking protocols</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#183D2E] shrink-0 mt-0.5" />
                <span>Support for local porters, community guides &amp; eco-lodges</span>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-[#102D22] mb-3">
              Direct Personal Planning
            </h2>
            <p className="text-sm leading-relaxed text-[#1B2921]/80">
              Reach us directly by phone or WhatsApp on{' '}
              <strong className="text-[#102D22]">{settings.contact_phone || '+256 779 026325'}</strong>{' '}
              for prompt route advice and transparent quotations.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
