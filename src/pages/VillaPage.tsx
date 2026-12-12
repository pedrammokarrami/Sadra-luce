import { Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Compass } from 'lucide-react';
import { SITE_CONFIG, SITE_IMAGES, GALLERY_MEDIA } from '../config/siteConfig';
import { useLanguage } from '../i18n/LanguageContext';
import { ConceptMediaFrame } from '../components/ConceptMediaFrame';
import { VillaViewer3D } from '../components/VillaViewer3D';

export function VillaPage() {
  const { language, isRtl, t } = useLanguage();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const architecturalSpaces = [
    {
      key: 'exterior',
      data: t.villa.sections.exterior,
      image: SITE_IMAGES.heroVilla,
    },
    {
      key: 'living',
      data: t.villa.sections.living,
      image: SITE_IMAGES.interiorLiving,
    },
    {
      key: 'bedrooms',
      data: t.villa.sections.bedrooms,
      image: SITE_IMAGES.interiorLiving,
    },
    {
      key: 'pool',
      data: t.villa.sections.pool,
      image: SITE_IMAGES.poolSauna,
    },
    {
      key: 'sauna',
      data: t.villa.sections.sauna,
      image: SITE_IMAGES.poolSauna,
    },
    {
      key: 'terrace',
      data: t.villa.sections.terrace,
      image: SITE_IMAGES.sunriseYoga,
    },
    {
      key: 'views',
      data: t.villa.sections.views,
      image: SITE_IMAGES.desertCanyon,
    },
  ];

  return (
    <div className="bg-[#F7F4EE] text-[#1E2022]">
      {/* Full-Screen Villa Hero */}
      <section className="relative min-h-[78vh] flex items-end bg-[#0F2C3F] text-[#F7F4EE]">
        <img
          src={SITE_IMAGES.heroVilla}
          alt={t.villa.title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06131D]/85 via-[#06131D]/35 to-[#06131D]/45" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-6 md:px-10 pb-14 pt-32">
          <p className="text-xs uppercase tracking-[0.24em] text-[#E9E1D3] mb-3">
            {t.villa.kicker} · {t.common.conceptTag}
          </p>
          <h1 className="font-editorial text-5xl sm:text-7xl font-normal text-[#F7F4EE] mb-4">
            {t.villa.title}
          </h1>
          <p className="text-base sm:text-lg text-[#E9E1D3]/95 max-w-2xl leading-relaxed">
            {t.villa.subtitle}
          </p>
        </div>
      </section>

      {/* Architecture Introduction */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-20 border-b border-[#1E2022]/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#0F2C3F]">
              {t.villa.archIntroTitle}
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-4">
            <p className="text-base text-[#1E2022]/85 leading-relaxed">
              {t.villa.archIntroBody}
            </p>
            <p className="text-xs text-[#4D6E68]">{t.common.conceptDisclaimer}</p>
          </div>
        </div>
      </section>

      {/* Editorial Architectural Chapters */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-16 space-y-20">
        {architecturalSpaces.map((space, idx) => {
          const reversed = idx % 2 === 1;
          return (
            <article
              key={space.key}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
            >
              <div className={`lg:col-span-7 ${reversed ? 'lg:order-2' : ''}`}>
                <ConceptMediaFrame
                  src={space.image}
                  alt={space.data.title}
                  isConcept={true}
                  caption={space.data.title}
                />
              </div>
              <div className={`lg:col-span-5 space-y-4 ${reversed ? 'lg:order-1' : ''}`}>
                <p className="text-xs text-[#8C857B] tabular-figures">0{idx + 1}</p>
                <h3 className="font-editorial text-3xl text-[#0F2C3F]">{space.data.title}</h3>
                <p className="text-sm sm:text-base text-[#1E2022]/80 leading-relaxed">
                  {space.data.body}
                </p>
              </div>
            </article>
          );
        })}
      </section>

      {/* Interactive 3D Concept & GLB/GLTF Viewer */}
      <section className="bg-[#E9E1D3]/50 border-y border-[#1E2022]/10 py-20">
        <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs uppercase tracking-[0.22em] text-[#4D6E68] font-medium">
              3D Spatial Preview
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#0F2C3F]">
              {t.villa.viewer3dTitle}
            </h2>
            <p className="text-sm text-[#1E2022]/80 leading-relaxed">
              {t.villa.viewer3dSubtitle}
            </p>
          </div>

          <VillaViewer3D />
        </div>
      </section>

      {/* Verified Villa Specifications & Location */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-editorial text-3xl text-[#0F2C3F]">{t.villa.specsTitle}</h2>
            <div className="border-t border-[#1E2022]/12">
              {SITE_CONFIG.villaSpecs.map((spec, idx) => (
                <div
                  key={spec.id}
                  className="py-4 border-b border-[#1E2022]/12 flex items-center justify-between text-sm"
                >
                  <span className="text-xs text-[#8C857B] tabular-figures">0{idx + 1}</span>
                  <span className="font-medium text-[#0F2C3F] flex-1 ps-6">
                    {language === 'fa' ? spec.labelFa : spec.labelEn}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#8C857B]">{t.villa.specsDisclaimer}</p>
          </div>

          <div className="lg:col-span-5 bg-[#E9E1D3]/55 border border-[#1E2022]/10 p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#4D6E68]">
                <Compass className="w-4 h-4" />
                <span>{t.villa.locationTitle}</span>
              </div>
              <p className="font-editorial text-2xl text-[#0F2C3F]">{t.common.location}</p>
              <p className="text-sm text-[#1E2022]/80 leading-relaxed">{t.villa.locationBody}</p>
              <p className="text-xs text-[#8C857B] pt-2">
                {SITE_CONFIG.location.generalQeshmRegion[language === 'fa' ? 'labelFa' : 'labelEn']}
              </p>
            </div>

            <Link
              to="/reserve"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] bg-[#0F2C3F] text-[#F7F4EE] hover:bg-[#4D6E68] transition-colors"
            >
              <span>{t.villa.reserveCta}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Architectural Concept Gallery Strip */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {GALLERY_MEDIA.slice(0, 3).map((item) => (
            <ConceptMediaFrame
              key={item.id}
              src={item.src}
              alt={language === 'fa' ? item.titleFa : item.titleEn}
              isConcept={item.isConcept}
              caption={language === 'fa' ? item.titleFa : item.titleEn}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
