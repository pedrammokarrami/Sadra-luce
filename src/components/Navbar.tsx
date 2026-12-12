import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface NavbarProps {
  transparentOnHero?: boolean;
}

export function Navbar({ transparentOnHero = false }: NavbarProps) {
  const { language, t, toggleLanguage } = useLanguage();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      if (!transparentOnHero) {
        setScrolled(true);
        return;
      }
      const heroEl = document.querySelector(
        '[data-testid="home-hero-section"], [data-testid="villa-hero-section"]',
      );
      if (heroEl) {
        setScrolled(heroEl.getBoundingClientRect().bottom <= 84);
      } else {
        setScrolled(window.scrollY > 40);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [transparentOnHero, location.pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const useDarkChrome = transparentOnHero && !scrolled && !mobileOpen;

  const navItems = [
    { to: '/villa', label: t.nav.villa },
    { to: '/experiences', label: t.nav.experiences },
    { to: '/island', label: t.nav.island },
    { to: '/wellness', label: t.nav.wellness },
    { to: '/gallery', label: t.nav.gallery },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 ${
          useDarkChrome
            ? 'bg-black/45 backdrop-blur-md text-[#F7F4EE] border-b border-[#F7F4EE]/10'
            : 'bg-[#F7F4EE]/95 text-[#1E2022] border-b border-[#1E2022]/10'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-10 h-16 md:h-20 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <Link
            to="/"
            className="font-editorial text-2xl md:text-[26px] tracking-[0.22em] font-medium whitespace-nowrap shrink-0"
          >
            {t.common.brand}
          </Link>

          {/* Zone 2: 5 clean single-line text nav links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-7 text-xs uppercase tracking-[0.16em] font-medium"
          >
            {navItems.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                    active
                      ? useDarkChrome
                        ? 'border-[#F7F4EE] text-[#F7F4EE]'
                        : 'border-[#0F2C3F] text-[#0F2C3F]'
                      : useDarkChrome
                        ? 'border-transparent text-[#F7F4EE]/80 hover:text-[#F7F4EE]'
                        : 'border-transparent text-[#1E2022]/75 hover:text-[#0F2C3F]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (Desktop) + Mobile menu toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/reserve"
              className={`hidden md:inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 ${
                useDarkChrome
                  ? 'bg-[#F7F4EE] text-[#0F2C3F] hover:bg-[#E9E1D3]'
                  : 'bg-[#0F2C3F] text-[#F7F4EE] hover:bg-[#1E2022]'
              }`}
            >
              {t.nav.bookYourStay}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? t.common.close : t.nav.menu}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 border border-current/20 cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.menu}
          className="fixed inset-0 z-50 bg-[#F7F4EE] text-[#1E2022] flex flex-col justify-between p-6 pt-24 lg:hidden overflow-y-auto"
        >
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label={t.common.close}
            className="fixed top-3.5 end-6 w-11 h-11 inline-flex items-center justify-center border border-[#1E2022]/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <nav className="flex flex-col gap-5">
            <Link
              to="/"
              className="font-editorial text-3xl text-[#0F2C3F] py-1 border-b border-[#1E2022]/10"
            >
              {t.nav.home}
            </Link>
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="font-editorial text-3xl text-[#1E2022] hover:text-[#0F2C3F] py-1 border-b border-[#1E2022]/10"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="pt-8 flex flex-col gap-4 border-t border-[#1E2022]/10">
            <Link
              to="/reserve"
              className="w-full text-center px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] bg-[#0F2C3F] text-[#F7F4EE]"
            >
              {t.nav.bookYourStay}
            </Link>

            <button
              type="button"
              onClick={toggleLanguage}
              className="w-full text-center px-6 py-3 text-xs font-medium border border-[#1E2022]/25 text-[#1E2022] cursor-pointer"
            >
              {t.common.languageLabel}: {language === 'en' ? 'English -> فارسی' : 'فارسی -> English'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
