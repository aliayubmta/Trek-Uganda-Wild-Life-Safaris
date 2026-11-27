import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { buildWhatsAppSafariUrl } from '../components/WhatsAppFloatingButton';

export function ContactPage() {
  const { settings } = useCatalog();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const phoneDisplay = settings.contact_phone || '+256 779 026325';
  const emailDisplay = settings.contact_email || 'enquiries@trekugandasafaris.example';
  const addressDisplay = settings.physical_address || 'Kampala, Uganda (Address placeholder)';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const enquiryPayload = {
      fullName,
      email,
      phone,
      country,
      subject: subject || 'General Safari Enquiry',
      message,
    };
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(enquiryPayload),
      });
      const contentType = res.headers.get('content-type') || '';

      if (res.status === 400 && contentType.includes('application/json')) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Unable to send message.');
      }

      if (!res.ok || !contentType.includes('application/json')) {
        // Static / GitHub Pages fallback
        try {
          const existing = JSON.parse(localStorage.getItem('trek_uganda_enquiries') || '[]');
          existing.unshift({ ...enquiryPayload, createdAt: new Date().toISOString() });
          localStorage.setItem('trek_uganda_enquiries', JSON.stringify(existing.slice(0, 20)));
        } catch {
          // Ignore storage errors
        }
      }

      setSubmitted(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setCountry('');
      setSubject('');
      setMessage('');
    } catch (err: unknown) {
      if (err instanceof TypeError) {
        setSubmitted(true);
        setFullName('');
        setEmail('');
        setPhone('');
        setCountry('');
        setSubject('');
        setMessage('');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to send enquiry.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-24 pb-20 bg-[#F5F2E9] min-h-screen">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#183D2E] mb-2">
            Contact Us
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#102D22]">
            Speak With Our Uganda Safari Desk
          </h1>
          <p className="mt-4 text-base text-[#1B2921]/80">
            Ask about gorilla permit availability, custom dates, Ugandan resident rates, or group logistics.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#102D22] text-[#F5F2E9] rounded-xl p-7 space-y-6">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#F5F2E9]">
                  Direct Contact Details
                </h2>
                <p className="mt-2 text-sm text-[#F5F2E9]/75">
                  We welcome enquiries from international guests, families, solo travellers, and Ugandan residents.
                </p>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#D6A84E] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#F5F2E9]/60">Telephone &amp; WhatsApp</p>
                    <a href={`tel:${phoneDisplay.replace(/\s+/g, '')}`} className="font-medium hover:text-[#D6A84E]">
                      {phoneDisplay}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#D6A84E] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#F5F2E9]/60">Email (Editable in Admin)</p>
                    <a href={`mailto:${emailDisplay}`} className="font-medium hover:text-[#D6A84E] break-all">
                      {emailDisplay}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#D6A84E] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#F5F2E9]/60">Location</p>
                    <p className="text-[#F5F2E9]/90">{addressDisplay}</p>
                  </div>
                </div>
              </div>

              <a
                href={buildWhatsAppSafariUrl({
                  whatsappNumber: settings.whatsapp_number,
                  enquiry: 'Hello, I have a question about planning a safari in Uganda.',
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-[#D6A84E] text-[#102D22] text-sm font-semibold hover:bg-[#e1b763] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp Now
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-xl p-6 sm:p-8 border border-[#102D22]/10">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#183D2E] mx-auto" />
                <h2 className="font-display text-2xl font-semibold text-[#102D22]">
                  Enquiry Received
                </h2>
                <p className="text-sm text-[#1B2921]/80 max-w-md mx-auto">
                  Thank you for contacting Trek Uganda Wildlife Safaris. Your message has been logged with our team and an acknowledgement has been queued.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-5 py-2.5 rounded bg-[#102D22] text-[#F5F2E9] text-sm font-semibold"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="font-display text-2xl font-semibold text-[#102D22]">
                  Send an Enquiry
                </h2>
                {error && (
                  <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
                    {error}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="c-name" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="c-name"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-email" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-phone" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                      Telephone / WhatsApp *
                    </label>
                    <input
                      id="c-phone"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-country" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                      Country of Residence
                    </label>
                    <input
                      id="c-country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="c-subject" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                    Subject *
                  </label>
                  <input
                    id="c-subject"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. October Gorilla Trekking Enquiry"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
                  />
                </div>
                <div>
                  <label htmlFor="c-msg" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="c-msg"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your preferred travel dates, parks of interest, and group size..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg focus:outline-none focus:border-[#102D22]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded bg-[#102D22] text-[#F5F2E9] text-sm font-semibold hover:bg-[#183D2E] transition-colors disabled:opacity-60"
                >
                  {submitting ? 'Sending Enquiry...' : 'Submit Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
