import { MapPin } from 'lucide-react';
import { ISLAND_PLACES, SITE_IMAGES } from '../config/siteConfig';
import { useLanguage } from '../i18n/LanguageContext';
import { QeshmInteractiveMap } from '../components/QeshmInteractiveMap';
import { ConceptMediaFrame } from '../components/ConceptMediaFrame';

export function IslandPage() {
  const { language, t } = useLanguage();

  return (
    <div className="bg-[#F7F4EE] text-[#1E2022] pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-16">
        {/* Header */}
        <div className="max-w-3xl space-y-4">
          <p className="text-xs uppercase tracking-[0.22em] text-[#4D6E68] font-medium">
            {t.island.kicker}
          </p>
          <h1 className="font-editorial text-5xl sm:text-6xl text-[#0F2C3F]">
            {t.island.title}
          </h1>
          <p className="text-base sm:text-lg text-[#1E2022]/80 leading-relaxed">
            {t.island.subtitle}
          </p>
        </div>

        {/* Interactive Qeshm Map */}
        <QeshmInteractiveMap />

        {/* Destination Cards Grid */}
        <section className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {ISLAND_PLACES.map((place) => (
              <article
                key={place.id}
                className="border border-[#1E2022]/12 bg-[#F7F4EE] flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-[#E9E1D3]">
                    <img
                      src={place.image}
                      alt={language === 'fa' ? place.nameFa : place.nameEn}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs text-[#4D6E68]">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{language === 'fa' ? place.factFa : place.factEn}</span>
                    </div>
                    <h2 className="font-editorial text-2xl text-[#0F2C3F]">
                      {language === 'fa' ? place.nameFa : place.nameEn}
                    </h2>
                    <p className="text-sm text-[#1E2022]/80 leading-relaxed">
                      {language === 'fa' ? place.summaryFa : place.summaryEn}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Nature, Mangrove, Beaches, Local Culture Chapters */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center pt-6 border-t border-[#1E2022]/10">
          <div className="lg:col-span-6">
            <ConceptMediaFrame
              src={SITE_IMAGES.mangroveLenj}
              alt={t.island.mangroveTitle}
              isConcept={false}
              caption={t.island.mangroveTitle}
            />
          </div>
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-2">
              <h3 className="font-editorial text-3xl text-[#0F2C3F]">{t.island.natureCultureTitle}</h3>
              <p className="text-sm sm:text-base text-[#1E2022]/80 leading-relaxed">
                {t.island.natureCultureBody}
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-editorial text-3xl text-[#0F2C3F]">{t.island.mangroveTitle}</h3>
              <p className="text-sm sm:text-base text-[#1E2022]/80 leading-relaxed">
                {t.island.mangroveBody}
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-editorial text-3xl text-[#0F2C3F]">{t.island.beachesTitle}</h3>
              <p className="text-sm sm:text-base text-[#1E2022]/80 leading-relaxed">
                {t.island.beachesBody}
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-editorial text-3xl text-[#0F2C3F]">{t.island.localTitle}</h3>
              <p className="text-sm sm:text-base text-[#1E2022]/80 leading-relaxed">
                {t.island.localBody}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
