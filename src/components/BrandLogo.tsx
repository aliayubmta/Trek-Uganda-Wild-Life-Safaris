import { useState } from 'react';
import { resolveAssetUrl } from '../lib/assetUrl';

export const OFFICIAL_LOGO_URL =
  '/assets/aistudio/WhatsApp_Image_2026-11-27_at_08.56.00_ae1be884.jpeg';

interface BrandLogoProps {
  logoUrl?: string;
  light?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({ logoUrl, light = false, size = 'md' }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const effectiveUrl = resolveAssetUrl(
    logoUrl && logoUrl.trim().length > 0 ? logoUrl.trim() : OFFICIAL_LOGO_URL
  );

  const imgSizeClass =
    size === 'lg'
      ? 'h-14 w-auto max-w-[180px] p-1 rounded-xl'
      : size === 'sm'
      ? 'h-9 w-auto max-w-[120px] p-0.5 rounded-md'
      : 'h-11 w-auto max-w-[140px] p-0.5 rounded-lg';

  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
      {!imgFailed ? (
        <span className="inline-flex items-center justify-center bg-white border border-[#102D22]/15 shadow-sm overflow-hidden rounded-lg">
          <img
            src={effectiveUrl}
            alt="Trek Uganda Wildlife Safaris Official Logo"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`${imgSizeClass} object-contain bg-white`}
          />
        </span>
      ) : (
        <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#102D22] border border-[#D6A84E]/60 text-[#D6A84E] font-display font-bold text-base">
          TU
        </span>
      )}
      <span className="flex flex-col leading-tight">
        <span
          className={`font-display font-semibold tracking-tight ${
            size === 'lg' ? 'text-xl' : 'text-base sm:text-lg'
          } ${light ? 'text-[#F5F2E9]' : 'text-[#102D22]'}`}
        >
          Trek Uganda
        </span>
        <span
          className={`text-[10px] uppercase tracking-[0.2em] font-semibold ${
            light ? 'text-[#D6A84E]' : 'text-[#183D2E]'
          }`}
        >
          Wildlife Safaris
        </span>
      </span>
    </span>
  );
}
