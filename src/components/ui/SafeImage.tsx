import { useEffect, useState } from 'react';
import { ImageOff, Loader2 } from 'lucide-react';
import { DEMO_IMAGES } from '@/data/mockData';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackSrc?: string;
}

/**
 * Image with a loading spinner and a graceful fallback when the source
 * fails to load (e.g. a broken hotlink). Prevents broken-image icons.
 */
export function SafeImage({ src, alt, className, fallbackSrc = DEMO_IMAGES.fallback }: SafeImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [current, setCurrent] = useState(src);

  useEffect(() => {
    setLoaded(false);
    setFailed(false);
    setCurrent(src);
  }, [src]);

  if (failed) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 text-gray-400 ${className ?? ''}`}>
        <ImageOff size={28} />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      {!loaded && (
        <div className={`absolute inset-0 flex items-center justify-center bg-gray-100 ${className ?? ''}`}>
          <Loader2 size={24} className="animate-spin text-gray-400" />
        </div>
      )}
      <img
        src={current}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (current !== fallbackSrc) setCurrent(fallbackSrc);
          else setFailed(true);
        }}
        className={`${className ?? ''} transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
