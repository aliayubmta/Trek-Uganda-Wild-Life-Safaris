import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Mail, MessageCircle, Send, ShieldCheck } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { buildWhatsAppSafariUrl } from '../components/WhatsAppFloatingButton';

const ADDITIONAL_SERVICES = [
  { label: 'Airport VIP Meet & Greet', usd: 65 },
  { label: 'Domestic Fly-In Charter / Scheduled Flight', usd: 480 },
  { label: 'Private Photographer / Birding Guide', usd: 180 },
  { label: 'Extra Night in Entebbe', usd: 160 },
  { label: 'Gorilla Habituation Permit Upgrade', usd: 700 },
];

const ACCOMMODATION_TIERS = [
  'Luxury / Premier Safari Lodges',
  'Boutique Mid-Range Lodges',
  'Comfortable Eco-Camps / Bandas',
];

function getMultiplier(pref: string): number {
  const lower = pref.toLowerCase();
  if (lower.includes('luxury') || lower.includes('premier')) return 1.25;
  if (lower.includes('banda') || lower.includes('eco-camps') || lower.includes('budget')) return 0.85;
  return 1.0;
}

function generateLocalReference(): string {
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `TUG-${new Date().getFullYear().toString().slice(-2)}${suffix}`;
}

export function BookingPage() {
  const { packages, settings } = useCatalog();
  const [searchParams] = useSearchParams();

  const initialSlug = searchParams.get('package') || '';
  const initialDest = searchParams.get('destination') || '';
  const initialExp = searchParams.get('experience') || '';
  const initialCurrency = searchParams.get('currency') === 'UGX' ? 'UGX' : 'USD';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const [travelDate, setTravelDate] = useState('');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [accommodationPreference, setAccommodationPreference] = useState(ACCOMMODATION_TIERS[1]);
  const [additionalServices, setAdditionalServices] = useState<string[]>([]);
  const [specialRequests, setSpecialRequests] = useState(() => {
    const parts = [
      initialDest ? `Preferred destination: ${initialDest}` : '',
      initialExp ? `Preferred experience: ${initialExp}` : '',
    ].filter(Boolean);
    return parts.join('. ');
  });
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [currency, setCurrency] = useState<'USD' | 'UGX'>(initialCurrency);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enquiryResult, setEnquiryResult] = useState<{
    reference: string;
    packageTitle: string;
    estimatedTotal: string;
    currency: string;
    savedMode: 'server' | 'local';
  } | null>(null);

  useEffect(() => {
    if (!selectedSlug && packages.length > 0) {
      setSelectedSlug(packages[0].slug);
    }
  }, [packages, selectedSlug]);

  const selectedPackage = useMemo(
    () => packages.find((p) => p.slug === selectedSlug) || packages[0] || null,
    [packages, selectedSlug]
  );

  const estimatedTotal = useMemo(() => {
    if (!selectedPackage) return 0;
    const baseUsd = Number(selectedPackage.priceUsd);
    const baseUgx = Number(selectedPackage.priceUgx);
    if (baseUsd <= 0) return 0;

    const mult = getMultiplier(accommodationPreference);
    const travellerUnits = adults + children * 0.65;
    const addonUsd = additionalServices.reduce((sum, label) => {
      const svc = ADDITIONAL_SERVICES.find((s) => s.label === label);
      return sum + (svc?.usd || 0) * (adults + children);
    }, 0);

    if (currency === 'UGX') {
      const rateUgx = baseUgx > 0 ? baseUgx : Math.round(baseUsd * 3700);
      return Math.round(rateUgx * travellerUnits * mult + addonUsd * 3700);
    }
    return Math.round(baseUsd * travellerUnits * mult + addonUsd);
  }, [selectedPackage, accommodationPreference, adults, children, additionalServices, currency]);

  const toggleService = (label: string) => {
    setAdditionalServices((prev) =>
      prev.includes(label) ? prev.filter((s) => s !== label) : [...prev, label]
    );
  };

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const payload = {
      fullName,
      email,
      phone,
      country,
      packageId: selectedPackage?.id ?? null,
      packageSlug: selectedPackage?.slug,
      travelDate,
      adults,
      children,
      accommodationPreference,
      additionalServices,
      specialRequests,
      additionalInfo,
      bookingType: 'enquiry' as const,
      currency,
    };

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const contentType = res.headers.get('content-type') || '';

      if (res.ok && contentType.includes('application/json')) {
        const data = await res.json();
        setEnquiryResult({
          reference: data.reference,
          packageTitle: data.packageTitle,
          estimatedTotal: data.estimatedTotal,
          currency: data.currency,
          savedMode: 'server',
        });
        return;
      }

      if (res.status === 400 && contentType.includes('application/json')) {
        const errData = await res.json();
        throw new Error(errData.error || 'Please complete all required booking fields.');
      }

      // Static host (e.g. GitHub Pages) fallback when backend API is unavailable
      const localRef = generateLocalReference();
      const packageTitle = selectedPackage?.title || 'Custom Uganda Safari';
      try {
        const existing = JSON.parse(localStorage.getItem('trek_uganda_bookings') || '[]');
        existing.unshift({
          ...payload,
          reference: localRef,
          packageTitle,
          estimatedTotal: String(estimatedTotal),
          createdAt: new Date().toISOString(),
        });
        localStorage.setItem('trek_uganda_bookings', JSON.stringify(existing.slice(0, 20)));
      } catch {
        // Ignore storage quota errors
      }
      setEnquiryResult({
        reference: localRef,
        packageTitle,
        estimatedTotal: String(estimatedTotal),
        currency,
        savedMode: 'local',
      });
    } catch (err: unknown) {
      if (err instanceof TypeError) {
        // Network failure fallback on static hosts
        const localRef = generateLocalReference();
        const packageTitle = selectedPackage?.title || 'Custom Uganda Safari';
        setEnquiryResult({
          reference: localRef,
          packageTitle,
          estimatedTotal: String(estimatedTotal),
          currency,
          savedMode: 'local',
        });
      } else {
        setError(err instanceof Error ? err.message : 'Unable to process booking enquiry.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = buildWhatsAppSafariUrl({
    whatsappNumber: settings.whatsapp_number,
    packageName: selectedPackage?.title || 'Custom Uganda Safari',
    travelDate: travelDate || 'Flexible',
    travellers: `${adults} adult(s), ${children} child(ren)`,
    enquiry: [
      fullName ? `Name: ${fullName}` : '',
      country ? `Country: ${country}` : '',
      accommodationPreference ? `Stay tier: ${accommodationPreference}` : '',
      specialRequests || 'Please assist with planning this safari.',
    ]
      .filter(Boolean)
      .join(' | '),
  });

  const emailSubject = encodeURIComponent(
    `Safari Booking Enquiry (${enquiryResult?.reference || selectedPackage?.title || 'Uganda Safari'})`
  );
  const emailBody = encodeURIComponent(
    [
      `Reference: ${enquiryResult?.reference || 'New Enquiry'}`,
      `Name: ${fullName}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      `Country: ${country}`,
      `Package: ${selectedPackage?.title || 'Custom Uganda Safari'}`,
      `Travel Date: ${travelDate}`,
      `Travellers: ${adults} adult(s), ${children} child(ren)`,
      `Accommodation: ${accommodationPreference}`,
      additionalServices.length ? `Add-ons: ${additionalServices.join(', ')}` : '',
      specialRequests ? `Requests: ${specialRequests}` : '',
    ]
      .filter(Boolean)
      .join('\n')
  );
  const mailtoUrl = `mailto:${settings.contact_email || 'enquiries@trekugandasafaris.example'}?subject=${emailSubject}&body=${emailBody}`;

  if (enquiryResult) {
    return (
      <div className="pt-28 pb-20 bg-[#F5F2E9] min-h-screen px-4">
        <div className="max-w-xl mx-auto bg-white rounded-xl p-8 sm:p-10 border border-[#102D22]/15 text-center space-y-5">
          <CheckCircle2 className="w-12 h-12 text-[#183D2E] mx-auto" />
          <p className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#183D2E]">
            Booking Reference: {enquiryResult.reference}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#102D22]">
            Safari Enquiry Prepared
          </h1>
          <p className="text-sm text-[#1B2921]/80 leading-relaxed">
            Thank you. Your enquiry for <strong>{enquiryResult.packageTitle}</strong> is ready
            {enquiryResult.savedMode === 'server'
              ? ' and has been logged with our safari desk.'
              : '. Send your reference directly to our team on WhatsApp or Email for immediate permit and lodge confirmation.'}
            {Number(enquiryResult.estimatedTotal) > 0 && (
              <>
                {' '}Indicative estimate:{' '}
                <strong className="font-mono-tabular">
                  {enquiryResult.currency} {Number(enquiryResult.estimatedTotal).toLocaleString()}
                </strong>
                .
              </>
            )}
          </p>
          <div className="pt-3 flex flex-wrap justify-center gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#102D22] text-[#F5F2E9] text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4 text-[#D6A84E]" />
              Send on WhatsApp
            </a>
            <a
              href={mailtoUrl}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#D6A84E] text-[#102D22] text-sm font-semibold"
            >
              <Mail className="w-4 h-4" />
              Send via Email
            </a>
            <Link
              to="/safaris"
              className="px-5 py-2.5 rounded border border-[#102D22]/20 text-[#102D22] text-sm font-semibold"
            >
              Browse More Safaris
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 bg-[#F5F2E9] min-h-screen">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#183D2E] mb-2">
            Safari Booking &amp; Enquiries
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#102D22]">
            Plan &amp; Book Your Uganda Safari
          </h1>
          <p className="mt-3 text-base text-[#1B2921]/80">
            Submit a no-obligation safari enquiry in USD or UGX, or send your trip plan straight to our team on WhatsApp for personalised permit and lodge confirmation.
          </p>
        </div>

        <form onSubmit={handleFormSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 bg-white rounded-xl p-6 sm:p-8 border border-[#102D22]/10 space-y-8">
            {error && (
              <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
                {error}
              </div>
            )}

            {/* Personal Details */}
            <div>
              <h2 className="font-display text-xl font-semibold text-[#102D22] mb-4">
                1. Traveller Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="b-name" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="b-name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
                  />
                </div>
                <div>
                  <label htmlFor="b-email" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="b-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
                  />
                </div>
                <div>
                  <label htmlFor="b-phone" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                    Telephone / WhatsApp *
                  </label>
                  <input
                    id="b-phone"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+256..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
                  />
                </div>
                <div>
                  <label htmlFor="b-country" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                    Country of Residence *
                  </label>
                  <input
                    id="b-country"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="e.g. Uganda, United Kingdom, USA"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
                  />
                </div>
              </div>
            </div>

            {/* Safari Selection */}
            <div className="pt-6 border-t border-[#102D22]/10">
              <h2 className="font-display text-xl font-semibold text-[#102D22] mb-4">
                2. Safari Package &amp; Dates
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="b-pkg" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                    Safari Package *
                  </label>
                  <select
                    id="b-pkg"
                    value={selectedSlug}
                    onChange={(e) => setSelectedSlug(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
                  >
                    {packages.map((p) => (
                      <option key={p.id} value={p.slug}>
                        {p.title} ({p.durationDays} Days)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="b-date" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                    Preferred Travel Date *
                  </label>
                  <input
                    id="b-date"
                    type="date"
                    required
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
                  />
                </div>

                <div>
                  <label htmlFor="b-accomm" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                    Accommodation Preference *
                  </label>
                  <select
                    id="b-accomm"
                    value={accommodationPreference}
                    onChange={(e) => setAccommodationPreference(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
                  >
                    {ACCOMMODATION_TIERS.map((tier) => (
                      <option key={tier} value={tier}>
                        {tier}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="b-adults" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                    Number of Adults *
                  </label>
                  <input
                    id="b-adults"
                    type="number"
                    min={1}
                    max={30}
                    required
                    value={adults}
                    onChange={(e) => setAdults(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
                  />
                </div>

                <div>
                  <label htmlFor="b-children" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                    Number of Children
                  </label>
                  <input
                    id="b-children"
                    type="number"
                    min={0}
                    max={20}
                    value={children}
                    onChange={(e) => setChildren(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
                  />
                </div>
              </div>
            </div>

            {/* Additional Services */}
            <div className="pt-6 border-t border-[#102D22]/10">
              <h2 className="font-display text-xl font-semibold text-[#102D22] mb-3">
                3. Optional Add-On Services
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ADDITIONAL_SERVICES.map((svc) => {
                  const checked = additionalServices.includes(svc.label);
                  return (
                    <label
                      key={svc.label}
                      className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                        checked
                          ? 'bg-[#102D22]/5 border-[#102D22]'
                          : 'bg-[#F5F2E9]/60 border-[#102D22]/10'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleService(svc.label)}
                        className="mt-0.5 accent-[#102D22]"
                      />
                      <span className="text-sm text-[#1B2921]">
                        <span className="font-medium block">{svc.label}</span>
                        <span className="text-xs text-[#183D2E] font-mono-tabular">
                          +${svc.usd} USD / traveller
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Special Requests */}
            <div className="pt-6 border-t border-[#102D22]/10 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#102D22]">
                4. Special Requests &amp; Notes
              </h2>
              <div>
                <label htmlFor="b-req" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                  Special Requests (dietary needs, accessibility, celebrations)
                </label>
                <textarea
                  id="b-req"
                  rows={3}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
                />
              </div>
              <div>
                <label htmlFor="b-info" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                  Additional Information (flight window, preferred gorilla sector, etc.)
                </label>
                <textarea
                  id="b-info"
                  rows={2}
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
                />
              </div>
            </div>
          </div>

          {/* Booking Estimate & Enquiry Options */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-xl p-6 sm:p-7 border border-[#102D22]/15 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#183D2E]">
                Estimate Summary
              </span>
              <div className="inline-flex rounded-md bg-[#F5F2E9] p-0.5 border border-[#102D22]/10">
                {(['USD', 'UGX'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCurrency(c)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors ${
                      currency === c ? 'bg-[#102D22] text-[#F5F2E9]' : 'text-[#1B2921]/70'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <p className="font-display text-lg font-semibold text-[#102D22]">
                {selectedPackage?.title || 'Select Safari'}
              </p>
              <p className="text-xs text-[#1B2921]/70">
                {adults} Adult(s){children > 0 ? `, ${children} Child(ren)` : ''} · {accommodationPreference}
              </p>
            </div>

            <div className="pt-4 border-t border-[#102D22]/10">
              <p className="text-xs text-[#1B2921]/65 mb-1">Estimated Indicative Total</p>
              {estimatedTotal > 0 ? (
                <p className="font-mono-tabular text-3xl font-semibold text-[#102D22]">
                  {currency === 'USD'
                    ? `$${estimatedTotal.toLocaleString()} USD`
                    : `UGX ${estimatedTotal.toLocaleString()}`}
                </p>
              ) : (
                <p className="font-display text-2xl font-semibold text-[#102D22]">
                  Custom Quote on Enquiry
                </p>
              )}
              <p className="mt-1.5 text-[11px] text-[#1B2921]/65">
                Indicative estimate only. Final pricing is confirmed directly by our team based on UWA permit dates and lodge availability.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#102D22]/10">
              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded bg-[#102D22] text-[#F5F2E9] text-sm font-semibold hover:bg-[#183D2E] transition-colors disabled:opacity-60"
              >
                <Send className="w-4 h-4 text-[#D6A84E]" />
                {submitting ? 'Submitting Enquiry...' : 'Submit Booking Enquiry'}
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded bg-[#D6A84E] text-[#102D22] text-sm font-semibold hover:bg-[#e1b763] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Book Through WhatsApp
              </a>
            </div>

            <div className="flex items-start gap-2 text-[11px] text-[#1B2921]/70 pt-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#183D2E] shrink-0 mt-0.5" />
              <span>
                Zero upfront payment required online. Our safari specialists confirm availability and share formal booking arrangements directly.
              </span>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
