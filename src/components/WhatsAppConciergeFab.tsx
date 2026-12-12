import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageCircle, X, ArrowUpRight } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { useLanguage } from '../i18n/LanguageContext';
import { buildWhatsAppUrl, formatConciergeMessage } from '../utils/reservation';

export function WhatsAppConciergeFab() {
  const { t } = useLanguage();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  // Avoid redundancy on the dedicated reservation page
  if (location.pathname === '/reserve') {
    return null;
  }

  const quickDraft = formatConciergeMessage({
    checkIn: '',
    checkOut: '',
    guests: 2,
    guestName: '',
    phoneNumber: '',
    preferredExperiences: [],
    additionalMessage: '',
  });
  const waInfo = buildWhatsAppUrl(SITE_CONFIG.concierge.whatsappNumber, quickDraft);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={t.reservation.conciergeFabLabel}
        data-testid="whatsapp-concierge-fab"
        className="fixed bottom-5 end-5 z-30 inline-flex items-center gap-2.5 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] bg-[#0F2C3F] text-[#F7F4EE] hover:bg-[#4D6E68] shadow-md transition-colors cursor-pointer whitespace-nowrap"
      >
        <MessageCircle className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline">{t.reservation.conciergeFabLabel}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={t.reservation.conciergeModalTitle}
          className="fixed bottom-20 end-5 z-40 w-[min(360px,calc(100vw-2.5rem))] bg-[#F7F4EE] text-[#1E2022] border border-[#1E2022]/15 shadow-xl p-6"
        >
          <div className="flex items-start justify-between gap-4 mb-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#4D6E68]">
                {t.common.brand} · {t.common.brandPersian}
              </p>
              <h3 className="font-editorial text-2xl text-[#0F2C3F] mt-1">
                {t.reservation.conciergeModalTitle}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.common.close}
              className="w-9 h-9 inline-flex items-center justify-center border border-[#1E2022]/15 hover:bg-[#E9E1D3] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-sm text-[#1E2022]/80 leading-relaxed mb-4">
            {t.reservation.conciergeModalBody}
          </p>

          {!waInfo.hasConfiguredRecipient && (
            <p className="text-xs text-[#8C857B] mb-4 pb-3 border-b border-[#1E2022]/10">
              {t.reservation.ownerNumberPendingNotice}
            </p>
          )}

          <div className="flex flex-col gap-2.5">
            <Link
              to="/reserve"
              onClick={() => setOpen(false)}
              className="w-full text-center px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] bg-[#0F2C3F] text-[#F7F4EE] hover:bg-[#1E2022] transition-colors"
            >
              {t.reservation.goToFullForm}
            </Link>

            <a
              href={waInfo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium border border-[#0F2C3F]/30 text-[#0F2C3F] hover:bg-[#E9E1D3] transition-colors"
            >
              <span>{t.reservation.openWhatsApp}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}
    </>
  );
}
