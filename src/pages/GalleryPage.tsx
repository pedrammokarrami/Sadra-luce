import { useEffect, useMemo, useRef, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';
import { GALLERY_MEDIA } from '../config/siteConfig';
import { useLanguage } from '../i18n/LanguageContext';

type CategoryFilter = 'all' | 'architecture' | 'pool-sauna' | 'nature' | 'wellness';

export function GalleryPage() {
  const { language, t } = useLanguage();
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Concept Atmosphere Video/Canvas Reel Player
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const preloadedImgsRef = useRef<HTMLImageElement[]>([]);
  const progressRef = useRef<number>(0);
  const [reelPlaying, setReelPlaying] = useState(false);
  const [reelFrame, setReelFrame] = useState(0);

  const filteredItems = useMemo(() => {
    if (filter === 'all') return GALLERY_MEDIA;
    return GALLERY_MEDIA.filter((item) => item.category === filter);
  }, [filter]);

  // Keyboard navigation in Lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length,
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length,
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, filteredItems.length]);

  const drawReelAt = (progress: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const images = preloadedImgsRef.current;
    if (images.length === 0) return;

    const w = canvas.width;
    const h = canvas.height;
    const idx = Math.floor(progress) % images.length;
    const nextIdx = (idx + 1) % images.length;
    const localT = progress - Math.floor(progress);

    ctx.fillStyle = '#06131D';
    ctx.fillRect(0, 0, w, h);

    const drawCover = (img: HTMLImageElement | undefined, zoom: number, alpha: number) => {
      if (!img || !img.complete || !img.naturalWidth) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom;
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.restore();
    };

    drawCover(images[idx], 1 + localT * 0.06, 1 - Math.max(0, localT - 0.65) / 0.35);
    if (localT > 0.65) {
      drawCover(images[nextIdx], 1, (localT - 0.65) / 0.35);
    }

    const grad = ctx.createLinearGradient(0, h * 0.55, 0, h);
    grad.addColorStop(0, 'rgba(6,19,29,0)');
    grad.addColorStop(1, 'rgba(6,19,29,0.75)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  };

  // Preload reel images once
  useEffect(() => {
    const loaded: HTMLImageElement[] = GALLERY_MEDIA.map((item, index) => {
      const img = new Image();
      img.onload = () => {
        if (index === 0) drawReelAt(progressRef.current);
      };
      img.src = item.src;
      return img;
    });
    preloadedImgsRef.current = loaded;
    const initialDraw = window.setTimeout(() => drawReelAt(progressRef.current), 100);
    return () => window.clearTimeout(initialDraw);
  }, []);

  // Continuous smooth Canvas Reel loop when playing
  useEffect(() => {
    if (!reelPlaying) {
      drawReelAt(progressRef.current);
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) * 0.001);
      lastTime = now;

      progressRef.current += dt * 0.25;
      if (progressRef.current >= GALLERY_MEDIA.length) {
        progressRef.current = 0;
      }

      const floorFrame = Math.floor(progressRef.current);
      setReelFrame((prev) => (prev === floorFrame ? prev : floorFrame));
      drawReelAt(progressRef.current);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [reelPlaying]);

  const filterOptions: Array<{ key: CategoryFilter; label: string }> = [
    { key: 'all', label: t.gallery.filters.all },
    { key: 'architecture', label: t.gallery.filters.architecture },
    { key: 'pool-sauna', label: t.gallery.filters.poolSauna },
    { key: 'nature', label: t.gallery.filters.nature },
    { key: 'wellness', label: t.gallery.filters.wellness },
  ];

  const activeItem = lightboxIndex !== null ? filteredItems[lightboxIndex] : null;

  return (
    <div className="bg-[#F7F4EE] text-[#1E2022] pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-14">
        {/* Header */}
        <div className="max-w-3xl space-y-4">
          <p className="text-xs uppercase tracking-[0.22em] text-[#4D6E68] font-medium">
            {t.gallery.kicker}
          </p>
          <h1 className="font-editorial text-5xl sm:text-6xl text-[#0F2C3F]">
            {t.gallery.title}
          </h1>
          <p className="text-base sm:text-lg text-[#1E2022]/80 leading-relaxed">
            {t.gallery.subtitle}
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 pb-6 border-b border-[#1E2022]/10">
          {filterOptions.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => {
                setFilter(opt.key);
                setLightboxIndex(null);
              }}
              className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === opt.key
                  ? 'bg-[#0F2C3F] text-[#F7F4EE]'
                  : 'bg-[#E9E1D3]/60 text-[#1E2022] hover:bg-[#E9E1D3]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Masonry / Editorial Grid */}
        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
          {filteredItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="break-inside-avoid block w-full text-start group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2C3F]"
            >
              <div className="overflow-hidden bg-[#E9E1D3]">
                <img
                  src={item.src}
                  alt={language === 'fa' ? item.titleFa : item.titleEn}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <div className="pt-3 pb-2 space-y-1">
                <p className="text-xs text-[#4D6E68] uppercase tracking-[0.14em]">
                  {item.isConcept ? t.common.conceptTag : t.common.location}
                </p>
                <h2 className="font-editorial text-2xl text-[#0F2C3F]">
                  {language === 'fa' ? item.titleFa : item.titleEn}
                </h2>
                <p className="text-xs text-[#1E2022]/75">
                  {language === 'fa' ? item.captionFa : item.captionEn}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Concept Atmosphere Reel (Motion / Video Section) */}
        <section className="border border-[#1E2022]/12 bg-[#06131D] text-[#F7F4EE]">
          <div className="p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F7F4EE]/12">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#E9E1D3]/75 mb-1">
                {t.common.conceptTag}
              </p>
              <h2 className="font-editorial text-3xl text-[#F7F4EE]">{t.gallery.reelTitle}</h2>
              <p className="text-xs text-[#E9E1D3]/75 mt-1">{t.gallery.reelSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setReelPlaying((prev) => !prev)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] bg-[#F7F4EE] text-[#0F2C3F] hover:bg-[#E9E1D3] transition-colors cursor-pointer self-start shrink-0"
            >
              {reelPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{reelPlaying ? t.gallery.pauseReel : t.gallery.playReel}</span>
            </button>
          </div>

          <div className="relative aspect-[16/9] w-full overflow-hidden">
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              className="w-full h-full object-cover block"
            />
            <div className="absolute bottom-4 start-6 end-6 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-[#E9E1D3]">
                {language === 'fa'
                  ? GALLERY_MEDIA[reelFrame % GALLERY_MEDIA.length].titleFa
                  : GALLERY_MEDIA[reelFrame % GALLERY_MEDIA.length].titleEn}
              </div>
              <div className="flex items-center gap-1.5">
                {GALLERY_MEDIA.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      progressRef.current = idx;
                      setReelFrame(idx);
                      drawReelAt(idx);
                    }}
                    aria-label={`${idx + 1} / ${GALLERY_MEDIA.length}`}
                    className={`w-7 h-7 text-[11px] inline-flex items-center justify-center transition-colors cursor-pointer ${
                      reelFrame % GALLERY_MEDIA.length === idx
                        ? 'bg-[#F7F4EE] text-[#0F2C3F] font-semibold'
                        : 'bg-[#06131D]/70 text-[#E9E1D3]/80 border border-[#F7F4EE]/20 hover:bg-[#F7F4EE]/15'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Fullscreen Lightbox */}
      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#06131D]/95 text-[#F7F4EE] flex flex-col justify-between p-6 md:p-10"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-[0.2em] text-[#E9E1D3]">
              {activeItem.isConcept ? t.common.conceptTag : t.common.location} ·{' '}
              {lightboxIndex + 1} / {filteredItems.length}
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

          <div className="flex items-center justify-center gap-4 my-auto">
            <button
              type="button"
              onClick={() =>
                setLightboxIndex((lightboxIndex - 1 + filteredItems.length) % filteredItems.length)
              }
              aria-label={t.gallery.prevImage}
              className="w-10 h-10 inline-flex items-center justify-center border border-[#F7F4EE]/25 hover:bg-[#F7F4EE]/10 cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <img
              src={activeItem.src}
              alt={language === 'fa' ? activeItem.titleFa : activeItem.titleEn}
              referrerPolicy="no-referrer"
              className="max-h-[70vh] max-w-full object-contain"
            />

            <button
              type="button"
              onClick={() => setLightboxIndex((lightboxIndex + 1) % filteredItems.length)}
              aria-label={t.gallery.nextImage}
              className="w-10 h-10 inline-flex items-center justify-center border border-[#F7F4EE]/25 hover:bg-[#F7F4EE]/10 cursor-pointer shrink-0"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="text-center space-y-1">
            <p className="font-editorial text-2xl">
              {language === 'fa' ? activeItem.titleFa : activeItem.titleEn}
            </p>
            <p className="text-xs text-[#E9E1D3]/75">
              {language === 'fa' ? activeItem.captionFa : activeItem.captionEn}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
