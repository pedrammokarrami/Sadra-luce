import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Play, Pause } from 'lucide-react';
import { SITE_IMAGES } from '../config/siteConfig';
import { useLanguage } from '../i18n/LanguageContext';
import { ConceptMediaFrame } from '../components/ConceptMediaFrame';

export function WellnessPage() {
  const { isRtl, t } = useLanguage();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  // Interactive 4-4-6 calm breathing cadence timer
  const [breathRunning, setBreathRunning] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!breathRunning) return;
    const id = window.setInterval(() => {
      setTick((prev) => (prev + 1) % 14);
    }, 1000);
    return () => window.clearInterval(id);
  }, [breathRunning]);

  const phaseLabel =
    tick < 4
      ? t.wellness.breathInhale
      : tick < 8
        ? t.wellness.breathHold
        : t.wellness.breathExhale;
  const phaseCountdown = tick < 4 ? 4 - tick : tick < 8 ? 8 - tick : 14 - tick;
  const circleScale = tick < 4 ? 0.78 + (tick / 4) * 0.28 : tick < 8 ? 1.06 : 1.06 - ((tick - 8) / 6) * 0.28;

  const pillars = [
    { key: 'yoga', data: t.wellness.pillars.yoga },
    { key: 'meditation', data: t.wellness.pillars.meditation },
    { key: 'sunrise', data: t.wellness.pillars.sunrise },
    { key: 'relaxation', data: t.wellness.pillars.relaxation },
  ];

  return (
    <div className="bg-[#F7F4EE] text-[#1E2022] pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-20">
        {/* Header + Hero Visual */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.22em] text-[#4D6E68] font-medium">
              {t.wellness.kicker}
            </p>
            <h1 className="font-editorial text-5xl sm:text-6xl text-[#0F2C3F] leading-[1.1]">
              {t.wellness.title}
            </h1>
            <p className="text-base sm:text-lg text-[#1E2022]/80 leading-relaxed max-w-xl">
              {t.wellness.subtitle}
            </p>
          </div>

          <div className="lg:col-span-6">
            <ConceptMediaFrame
              src={SITE_IMAGES.sunriseYoga}
              alt={t.wellness.title}
              isConcept={true}
              caption={t.wellness.pillars.sunrise.title}
            />
          </div>
        </section>

        {/* Four Calm Pillars */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-[#1E2022]/10 pt-14">
          {pillars.map((pillar, idx) => (
            <div
              key={pillar.key}
              className="p-8 border border-[#1E2022]/10 bg-[#E9E1D3]/35 space-y-3"
            >
              <p className="text-xs text-[#8C857B] tabular-figures">0{idx + 1}</p>
              <h2 className="font-editorial text-3xl text-[#0F2C3F]">{pillar.data.title}</h2>
              <p className="text-sm sm:text-base text-[#1E2022]/80 leading-relaxed">
                {pillar.data.body}
              </p>
            </div>
          ))}
        </section>

        {/* Interactive Coastal Cadence Breathing */}
        <section className="bg-[#0F2C3F] text-[#F7F4EE] p-8 md:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#E9E1D3]/75">
              {t.wellness.kicker}
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#F7F4EE]">
              {t.wellness.breathTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#E9E1D3]/85 leading-relaxed">
              {t.wellness.breathSubtitle}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  if (!breathRunning) setTick(0);
                  setBreathRunning((prev) => !prev);
                }}
                className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] bg-[#F7F4EE] text-[#0F2C3F] hover:bg-[#E9E1D3] transition-colors cursor-pointer"
              >
                {breathRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{breathRunning ? t.wellness.breathStop : t.wellness.breathStart}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col items-center justify-center py-6">
            <div className="relative w-52 h-52 flex items-center justify-center">
              <div
                className="w-44 h-44 rounded-full border border-[#E9E1D3]/45 bg-[#4D6E68]/35 flex flex-col items-center justify-center transition-transform duration-700"
                style={{ transform: `scale(${breathRunning ? circleScale : 0.9})` }}
              >
                <span className="font-editorial text-3xl text-[#F7F4EE] tabular-figures">
                  {breathRunning ? phaseCountdown : '4 · 4 · 6'}
                </span>
                <span className="text-xs text-[#E9E1D3]/85 mt-1">
                  {breathRunning ? phaseLabel : t.wellness.pillars.meditation.title}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Private Wellness Experiences CTA */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <ConceptMediaFrame
              src={SITE_IMAGES.poolSauna}
              alt={t.wellness.privateTitle}
              isConcept={true}
              caption={t.villa.sections.sauna.title}
            />
          </div>
          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#0F2C3F]">
              {t.wellness.privateTitle}
            </h2>
            <p className="text-base text-[#1E2022]/80 leading-relaxed">{t.wellness.privateBody}</p>
            <div className="pt-2">
              <Link
                to="/reserve?experience=Yoga%20Sessions"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] bg-[#0F2C3F] text-[#F7F4EE] hover:bg-[#4D6E68] transition-colors"
              >
                <span>{t.wellness.requestWellness}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
