import React, { useState } from 'react';

export interface BakeraLogoProps {
  variant?: 'horizontal' | 'vertical' | 'icon' | 'monochrome';
  theme?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Reusable BAKERA luxury brand mark using the generated champagne-gold emblem avatar
 * with crisp SVG fallback for monochrome/offline rendering.
 */
export const BakeraLogo: React.FC<BakeraLogoProps> = ({
  variant = 'horizontal',
  theme = 'dark',
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const isMono = variant === 'monochrome';
  const textColor = isMono ? 'currentColor' : theme === 'light' ? '#FFF6E5' : '#2A1C12';

  const iconPx = size === 'sm' ? 28 : size === 'lg' ? 48 : 34;
  const wordmarkClass =
    size === 'sm'
      ? 'text-lg tracking-[0.16em]'
      : size === 'lg'
        ? 'text-3xl tracking-[0.18em]'
        : 'text-xl tracking-[0.17em]';

  // Light text sits on dark espresso surfaces -> use espresso-gold emblem; dark text sits on cream surfaces -> use cream-gold seal
  const imgSrc = theme === 'light' ? '/brand/bakera-avatar.jpg?v=2' : '/brand/bakera-logo-cream.jpg?v=2';

  const svgFallback = (
    <svg
      width={iconPx}
      height={iconPx}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="64" height="64" rx="16" fill={isMono ? 'none' : '#2A1C12'} stroke={isMono ? 'currentColor' : '#D4A657'} strokeWidth="2.5" />
      <path d="M18 46V28C18 20.268 24.268 14 32 14C39.732 14 46 20.268 46 28V46" stroke={isMono ? 'currentColor' : '#EBD29B'} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M14 46H50" stroke={isMono ? 'currentColor' : '#D4A657'} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M32 21V39M25.5 27L32 32.5L38.5 27" stroke={isMono ? 'currentColor' : '#FFF6E5'} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

  const mark =
    isMono || imgFailed ? (
      svgFallback
    ) : (
      <img
        src={imgSrc}
        alt="BAKERA"
        width={iconPx}
        height={iconPx}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        style={{ width: iconPx, height: iconPx }}
        className={`rounded-lg object-cover shrink-0 gold-avatar-ring ${theme === 'light' ? 'bg-[#2A1C12]' : 'bg-[#FFFCF4]'}`}
      />
    );

  if (variant === 'icon') {
    return <span className={`inline-flex items-center ${className}`}>{mark}</span>;
  }

  if (variant === 'vertical') {
    return (
      <span className={`inline-flex flex-col items-center gap-2.5 ${className}`} style={{ color: textColor }}>
        {mark}
        <span className={`font-editorial font-semibold leading-none whitespace-nowrap ${wordmarkClass}`}>
          BAKERA
        </span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`} style={{ color: textColor }}>
      {mark}
      <span className={`font-editorial font-semibold leading-none whitespace-nowrap ${wordmarkClass}`}>
        BAKERA
      </span>
    </span>
  );
};
