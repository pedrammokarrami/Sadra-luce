import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface ConceptMediaFrameProps {
  src: string;
  alt: string;
  isConcept?: boolean;
  aspectClass?: string;
  className?: string;
  caption?: string;
}

export function ConceptMediaFrame({
  src,
  alt,
  isConcept = true,
  aspectClass = 'aspect-[4/3]',
  className = '',
  caption,
}: ConceptMediaFrameProps) {
  const { t } = useLanguage();
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`group ${className}`}>
      <div className={`relative w-full overflow-hidden bg-[#E9E1D3] ${aspectClass}`}>
        {!failed ? (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#E9E1D3] to-[#D6CFC2] text-[#0F2C3F]">
            <ImageOff className="w-6 h-6 mb-2 opacity-60" />
            <span className="text-xs font-medium">{alt}</span>
          </div>
        )}
      </div>

      {(isConcept || caption) && (
        <figcaption className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-[#8C857B]">
          {isConcept && (
            <span className="uppercase tracking-[0.14em] text-[#4D6E68] font-medium">
              {t.common.conceptTag}
            </span>
          )}
          {isConcept && caption && <span aria-hidden="true">·</span>}
          {caption && <span className="text-[#1E2022]/75">{caption}</span>}
        </figcaption>
      )}
    </figure>
  );
}
