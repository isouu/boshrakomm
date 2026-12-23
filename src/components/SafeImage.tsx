import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}

export function SafeImage({ src, alt, className = '', eager = false }: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt || 'تعذّر تحميل الصورة'}
        className={`flex flex-col items-center justify-center gap-1.5 bg-[#FAF8F9] p-2 text-center text-[#595456] ${className}`}
      >
        <ImageOff className="h-5 w-5 shrink-0 text-[#C5A059]" strokeWidth={1.6} />
        <span className="max-w-full px-1 text-[11px] font-medium leading-snug text-[#595456] line-clamp-2">
          تعذّر تحميل الصورة
        </span>
      </div>
    );
  }

  return (
    <span className="relative block h-full w-full overflow-hidden">
      {!loaded && (
        <span
          aria-hidden="true"
          className="skeleton-shimmer absolute inset-0 block h-full w-full"
        />
      )}
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`${className} transition-opacity duration-300 ease-out ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </span>
  );
}
