import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { ResilientImage } from '../components/ResilientImage';

export function ExperiencesPage() {
  const { experiences } = useCatalog();
  const [searchParams] = useSearchParams();
  const focus = searchParams.get('focus');

  return (
    <div className="pt-24 pb-20 bg-[#F5F2E9] min-h-screen">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#183D2E] mb-2">
            Safari Experiences
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#102D22] text-balance">
            Eight Ways to Experience the Pearl of Africa
          </h1>
          <p className="mt-4 text-base text-[#1B2921]/80 leading-relaxed">
            Combine primate trekking, big-game drives, Nile boat launches, high-altitude mountain treks, and community encounters into one seamless Uganda journey.
          </p>
        </div>

        <div className="space-y-12">
          {experiences.map((exp, idx) => {
            const isHighlighted = focus === exp.slug;
            const reverse = idx % 2 === 1;
            return (
              <article
                key={exp.id}
                id={exp.slug}
                className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white rounded-xl overflow-hidden border ${
                  isHighlighted ? 'border-[#D6A84E]' : 'border-[#102D22]/10'
                }`}
              >
                <div className={`lg:col-span-5 min-h-[280px] bg-[#E8E3D5] ${reverse ? 'lg:order-2' : ''}`}>
                  <ResilientImage
                    src={exp.image}
                    alt={exp.title}
                    fallbackTitle={exp.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className={`lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center ${reverse ? 'lg:order-1' : ''}`}>
                  <p className="font-mono-tabular text-xs font-semibold text-[#183D2E] mb-2">
                    {String(idx + 1).padStart(2, '0')}. Safari Experience
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#102D22]">
                    {exp.title}
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-[#1B2921]/85">
                    {exp.description}
                  </p>
                  {exp.highlights.length > 0 && (
                    <p className="mt-4 text-xs font-medium text-[#183D2E]">
                      Highlights: {exp.highlights.join(' · ')}
                    </p>
                  )}
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      to={`/safaris?experience=${encodeURIComponent(exp.title)}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#102D22] text-[#F5F2E9] text-sm font-semibold hover:bg-[#183D2E] transition-colors"
                    >
                      Matching Packages
                      <ArrowRight className="w-4 h-4 text-[#D6A84E]" />
                    </Link>
                    <Link
                      to={`/book?experience=${encodeURIComponent(exp.title)}`}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-[#102D22]/20 text-[#102D22] text-sm font-semibold hover:border-[#102D22]"
                    >
                      Plan This Experience
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
