import React, { useEffect, useState } from 'react';
import { Croissant } from 'lucide-react';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  /** Set true ONLY for above-the-fold LCP hero image */
  priority?: boolean;
  sizes?: string;
  width?: number;
  height?: number;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  priority = false,
  sizes,
  width,
  height,
}) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(priority);

  useEffect(() => {
    setFailed(false);
    setLoaded(priority);
  }, [src, priority]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F5EDE1] text-[#543724]/70 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Croissant className="w-7 h-7 mb-1.5 text-[#B88635]" strokeWidth={1.6} />
        <span className="text-[11px] font-medium tracking-wide max-w-[160px] truncate">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`${className} transition-opacity duration-200 ${loaded ? 'opacity-100' : 'opacity-0'}`}
    />
  );
};
