import { count } from 'drizzle-orm';
import { db } from './index.ts';
import {
  blogPosts,
  destinations,
  experiences,
  gallery,
  itineraries,
  itineraryDays,
  safariPackages,
  siteSettings,
  testimonials,
} from './schema.ts';

const IMAGES = {
  heroSavannah: '/src/assets/images/hero_uganda_savannah_1795797249695.jpg',
  gorillaBwindi: '/src/assets/images/gorilla_bwindi_mist_1795797250481.jpg',
  murchisonFalls: '/src/assets/images/murchison_falls_nile_1795797251579.jpg',
  queenElizabethLions: '/src/assets/images/queen_elizabeth_lions_1795797251491.jpg',
  kibaleChimp: '/src/assets/images/kibale_chimpanzee_1795797251966.jpg',
  lakeBunyonyi: '/src/assets/images/lake_bunyonyi_sunrise_1795797252427.jpg',
  kidepoExpedition: '/src/assets/images/kidepo_valley_expedition_1795797252634.jpg',
  luxuryLodge: '/src/assets/images/luxury_safari_lodge_1795797253725.jpg',
  boatCruise: '/src/assets/images/uganda_boat_cruise_hippos_1795797253717.jpg',
  rwenzoriTrek: '/src/assets/images/rwenzori_highlands_trek_1795797254465.jpg',
};

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      console.error('Database seed error:', err);
    });
  }
  await seedPromise;
}

