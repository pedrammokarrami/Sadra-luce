import { Component, ReactNode, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowLeft, X, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import {
  EXPERIENCES_DATA,
  GALLERY_MEDIA,
  SITE_CONFIG,
  SITE_IMAGES,
} from '../config/siteConfig';
import { useLanguage } from '../i18n/LanguageContext';
import { EarthToLucExperience } from '../components/EarthToLucExperience';
import { ConceptMediaFrame } from '../components/ConceptMediaFrame';
import { QeshmInteractiveMap } from '../components/QeshmInteractiveMap';

gsap.registerPlugin(ScrollTrigger);

class EarthErrorBoundary extends Component<
  { children: ReactNode; onErrorFallback: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    this.props.onErrorFallback();
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

export function HomePage() {
  const { language, isRtl, t } = useLanguage();
  const heroRef = useRef<HTMLElement | null>(null);
  const heroImgRef = useRef<HTMLImageElement | null>(null);
  const sectionsRef = useRef<HTMLDivElement | null>(null);
  const [introDismissed, setIntroDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  });
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionsRef.current) return;

    const ctx = gsap.context(() => {
      if (heroRef.current && heroImgRef.current) {
        gsap.fromTo(
          heroImgRef.current,
          { yPercent: -3, scale: 1.06 },
          {
            yPercent: 5,
            scale: 1.06,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      }

      gsap.utils.toArray<HTMLElement>('.reveal-section').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          },
        );
      });
    }, sectionsRef);

    return () => ctx.revert();
  }, [introDismissed]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const previewCount = 3;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % previewCount));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + previewCount) % previewCount,
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex]);

  const handleDiscover = () => {
    heroRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSkipIntro = () => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setIntroDismissed(true);
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      ScrollTrigger.refresh();
    });
  };

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div ref={sectionsRef} className="bg-[#F7F4EE] text-[#1E2022] overflow-x-clip">
      {/* SECTION 01 — EARTH TO LUC */}
      {!introDismissed && (
        <EarthErrorBoundary onErrorFallback={() => setIntroDismissed(true)}>
          <EarthToLucExperience onDiscover={handleDiscover} onSkip={handleSkipIntro} />
        </EarthErrorBoundary>
      )}

      {/* SECTION 02 — FULL-SCREEN HERO */}
      <section
        ref={heroRef}
        data-testid="home-hero-section"
        className="relative w-full min-h-[88vh] md:min-h-screen flex items-end bg-[#0F2C3F] text-[#F7F4EE] overflow-hidden"
      >
        <img
          ref={heroImgRef}
          src={SITE_IMAGES.heroVilla}
          alt={t.common.conceptTag}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06131D]/88 via-[#06131D]/35 to-[#06131D]/45" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-10 pb-14 md:pb-20 pt-32">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <p className="text-xs uppercase tracking-[0.26em] text-[#E9E1D3]">
              {t.common.brand} · {t.common.location} · {t.common.conceptTag}
            </p>
            {introDismissed && (
              <button
                type="button"
                onClick={() => {
                  setIntroDismissed(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 text-xs text-[#E9E1D3]/90 hover:text-[#F7F4EE] border border-[#F7F4EE]/25 px-3 py-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.common.replayIntro}</span>
              </button>
            )}
          </div>

          <h1 className="font-editorial text-4xl sm:text-6xl lg:text-7xl font-normal tracking-tight text-[#F7F4EE] max-w-4xl mb-5">
            {t.home.heroTitle}
          </h1>

          <p className="text-base sm:text-lg text-[#E9E1D3]/95 max-w-2xl leading-relaxed mb-8">
            {t.home.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/villa"
              className="inline-flex items-center gap-2 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] bg-[#F7F4EE] text-[#0F2C3F] hover:bg-[#E9E1D3] transition-colors whitespace-nowrap"
            >
              <span>{t.home.discoverVilla}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>

            <Link
              to="/island"
              className="inline-flex items-center gap-2 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] border border-[#F7F4EE]/45 text-[#F7F4EE] hover:bg-[#F7F4EE]/15 transition-colors whitespace-nowrap"
            >
              <span>{t.home.exploreIsland}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 03 — INTRODUCTION */}
      <section className="reveal-section max-w-7xl mx-auto px-6 md:px-10 py-20 md:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs uppercase tracking-[0.22em] text-[#4D6E68] font-medium">
              {t.home.introKicker}
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl text-[#0F2C3F] leading-[1.12]">
              {t.home.introTitle}
            </h2>
            <p className="text-base sm:text-lg text-[#1E2022]/80 leading-relaxed max-w-xl">
              {t.home.introBody}
            </p>
            <p className="text-sm text-[#8C857B] pt-2">
              {t.earth.persianSlogan} · {t.earth.englishSlogan}
            </p>
          </div>

          <div className="lg:col-span-6">
            <ConceptMediaFrame
              src={SITE_IMAGES.interiorLiving}
              alt={t.home.introTitle}
              isConcept={true}
              caption={language === 'fa' ? 'مطالعه مفهومی فضای داخلی ویلا' : 'Conceptual living pavilion study'}
            />
          </div>
        </div>
      </section>

      {/* SECTION 04 — THE VILLA */}
      <section className="reveal-section bg-[#E9E1D3]/55 border-y border-[#1E2022]/10 py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-7">
              <ConceptMediaFrame
                src={SITE_IMAGES.poolSauna}
                alt={t.home.villaTitle}
                isConcept={true}
                aspectClass="aspect-[4/3] lg:h-full"
                caption={language === 'fa' ? 'استخر روباز و سونا بخار — تصویر مفهومی' : 'Outdoor pool and steam sauna concept'}
              />
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between py-2">
              <div className="space-y-5">
                <p className="text-xs uppercase tracking-[0.22em] text-[#4D6E68] font-medium">
                  {t.home.villaKicker}
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl text-[#0F2C3F] leading-[1.15]">
                  {t.home.villaTitle}
                </h2>
                <p className="text-sm sm:text-base text-[#1E2022]/80 leading-relaxed">
                  {t.home.villaBody}
                </p>
              </div>

              {/* Verified Specifications List */}
              <div className="my-8 border-t border-[#1E2022]/12">
                {SITE_CONFIG.villaSpecs.map((spec, i) => (
                  <div
                    key={spec.id}
                    className="py-3.5 border-b border-[#1E2022]/12 flex items-center justify-between gap-4 text-sm"
                  >
                    <span className="text-xs text-[#8C857B] tabular-figures">0{i + 1}</span>
                    <span className="font-medium text-[#0F2C3F] flex-1">
                      {language === 'fa' ? spec.labelFa : spec.labelEn}
                    </span>
                  </div>
                ))}
              </div>

              <div>
                <Link
                  to="/villa"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] bg-[#0F2C3F] text-[#F7F4EE] hover:bg-[#1E2022] transition-colors"
                >
                  <span>{t.home.exploreTheVilla}</span>
                  <ArrowIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 05 — EXPERIENCES (6 Cards) */}
      <section className="reveal-section max-w-7xl mx-auto px-6 md:px-10 py-20 md:py-28">
        <div className="max-w-2xl mb-12 space-y-3">
          <p className="text-xs uppercase tracking-[0.22em] text-[#4D6E68] font-medium">
            {t.home.experiencesKicker}
          </p>
          <h2 className="font-editorial text-3xl sm:text-5xl text-[#0F2C3F]">
            {t.home.experiencesTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#1E2022]/75 leading-relaxed">
            {t.home.experiencesSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {EXPERIENCES_DATA.map((exp, idx) => (
            <article
              key={exp.id}
              className="flex flex-col justify-between border border-[#1E2022]/12 bg-[#F7F4EE] overflow-hidden"
            >
              <div>
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#E9E1D3]">
                  <img
                    src={exp.image}
                    alt={language === 'fa' ? exp.titleFa : exp.titleEn}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>
                <div className="p-6 space-y-2.5">
                  <p className="text-xs text-[#8C857B] tabular-figures">
                    0{idx + 1} · {t.common.conceptTag}
                  </p>
                  <h3 className="font-editorial text-2xl text-[#0F2C3F]">
                    {language === 'fa' ? exp.titleFa : exp.titleEn}
                  </h3>
                  <p className="text-sm text-[#1E2022]/80 leading-relaxed">
                    {language === 'fa' ? exp.shortFa : exp.shortEn}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-2">
                <Link
                  to={`/experiences#${exp.slug}`}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#0F2C3F] hover:text-[#4D6E68] transition-colors"
                >
                  <span>{t.common.discover}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 06 — THE ISLAND */}
      <section className="reveal-section bg-[#E9E1D3]/45 border-y border-[#1E2022]/10 py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs uppercase tracking-[0.22em] text-[#4D6E68] font-medium">
                {t.home.islandKicker}
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl text-[#0F2C3F]">
                {t.home.islandTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#1E2022]/80 leading-relaxed">
                {t.home.islandBody}
              </p>
            </div>

            <Link
              to="/island"
              className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] border border-[#0F2C3F] text-[#0F2C3F] hover:bg-[#0F2C3F] hover:text-[#F7F4EE] transition-colors self-start whitespace-nowrap"
            >
              <span>{t.home.exploreQeshm}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>

          <QeshmInteractiveMap />
        </div>
      </section>

      {/* SECTION 07 — WELLNESS */}
      <section className="reveal-section max-w-7xl mx-auto px-6 md:px-10 py-20 md:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.22em] text-[#4D6E68] font-medium">
              {t.home.wellnessKicker}
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl text-[#0F2C3F] leading-[1.12]">
              {t.home.wellnessTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#1E2022]/80 leading-relaxed max-w-xl">
              {t.home.wellnessBody}
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#8C857B] pt-2">
              <span>{t.wellness.pillars.yoga.title}</span>
              <span aria-hidden="true">·</span>
              <span>{t.wellness.pillars.meditation.title}</span>
              <span aria-hidden="true">·</span>
              <span>{t.wellness.pillars.sunrise.title}</span>
              <span aria-hidden="true">·</span>
              <span>{t.wellness.pillars.relaxation.title}</span>
            </div>
            <div className="pt-4">
              <Link
                to="/wellness"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] bg-[#4D6E68] text-[#F7F4EE] hover:bg-[#0F2C3F] transition-colors"
              >
                <span>{t.home.exploreWellness}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ConceptMediaFrame
              src={SITE_IMAGES.sunriseYoga}
              alt={t.home.wellnessTitle}
              isConcept={true}
              caption={language === 'fa' ? 'تراس طلوع آفتاب و مدیتیشن — تصویر مفهومی' : 'Sunrise terrace concept'}
            />
          </div>
        </div>
      </section>

      {/* SECTION 08 — GALLERY PREVIEW */}
      <section className="reveal-section bg-[#1E2022] text-[#F7F4EE] py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#E9E1D3]/75 mb-2">
                {t.home.galleryKicker}
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl text-[#F7F4EE]">
                {t.home.galleryTitle}
              </h2>
            </div>

            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] border border-[#F7F4EE]/35 text-[#F7F4EE] hover:bg-[#F7F4EE] hover:text-[#1E2022] transition-colors self-start whitespace-nowrap"
            >
              <span>{t.home.openGallery}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {GALLERY_MEDIA.slice(0, 3).map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group text-start cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F4EE]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#0F2C3F]">
                  <img
                    src={item.src}
                    alt={language === 'fa' ? item.titleFa : item.titleEn}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-3 text-sm text-[#F7F4EE]">
                  {language === 'fa' ? item.titleFa : item.titleEn}
                </p>
                <p className="text-xs text-[#E9E1D3]/65 mt-0.5">
                  {item.isConcept ? t.common.conceptTag : t.common.location}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 09 — FINAL CTA */}
      <section className="reveal-section max-w-5xl mx-auto px-6 md:px-10 py-24 md:py-32 text-center space-y-6">
        <h2 className="font-editorial text-4xl sm:text-6xl text-[#0F2C3F]">
          {t.home.finalCtaTitle}
        </h2>
        <p className="text-base sm:text-lg text-[#1E2022]/75 max-w-xl mx-auto">
          {t.home.finalCtaSubtitle}
        </p>
        <div className="pt-2">
          <Link
            to="/reserve"
            className="inline-flex items-center gap-2 px-8 py-4 text-xs font-semibold uppercase tracking-[0.18em] bg-[#0F2C3F] text-[#F7F4EE] hover:bg-[#4D6E68] transition-colors"
          >
            <span>{t.home.contactConcierge}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Lightbox Modal for Gallery Preview */}
      {lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#06131D]/95 text-[#F7F4EE] flex flex-col justify-between p-6 md:p-10"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-[0.2em] text-[#E9E1D3]">
              {GALLERY_MEDIA[lightboxIndex].isConcept ? t.common.conceptTag : t.common.location} ·{' '}
              {lightboxIndex + 1} / 3
            </p>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label={t.common.close}
              className="w-10 h-10 inline-flex items-center justify-center border border-[#F7F4EE]/25 hover:bg-[#F7F4EE]/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center justify-center gap-4 my-auto max-h-[75vh]">
            <button
              type="button"
              onClick={() => setLightboxIndex((lightboxIndex - 1 + 3) % 3)}
              aria-label={t.gallery.prevImage}
              className="w-10 h-10 inline-flex items-center justify-center border border-[#F7F4EE]/25 hover:bg-[#F7F4EE]/10 cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <img
              src={GALLERY_MEDIA[lightboxIndex].src}
              alt={
                language === 'fa'
                  ? GALLERY_MEDIA[lightboxIndex].titleFa
                  : GALLERY_MEDIA[lightboxIndex].titleEn
              }
              referrerPolicy="no-referrer"
              className="max-h-[70vh] max-w-full object-contain"
            />

            <button
              type="button"
              onClick={() => setLightboxIndex((lightboxIndex + 1) % 3)}
              aria-label={t.gallery.nextImage}
              className="w-10 h-10 inline-flex items-center justify-center border border-[#F7F4EE]/25 hover:bg-[#F7F4EE]/10 cursor-pointer shrink-0"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="text-center space-y-1">
            <p className="font-editorial text-2xl">
              {language === 'fa'
                ? GALLERY_MEDIA[lightboxIndex].titleFa
                : GALLERY_MEDIA[lightboxIndex].titleEn}
            </p>
            <p className="text-xs text-[#E9E1D3]/75">
              {language === 'fa'
                ? GALLERY_MEDIA[lightboxIndex].captionFa
                : GALLERY_MEDIA[lightboxIndex].captionEn}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
