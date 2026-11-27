import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useCatalog } from '../context/CatalogContext';

export function Footer() {
  const { settings, destinations, experiences } = useCatalog();
  const phone = settings.contact_phone || '+256 779 026325';
  const whatsapp = (settings.whatsapp_number || '256779026325').replace(/[^0-9]/g, '');
  const email = settings.contact_email || 'enquiries@trekugandasafaris.example';
  const address = settings.physical_address || 'Kampala, Uganda';
  const footerAbout =
    settings.footer_about ||
    'Tailor-made Uganda wildlife safaris, gorilla trekking expeditions, and authentic cultural journeys crafted for international and Ugandan travellers.';

  return (
    <footer className="bg-[#102D22] text-[#F5F2E9] border-t border-[#D6A84E]/20">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-block">
              <BrandLogo logoUrl={settings.logo_url} light size="lg" />
            </Link>
            <p className="text-sm leading-relaxed text-[#F5F2E9]/75 max-w-md">{footerAbout}</p>
            <div className="pt-2 space-y-2 text-sm text-[#F5F2E9]/85">
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#D6A84E] shrink-0" />
                <a href={`tel:${phone.replace(/\s+/g, '')}`} className="hover:text-[#D6A84E] transition-colors">
                  {phone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D6A84E] shrink-0" />
                <a href={`mailto:${email}`} className="hover:text-[#D6A84E] transition-colors">
                  {email}
                </a>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D6A84E] shrink-0 mt-0.5" />
                <span className="text-[#F5F2E9]/75">{address}</span>
              </div>
            </div>
            <div className="flex items-center gap-4 pt-2 text-xs font-medium text-[#D6A84E]">
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                WhatsApp
              </a>
              <span aria-hidden="true" className="text-[#F5F2E9]/30">·</span>
              <a
                href={settings.social_instagram || 'https://instagram.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                Instagram
              </a>
              <span aria-hidden="true" className="text-[#F5F2E9]/30">·</span>
              <a
                href={settings.social_facebook || 'https://facebook.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                Facebook
              </a>
              <span aria-hidden="true" className="text-[#F5F2E9]/30">·</span>
              <a
                href={settings.social_youtube || 'https://youtube.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                YouTube
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#D6A84E] mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm text-[#F5F2E9]/80">
              <li><Link to="/" className="hover:text-[#D6A84E] transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-[#D6A84E] transition-colors">About Us</Link></li>
              <li><Link to="/safaris" className="hover:text-[#D6A84E] transition-colors">Safari Packages</Link></li>
              <li><Link to="/destinations" className="hover:text-[#D6A84E] transition-colors">Destinations</Link></li>
              <li><Link to="/experiences" className="hover:text-[#D6A84E] transition-colors">Experiences</Link></li>
              <li><Link to="/gallery" className="hover:text-[#D6A84E] transition-colors">Gallery</Link></li>
              <li><Link to="/blog" className="hover:text-[#D6A84E] transition-colors">Travel Guides</Link></li>
              <li><Link to="/contact" className="hover:text-[#D6A84E] transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#D6A84E] mb-4">Popular Parks</h3>
            <ul className="space-y-2.5 text-sm text-[#F5F2E9]/80">
              {destinations.slice(0, 6).map((d) => (
                <li key={d.id}>
                  <Link to={`/destinations/${d.slug}`} className="hover:text-[#D6A84E] transition-colors">
                    {d.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#D6A84E] mb-4">Safari Experiences</h3>
            <ul className="space-y-2.5 text-sm text-[#F5F2E9]/80">
              {experiences.slice(0, 6).map((e) => (
                <li key={e.id}>
                  <Link to={`/experiences?focus=${e.slug}`} className="hover:text-[#D6A84E] transition-colors">
                    {e.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#F5F2E9]/65">
          <p>© {new Date().getFullYear()} Trek Uganda Wildlife Safaris. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-[#D6A84E] transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#D6A84E] transition-colors">
              Terms &amp; Conditions
            </Link>
            <Link to="/admin" className="hover:text-[#D6A84E] transition-colors">
              Staff Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
