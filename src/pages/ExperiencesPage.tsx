import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Clock, Check } from 'lucide-react';
import { EXPERIENCES_DATA } from '../config/siteConfig';
import { useLanguage } from '../i18n/LanguageContext';
import { ConceptMediaFrame } from '../components/ConceptMediaFrame';

export function ExperiencesPage() {
  const { language, isRtl, t } = useLanguage();
  const location = useLocation();
  const [activeSlug, setActiveSlug] = useState<string>(EXPERIENCES_DATA[0].slug);

  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash && EXPERIENCES_DATA.some((e) => e.slug === hash)) {
      setActiveSlug(hash);
      const targetEl = document.getElementById(hash);
      if (targetEl) {
        window.setTimeout(() => targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
      }
    }
  }, [location.hash]);

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="bg-[#F7F4EE] text-[#1E2022] pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        {/* Page Header */}
        <div className="max-w-3xl space-y-4 pb-12 border-b border-[#1E2022]/10">
          <p className="text-xs uppercase tracking-[0.22em] text-[#4D6E68] font-medium">
            {t.experiences.kicker}
          </p>
          <h1 className="font-editorial text-5xl sm:text-6xl text-[#0F2C3F]">
            {t.experiences.title}
          </h1>
          <p className="text-base sm:text-lg text-[#1E2022]/80 leading-relaxed">
            {t.experiences.subtitle}
          </p>
        </div>

        {/* Quick Jump Selector */}
        <div className="py-6 flex flex-wrap gap-2 border-b border-[#1E2022]/10">
          {EXPERIENCES_DATA.map((exp, idx) => {
            const active = activeSlug === exp.slug;
            return (
              <a
                key={exp.id}
                href={`#${exp.slug}`}
                onClick={() => setActiveSlug(exp.slug)}
                className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0F2C3F] text-[#F7F4EE]'
                    : 'bg-[#E9E1D3]/60 text-[#1E2022] hover:bg-[#E9E1D3]'
                }`}
              >
                0{idx + 1}. {language === 'fa' ? exp.titleFa : exp.titleEn}
              </a>
            );
          })}
        </div>

        {/* Dedicated Section for Each of the 6 Experiences */}
        <div className="divide-y divide-[#1E2022]/12">
          {EXPERIENCES_DATA.map((exp, idx) => {
            const title = language === 'fa' ? exp.titleFa : exp.titleEn;
            const description = language === 'fa' ? exp.descriptionFa : exp.descriptionEn;
            const highlights = language === 'fa' ? exp.highlightsFa : exp.highlightsEn;
            const durationNote = language === 'fa' ? exp.durationNoteFa : exp.durationNoteEn;

            return (
              <section
                id={exp.slug}
                key={exp.id}
                className="py-16 md:py-20 scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
              >
                <div className="lg:col-span-6">
                  <ConceptMediaFrame
                    src={exp.image}
                    alt={title}
                    isConcept={exp.isConceptImage}
                    caption={title}
                  />
                </div>

                <div className="lg:col-span-6 space-y-6">
                  <div className="space-y-2">
                    <p className="text-xs text-[#8C857B] tabular-figures">0{idx + 1}</p>
                    <h2 className="font-editorial text-3xl sm:text-4xl text-[#0F2C3F]">
                      {title}
                    </h2>
                  </div>

                  <p className="text-base text-[#1E2022]/85 leading-relaxed">{description}</p>

                  {/* Highlights */}
                  <div className="space-y-3 pt-2">
                    <h3 className="text-xs uppercase tracking-[0.18em] text-[#4D6E68] font-medium">
                      {t.experiences.highlightsTitle}
                    </h3>
                    <ul className="space-y-2.5">
                      {highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm text-[#1E2022]/85">
                          <Check className="w-4 h-4 text-[#4D6E68] mt-0.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Transparent Duration Notice */}
                  <div className="p-4 bg-[#E9E1D3]/50 border border-[#1E2022]/10 flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[#0F2C3F] mt-0.5 shrink-0" />
                    <div className="text-xs space-y-0.5">
                      <p className="font-semibold text-[#0F2C3F]">{t.experiences.durationLabel}</p>
                      <p className="text-[#1E2022]/75">{durationNote}</p>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Link
                      to={`/reserve?experience=${encodeURIComponent(exp.titleEn)}`}
                      className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] bg-[#0F2C3F] text-[#F7F4EE] hover:bg-[#4D6E68] transition-colors"
                    >
                      <span>{t.experiences.requestButton}</span>
                      <ArrowIcon className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        <p className="mt-10 text-xs text-[#8C857B] text-center">{t.experiences.conciergeNote}</p>
      </div>
    </div>
  );
}
