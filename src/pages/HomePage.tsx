import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Binoculars,
  Calendar,
  Car,
  Check,
  ChevronRight,
  Compass,
  HeartHandshake,
  Home,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { ResilientImage } from '../components/ResilientImage';
import { PackageCard } from '../components/PackageCard';
import { UgandaInteractiveMap } from '../components/UgandaInteractiveMap';
import { buildWhatsAppSafariUrl } from '../components/WhatsAppFloatingButton';
import { BUNDLED_IMAGES } from '../lib/assetUrl';
import type { GalleryItem } from '../types/safari';

const WHY_CHOOSE_ITEMS = [
  {
    icon: Compass,
    title: 'Personalised Safari Experiences',
    description:
      'Every itinerary is shaped around your pace, interests, and preferred Ugandan parks rather than rigid group schedules.',
  },
  {
    icon: Binoculars,
    title: 'Knowledgeable Local Guides',
    description:
      'Travel alongside experienced Ugandan driver-guides who bring wildlife behaviour, bird calls, and local heritage to life.',
  },
  {
    icon: Car,
    title: 'Comfortable Safari Transport',
    description:
      'Purpose-built 4x4 safari Land Cruisers with pop-up viewing roofs, window seating, and reliable suspension for park roads.',
  },
  {
    icon: Home,
    title: 'Carefully Selected Accommodation',
    description:
      'From intimate forest eco-lodges near Bwindi trailheads to scenic savannah camps overlooking the Nile and Kazinga Channel.',
  },
  {
    icon: HeartHandshake,
    title: 'Authentic Ugandan Experiences',
    description:
      'Thoughtful community encounters that honour local traditions and direct fair tourism support into rural host communities.',
  },
  {
    icon: ShieldCheck,
    title: 'Responsible Tourism',
    description:
      'Strict adherence to Uganda Wildlife Authority trekking distances, conservation guidelines, and low-footprint park practices.',
  },
  {
    icon: Calendar,
    title: 'Flexible Travel Arrangements',
    description:
      'Adaptable dates, road or scheduled fly-in transfers, and responsive support for international and Ugandan travellers.',
  },
];

const GALLERY_CATEGORIES = [
  'All',
  'Wildlife',
  'Gorilla Trekking',
  'Landscapes',
  'Safari Adventures',
  'Cultural Experiences',
  'Accommodation',
];

