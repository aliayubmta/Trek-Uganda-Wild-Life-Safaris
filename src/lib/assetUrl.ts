import gorillaBwindi from '../assets/images/gorilla_bwindi_mist_1795797250481.jpg';
import heroSavannah from '../assets/images/hero_uganda_savannah_1795797249695.jpg';
import kibaleChimp from '../assets/images/kibale_chimpanzee_1795797251966.jpg';
import kidepoExpedition from '../assets/images/kidepo_valley_expedition_1795797252634.jpg';
import lakeBunyonyi from '../assets/images/lake_bunyonyi_sunrise_1795797252427.jpg';
import luxuryLodge from '../assets/images/luxury_safari_lodge_1795797253725.jpg';
import murchisonFalls from '../assets/images/murchison_falls_nile_1795797251579.jpg';
import queenElizabethLions from '../assets/images/queen_elizabeth_lions_1795797251491.jpg';
import rwenzoriTrek from '../assets/images/rwenzori_highlands_trek_1795797254465.jpg';
import boatCruise from '../assets/images/uganda_boat_cruise_hippos_1795797253717.jpg';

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

const LEGACY_PATH_MAP: Record<string, string> = {
  '/src/assets/images/gorilla_bwindi_mist_1795797250481.jpg': gorillaBwindi,
  '/src/assets/images/hero_uganda_savannah_1795797249695.jpg': heroSavannah,
  '/src/assets/images/kibale_chimpanzee_1795797251966.jpg': kibaleChimp,
  '/src/assets/images/kidepo_valley_expedition_1795797252634.jpg': kidepoExpedition,
  '/src/assets/images/lake_bunyonyi_sunrise_1795797252427.jpg': lakeBunyonyi,
  '/src/assets/images/luxury_safari_lodge_1795797253725.jpg': luxuryLodge,
  '/src/assets/images/murchison_falls_nile_1795797251579.jpg': murchisonFalls,
  '/src/assets/images/queen_elizabeth_lions_1795797251491.jpg': queenElizabethLions,
  '/src/assets/images/rwenzori_highlands_trek_1795797254465.jpg': rwenzoriTrek,
  '/src/assets/images/uganda_boat_cruise_hippos_1795797253717.jpg': boatCruise,
};

export function resolveAssetUrl(input: string): string {
  if (!input) return '';
  const trimmed = input.trim();
  if (LEGACY_PATH_MAP[trimmed]) {
    return LEGACY_PATH_MAP[trimmed];
  }
  if (/^(https?:|data:|blob:)/i.test(trimmed)) {
    return trimmed;
  }
  const base = import.meta.env.BASE_URL || '/';
  if (trimmed.startsWith('/')) {
    if (base === './' || base === '.') {
      return `.${trimmed}`;
    }
    const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base;
    return `${cleanBase}${trimmed}`;
  }
  return trimmed;
}