async function runSeed(): Promise<void> {
  const [{ value: pkgCount }] = await db.select({ value: count() }).from(safariPackages);
  if (Number(pkgCount) > 0) {
    return;
  }

  console.log('Seeding Trek Uganda Wildlife Safaris initial catalog...');

  await db.insert(siteSettings).values([
    { key: 'company_name', value: 'Trek Uganda Wildlife Safaris' },
    { key: 'hero_headline', value: 'Discover the Wild. Experience Uganda.' },
    {
      key: 'hero_subheadline',
      value:
        'From mist-covered forests to golden savannahs, discover extraordinary wildlife, breathtaking landscapes and unforgettable adventures in the Pearl of Africa.',
    },
    { key: 'hero_image', value: IMAGES.heroSavannah },
    { key: 'intro_headline', value: 'Some Journeys Stay With You Forever.' },
    {
      key: 'intro_body',
      value:
        'Uganda holds a rare concentration of Africa’s most moving wilderness encounters. Within one remarkable country, ancient montane rainforests shelter endangered mountain gorillas, the River Nile thunders through Murchison Gorge, and golden savannahs carry herds of elephants beneath the snow-dusted Rwenzori peaks. Trek Uganda Wildlife Safaris designs unhurried, deeply personal journeys guided by knowledgeable Ugandan naturalists and grounded in respectful conservation.',
    },
    { key: 'contact_phone', value: '+256 779 026325' },
    { key: 'whatsapp_number', value: '256779026325' },
    { key: 'contact_email', value: 'enquiries@trekugandasafaris.example' },
    { key: 'physical_address', value: 'Kampala, Uganda (Official address placeholder — editable in Admin)' },
    { key: 'logo_url', value: '/assets/aistudio/WhatsApp_Image_2026-11-27_at_08.56.00_ae1be884.jpeg' },
    { key: 'social_instagram', value: 'https://instagram.com' },
    { key: 'social_facebook', value: 'https://facebook.com' },
    { key: 'social_youtube', value: 'https://youtube.com' },
    {
      key: 'footer_about',
      value:
        'Tailor-made Uganda wildlife safaris, gorilla trekking expeditions, and authentic cultural journeys crafted for international and Ugandan travellers.',
    },
    {
      key: 'why_choose_us_note',
      value: 'Editable company commitments — update any point in Admin Dashboard > Website Content.',
    },
  ]).onConflictDoNothing();

  await db.insert(experiences).values([
    {
      slug: 'gorilla-trekking',
      title: 'Gorilla Trekking',
      shortDescription: 'Step quietly into Bwindi’s emerald canopy for an intimate hour with wild mountain gorillas.',
      description:
        'Guided by Uganda Wildlife Authority rangers and our experienced trackers, follow fresh trails through ancient ferns and bamboo forests to observe a habituated mountain gorilla family in their natural habitat.',
      image: IMAGES.gorillaBwindi,
      highlights: ['Bwindi Impenetrable Forest', 'Mgahinga Gorilla Park', 'Small-group UWA permits', 'Habituation options'],
      sortOrder: 1,
    },
    {
      slug: 'wildlife-safaris',
      title: 'Wildlife Safaris',
      shortDescription: 'Track lions, elephants, Rothschild’s giraffes, and leopards across golden Ugandan savannahs.',
      description:
        'Travel in custom 4x4 pop-up roof safari vehicles through Murchison Falls, Queen Elizabeth, and remote Kidepo Valley with morning and golden-hour game drives.',
      image: IMAGES.heroSavannah,
      highlights: ['Tree-climbing lions of Ishasha', 'Big Four & Ziwa rhinos', 'Private 4x4 Land Cruisers', 'Golden hour drives'],
      sortOrder: 2,
    },
    {
      slug: 'chimpanzee-tracking',
      title: 'Chimpanzee Tracking',
      shortDescription: 'Follow resonant calls through Kibale Forest, the primate capital of East Africa.',
      description:
        'Walk beneath soaring fig and mahogany trees in Kibale National Park, Kyambura Gorge, or Budongo Forest to witness wild chimpanzees foraging, grooming, and calling across the canopy.',
      image: IMAGES.kibaleChimp,
      highlights: ['Kibale Forest National Park', '13 primate species', 'Kyambura Gorge treks', 'Full-day habituation'],
      sortOrder: 3,
    },
    {
      slug: 'bird-watching',
      title: 'Bird Watching',
      shortDescription: 'Seek the rare Shoebill stork and over 1,000 avian species across wetlands and Albertine rifts.',
      description:
        'From Mabamba Swamp and Bigodi Wetland Sanctuary to Bwindi’s Albertine Rift endemics, explore one of Africa’s premier birding destinations with specialist guides.',
      image: IMAGES.boatCruise,
      highlights: ['Shoebill stork wetlands', 'Albertine Rift endemics', 'Mabamba & Bigodi trails', 'Specialist birding guides'],
      sortOrder: 4,
    },
    {
      slug: 'cultural-community-experiences',
      title: 'Cultural & Community Experiences',
      shortDescription: 'Connect respectfully with Ugandan heritage, craft traditions, and community conservation.',
      description:
        'Spend meaningful time with local communities around Bwindi, Lake Bunyonyi, and Karamoja through storytelling, traditional cooking, basketry, and community-led walks.',
      image: IMAGES.lakeBunyonyi,
      highlights: ['Community-led village walks', 'Traditional craft & culinary visits', 'Karamojong heritage', 'Fair local revenue sharing'],
      sortOrder: 5,
    },
    {
      slug: 'mountain-climbing',
      title: 'Mountain Climbing',
      shortDescription: 'Ascend the mist-crowned Rwenzori Mountains and volcanic Virunga peaks.',
      description:
        'Trek through giant lobelia valleys, alpine lakes, and glacier-fed ridges along the Rwenzori Mountains or challenge Mount Sabinyo, Gahinga, and Muhabura in southwestern Uganda.',
      image: IMAGES.rwenzoriTrek,
      highlights: ['Rwenzori Mountains', 'Virunga volcano hikes', 'Alpine flora valleys', 'Trained mountain porters'],
      sortOrder: 6,
    },
    {
      slug: 'boat-cruises',
      title: 'Boat Cruises',
      shortDescription: 'Drift past hippo pods and Nile crocodiles along Kazinga Channel and Murchison Falls.',
      description:
        'Relax on afternoon launch cruises along the Kazinga Channel, the Victoria Nile to the base of Murchison Falls, and peaceful sunset canoe paddles on Lake Bunyonyi.',
      image: IMAGES.murchisonFalls,
      highlights: ['Kazinga Channel cruise', 'Base of Murchison Falls', 'Source of the Nile', 'Lake Bunyonyi dugouts'],
      sortOrder: 7,
    },
    {
      slug: 'nature-walks',
      title: 'Nature Walks',
      shortDescription: 'Slow down on guided forest trails, crater lake ridges, and savannah walking safaris.',
      description:
        'Step out of the vehicle for unhurried walking safaris in Lake Mburo, guided botanical walks in Bigodi Swamp, and scenic crater lake hikes near Fort Portal.',
      image: IMAGES.queenElizabethLions,
      highlights: ['Lake Mburo walking safaris', 'Crater lake ridge walks', 'Bigodi Wetland boardwalk', 'Waterfall forest trails'],
      sortOrder: 8,
    },
  ]).onConflictDoNothing();

  await db.insert(destinations).values([
    {
      slug: 'bwindi-impenetrable-national-park',
      name: 'Bwindi Impenetrable National Park',
      region: 'Southwestern Uganda',
      shortDescription: 'Ancient UNESCO montane rainforest home to nearly half of the world’s mountain gorillas.',
      description:
        'Steep emerald ridges draped in morning mist make Bwindi one of the most atmospheric forests on Earth. Beyond mountain gorilla trekking across its four sectors—Buhoma, Ruhija, Rushaga, and Nkuringo—Bwindi shelters forest elephants, L’Hoest’s monkeys, and over 350 bird species.',
      heroImage: IMAGES.gorillaBwindi,
      wildlifeHighlights: ['Mountain Gorillas', 'Forest Elephants', 'L’Hoest’s Monkeys', 'African Green Broadbill'],
      activities: ['Gorilla Trekking', 'Gorilla Habituation', 'Waterfall Forest Walks', 'Community Visits'],
      bestTimeToVisit: 'June – September & December – February (year-round accessible)',
      latitude: '-1.033300',
      longitude: '29.683300',
      isFeatured: true,
      sortOrder: 1,
    },
    {
      slug: 'murchison-falls-national-park',
      name: 'Murchison Falls National Park',
      region: 'Northwestern Uganda',
      shortDescription: 'Where the mighty White Nile squeezes through a 7-metre gorge into palm-dotted savannah.',
      description:
        'Uganda’s largest conservation area combines roaring waterfall drama with classic Nile delta wildlife. Pair morning savannah game drives on the northern bank with an unforgettable afternoon boat launch to the foot of the falls and rhino tracking en route at Ziwa.',
      heroImage: IMAGES.murchisonFalls,
      wildlifeHighlights: ['Rothschild’s Giraffes', 'Lions & Leopards', 'Nile Hippos & Crocodiles', 'Shoebill Stork'],
      activities: ['Savannah Game Drives', 'Nile Boat Launch', 'Top of the Falls Hike', 'Budongo Chimp Tracking'],
      bestTimeToVisit: 'December – February & June – September',
      latitude: '2.266700',
      longitude: '31.683300',
      isFeatured: true,
      sortOrder: 2,
    },
    {
      slug: 'queen-elizabeth-national-park',
      name: 'Queen Elizabeth National Park',
      region: 'Western Uganda',
      shortDescription: 'Crater lakes, the wildlife-rich Kazinga Channel, and Ishasha’s famous tree-climbing lions.',
      description:
        'Set against the backdrop of the Rwenzori Mountains, Queen Elizabeth spans open Kasenyi savannahs, volcanic explosion craters, Kyambura Gorge’s sunken rainforest, and the southern Ishasha sector renowned for lions lounging high in ancient fig trees.',
      heroImage: IMAGES.queenElizabethLions,
      wildlifeHighlights: ['Tree-Climbing Lions', 'African Elephants', 'Uganda Kob & Buffaloes', 'Hippos & Fish Eagles'],
      activities: ['Kazinga Channel Boat Cruise', 'Ishasha Game Drives', 'Kyambura Gorge Chimp Trek', 'Crater Drives'],
      bestTimeToVisit: 'June – September & January – February',
      latitude: '-0.200000',
      longitude: '30.000000',
      isFeatured: true,
      sortOrder: 3,
    },
    {
      slug: 'kibale-national-park',
      name: 'Kibale National Park',
      region: 'Western Uganda',
      shortDescription: 'East Africa’s premier tropical rainforest for wild chimpanzee tracking and primate diversity.',
      description:
        'With 13 primate species including vibrant red colobus and grey-cheeked mangabeys, Kibale offers unmatched primate encounters. Combine morning chimpanzee tracking with an afternoon guided walk through the nearby Bigodi Wetland Sanctuary.',
      heroImage: IMAGES.kibaleChimp,
      wildlifeHighlights: ['Wild Chimpanzees', 'Red Colobus Monkeys', 'Great Blue Turaco', 'Forest Buffaloes'],
      activities: ['Chimpanzee Tracking', 'Chimpanzee Habituation', 'Bigodi Wetland Walk', 'Crater Lakes Exploration'],
      bestTimeToVisit: 'June – September & December – February',
      latitude: '0.483300',
      longitude: '30.366700',
      isFeatured: true,
      sortOrder: 4,
    },
    {
      slug: 'lake-mburo-national-park',
      name: 'Lake Mburo National Park',
      region: 'Western Corridor, Uganda',
      shortDescription: 'Acacia woodlands and tranquil lakes ideal for walking safaris, cycling, and zebra herds.',
      description:
        'Conveniently situated between Kampala and the southwestern parks, Lake Mburo’s rolling savannahs and acacia valleys host Burchell’s zebras, elands, impalas, and topis. Absence of lions makes guided walking and horseback safaris particularly rewarding.',
      heroImage: IMAGES.heroSavannah,
      wildlifeHighlights: ['Burchell’s Zebras', 'Elands & Impalas', 'Rothschild’s Giraffes', 'Leopards'],
      activities: ['Guided Walking Safaris', 'Lake Boat Trips', 'Night Game Drives', 'Cycling Safaris'],
      bestTimeToVisit: 'Year-round (dry seasons June – August & December – February)',
      latitude: '-0.633300',
      longitude: '30.950000',
      isFeatured: true,
      sortOrder: 5,
    },
    {
      slug: 'kidepo-valley-national-park',
      name: 'Kidepo Valley National Park',
      region: 'Northeastern Uganda',
      shortDescription: 'Wild, untouched Karamoja savannahs ringed by dramatic mountains and vast horizons.',
      description:
        'Often celebrated among Africa’s finest wilderness areas, Kidepo rewards travellers who venture to Uganda’s far northeast with sweeping Narus Valley plains, cheetahs, ostriches, massive buffalo herds, and rich Karamojong cultural encounters.',
      heroImage: IMAGES.kidepoExpedition,
      wildlifeHighlights: ['Cheetahs & Lions', 'Cape Buffaloes', 'Common Ostriches', 'Bat-Eared Foxes'],
      activities: ['Narus Valley Game Drives', 'Kidepo Sand River Walks', 'Karamojong Community Visits', 'Scenic Sundowners'],
      bestTimeToVisit: 'September – March & June – August',
      latitude: '3.883300',
      longitude: '33.850000',
      isFeatured: true,
      sortOrder: 6,
    },
    {
      slug: 'rwenzori-mountains',
      name: 'Rwenzori Mountains',
      region: 'Western Border, Uganda',
      shortDescription: 'The legendary Mountains of the Moon with giant alpine flora and snow-capped Margherita Peak.',
      description:
        'Rising dramatically above the Albertine Rift, the Rwenzori range offers surreal trails through bamboo zones, heather-draped cloud forests, and glacier-carved valleys dotted with giant lobelias and groundsels.',
      heroImage: IMAGES.rwenzoriTrek,
      wildlifeHighlights: ['Rwenzori Turaco', 'Three-Horned Chameleons', 'Hyrax & Duikers', 'Giant Alpine Flora'],
      activities: ['Multi-day Alpine Treks', 'Foothill Nature Walks', 'Birding Expeditions', 'Cultural Bakonzo Trails'],
      bestTimeToVisit: 'June – August & December – February',
      latitude: '0.383300',
      longitude: '29.883300',
      isFeatured: true,
      sortOrder: 7,
    },
    {
      slug: 'jinja-source-of-the-nile',
      name: 'Jinja & The Source of the Nile',
      region: 'Eastern Uganda',
      shortDescription: 'Where Lake Victoria feeds the Nile River amid lush islands and exhilarating river rapids.',
      description:
        'East Africa’s adventure capital offers gentle sunset boat rides to the historic Source of the Nile alongside world-class white-water rafting, kayaking, riverside lodge retreats, and Mabira rainforest walks.',
      heroImage: IMAGES.boatCruise,
      wildlifeHighlights: ['African Fish Eagles', 'Otters & Monitor Lizards', 'Kingfishers', 'Mabira Forest Primates'],
      activities: ['Source of the Nile Boat Trip', 'White-Water Rafting', 'Sunset River Cruises', 'Mabira Forest Walks'],
      bestTimeToVisit: 'Year-round',
      latitude: '0.424400',
      longitude: '33.204100',
      isFeatured: true,
      sortOrder: 8,
    },
    {
      slug: 'lake-bunyonyi',
      name: 'Lake Bunyonyi',
      region: 'Southwestern Highlands, Uganda',
      shortDescription: 'A serene, island-studded crater lake framed by terraced emerald hills after gorilla trekking.',
      description:
        'With 29 peaceful islands and crisp highland air, Lake Bunyonyi is the ideal sanctuary to unwind after trekking Bwindi’s gorillas. Glide across glassy morning mist by dugout canoe, visit local island communities, and dine overlooking terraced ridges.',
      heroImage: IMAGES.lakeBunyonyi,
      wildlifeHighlights: ['Over 200 Bird Species', 'Spotted-Necked Otters', 'Crowned Cranes', 'Highland Butterflies'],
      activities: ['Dugout Canoeing', 'Island Hopping', 'Hilltop Hiking', 'Lodge Relaxation'],
      bestTimeToVisit: 'Year-round',
      latitude: '-1.283300',
      longitude: '29.916700',
      isFeatured: true,
      sortOrder: 9,
    },
  ]).onConflictDoNothing();

  const insertedPackages = await db
    .insert(safariPackages)
    .values([
      {
        slug: '3-day-bwindi-gorilla-trekking-safari',
        title: '3-Day Bwindi Gorilla Trekking Safari',
        durationDays: 3,
        destinationsSummary: 'Bwindi Impenetrable National Park · Lake Bunyonyi Option',
        shortDescription:
          'A focused, deeply rewarding journey into Bwindi’s mist-draped rainforest for an hour with wild mountain gorillas.',
        overview:
          'Designed for travellers seeking a purposeful gorilla encounter without rushing, this 3-day itinerary combines scenic southwestern highlands travel (or optional scheduled domestic flight) with guided forest trekking in Bwindi Impenetrable National Park and stays in handpicked forest lodges.',
        heroImage: IMAGES.gorillaBwindi,
        priceUsd: '1450.00',
        priceUgx: 5365000,
        isSamplePrice: true,
        pricingNote: 'Sample package · Indicative price per person sharing (includes indicative permit framework; confirm quote).',
        accommodationOptions: ['Eco-Luxury Forest Lodge', 'Mid-Range Boutique Camp', 'Intimate Forest Bandas'],
        inclusions: [
          'Private 4x4 safari Land Cruiser & English-speaking Ugandan driver-guide',
          'Sample UWA gorilla trekking permit allocation (subject to availability)',
          '2 nights full-board accommodation near Bwindi sector',
          'Bottled drinking water & park entry fees',
          'Airport/hotel transfers in Entebbe or Kampala',
        ],
        exclusions: [
          'International flights & Ugandan entry visa',
          'Travel & medical evacuation insurance',
          'Personal porters, tips & alcoholic beverages',
          'Optional Batwa community walk or extra activities',
        ],
        importantInfo: [
          'Minimum age for gorilla trekking in Uganda is 15 years.',
          'Moderate fitness is recommended; sedan chairs and porters are available locally.',
          'Pack sturdy waterproof hiking boots, gardening gloves, and breathable rainwear.',
        ],
        experienceTags: ['Gorilla Trekking', 'Nature Walks', 'Cultural & Community Experiences'],
        isFeatured: true,
        isPublished: true,
        sortOrder: 1,
      },
      {
        slug: '5-day-murchison-falls-wildlife-safari',
        title: '5-Day Murchison Falls Wildlife Safari',
        durationDays: 5,
        destinationsSummary: 'Ziwa Rhino Sanctuary · Murchison Falls · Budongo Forest',
        shortDescription:
          'Track white rhinos on foot, cruise the White Nile to the thundering falls, and explore northern savannahs.',
        overview:
          'Experience Uganda’s flagship savannah wilderness over five balanced days. Begin with on-foot white rhino tracking at Ziwa before entering Murchison Falls National Park for northern-bank game drives, a private or launch boat cruise along the Nile, top-of-the-falls walks, and optional Budongo chimpanzee tracking.',
        heroImage: IMAGES.murchisonFalls,
        priceUsd: '1850.00',
        priceUgx: 6845000,
        isSamplePrice: true,
        pricingNote: 'Sample package · Indicative price per person sharing; confirm final seasonal quote.',
        accommodationOptions: ['Luxury Nile River Lodge', 'Mid-Range Savannah Tented Camp', 'Comfortable Eco-Cottages'],
        inclusions: [
          'Private 4x4 pop-up roof safari vehicle & fuel',
          'Ziwa Rhino Sanctuary walking tracking fee',
          'Murchison Falls park entry fees & Nile boat cruise',
          '4 nights full-board lodge accommodation',
          'Professional Ugandan naturalist guide',
        ],
        exclusions: [
          'International airfare & visas',
          'Optional Budongo chimpanzee permit or hot-air balloon excursion',
          'Personal expenses, laundry & gratuities',
        ],
        importantInfo: [
          'Morning game drives begin around 06:30 for optimal predator sightings.',
          'Light neutral-toned layers and sun protection are ideal for northern savannah warmth.',
        ],
        experienceTags: ['Wildlife Safaris', 'Boat Cruises', 'Bird Watching'],
        isFeatured: true,
        isPublished: true,
        sortOrder: 2,
      },
      {
        slug: '4-day-kibale-chimpanzee-tracking-safari',
        title: '4-Day Kibale Chimpanzee Tracking Safari',
        durationDays: 4,
        destinationsSummary: 'Kibale National Park · Bigodi Wetland Sanctuary · Fort Portal Crater Lakes',
        shortDescription:
          'Walk through ancient mahogany canopies to track wild chimpanzees and explore crater-lake highlands.',
        overview:
          'Journey west toward the Rwenzori foothills to Fort Portal’s scenic crater lakes and Kibale National Park—home to the highest density of primates in East Africa. Enjoy guided chimpanzee tracking, a community-run Bigodi Wetland walk, and tranquil lakeside evenings.',
        heroImage: IMAGES.kibaleChimp,
        priceUsd: '1390.00',
        priceUgx: 5143000,
        isSamplePrice: true,
        pricingNote: 'Sample package · Indicative price per person sharing; upgradeable to full-day Chimpanzee Habituation.',
        accommodationOptions: ['Luxury Crater Lake Lodge', 'Forest Edge Eco-Lodge', 'Mid-Range Tented Retreat'],
        inclusions: [
          'Private 4x4 safari transport & dedicated guide',
          'Kibale chimpanzee tracking permit framework',
          'Bigodi Wetland Sanctuary community guided walk',
          '3 nights full-board lodge accommodation',
        ],
        exclusions: [
          'International flights & visas',
          'Optional chimpanzee habituation upgrade',
          'Tips & personal items',
        ],
        importantInfo: [
          'Minimum age for chimpanzee tracking in Kibale is 12 years.',
          'Long trousers tucked into socks are helpful against forest ants.',
        ],
        experienceTags: ['Chimpanzee Tracking', 'Bird Watching', 'Nature Walks'],
        isFeatured: true,
        isPublished: true,
        sortOrder: 3,
      },
      {
        slug: '7-day-uganda-wildlife-and-gorilla-safari',
        title: '7-Day Uganda Wildlife and Gorilla Safari',
        durationDays: 7,
        destinationsSummary: 'Kibale · Queen Elizabeth · Ishasha · Bwindi · Lake Mburo',
        shortDescription:
          'Our signature primate and big-game circuit uniting chimpanzees, Kazinga hippos, Ishasha lions, and Bwindi gorillas.',
        overview:
          'An effortless, richly paced week across western Uganda’s finest parks. Track chimpanzees in Kibale, cruise the wildlife-packed Kazinga Channel, search for tree-climbing lions in Ishasha, spend a transformative morning with mountain gorillas in Bwindi, and break the return drive with Lake Mburo’s acacia woodlands.',
        heroImage: IMAGES.queenElizabethLions,
        priceUsd: '3150.00',
        priceUgx: 11655000,
        isSamplePrice: true,
        pricingNote: 'Sample package · Indicative price per person sharing; final quote tailored to lodge tier.',
        accommodationOptions: ['Signature Luxury Lodges', 'Boutique Mid-Range Lodges', 'Mixed Classic & Luxury'],
        inclusions: [
          'All park entry fees, Kazinga boat cruise & guided game drives',
          'Gorilla & chimpanzee tracking permit frameworks',
          'Private 4x4 Land Cruiser & senior Ugandan guide',
          '6 nights full-board selected safari lodges',
        ],
        exclusions: [
          'International flights & travel insurance',
          'Optional domestic flight return from Kisoro/Kihihi to Entebbe',
          'Drinks, gratuities & personal purchases',
        ],
        importantInfo: [
          'We recommend reserving at least 4–6 months ahead for peak season gorilla permits.',
          'Optional scheduled light aircraft return saves a full day of driving.',
        ],
        experienceTags: ['Gorilla Trekking', 'Wildlife Safaris', 'Chimpanzee Tracking', 'Boat Cruises'],
        isFeatured: true,
        isPublished: true,
        sortOrder: 4,
      },
      {
        slug: '10-day-ultimate-uganda-safari',
        title: '10-Day Ultimate Uganda Safari',
        durationDays: 10,
        destinationsSummary: 'Ziwa · Murchison Falls · Kibale · Queen Elizabeth · Bwindi · Lake Bunyonyi',
        shortDescription:
          'The complete Pearl of Africa expedition—rhinos, Nile falls, primates, savannah lions, gorillas, and Lake Bunyonyi.',
        overview:
          'Explore the full breadth of Uganda’s ecosystems in ten unhurried days. From tracking white rhinos at Ziwa and cruising Murchison Falls to Kibale’s chimpanzees, Queen Elizabeth’s crater savannahs, Bwindi’s mountain gorillas, and two restorative nights beside misty Lake Bunyonyi.',
        heroImage: IMAGES.heroSavannah,
        priceUsd: '4650.00',
        priceUgx: 17205000,
        isSamplePrice: true,
        pricingNote: 'Sample package · Indicative price per person sharing; customizable for private groups & honeymooners.',
        accommodationOptions: ['Premier Luxury Safari Collection', 'Handpicked Mid-Range Lodges'],
        inclusions: [
          'Comprehensive 10-day private 4x4 expedition & senior guide',
          'Ziwa rhinos, Murchison & Kazinga boat cruises, all park fees',
          'Gorilla & chimpanzee tracking permit frameworks',
          '9 nights full-board luxury or boutique lodge stays',
          'Lake Bunyonyi guided canoe excursion',
        ],
        exclusions: [
          'International flights & visa fees',
          'Domestic fly-in sectors (available as add-on)',
          'Personal beverages, laundry & tips',
        ],
        importantInfo: [
          'Ideal for first-time visitors seeking Uganda’s complete wildlife & landscape diversity.',
          'Dietary needs and pace preferences are tailored prior to arrival.',
        ],
        experienceTags: ['Gorilla Trekking', 'Wildlife Safaris', 'Chimpanzee Tracking', 'Boat Cruises', 'Cultural & Community Experiences'],
        isFeatured: true,
        isPublished: true,
        sortOrder: 5,
      },
      {
        slug: 'custom-uganda-safari',
        title: 'Custom Uganda Safari',
        durationDays: 7,
        destinationsSummary: 'Tailor-Made Across Uganda (Kidepo, Rwenzori, Bwindi, Jinja & More)',
        shortDescription:
          'Design your own private itinerary around your travel dates, preferred pace, lodge style, and wildlife priorities.',
        overview:
          'Whether you dream of fly-in luxury to remote Kidepo Valley, a family-friendly wildlife and Jinja adventure, specialist birding across Albertine wetlands, or a multi-park photography expedition, we craft every detail from scratch.',
        heroImage: IMAGES.kidepoExpedition,
        priceUsd: '0.00',
        priceUgx: 0,
        isSamplePrice: true,
        pricingNote: 'Request a Quote · Custom pricing calculated from your chosen parks, dates & lodge tier.',
        accommodationOptions: ['Ultra-Luxury Fly-In Lodges', 'Boutique Mid-Range', 'Adventure Tented Camps'],
        inclusions: [
          '1-on-1 itinerary design with our Uganda travel specialists',
          'Flexible duration (3 to 21+ days)',
          'Choice of road 4x4 safari or scheduled/charter domestic flights',
        ],
        exclusions: ['Quoted individually based on your bespoke inclusions'],
        importantInfo: [
          'Tell us your group size, preferred travel window, and must-see species.',
          'We respond promptly with a detailed route map and transparent pricing.',
        ],
        experienceTags: ['Gorilla Trekking', 'Wildlife Safaris', 'Mountain Climbing', 'Bird Watching'],
        isFeatured: true,
        isPublished: true,
        sortOrder: 6,
      },
    ])
    .returning();

  // Seed day-by-day itineraries for every package
  const itineraryData: Record<string, Array<{ day: number; title: string; desc: string; meals: string; lodge: string; acts: string[] }>> = {
    '3-day-bwindi-gorilla-trekking-safari': [
      {
        day: 1,
        title: 'Journey from Entebbe/Kampala to Bwindi Impenetrable Forest',
        desc: 'Depart early in your private 4x4 Land Cruiser, pausing at the Uganda Equator monument for photos and artisan coffee before continuing through rolling Ankole hills and terraced Kigezi highlands to your Bwindi forest lodge.',
        meals: 'Lunch & Dinner',
        lodge: 'Selected Bwindi Forest Lodge',
        acts: ['Equator stopover', 'Scenic highland drive', 'Lodge check-in'],
      },
      {
        day: 2,
        title: 'Mountain Gorilla Trekking in Bwindi & Evening Forest Calm',
        desc: 'After an early breakfast and UWA ranger briefing, venture into Bwindi’s emerald canopy to track your assigned gorilla family. Spend one unforgettable hour observing them at close range before returning to celebrate with a hot meal and optional community walk.',
        meals: 'Breakfast, Packed Lunch & Dinner',
        lodge: 'Selected Bwindi Forest Lodge',
        acts: ['UWA briefing', 'Mountain gorilla trek', 'Optional community walk'],
      },
      {
        day: 3,
        title: 'Return to Entebbe / Kampala (or Optional Kigali / Fly-In Return)',
        desc: 'Enjoy a relaxed morning mist view over the forest before driving back toward Entebbe International Airport for evening departures, or connect via scheduled domestic flight from Kisoro/Kihihi airstrip.',
        meals: 'Breakfast & Lunch',
        lodge: 'Departure',
        acts: ['Morning forest views', 'Return transfer'],
      },
    ],
    '5-day-murchison-falls-wildlife-safari': [
      {
        day: 1,
        title: 'Entebbe/Kampala to Ziwa Rhino Sanctuary & Murchison Falls',
        desc: 'Drive northwest to Ziwa Rhino Sanctuary for a guided on-foot tracking walk with southern white rhinos. Continue to Murchison Falls National Park and hike to the roaring Top of the Falls.',
        meals: 'Lunch & Dinner',
        lodge: 'Selected Nile Safari Lodge',
        acts: ['Ziwa rhino tracking on foot', 'Top of the Falls viewpoint'],
      },
      {
        day: 2,
        title: 'Northern Bank Game Drive & Nile Boat Cruise',
        desc: 'Set off at sunrise across Buligi savannahs searching for Rothschild’s giraffes, elephants, lions, and Jackson’s hartebeest. In the afternoon, cruise the Victoria Nile past hippos and crocodiles toward the base of Murchison Falls.',
        meals: 'Breakfast, Lunch & Dinner',
        lodge: 'Selected Nile Safari Lodge',
        acts: ['Sunrise game drive', 'Afternoon Nile boat launch'],
      },
      {
        day: 3,
        title: 'Nile Delta Birding Cruise & Evening Savannah Drive',
        desc: 'Morning delta cruise toward Lake Albert shores in search of the iconic Shoebill stork and prolific papyrus birdlife, followed by an unhurried golden-hour game drive.',
        meals: 'Breakfast, Lunch & Dinner',
        lodge: 'Selected Nile Safari Lodge',
        acts: ['Nile Delta Shoebill search', 'Golden-hour game drive'],
      },
      {
        day: 4,
        title: 'Budongo Forest Walk or Chimpanzee Tracking',
        desc: 'Explore the ancient mahogany groves of Budongo Forest Reserve in the southern park sector for primate tracking and forest birding before a tranquil riverside dinner.',
        meals: 'Breakfast, Lunch & Dinner',
        lodge: 'Selected Nile Safari Lodge',
        acts: ['Budongo forest trail', 'Primate & birding walk'],
      },
      {
        day: 5,
        title: 'Return Journey to Kampala / Entebbe',
        desc: 'Enjoy breakfast overlooking the Nile before a comfortable return drive to Kampala or Entebbe International Airport.',
        meals: 'Breakfast & Lunch',
        lodge: 'Departure',
        acts: ['Scenic return drive'],
      },
    ],
    '4-day-kibale-chimpanzee-tracking-safari': [
      {
        day: 1,
        title: 'Travel West to Fort Portal & Crater Lake Highlands',
        desc: 'Travel through lush tea plantations and rural Ugandan countryside to the crater-lake region near Fort Portal, settling into your forest or lakeside sanctuary.',
        meals: 'Lunch & Dinner',
        lodge: 'Selected Kibale / Crater Lodge',
        acts: ['Crater lake viewpoints', 'Evening relaxation'],
      },
      {
        day: 2,
        title: 'Kibale Chimpanzee Tracking & Bigodi Wetland Sanctuary',
        desc: 'Track wild chimpanzees through Kibale’s towering rainforest canopy in the morning. After lunch, join local community guides along the boardwalks of Bigodi Wetland Sanctuary for monkeys and Great Blue Turacos.',
        meals: 'Breakfast, Lunch & Dinner',
        lodge: 'Selected Kibale / Crater Lodge',
        acts: ['Chimpanzee tracking', 'Bigodi Wetland walk'],
      },
      {
        day: 3,
        title: 'Crater Lake Ridge Hike & Cultural Tasting',
        desc: 'Walk the scenic crater rim known as the "Top of the World", visit local vanilla and coffee growers, and enjoy a leisurely afternoon overlooking the Rwenzori foothills.',
        meals: 'Breakfast, Lunch & Dinner',
        lodge: 'Selected Kibale / Crater Lodge',
        acts: ['Crater rim walk', 'Local coffee experience'],
      },
      {
        day: 4,
        title: 'Return to Entebbe / Kampala',
        desc: 'Morning departure back to Entebbe or Kampala with craft stopovers along the way.',
        meals: 'Breakfast & Lunch',
        lodge: 'Departure',
        acts: ['Return transfer'],
      },
    ],
    '7-day-uganda-wildlife-and-gorilla-safari': [
      { day: 1, title: 'Entebbe to Kibale Forest', desc: 'Scenic drive west past tea estates to Kibale’s tropical forest edge.', meals: 'Lunch & Dinner', lodge: 'Kibale Forest Lodge', acts: ['Scenic drive', 'Crater viewpoint'] },
      { day: 2, title: 'Chimpanzee Tracking & Transfer to Queen Elizabeth', desc: 'Track chimpanzees in Kibale before driving south past the Rwenzori Mountains into Queen Elizabeth National Park.', meals: 'Breakfast, Lunch & Dinner', lodge: 'Queen Elizabeth Lodge', acts: ['Chimpanzee tracking', 'Evening game viewing'] },
      { day: 3, title: 'Kasenyi Game Drive & Kazinga Channel Cruise', desc: 'Sunrise game drive on the Kasenyi plains followed by an afternoon boat safari along the hippo-lined Kazinga Channel.', meals: 'Breakfast, Lunch & Dinner', lodge: 'Queen Elizabeth Lodge', acts: ['Kasenyi game drive', 'Kazinga boat cruise'] },
      { day: 4, title: 'Ishasha Tree-Climbing Lions to Bwindi', desc: 'Search Ishasha’s ancient fig trees for lounging lions en route to mist-covered Bwindi Impenetrable Forest.', meals: 'Breakfast, Lunch & Dinner', lodge: 'Bwindi Forest Lodge', acts: ['Ishasha sector drive', 'Bwindi arrival'] },
      { day: 5, title: 'Bwindi Mountain Gorilla Trekking', desc: 'Fulfil the bucket-list encounter walking through Bwindi’s montane rainforest to spend an hour with a wild gorilla family.', meals: 'Breakfast, Lunch & Dinner', lodge: 'Bwindi Forest Lodge', acts: ['Gorilla trekking', 'Lodge fireside evening'] },
      { day: 6, title: 'Bwindi to Lake Mburo National Park', desc: 'Travel east to Lake Mburo’s acacia savannahs for zebra and eland sightings on an afternoon boat or game drive.', meals: 'Breakfast, Lunch & Dinner', lodge: 'Lake Mburo Lodge', acts: ['Acacia savannah drive', 'Zebra & giraffe viewing'] },
      { day: 7, title: 'Guided Morning Walk & Return to Entebbe', desc: 'Begin with a guided walking safari at Lake Mburo before returning via the Equator to Entebbe.', meals: 'Breakfast & Lunch', lodge: 'Departure', acts: ['Walking safari', 'Equator stop'] },
    ],
    '10-day-ultimate-uganda-safari': [
      { day: 1, title: 'Arrival in Entebbe', desc: 'Warm airport welcome and transfer to your serene Lake Victoria hotel.', meals: 'Bed & Breakfast', lodge: 'Entebbe Boutique Hotel', acts: ['Airport meet & greet'] },
      { day: 2, title: 'Ziwa Rhinos to Murchison Falls', desc: 'Track white rhinos on foot at Ziwa and visit the top of Murchison Falls.', meals: 'Breakfast, Lunch & Dinner', lodge: 'Murchison Nile Lodge', acts: ['Rhino tracking', 'Top of the Falls'] },
      { day: 3, title: 'Murchison Savannah & Nile Boat Launch', desc: 'Dawn game drive on the northern bank and afternoon launch cruise to the falls base.', meals: 'Breakfast, Lunch & Dinner', lodge: 'Murchison Nile Lodge', acts: ['Game drive', 'Nile boat cruise'] },
      { day: 4, title: 'Albertine Escarpment to Kibale', desc: 'Scenic Albertine Rift escarpment views continuing south to Fort Portal and Kibale.', meals: 'Breakfast, Lunch & Dinner', lodge: 'Kibale Lodge', acts: ['Rift valley views'] },
      { day: 5, title: 'Chimpanzee Tracking & Bigodi Walk', desc: 'Morning chimpanzee trek and afternoon Bigodi Wetland birding walk.', meals: 'Breakfast, Lunch & Dinner', lodge: 'Kibale Lodge', acts: ['Chimpanzee tracking', 'Bigodi walk'] },
      { day: 6, title: 'Queen Elizabeth & Kazinga Channel', desc: 'Transfer to Queen Elizabeth for an afternoon Kazinga Channel wildlife cruise.', meals: 'Breakfast, Lunch & Dinner', lodge: 'Queen Elizabeth Lodge', acts: ['Kazinga boat cruise'] },
      { day: 7, title: 'Ishasha Tree-Climbing Lions to Bwindi', desc: 'Game drive through Ishasha sector before climbing into Bwindi’s forest ridges.', meals: 'Breakfast, Lunch & Dinner', lodge: 'Bwindi Lodge', acts: ['Ishasha lions', 'Bwindi arrival'] },
      { day: 8, title: 'Gorilla Trekking & Lake Bunyonyi', desc: 'Morning mountain gorilla trek in Bwindi, then unwind beside tranquil Lake Bunyonyi.', meals: 'Breakfast, Lunch & Dinner', lodge: 'Lake Bunyonyi Retreat', acts: ['Gorilla trekking', 'Lake Bunyonyi transfer'] },
      { day: 9, title: 'Lake Bunyonyi Islands & Canoeing', desc: 'Morning dugout canoe paddle across misty islands and peaceful lakeside rest.', meals: 'Breakfast, Lunch & Dinner', lodge: 'Lake Bunyonyi Retreat', acts: ['Dugout canoeing', 'Island visit'] },
      { day: 10, title: 'Return to Entebbe via Equator', desc: 'Return drive (or optional scheduled flight) to Entebbe for outbound connections.', meals: 'Breakfast & Lunch', lodge: 'Departure', acts: ['Equator stopover', 'Airport transfer'] },
    ],
    'custom-uganda-safari': [
      { day: 1, title: 'Flexible Arrival & Custom Route Start', desc: 'Tailored airport reception in Entebbe or Kigali with bespoke pacing.', meals: 'Customised', lodge: 'Your Preferred Tier', acts: ['Private briefing', 'Bespoke transfer'] },
      { day: 2, title: 'Selected Park & Wildlife Immersion', desc: 'Every day is designed around your chosen parks—Kidepo, Bwindi, Kibale, Murchison, Rwenzori, or Jinja.', meals: 'Customised', lodge: 'Handpicked Lodges', acts: ['Tailored game drives or treks'] },
    ],
  };

  for (const pkg of insertedPackages) {
    const [itin] = await db
      .insert(itineraries)
      .values({
        packageId: pkg.id,
        title: `${pkg.title} – Day-by-Day Route`,
        notes: 'Indicative sample itinerary; adaptable by our safari specialists to match flight times and lodge availability.',
      })
      .returning();

    const days = itineraryData[pkg.slug] ?? [];
    if (days.length > 0) {
      await db.insert(itineraryDays).values(
        days.map((d) => ({
          itineraryId: itin.id,
          dayNumber: d.day,
          title: d.title,
          description: d.desc,
          meals: d.meals,
          accommodation: d.lodge,
          activities: d.acts,
        }))
      );
    }
  }

  await db.insert(gallery).values([
    {
      title: 'Bwindi Silverback in Morning Mist',
      category: 'Gorilla Trekking',
      mediaType: 'image',
      mediaUrl: IMAGES.gorillaBwindi,
      caption: 'A mountain gorilla silverback resting amid ancient ferns in Bwindi Impenetrable National Park.',
      location: 'Bwindi Impenetrable National Park',
      isFeatured: true,
    },
    {
      title: 'Sunrise Herd Across the Savannah',
      category: 'Wildlife',
      mediaType: 'image',
      mediaUrl: IMAGES.heroSavannah,
      caption: 'Elephants crossing golden grasslands beneath acacia trees at daybreak.',
      location: 'Queen Elizabeth & Murchison Plains',
      isFeatured: true,
    },
    {
      title: 'Thunder of Murchison Gorge',
      category: 'Landscapes',
      mediaType: 'image',
      mediaUrl: IMAGES.murchisonFalls,
      caption: 'The White Nile surging through a narrow cleft into rainbow mist.',
      location: 'Murchison Falls National Park',
      isFeatured: true,
    },
    {
      title: 'Ishasha Fig-Tree Lioness',
      category: 'Wildlife',
      mediaType: 'image',
      mediaUrl: IMAGES.queenElizabethLions,
      caption: 'Famous tree-climbing lions resting in sycamore fig branches in southern Queen Elizabeth.',
      location: 'Ishasha Sector, Queen Elizabeth NP',
      isFeatured: true,
    },
    {
      title: 'Kibale Forest Canopy Chimpanzee',
      category: 'Wildlife',
      mediaType: 'image',
      mediaUrl: IMAGES.kibaleChimp,
      caption: 'Wild chimpanzee bathed in golden sunbeams inside Kibale rainforest.',
      location: 'Kibale National Park',
      isFeatured: true,
    },
    {
      title: 'Dawn Canoe on Lake Bunyonyi',
      category: 'Cultural Experiences',
      mediaType: 'image',
      mediaUrl: IMAGES.lakeBunyonyi,
      caption: 'Traditional dugout canoe gliding through silver mist on Lake Bunyonyi.',
      location: 'Lake Bunyonyi, Kabale',
      isFeatured: true,
    },
    {
      title: 'Kidepo Valley 4x4 Expedition',
      category: 'Safari Adventures',
      mediaType: 'image',
      mediaUrl: IMAGES.kidepoExpedition,
      caption: 'Custom pop-up roof safari cruiser overlooking Kidepo’s vast golden plains at sunset.',
      location: 'Kidepo Valley National Park',
      isFeatured: true,
    },
    {
      title: 'Lantern-Lit Forest Eco-Suite',
      category: 'Accommodation',
      mediaType: 'image',
      mediaUrl: IMAGES.luxuryLodge,
      caption: 'Handcrafted timber deck overlooking misty Ugandan hills at dusk.',
      location: 'Bwindi Highlands',
      isFeatured: true,
    },
    {
      title: 'Kazinga Channel Golden Hour Cruise',
      category: 'Safari Adventures',
      mediaType: 'image',
      mediaUrl: IMAGES.boatCruise,
      caption: 'Afternoon safari boat launch passing hippo pods and African fish eagles.',
      location: 'Kazinga Channel',
      isFeatured: true,
    },
    {
      title: 'Rwenzori Alpine Lobelia Valley',
      category: 'Landscapes',
      mediaType: 'image',
      mediaUrl: IMAGES.rwenzoriTrek,
      caption: 'Trekkers ascending beneath dramatic sunlit clouds in the Mountains of the Moon.',
      location: 'Rwenzori Mountains',
      isFeatured: true,
    },
  ]);

  await db.insert(testimonials).values([
    {
      guestName: 'Sample Guest Review — International Traveller',
      guestOrigin: 'London, United Kingdom (Placeholder)',
      safariTaken: '7-Day Uganda Wildlife and Gorilla Safari',
      quote:
        'Demonstration testimonial placeholder: Replace this sample entry with verified feedback from your Trek Uganda Wildlife Safaris guests inside the Admin Dashboard.',
      rating: 5,
      isPlaceholder: true,
      isPublished: true,
    },
    {
      guestName: 'Sample Guest Review — Family Safari',
      guestOrigin: 'Kampala, Uganda (Placeholder)',
      safariTaken: '5-Day Murchison Falls Wildlife Safari',
      quote:
        'Demonstration testimonial placeholder: Genuine client stories, trip highlights, and authentic photographs can be published and curated here once supplied.',
      rating: 5,
      isPlaceholder: true,
      isPublished: true,
    },
    {
      guestName: 'Sample Guest Review — Primate Expedition',
      guestOrigin: 'Boston, United States (Placeholder)',
      safariTaken: '10-Day Ultimate Uganda Safari',
      quote:
        'Demonstration testimonial placeholder: Edit or replace with verified guest reviews in Admin > Testimonials so visitors never see unverified claims.',
      rating: 5,
      isPlaceholder: true,
      isPublished: true,
    },
  ]);

  await db.insert(blogPosts).values([
    {
      slug: 'ultimate-guide-to-gorilla-trekking-in-uganda',
      title: 'The Ultimate Guide to Gorilla Trekking in Uganda',
      category: 'Gorilla Trekking',
      excerpt:
        'Everything international and local travellers need to know about Bwindi sectors, permits, fitness preparation, packing, and ethical viewing etiquette.',
      content: `Walking through the emerald undergrowth of Bwindi Impenetrable National Park to meet a wild mountain gorilla family is one of wildlife travel’s most profound hours.\n\nChoosing Your Bwindi Sector:\nBwindi is divided into four trekking hubs—Buhoma in the north, Ruhija in the east, and Rushaga and Nkuringo in the south. Selecting accommodation inside the exact sector of your permit ensures a calm, short morning transfer to the ranger briefing.\n\nPermits & Planning Ahead:\nUganda Wildlife Authority limits each habituated gorilla family to eight visitors per day. Booking four to six months ahead is strongly advised for the peak dry windows of June–September and December–February.\n\nWhat to Bring on the Trail:\nSturdy waterproof hiking boots, gaiters or long socks, lightweight rain shell, gardening gloves for gripping trailing vines, and at least two litres of drinking water. Hiring a local porter at the trailhead both supports village livelihoods and eases steep slopes.`,
      featuredImage: IMAGES.gorillaBwindi,
      seoTitle: 'The Ultimate Guide to Gorilla Trekking in Uganda | Trek Uganda',
      metaDescription:
        'Plan your Bwindi gorilla trekking adventure in Uganda with advice on sectors, permits, best seasons, packing lists, and ranger etiquette.',
      authorName: 'Trek Uganda Editorial Desk',
      readTimeMinutes: 6,
      isPublished: true,
    },
    {
      slug: 'best-national-parks-to-visit-in-uganda',
      title: 'Best National Parks to Visit in Uganda',
      category: 'Destinations',
      excerpt:
        'From misty rainforests and thundering Nile gorges to remote Kidepo plains, compare Uganda’s signature national parks.',
      content: `Few countries pack as much ecological drama into a compact footprint as Uganda. Whether you have four days or two weeks, combining contrasting habitats creates a richer safari.\n\n1. Bwindi Impenetrable National Park: Unmatched for mountain gorilla trekking and Albertine Rift birding.\n2. Murchison Falls National Park: Dramatic Nile waterfalls, boat launches, and northern savannah big game.\n3. Queen Elizabeth National Park: Kazinga Channel hippos, volcanic crater lakes, and Ishasha’s tree-climbing lions.\n4. Kibale National Park: East Africa’s richest primate forest for chimpanzee tracking.\n5. Kidepo Valley National Park: Remote, cinematic wilderness in northeastern Karamoja.`,
      featuredImage: IMAGES.murchisonFalls,
      seoTitle: 'Best National Parks to Visit in Uganda | Uganda Safari Tours',
      metaDescription:
        'Explore Uganda’s top national parks including Bwindi, Murchison Falls, Queen Elizabeth, Kibale, and Kidepo Valley.',
      authorName: 'Trek Uganda Editorial Desk',
      readTimeMinutes: 5,
      isPublished: true,
    },
    {
      slug: 'what-to-pack-for-an-african-safari',
      title: 'What to Pack for an African Safari in Uganda',
      category: 'Travel Preparation',
      excerpt:
        'Practical packing tips balancing cool misty rainforest mornings in Bwindi with warm golden savannah drives.',
      content: `Because a classic Ugandan safari travels from equatorial savannahs up to cool montane rainforests above 2,000 metres, smart layering makes every day comfortable.\n\nSavannah Essentials:\nChoose breathable neutral khakis, olive, and stone tones for game drives, paired with a wide-brimmed hat, polarized sunglasses, binoculars, and dust-protective camera pouches.\n\nRainforest Trekking Gear:\nAdd waterproof hiking boots already broken in at home, wool socks, a packable rain jacket, long-sleeved moisture-wicking shirts, and a warm fleece for crisp Bwindi and Lake Bunyonyi evenings.`,
      featuredImage: IMAGES.kidepoExpedition,
      seoTitle: 'What to Pack for an African Safari in Uganda | Safari Checklist',
      metaDescription:
        'Complete Uganda safari packing guide covering gorilla trekking boots, savannah layers, camera protection, and travel essentials.',
      authorName: 'Trek Uganda Editorial Desk',
      readTimeMinutes: 4,
      isPublished: true,
    },
    {
      slug: 'best-time-to-visit-uganda',
      title: 'Best Time to Visit Uganda for Wildlife & Gorillas',
      category: 'Planning & Seasons',
      excerpt:
        'Understand Uganda’s two dry seasons, emerald green months, migratory birding windows, and year-round gorilla trekking.',
      content: `Situated astride the Equator, Uganda is a year-round destination with temperate highland climates and welcoming sunshine.\n\nDry Seasons (June–August & December–February):\nForest trails in Bwindi and Kibale are firmer underfoot, and savannah wildlife gathers predictably around rivers and waterholes—making these the most popular months for gorilla trekking and photography.\n\nEmerald Green Seasons (March–May & September–November):\nLush landscapes, dramatic skies, migratory bird species, and quieter parks create rewarding journeys for unhurried travellers and birders.`,
      featuredImage: IMAGES.heroSavannah,
      seoTitle: 'Best Time to Visit Uganda for Gorilla & Wildlife Safaris',
      metaDescription:
        'Discover Uganda’s dry and green safari seasons for Bwindi gorilla trekking, savannah game drives, and bird watching.',
      authorName: 'Trek Uganda Editorial Desk',
      readTimeMinutes: 4,
      isPublished: true,
    },
    {
      slug: 'chimpanzee-tracking-in-kibale-forest',
      title: 'Chimpanzee Tracking in Kibale Forest: What to Expect',
      category: 'Primate Safaris',
      excerpt:
        'Go inside East Africa’s primate capital—how tracking works, morning vs afternoon sessions, and pairing with Bigodi Wetland.',
      content: `Before you even glimpse a silhouette in the high fig canopy, you hear Kibale’s chimpanzees—pant-hoots echoing through sunlit mist.\n\nStandard Tracking vs Habituation:\nStandard morning or afternoon tracking offers one magical hour once a troop is located. For deeper photography or behavioural study, the full-day Chimpanzee Habituation Experience follows researchers from nest to nest.\n\nDon’t Miss Bigodi Wetland:\nJust outside the park gate, Bigodi Wetland Sanctuary protects papyrus swamps where local guides spot red-tailed monkeys, black-and-white colobus, and dazzling Great Blue Turacos.`,
      featuredImage: IMAGES.kibaleChimp,
      seoTitle: 'Chimpanzee Tracking in Kibale Forest National Park Uganda',
      metaDescription:
        'Guide to chimpanzee tracking and habituation in Kibale National Park, Uganda, plus Bigodi Wetland Sanctuary.',
      authorName: 'Trek Uganda Editorial Desk',
      readTimeMinutes: 5,
      isPublished: true,
    },
    {
      slug: 'exploring-murchison-falls-national-park',
      title: 'Exploring Murchison Falls National Park & the River Nile',
      category: 'Destinations',
      excerpt:
        'Discover why combining northern-bank game drives, Nile boat launches, and Ziwa rhino walks makes Murchison unforgettable.',
      content: `Watching the entire volume of the Victoria Nile compress through a rocky seven-metre cleft and plunge forty-three metres into Devil’s Cauldron is unforgettable.\n\nBeyond the Falls:\nCross to the northern savannah sector for dawn drives beneath borassus palms—spot elephants, giraffes, lions, leopards, and Uganda kob—then relax aboard an afternoon river boat watching hippos and Nile crocodiles line the banks.`,
      featuredImage: IMAGES.boatCruise,
      seoTitle: 'Exploring Murchison Falls National Park | Murchison Falls Safaris',
      metaDescription:
        'Plan a safari to Murchison Falls National Park in Uganda with Nile boat cruises, northern-bank game drives, and Ziwa rhinos.',
      authorName: 'Trek Uganda Editorial Desk',
      readTimeMinutes: 5,
      isPublished: true,
    },
  ]).onConflictDoNothing();
}
