import gorillaBwindi from '../assets/images/bwindi-mountain-gorilla.jpg';
import heroSavannah from '../assets/images/uganda-savannah-elephants.jpg';
import kibaleChimp from '../assets/images/kibale-chimpanzee-forest.jpg';
import kidepoExpedition from '../assets/images/kidepo-valley-savannah.jpg';
import lakeBunyonyi from '../assets/images/lake-bunyonyi-sunrise.jpg';
import luxuryLodge from '../assets/images/luxury-safari-lodge.jpg';
import murchisonFalls from '../assets/images/murchison-falls-nile.jpg';
import queenElizabethLions from '../assets/images/queen-elizabeth-lions.jpg';
import rwenzoriTrek from '../assets/images/rwenzori-highlands-trek.jpg';
import boatCruise from '../assets/images/kazinga-channel-boat-cruise.jpg';

export const BUNDLED_IMAGES = {
  gorillaBwindi,
  heroSavannah,
  kibaleChimp,
  kidepoExpedition,
  lakeBunyonyi,
  luxuryLodge,
  murchisonFalls,
  queenElizabethLions,
  rwenzoriTrek,
  boatCruise,
};

const ASSET_MAP: Record<string, string> = {
  '/src/assets/images/bwindi-mountain-gorilla.jpg': gorillaBwindi,
  '/src/assets/images/uganda-savannah-elephants.jpg': heroSavannah,
  '/src/assets/images/kibale-chimpanzee-forest.jpg': kibaleChimp,
  '/src/assets/images/kidepo-valley-savannah.jpg': kidepoExpedition,
  '/src/assets/images/lake-bunyonyi-sunrise.jpg': lakeBunyonyi,
  '/src/assets/images/luxury-safari-lodge.jpg': luxuryLodge,
  '/src/assets/images/murchison-falls-nile.jpg': murchisonFalls,
  '/src/assets/images/queen-elizabeth-lions.jpg': queenElizabethLions,
  '/src/assets/images/rwenzori-highlands-trek.jpg': rwenzoriTrek,
  '/src/assets/images/kazinga-channel-boat-cruise.jpg': boatCruise,
};

const LEGACY_PREFIX_MAP: Array<[string, string]> = [
  ['gorilla_bwindi_mist', gorillaBwindi],
  ['hero_uganda_savannah', heroSavannah],
  ['kibale_chimpanzee', kibaleChimp],
  ['kidepo_valley_expedition', kidepoExpedition],
  ['lake_bunyonyi_sunrise', lakeBunyonyi],
  ['luxury_safari_lodge', luxuryLodge],
  ['murchison_falls_nile', murchisonFalls],
  ['queen_elizabeth_lions', queenElizabethLions],
  ['rwenzori_highlands_trek', rwenzoriTrek],
  ['uganda_boat_cruise_hippos', boatCruise],
];

export function resolveAssetUrl(input: string): string {
  if (!input) return '';
  const trimmed = input.trim();
  if (ASSET_MAP[trimmed]) {
    return ASSET_MAP[trimmed];
  }
  for (const [prefix, bundled] of LEGACY_PREFIX_MAP) {
    if (trimmed.includes(prefix)) {
      return bundled;
    }
  }
  if (/^(https?:|data:|blob:)/i.test(trimmed)) {
    return trimmed;
  }
  const normalized =
    trimmed.startsWith('/assets/') && !trimmed.startsWith('/assets/brand/')
      ? '/assets/brand/trek-uganda-logo.jpeg'
      : trimmed;
  const base = import.meta.env.BASE_URL || '/';
  if (normalized.startsWith('/')) {
    if (base === './' || base === '.') {
      return `.${normalized}`;
    }
    const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base;
    return `${cleanBase}${normalized}`;
  }
  return normalized;
}
