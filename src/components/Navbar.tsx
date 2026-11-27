import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useCatalog } from '../context/CatalogContext';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Safari Packages', to: '/safaris' },
  { label: 'Destinations', to: '/destinations' },
  { label: 'Experiences', to: '/experiences' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Blog', to: '/blog' },
  { label: 'Contact Us', to: '/contact' },
];

export function Navbar() {
  const { settings } = useCatalog();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const transparentHero = isHome && !scrolled && !mobileOpen;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        transparentHero
          ? 'bg-gradient-to-b from-[#102D22]/85 to-transparent text-[#F5F2E9]'
          : 'bg-[#F5F2E9]/95 backdrop-blur-md text-[#102D22] border-b border-[#102D22]/10'
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <Link
          to="/"
          aria-label="Trek Uganda Wildlife Safaris Home"
          className="focus-visible:outline-2 focus-visible:outline-[#D6A84E] rounded"
        >
          <BrandLogo logoUrl={settings.logo_url} light={transparentHero} />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-6 text-[13px] font-medium"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-150 ${
                  isActive
                    ? 'border-[#D6A84E] text-[#D6A84E]'
                    : transparentHero
                    ? 'border-transparent text-[#F5F2E9]/90 hover:text-[#D6A84E]'
                    : 'border-transparent text-[#1B2921]/85 hover:text-[#102D22] hover:border-[#D6A84E]/70'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/book"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-[13px] font-semibold rounded bg-[#D6A84E] text-[#102D22] hover:bg-[#e1b763] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6A84E]"
          >
            Plan Your Safari
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className={`lg:hidden inline-flex items-center justify-center w-10 h-10 rounded transition-colors ${
              transparentHero
                ? 'text-[#F5F2E9] hover:bg-white/10'
                : 'text-[#102D22] hover:bg-[#102D22]/5'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-[#102D22] text-[#F5F2E9] border-t border-white/10 px-6 py-6 shadow-xl">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `py-2.5 text-base font-medium border-b border-white/10 transition-colors ${
                    isActive ? 'text-[#D6A84E]' : 'text-[#F5F2E9]/90 hover:text-[#D6A84E]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/book"
              className="mt-3 inline-flex items-center justify-center px-5 py-3 text-sm font-semibold rounded bg-[#D6A84E] text-[#102D22] hover:bg-[#e1b763] transition-colors"
            >
              Plan Your Safari
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
