import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { SafariPackage } from '../types/safari';
import { ResilientImage } from './ResilientImage';

interface PackageCardProps {
  pkg: SafariPackage;
}

export function PackageCard({ pkg }: PackageCardProps) {
  const usd = Number(pkg.priceUsd);
  const isQuote = usd <= 0;

  return (
    <article className="bg-white rounded-xl overflow-hidden border border-[#102D22]/10 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5">
      <div>
        <Link to={`/safaris/${pkg.slug}`} className="block aspect-[4/3] overflow-hidden bg-[#E8E3D5]">
          <ResilientImage
            src={pkg.heroImage}
            alt={pkg.title}
            fallbackTitle={pkg.title}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
          />
        </Link>
        <div className="p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#183D2E] font-medium mb-2">
            <span>{pkg.durationDays} Days</span>
            <span aria-hidden="true">·</span>
            <span className="truncate max-w-[230px]">{pkg.destinationsSummary}</span>
          </div>
          <h3 className="font-display text-xl font-semibold text-[#102D22] leading-snug">
            <Link to={`/safaris/${pkg.slug}`} className="hover:text-[#183D2E] transition-colors">
              {pkg.title}
            </Link>
          </h3>
          <p className="mt-2.5 text-sm text-[#1B2921]/80 leading-relaxed line-clamp-3">
            {pkg.shortDescription}
          </p>
        </div>
      </div>

      <div className="px-6 pb-6 pt-4 border-t border-[#102D22]/10 space-y-4">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            {isQuote ? (
              <span className="font-display text-lg font-semibold text-[#102D22]">
                Request a Quote
              </span>
            ) : (
              <div>
                <span className="font-mono-tabular text-lg font-semibold text-[#102D22]">
                  From ${usd.toLocaleString()}
                </span>
                <span className="text-xs text-[#1B2921]/65 ml-1.5">USD / person</span>
              </div>
            )}
            {pkg.isSamplePrice && (
              <p className="text-[11px] text-[#1B2921]/60 mt-0.5">
                Sample package · Indicative rate
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to={`/safaris/${pkg.slug}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded border border-[#102D22]/20 text-[#102D22] hover:border-[#102D22] transition-colors whitespace-nowrap"
          >
            View Details
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to={`/book?package=${encodeURIComponent(pkg.slug)}`}
            className="flex-1 inline-flex items-center justify-center px-4 py-2.5 text-xs font-semibold rounded bg-[#102D22] text-[#F5F2E9] hover:bg-[#183D2E] transition-colors whitespace-nowrap"
          >
            Book Now
          </Link>
        </div>
      </div>
    </article>
  );
}
