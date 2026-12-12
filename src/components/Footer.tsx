import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../config/siteConfig';
import { useLanguage } from '../i18n/LanguageContext';

export function Footer() {
  const { language, t, toggleLanguage } = useLanguage();

  const links = [
    { to: '/', label: t.nav.home },
    { to: '/villa', label: t.nav.villa },
    { to: '/experiences', label: t.nav.experiences },
    { to: '/island', label: t.nav.island },
    { to: '/wellness', label: t.nav.wellness },
    { to: '/gallery', label: t.nav.gallery },
    { to: '/reserve', label: t.nav.bookYourStay },
  ];

  return (
    <footer className="bg-[#0F2C3F] text-[#F7F4EE] border-t border-[#F7F4EE]/10">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-[#F7F4EE]/12">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-baseline gap-3">
              <span className="font-editorial text-4xl tracking-[0.22em] font-normal">
                {t.common.brand}
              </span>
              <span className="text-sm text-[#E9E1D3]/75">{t.common.brandPersian}</span>
            </div>
            <p className="text-base text-[#E9E1D3]">{t.footer.sloganFa}</p>
            <p className="text-sm text-[#F7F4EE]/75">{t.footer.sloganEn}</p>
            <p className="text-xs text-[#E9E1D3]/70 pt-2">{t.common.location}</p>
          </div>

          {/* Pages Column */}
          <div className="md:col-span-3 space-y-3">
            <p className="text-xs uppercase tracking-[0.18em] text-[#E9E1D3]/70">
              {t.footer.pagesTitle}
            </p>
            <ul className="space-y-2.5 text-sm">
              {links.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[#F7F4EE]/85 hover:text-[#E9E1D3] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Concierge Column */}
          <div className="md:col-span-4 space-y-3">
            <p className="text-xs uppercase tracking-[0.18em] text-[#E9E1D3]/70">
              {t.footer.contactTitle}
            </p>
            <div className="space-y-2.5 text-sm text-[#F7F4EE]/85">
              <p>
                <span className="text-[#E9E1D3]/70">{t.footer.whatsappLabel}: </span>
                <Link to="/reserve" className="underline underline-offset-4 hover:text-[#E9E1D3]">
                  {SITE_CONFIG.concierge.whatsappConfigured
                    ? SITE_CONFIG.concierge.whatsappNumber
                    : t.common.ownerInputBadge}
                </Link>
              </p>
              <p>
                <span className="text-[#E9E1D3]/70">{t.footer.instagramLabel}: </span>
                <span>{SITE_CONFIG.concierge.instagramHandle}</span>
              </p>
              <p>
                <span className="text-[#E9E1D3]/70">{t.footer.emailLabel}: </span>
                <span>{SITE_CONFIG.concierge.emailStatus}</span>
              </p>
            </div>

            <div className="pt-4">
              <button
                type="button"
                onClick={toggleLanguage}
                className="px-4 py-2 text-xs font-medium border border-[#F7F4EE]/25 text-[#F7F4EE] hover:bg-[#F7F4EE] hover:text-[#0F2C3F] transition-colors cursor-pointer"
              >
                {language === 'en' ? 'تغییر به نسخه فارسی (RTL)' : 'Switch to English (LTR)'}
              </button>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#E9E1D3]/70">
          <p>{t.footer.rights}</p>
          <p>{t.common.conceptDisclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
