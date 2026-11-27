import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, Lock, MessageCircle, Send } from 'lucide-react';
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

export function BookingPage() {
  const { packages, settings, paymentGatewayConfigured } = useCatalog();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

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
  const [submittingMode, setSubmittingMode] = useState<'enquiry' | 'payment' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [enquiryResult, setEnquiryResult] = useState<{
    reference: string;
    packageTitle: string;
    estimatedTotal: string;
    currency: string;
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

  const submitBooking = async (bookingType: 'enquiry' | 'payment') => {
    setError(null);
    setSubmittingMode(bookingType);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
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
          bookingType,
          currency,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to save booking request.');
      }

      if (bookingType === 'enquiry') {
        setEnquiryResult({
          reference: data.reference,
          packageTitle: data.packageTitle,
          estimatedTotal: data.estimatedTotal,
          currency: data.currency,
        });
        return;
      }

      // Online payment flow -> generate server-side payment session
      const payRes = await fetch('/api/payments/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: data.bookingId }),
      });
      const payData = await payRes.json();
      if (!payRes.ok) {
        throw new Error(payData.error || 'Unable to initiate payment checkout.');
      }

      if (payData.mode === 'sandbox_test') {
        navigate(payData.checkoutUrl);
      } else {
        window.location.href = payData.checkoutUrl;
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to process booking.');
    } finally {
      setSubmittingMode(null);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitBooking('enquiry');
  };

  const whatsappUrl = buildWhatsAppSafariUrl({
    whatsappNumber: settings.whatsapp_number,
    packageName: selectedPackage?.title || 'Custom Uganda Safari',
    travelDate: travelDate || 'Flexible',
    travellers: `${adults} adult(s), ${children} child(ren)`,
    enquiry: specialRequests || 'Please assist with booking this safari.',
  });

  if (enquiryResult) {
    return (
      <div className="pt-28 pb-20 bg-[#F5F2E9] min-h-screen px-4">
        <div className="max-w-xl mx-auto bg-white rounded-xl p-8 sm:p-10 border border-[#102D22]/15 text-center space-y-5">
          <CheckCircle2 className="w-12 h-12 text-[#183D2E] mx-auto" />
          <p className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#183D2E]">
            Booking Reference: {enquiryResult.reference}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#102D22]">
            Safari Enquiry Confirmed
          </h1>
          <p className="text-sm text-[#1B2921]/80 leading-relaxed">
            Thank you. Your enquiry for <strong>{enquiryResult.packageTitle}</strong> has been saved and our team has been notified.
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
              Continue on WhatsApp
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
            Submit a no-obligation safari enquiry, proceed to online checkout in USD or UGX, or send your trip plan straight to our team on WhatsApp.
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

          {/* Booking Estimate & Checkout Options */}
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
                Server-calculated indicative estimate. Final pricing is verified against official UWA permit dates.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#102D22]/10">
              <button
                type="submit"
                disabled={submittingMode !== null}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded bg-[#102D22] text-[#F5F2E9] text-sm font-semibold hover:bg-[#183D2E] transition-colors disabled:opacity-60"
              >
                <Send className="w-4 h-4 text-[#D6A84E]" />
                {submittingMode === 'enquiry' ? 'Submitting Enquiry...' : 'Submit Booking Enquiry'}
              </button>

              {estimatedTotal > 0 && (
                <button
                  type="button"
                  disabled={submittingMode !== null}
                  onClick={() => {
                    const form = document.querySelector('form');
                    if (form && !form.reportValidity()) return;
                    void submitBooking('payment');
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded bg-[#D6A84E] text-[#102D22] text-sm font-semibold hover:bg-[#e1b763] transition-colors disabled:opacity-60"
                >
                  <CreditCard className="w-4 h-4" />
                  {submittingMode === 'payment'
                    ? 'Preparing Checkout...'
                    : 'Proceed to Online Payment'}
                </button>
              )}

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded border border-[#102D22]/25 text-[#102D22] text-sm font-semibold hover:border-[#102D22] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#183D2E]" />
                Book Through WhatsApp
              </a>
            </div>

            <div className="flex items-start gap-2 text-[11px] text-[#1B2921]/70 pt-2">
              <Lock className="w-3.5 h-3.5 text-[#183D2E] shrink-0 mt-0.5" />
              <span>
                {paymentGatewayConfigured
                  ? 'Flutterwave hosted checkout (Visa, Mastercard & Mobile Money) with server-side verification.'
                  : 'Online payment runs in Flutterwave Sandbox Test Mode until live merchant keys are added.'}
              </span>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
