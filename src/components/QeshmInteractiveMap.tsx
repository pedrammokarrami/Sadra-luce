import { useMemo, useState } from 'react';
import { MapPin, Compass } from 'lucide-react';
import { ISLAND_PLACES, IslandPlace } from '../config/siteConfig';
import { useLanguage } from '../i18n/LanguageContext';

export function QeshmInteractiveMap() {
  const { language, t } = useLanguage();
  const [filter, setFilter] = useState<'all' | 'nature' | 'coast' | 'culture'>('all');
  const [selectedId, setSelectedId] = useState<string>(ISLAND_PLACES[0].id);

  const visiblePlaces = useMemo(() => {
    if (filter === 'all') return ISLAND_PLACES;
    return ISLAND_PLACES.filter((p) => p.category === filter);
  }, [filter]);

  const activePlace: IslandPlace =
    visiblePlaces.find((p) => p.id === selectedId) || visiblePlaces[0] || ISLAND_PLACES[0];

  const filterButtons: Array<{ key: 'all' | 'nature' | 'coast' | 'culture'; label: string }> = [
    { key: 'all', label: t.island.filterAll },
    { key: 'nature', label: t.island.filterNature },
    { key: 'coast', label: t.island.filterCoast },
    { key: 'culture', label: t.island.filterCulture },
  ];

  return (
    <div className="border border-[#1E2022]/12 bg-[#F7F4EE]">
      {/* Filter Controls */}
      <div className="px-6 py-4 border-b border-[#1E2022]/10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-editorial text-2xl text-[#0F2C3F]">{t.island.mapTitle}</h3>
          <p className="text-xs text-[#8C857B] mt-0.5">{t.island.mapSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {filterButtons.map((btn) => (
            <button
              key={btn.key}
              type="button"
              onClick={() => {
                setFilter(btn.key);
                const first =
                  btn.key === 'all'
                    ? ISLAND_PLACES[0]
                    : ISLAND_PLACES.find((p) => p.category === btn.key);
                if (first) setSelectedId(first.id);
              }}
              className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === btn.key
                  ? 'bg-[#0F2C3F] text-[#F7F4EE]'
                  : 'bg-[#E9E1D3]/70 text-[#1E2022] hover:bg-[#E9E1D3]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Map + Details Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Interactive Topographic SVG Map of Qeshm Island */}
        <div className="lg:col-span-7 relative bg-[#0F2C3F] overflow-hidden min-h-[340px] flex items-center justify-center p-4">
          <svg
            viewBox="0 0 1000 480"
            className="w-full h-auto max-h-[420px]"
            role="img"
            aria-label={t.island.mapTitle}
          >
            {/* Subtle bathymetry contour grid */}
            <defs>
              <pattern id="seaGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="rgba(247,244,238,0.06)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="1000" height="480" fill="#0F2C3F" />
            <rect width="1000" height="480" fill="url(#seaGrid)" />

            {/* Strait of Hormuz / Mainland Coast Silhouette (Top) */}
            <path
              d="M 0 0 L 1000 0 L 1000 72 Q 830 88 700 66 Q 540 50 420 96 Q 280 112 120 75 L 0 90 Z"
              fill="#173A50"
            />

            {/* Qeshm Island Silhouette (Elongated NE-SW geometry) */}
            <path
              d="M 110 278 Q 145 235 215 210 Q 305 170 420 152 Q 520 144 620 148 Q 730 132 825 112 Q 875 128 848 168 Q 795 214 705 245 Q 600 282 475 292 Q 360 302 245 316 Q 150 326 110 278 Z"
              fill="#D9CEBC"
              stroke="#F7F4EE"
              strokeWidth="1.5"
            />

            {/* Topographic inner ridge */}
            <path
              d="M 185 268 Q 315 220 475 206 Q 635 198 765 156"
              fill="none"
              stroke="#8C857B"
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />

            {/* Hengam Island Silhouette (South) */}
            <path
              d="M 455 342 Q 490 328 525 344 Q 535 376 495 392 Q 455 385 455 342 Z"
              fill="#C7BA9F"
              stroke="#F7F4EE"
              strokeOpacity="0.7"
              strokeWidth="1"
            />

            {/* Verified LUC Villa Coordinates (26.7352° N, 55.8398° E — Southern Coast facing Hengam) */}
            <g transform="translate(515, 280)">
              <circle
                r="22"
                fill="rgba(77, 110, 104, 0.32)"
                stroke="#F7F4EE"
                strokeDasharray="3 3"
                strokeWidth="1.2"
              />
              <circle r="5" fill="#F7F4EE" stroke="#0F2C3F" strokeWidth="2" />
              <text
                x="0"
                y="-28"
                textAnchor="middle"
                fill="#F7F4EE"
                stroke="#0F2C3F"
                strokeWidth="3.5"
                paintOrder="stroke"
                fontSize="11"
                fontWeight="600"
                letterSpacing={language === 'fa' ? '0' : '2'}
              >
                {language === 'fa' ? 'ویلای لوک' : 'LUC VILLA'}
              </text>
            </g>

            {/* Verified Island Landmark Pins */}
            {visiblePlaces.map((place) => {
              const isSelected = place.id === activePlace.id;
              const labelAbove =
                place.id === 'hara-forest' || place.id === 'naz-islands';
              const labelY = labelAbove ? (isSelected ? -17 : -14) : isSelected ? 24 : 20;
              return (
                <g
                  key={place.id}
                  transform={`translate(${place.mapX}, ${place.mapY})`}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={language === 'fa' ? place.nameFa : place.nameEn}
                  onClick={() => setSelectedId(place.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(place.id);
                    }
                  }}
                >
                  <circle
                    r={isSelected ? 11 : 7}
                    fill={isSelected ? '#0F2C3F' : '#4D6E68'}
                    stroke="#F7F4EE"
                    strokeWidth={isSelected ? 2.5 : 1.5}
                  />
                  <text
                    x="0"
                    y={labelY}
                    textAnchor="middle"
                    fill="#1E2022"
                    stroke="#F7F4EE"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                    paintOrder="stroke"
                    fontSize="11"
                    fontWeight={isSelected ? '700' : '500'}
                  >
                    {language === 'fa' ? place.nameFa : place.nameEn.split(' (')[0]}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Verified Villa Coordinate Notice */}
          <div className="absolute bottom-3 start-3 end-3 bg-[#06131D]/85 text-[#F7F4EE] px-3.5 py-2 text-[11px] flex items-center gap-2">
            <Compass className="w-3.5 h-3.5 text-[#E9E1D3] shrink-0" />
            <span>
              {t.island.villaMarkerTitle} — {t.island.villaMarkerStatus}
            </span>
          </div>
        </div>

        {/* Selected Landmark Card */}
        <div className="lg:col-span-5 p-6 md:p-8 flex flex-col justify-between bg-[#F7F4EE]">
          <div>
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#E9E1D3] mb-5">
              <img
                src={activePlace.image}
                alt={language === 'fa' ? activePlace.nameFa : activePlace.nameEn}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-[#4D6E68] mb-2">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{language === 'fa' ? activePlace.factFa : activePlace.factEn}</span>
            </div>

            <h4 className="font-editorial text-3xl text-[#0F2C3F] mb-3">
              {language === 'fa' ? activePlace.nameFa : activePlace.nameEn}
            </h4>

            <p className="text-sm text-[#1E2022]/80 leading-relaxed">
              {language === 'fa' ? activePlace.summaryFa : activePlace.summaryEn}
            </p>
          </div>

          {/* Quick Landmark List */}
          <div className="mt-6 pt-5 border-t border-[#1E2022]/10 flex flex-wrap gap-2">
            {visiblePlaces.map((place) => (
              <button
                key={place.id}
                type="button"
                onClick={() => setSelectedId(place.id)}
                className={`text-xs px-2.5 py-1 border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  place.id === activePlace.id
                    ? 'border-[#0F2C3F] bg-[#0F2C3F] text-[#F7F4EE]'
                    : 'border-[#1E2022]/15 text-[#1E2022]/75 hover:border-[#0F2C3F]'
                }`}
              >
                {language === 'fa' ? place.nameFa : place.nameEn.split(' (')[0]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
