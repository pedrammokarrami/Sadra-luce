import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Copy, ArrowUpRight, Info } from 'lucide-react';
import { EXPERIENCES_DATA, SITE_CONFIG } from '../config/siteConfig';
import { useLanguage } from '../i18n/LanguageContext';
import {
  buildWhatsAppUrl,
  calculateNights,
  formatConciergeMessage,
  ReservationFormInput,
  validateReservationInput,
  ValidationErrors,
} from '../utils/reservation';

export function ReservationPage() {
  const { language, t } = useLanguage();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState<ReservationFormInput>({
    checkIn: '',
    checkOut: '',
    guests: 2,
    guestName: '',
    phoneNumber: '',
    preferredExperiences: [],
    additionalMessage: '',
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Pre-select experience if navigated from Experiences or Wellness page
  useEffect(() => {
    const expParam = searchParams.get('experience');
    if (expParam && EXPERIENCES_DATA.some((e) => e.titleEn === expParam)) {
      setForm((prev) =>
        prev.preferredExperiences.includes(expParam)
          ? prev
          : { ...prev, preferredExperiences: [...prev.preferredExperiences, expParam] },
      );
    }
  }, [searchParams]);

  const nights = useMemo(
    () => calculateNights(form.checkIn, form.checkOut),
    [form.checkIn, form.checkOut],
  );

  const toggleExperience = (titleEn: string) => {
    setForm((prev) => {
      const exists = prev.preferredExperiences.includes(titleEn);
      return {
        ...prev,
        preferredExperiences: exists
          ? prev.preferredExperiences.filter((item) => item !== titleEn)
          : [...prev.preferredExperiences, titleEn],
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateReservationInput(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      setSubmittedMessage(null);
      return;
    }

    const message = formatConciergeMessage(form);
    setSubmittedMessage(message);
    setCopied(false);
  };

  const whatsappTarget = submittedMessage
    ? buildWhatsAppUrl(SITE_CONFIG.concierge.whatsappNumber, submittedMessage)
    : null;

  const handleCopy = async () => {
    if (!submittedMessage) return;
    try {
      await navigator.clipboard.writeText(submittedMessage);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const getErrorText = (code?: string) => {
    if (!code) return null;
    return t.reservation.errors[code as keyof typeof t.reservation.errors] ?? code;
  };

  return (
    <div className="bg-[#F7F4EE] text-[#1E2022] pt-28 pb-24">
      <div className="max-w-6xl mx-auto px-6 md:px-10 space-y-12">
        {/* Header */}
        <div className="max-w-3xl space-y-4">
          <p className="text-xs uppercase tracking-[0.22em] text-[#4D6E68] font-medium">
            {t.reservation.kicker}
          </p>
          <h1 className="font-editorial text-5xl sm:text-6xl text-[#0F2C3F]">
            {t.reservation.title}
          </h1>
          <p className="text-base sm:text-lg text-[#1E2022]/80 leading-relaxed">
            {t.reservation.subtitle}
          </p>
        </div>

        {/* Notices */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-[#E9E1D3]/55 border border-[#1E2022]/10 flex items-start gap-3 text-xs text-[#1E2022]/85">
            <Info className="w-4 h-4 text-[#0F2C3F] shrink-0 mt-0.5" />
            <span>{t.reservation.hostConfirmationNotice}</span>
          </div>

          {!SITE_CONFIG.concierge.whatsappConfigured && (
            <div className="p-4 bg-[#E9E1D3]/55 border border-[#1E2022]/10 flex items-start gap-3 text-xs text-[#1E2022]/85">
              <Info className="w-4 h-4 text-[#4D6E68] shrink-0 mt-0.5" />
              <span>{t.reservation.ownerNumberPendingNotice}</span>
            </div>
          )}
        </div>

        {/* Main Form + Concierge Output Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 border border-[#1E2022]/12 bg-[#F7F4EE] p-6 md:p-8 space-y-6"
          >
            {/* Dates Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="res-checkin" className="block text-xs font-medium text-[#0F2C3F] mb-2">
                  {t.reservation.form.checkIn}
                </label>
                <input
                  id="res-checkin"
                  type="date"
                  value={form.checkIn}
                  onChange={(e) => setForm({ ...form, checkIn: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#1E2022]/20 focus:outline-none focus:border-[#0F2C3F]"
                />
                {errors.checkIn && (
                  <p className="mt-1.5 text-xs text-red-700">{getErrorText(errors.checkIn)}</p>
                )}
              </div>

              <div>
                <label htmlFor="res-checkout" className="block text-xs font-medium text-[#0F2C3F] mb-2">
                  {t.reservation.form.checkOut}
                </label>
                <input
                  id="res-checkout"
                  type="date"
                  value={form.checkOut}
                  onChange={(e) => setForm({ ...form, checkOut: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#1E2022]/20 focus:outline-none focus:border-[#0F2C3F]"
                />
                {errors.checkOut && (
                  <p className="mt-1.5 text-xs text-red-700">{getErrorText(errors.checkOut)}</p>
                )}
              </div>
            </div>

            {nights > 0 && (
              <p className="text-xs text-[#4D6E68] font-medium tabular-figures">
                {nights} {t.reservation.form.nightsLabel}
              </p>
            )}

            {/* Guests & Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="res-guests" className="block text-xs font-medium text-[#0F2C3F] mb-2">
                  {t.reservation.form.guests}
                </label>
                <select
                  id="res-guests"
                  value={form.guests}
                  onChange={(e) => setForm({ ...form, guests: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#1E2022]/20 focus:outline-none focus:border-[#0F2C3F]"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                {errors.guests && (
                  <p className="mt-1.5 text-xs text-red-700">{getErrorText(errors.guests)}</p>
                )}
              </div>

              <div>
                <label htmlFor="res-name" className="block text-xs font-medium text-[#0F2C3F] mb-2">
                  {t.reservation.form.guestName}
                </label>
                <input
                  id="res-name"
                  type="text"
                  value={form.guestName}
                  placeholder={t.reservation.form.guestNamePlaceholder}
                  onChange={(e) => setForm({ ...form, guestName: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#1E2022]/20 focus:outline-none focus:border-[#0F2C3F]"
                />
                {errors.guestName && (
                  <p className="mt-1.5 text-xs text-red-700">{getErrorText(errors.guestName)}</p>
                )}
              </div>
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="res-phone" className="block text-xs font-medium text-[#0F2C3F] mb-2">
                {t.reservation.form.phoneNumber}
              </label>
              <input
                id="res-phone"
                type="tel"
                dir="ltr"
                value={form.phoneNumber}
                placeholder={t.reservation.form.phonePlaceholder}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#1E2022]/20 focus:outline-none focus:border-[#0F2C3F]"
              />
              {errors.phoneNumber && (
                <p className="mt-1.5 text-xs text-red-700">{getErrorText(errors.phoneNumber)}</p>
              )}
            </div>

            {/* Preferred Experiences */}
            <fieldset>
              <legend className="text-xs font-medium text-[#0F2C3F] mb-3">
                {t.reservation.form.preferredExperiences}
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {EXPERIENCES_DATA.map((exp) => {
                  const checked = form.preferredExperiences.includes(exp.titleEn);
                  return (
                    <label
                      key={exp.id}
                      className={`flex items-center gap-2.5 px-3 py-2.5 text-xs border cursor-pointer transition-colors ${
                        checked
                          ? 'border-[#0F2C3F] bg-[#0F2C3F] text-[#F7F4EE]'
                          : 'border-[#1E2022]/15 bg-white text-[#1E2022] hover:border-[#0F2C3F]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleExperience(exp.titleEn)}
                        className="sr-only"
                      />
                      <span className="w-3.5 h-3.5 border border-current inline-flex items-center justify-center shrink-0">
                        {checked && <Check className="w-2.5 h-2.5" />}
                      </span>
                      <span>{language === 'fa' ? exp.titleFa : exp.titleEn}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Additional Notes */}
            <div>
              <label htmlFor="res-notes" className="block text-xs font-medium text-[#0F2C3F] mb-2">
                {t.reservation.form.additionalMessage}
              </label>
              <textarea
                id="res-notes"
                rows={3}
                value={form.additionalMessage}
                placeholder={t.reservation.form.additionalPlaceholder}
                onChange={(e) => setForm({ ...form, additionalMessage: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#1E2022]/20 focus:outline-none focus:border-[#0F2C3F]"
              />
            </div>

            <button
              type="submit"
              data-testid="prepare-whatsapp-btn"
              className="w-full px-6 py-4 text-xs font-semibold uppercase tracking-[0.16em] bg-[#0F2C3F] text-[#F7F4EE] hover:bg-[#4D6E68] transition-colors cursor-pointer"
            >
              {t.reservation.form.submit}
            </button>
          </form>

          {/* Concierge Summary & Prepared WhatsApp Message */}
          <aside className="lg:col-span-5 border border-[#1E2022]/12 bg-[#E9E1D3]/45 p-6 md:p-8 space-y-6">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.18em] text-[#4D6E68]">
                {t.common.brand} · {t.common.location}
              </p>
              <h2 className="font-editorial text-2xl text-[#0F2C3F]">
                {t.reservation.previewTitle}
              </h2>
            </div>

            <pre
              dir="ltr"
              data-testid="whatsapp-message-preview"
              className="p-4 bg-[#F7F4EE] border border-[#1E2022]/10 text-xs text-[#1E2022] whitespace-pre-wrap font-mono leading-relaxed overflow-x-auto"
            >
              {submittedMessage ?? formatConciergeMessage(form)}
            </pre>

            {submittedMessage && whatsappTarget ? (
              <div className="flex flex-col gap-3">
                <a
                  href={whatsappTarget.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="whatsapp-draft-link"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] bg-[#0F2C3F] text-[#F7F4EE] hover:bg-[#4D6E68] transition-colors"
                >
                  <span>{t.reservation.openWhatsApp}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-medium border border-[#0F2C3F] text-[#0F2C3F] hover:bg-[#F7F4EE] transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? t.reservation.copied : t.reservation.copyMessage}</span>
                </button>
              </div>
            ) : (
              <p className="text-xs text-[#8C857B]">{t.reservation.hostConfirmationNotice}</p>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