export function HomePage() {
  const { settings, packages, destinations, experiences, gallery, blogPosts, testimonials, loading } =
    useCatalog();
  const navigate = useNavigate();

  const [searchDestination, setSearchDestination] = useState('');
  const [searchExperience, setSearchExperience] = useState('');
  const [searchDate, setSearchDate] = useState('');
  const [searchTravellers, setSearchTravellers] = useState('2');

  const [galleryCategory, setGalleryCategory] = useState('All');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const heroImage = settings.hero_image || BUNDLED_IMAGES.heroSavannah;
  const heroHeadline = settings.hero_headline || 'DISCOVER THE WILD. EXPERIENCE UGANDA.';
  const heroSubheadline =
    settings.hero_subheadline ||
    'From mist-covered forests to golden savannahs, discover extraordinary wildlife, breathtaking landscapes and unforgettable adventures in the Pearl of Africa.';
  const introHeadline = settings.intro_headline || 'Some Journeys Stay With You Forever.';
  const introBody =
    settings.intro_body ||
    'Uganda holds a rare concentration of Africa’s most moving wilderness encounters. Within one remarkable country, ancient montane rainforests shelter endangered mountain gorillas, the River Nile thunders through Murchison Gorge, and golden savannahs carry herds of elephants beneath the snow-dusted Rwenzori peaks.';

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchDestination) params.set('destination', searchDestination);
    if (searchExperience) params.set('experience', searchExperience);
    if (searchDate) params.set('date', searchDate);
    if (searchTravellers) params.set('travellers', searchTravellers);
    navigate(`/safaris?${params.toString()}`);
  };

  const filteredGallery =
    galleryCategory === 'All'
      ? gallery.slice(0, 8)
      : gallery.filter((g) => g.category === galleryCategory).slice(0, 8);

  const whatsappDirect = buildWhatsAppSafariUrl({
    whatsappNumber: settings.whatsapp_number,
    enquiry: 'I would like to plan a bespoke Uganda wildlife safari.',
  });

  return (
    <div className="bg-[#F5F2E9] text-[#1B2921]">
      {/* SECTION B: CINEMATIC HERO SECTION */}
      <section className="relative min-h-[88vh] sm:min-h-[92vh] flex items-center pt-20 pb-28 overflow-hidden bg-[#102D22]">
        <div className="absolute inset-0">
          <ResilientImage
            src={heroImage}
            alt="African elephants walking across Uganda savannah at sunrise"
            loading="eager"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#102D22]/90 via-[#102D22]/45 to-[#102D22]/55" />
        </div>

        <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            <p className="text-xs sm:text-sm font-medium tracking-[0.18em] uppercase text-[#D6A84E] mb-4">
              Trek Uganda Wildlife Safaris · Pearl of Africa
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-semibold text-[#F5F2E9] leading-[1.08] tracking-tight text-balance">
              {heroHeadline}
            </h1>
            <p className="mt-6 text-base sm:text-lg text-[#F5F2E9]/90 leading-relaxed max-w-2xl">
              {heroSubheadline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/safaris"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded bg-[#D6A84E] text-[#102D22] text-sm font-semibold tracking-wide hover:bg-[#e1b763] transition-colors whitespace-nowrap"
              >
                Explore Our Safaris
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded border border-[#F5F2E9]/50 text-[#F5F2E9] text-sm font-semibold tracking-wide hover:bg-[#F5F2E9]/10 transition-colors whitespace-nowrap"
              >
                Plan Your Adventure
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION C: FLOATING SAFARI SEARCH PANEL */}
      <section aria-label="Safari search" className="relative z-20 -mt-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1200px] mx-auto bg-white rounded-xl border border-[#102D22]/10 shadow-xl p-5 sm:p-6">
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div>
              <label htmlFor="search-dest" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                Destination
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#183D2E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="search-dest"
                  value={searchDestination}
                  onChange={(e) => setSearchDestination(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg text-[#1B2921] focus:outline-none focus:border-[#102D22]"
                >
                  <option value="">All Uganda Parks</option>
                  {destinations.map((d) => (
                    <option key={d.id} value={d.name.split(' ')[0]}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="search-exp" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                Safari Experience
              </label>
              <select
                id="search-exp"
                value={searchExperience}
                onChange={(e) => setSearchExperience(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg text-[#1B2921] focus:outline-none focus:border-[#102D22]"
              >
                <option value="">Any Experience</option>
                {experiences.map((exp) => (
                  <option key={exp.id} value={exp.title}>
                    {exp.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="search-date" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                Preferred Date
              </label>
              <input
                id="search-date"
                type="date"
                value={searchDate}
                onChange={(e) => setSearchDate(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg text-[#1B2921] focus:outline-none focus:border-[#102D22]"
              />
            </div>

            <div>
              <label htmlFor="search-travellers" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                Travellers
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-[#183D2E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="search-travellers"
                  value={searchTravellers}
                  onChange={(e) => setSearchTravellers(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg text-[#1B2921] focus:outline-none focus:border-[#102D22]"
                >
                  <option value="1">1 Traveller (Solo)</option>
                  <option value="2">2 Travellers</option>
                  <option value="4">4 Travellers</option>
                  <option value="6">6+ Group / Family</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#102D22] text-[#F5F2E9] text-sm font-semibold hover:bg-[#183D2E] transition-colors h-[42px] whitespace-nowrap"
            >
              <Search className="w-4 h-4 text-[#D6A84E]" />
              Search Safaris
            </button>
          </form>
        </div>
      </section>

      {/* SECTION D: INTRODUCTION */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#183D2E] mb-3">
              Welcome to Uganda
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#102D22] leading-tight text-balance">
              {introHeadline}
            </h2>
            <p className="mt-6 text-base leading-relaxed text-[#1B2921]/85">{introBody}</p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-[#102D22]/10 text-sm text-[#1B2921]/85">
              <div className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#183D2E] shrink-0 mt-1" />
                <span>Private 4x4 journeys for international &amp; Ugandan guests</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#183D2E] shrink-0 mt-1" />
                <span>Direct planning &amp; transparent itineraries</span>
              </div>
            </div>
            <div className="mt-8 flex items-center gap-4">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-5 py-3 rounded bg-[#102D22] text-[#F5F2E9] text-sm font-semibold hover:bg-[#183D2E] transition-colors whitespace-nowrap"
              >
                About Trek Uganda
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#102D22] hover:text-[#D6A84E] transition-colors whitespace-nowrap"
              >
                Speak with a specialist
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4 min-h-[380px]">
            <div className="rounded-xl overflow-hidden bg-[#E8E3D5]">
              <ResilientImage
                src={BUNDLED_IMAGES.gorillaBwindi}
                alt="Mountain gorilla silverback in Bwindi forest"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-xl overflow-hidden bg-[#E8E3D5] mt-8">
              <ResilientImage
                src={BUNDLED_IMAGES.luxuryLodge}
                alt="Safari eco-lodge suite overlooking Ugandan highlands"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION E: SAFARI EXPERIENCES */}
      <section className="py-20 bg-[#E8E3D5]/65 px-4 sm:px-6 lg:px-8 border-y border-[#102D22]/10">
        <div className="max-w-[1320px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#183D2E] mb-2">
                Curated Adventures
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#102D22] text-balance">
                Signature Uganda Safari Experiences
              </h2>
            </div>
            <Link
              to="/experiences"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#102D22] hover:text-[#183D2E] whitespace-nowrap"
            >
              View All Experiences
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {experiences.map((exp) => (
              <Link
                key={exp.id}
                to={`/experiences?focus=${exp.slug}`}
                className="group bg-white rounded-xl overflow-hidden border border-[#102D22]/10 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-[#102D22]">
                    <ResilientImage
                      src={exp.image}
                      alt={exp.title}
                      fallbackTitle={exp.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-lg font-semibold text-[#102D22]">
                      {exp.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#1B2921]/80 leading-relaxed line-clamp-3">
                      {exp.shortDescription}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 pt-2 flex items-center gap-1.5 text-xs font-semibold text-[#183D2E] group-hover:text-[#D6A84E] transition-colors">
                  Explore experience
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION F: FEATURED SAFARI PACKAGES */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1320px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#183D2E] mb-2">
                Itineraries &amp; Sample Routes
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#102D22] text-balance">
                Featured Uganda Safari Packages
              </h2>
              <p className="mt-2 text-sm text-[#1B2921]/75 max-w-2xl">
                Sample itineraries and indicative pricing below can be tailored to your travel dates, group size, and preferred lodge tier.
              </p>
            </div>
            <Link
              to="/safaris"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#102D22] hover:text-[#183D2E] whitespace-nowrap"
            >
              Browse All Packages
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-[460px] rounded-xl bg-[#E8E3D5] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {packages.slice(0, 6).map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION G: DESTINATIONS */}
      <section className="py-20 sm:py-24 bg-[#102D22] text-[#F5F2E9] px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1320px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D6A84E] mb-2">
                National Parks &amp; Landscapes
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F2E9] text-balance">
                Explore Uganda’s Wild Destinations
              </h2>
            </div>
            <Link
              to="/destinations"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D6A84E] hover:underline whitespace-nowrap"
            >
              All 9 Destinations
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {destinations.map((dest) => (
              <article
                key={dest.id}
                className="group relative rounded-xl overflow-hidden min-h-[360px] flex flex-col justify-end border border-white/10 bg-[#183D2E]"
              >
                <div className="absolute inset-0">
                  <ResilientImage
                    src={dest.heroImage}
                    alt={dest.name}
                    fallbackTitle={dest.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#102D22] via-[#102D22]/65 to-transparent" />
                </div>

                <div className="relative z-10 p-6 space-y-3">
                  <p className="text-xs font-medium text-[#D6A84E]">{dest.region}</p>
                  <h3 className="font-display text-2xl font-semibold text-[#F5F2E9]">
                    {dest.name}
                  </h3>
                  <p className="text-sm text-[#F5F2E9]/85 line-clamp-2 leading-relaxed">
                    {dest.shortDescription}
                  </p>
                  <p className="text-xs text-[#F5F2E9]/70">
                    Highlights: {dest.wildlifeHighlights.slice(0, 3).join(' · ')}
                  </p>
                  <div className="pt-2">
                    <Link
                      to={`/destinations/${dest.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D6A84E] hover:text-[#F5F2E9] transition-colors"
                    >
                      View Destination
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION H: WHY CHOOSE US */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-b border-[#102D22]/10">
        <div className="max-w-[1320px] mx-auto">
          <div className="max-w-2xl mb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#183D2E] mb-2">
              Our Approach
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#102D22] text-balance">
              Why Travel With Trek Uganda Wildlife Safaris
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="space-y-3 pt-4 border-t border-[#102D22]/12">
                  <Icon className="w-6 h-6 text-[#183D2E]" strokeWidth={1.6} />
                  <h3 className="font-display text-lg font-semibold text-[#102D22]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#1B2921]/80 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION I: INTERACTIVE UGANDA MAP */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1320px] mx-auto">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#183D2E] mb-2">
              Explore By Region
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#102D22] text-balance">
              Interactive Uganda Safari Map
            </h2>
            <p className="mt-2 text-sm text-[#1B2921]/80">
              Select any national park or lake sanctuary below to inspect wildlife highlights, activities, and matching itineraries.
            </p>
          </div>
          <UgandaInteractiveMap destinations={destinations} packages={packages} />
        </div>
      </section>

      {/* SECTION J: PHOTO AND VIDEO GALLERY */}
      <section className="py-20 bg-[#E8E3D5]/60 px-4 sm:px-6 lg:px-8 border-y border-[#102D22]/10">
        <div className="max-w-[1320px] mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#183D2E] mb-2">
                Field Photography
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#102D22]">
                Moments From the Pearl of Africa
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-lg border border-[#102D22]/10">
              {GALLERY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setGalleryCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    galleryCategory === cat
                      ? 'bg-[#102D22] text-[#F5F2E9]'
                      : 'text-[#1B2921]/75 hover:text-[#102D22]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredGallery.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-[#102D22] text-left focus-visible:outline-2 focus-visible:outline-[#D6A84E]"
              >
                <ResilientImage
                  src={item.mediaUrl}
                  alt={item.title}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#102D22]/85 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
                <div className="absolute bottom-0 inset-x-0 p-4">
                  <p className="text-[11px] text-[#D6A84E] font-medium">{item.category}</p>
                  <p className="font-display text-sm font-semibold text-[#F5F2E9] truncate">
                    {item.title}
                  </p>
                </div>
              </button>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-[#102D22]/25 text-sm font-semibold text-[#102D22] hover:border-[#102D22] transition-colors"
            >
              Open Full Gallery
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION K: GUEST STORIES & COMMITMENTS */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1320px] mx-auto">
          {(() => {
            const verifiedReviews = testimonials.filter((t) => !t.isPlaceholder);
            if (verifiedReviews.length > 0) {
              return (
                <>
                  <div className="max-w-2xl mb-12">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#183D2E] mb-2">
                      Guest Perspectives
                    </p>
                    <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#102D22]">
                      Traveller Stories &amp; Reviews
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {verifiedReviews.slice(0, 3).map((t) => (
                      <blockquote
                        key={t.id}
                        className="bg-white rounded-xl p-6 border border-[#102D22]/10 flex flex-col justify-between"
                      >
                        <div className="space-y-4">
                          <div className="text-xs text-[#183D2E] font-medium">
                            {t.safariTaken}
                          </div>
                          <p className="text-sm leading-relaxed text-[#1B2921]/90 italic">
                            “{t.quote}”
                          </p>
                        </div>
                        <footer className="mt-6 pt-4 border-t border-[#102D22]/10">
                          <p className="font-display text-sm font-semibold text-[#102D22]">
                            {t.guestName}
                          </p>
                          <p className="text-xs text-[#1B2921]/65">{t.guestOrigin}</p>
                        </footer>
                      </blockquote>
                    ))}
                  </div>
                </>
              );
            }

            return (
              <div className="bg-white rounded-2xl p-8 sm:p-12 border border-[#102D22]/10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#183D2E]">
                    Safari Standard
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#102D22] text-balance">
                    Crafted Around Unhurried Field Time &amp; Direct Local Care
                  </h2>
                  <p className="text-sm sm:text-base text-[#1B2921]/80 leading-relaxed">
                    From securing Uganda Wildlife Authority gorilla and chimpanzee permits in advance to pairing every private 4x4 journey with experienced local guides, our team oversees every stage from Entebbe arrival to farewell.
                  </p>
                </div>
                <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
                  <Link
                    to="/book"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-[#102D22] text-[#F5F2E9] text-sm font-semibold hover:bg-[#183D2E] transition-colors"
                  >
                    Request a Tailored Itinerary
                    <ArrowRight className="w-4 h-4 text-[#D6A84E]" />
                  </Link>
                  <a
                    href={buildWhatsAppSafariUrl({
                      whatsappNumber: settings.whatsapp_number,
                      enquiry: 'Hello, I would like to discuss planning a private Uganda safari.',
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded border border-[#102D22]/20 text-[#102D22] text-sm font-semibold hover:border-[#102D22] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#183D2E]" />
                    Message Our Safari Desk
                  </a>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* SECTION L: BLOG AND TRAVEL GUIDES */}
      <section className="py-20 bg-white px-4 sm:px-6 lg:px-8 border-t border-[#102D22]/10">
        <div className="max-w-[1320px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#183D2E] mb-2">
                Safari Journal
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#102D22]">
                Uganda Travel Guides &amp; Field Notes
              </h2>
            </div>
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#102D22] hover:text-[#183D2E] whitespace-nowrap"
            >
              Read All Guides
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts.slice(0, 3).map((post) => (
              <article key={post.id} className="group flex flex-col justify-between">
                <div>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="block aspect-[4/3] rounded-xl overflow-hidden bg-[#E8E3D5] mb-4"
                  >
                    <ResilientImage
                      src={post.featuredImage}
                      alt={post.title}
                      fallbackTitle={post.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>
                  <div className="flex items-center gap-2 text-xs text-[#183D2E] font-medium mb-2">
                    <span>{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readTimeMinutes} min read</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#102D22] leading-snug">
                    <Link to={`/blog/${post.slug}`} className="hover:text-[#183D2E]">
                      {post.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm text-[#1B2921]/80 line-clamp-3 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
                <Link
                  to={`/blog/${post.slug}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#102D22] hover:text-[#D6A84E]"
                >
                  Read Guide
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION M: FINAL CALL TO ACTION */}
      <section className="relative py-24 px-4 sm:px-6 lg:px-8 bg-[#183D2E] text-[#F5F2E9] overflow-hidden">
        <div className="absolute inset-0 opacity-25">
          <ResilientImage
            src={BUNDLED_IMAGES.kidepoExpedition}
            alt="Safari 4x4 overlooking Kidepo Valley at sunset"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A84E] mb-3">
            Begin Planning
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F5F2E9] text-balance">
            Your Ugandan Adventure Starts Here.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#F5F2E9]/85 leading-relaxed">
            Let us help you create an unforgettable journey through the Pearl of Africa.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded bg-[#D6A84E] text-[#102D22] text-sm font-semibold hover:bg-[#e1b763] transition-colors whitespace-nowrap"
            >
              Plan Your Safari
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={whatsappDirect}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded border border-[#F5F2E9]/50 text-[#F5F2E9] text-sm font-semibold hover:bg-[#F5F2E9]/10 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-[#D6A84E]" />
              Chat With Us On WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Lightbox Viewer */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          className="fixed inset-0 z-50 bg-[#102D22]/92 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="max-w-4xl w-full bg-[#102D22] border border-white/15 rounded-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 text-[#F5F2E9]">
              <div>
                <p className="text-xs text-[#D6A84E]">{lightboxItem.category}</p>
                <h3 className="font-display text-lg font-semibold">{lightboxItem.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close lightbox"
                className="p-2 rounded hover:bg-white/10 text-[#F5F2E9]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-[16/10] bg-black">
              <ResilientImage
                src={lightboxItem.mediaUrl}
                alt={lightboxItem.title}
                className="w-full h-full object-contain"
              />
            </div>
            {(lightboxItem.caption || lightboxItem.location) && (
              <div className="px-5 py-4 text-sm text-[#F5F2E9]/85 flex flex-wrap justify-between gap-2">
                <span>{lightboxItem.caption}</span>
                {lightboxItem.location && (
                  <span className="text-[#D6A84E] text-xs">{lightboxItem.location}</span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
