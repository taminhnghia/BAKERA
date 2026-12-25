import React from 'react';

export interface BakeraLogoProps {
  variant?: 'horizontal' | 'vertical' | 'icon' | 'monochrome';
  theme?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Reusable BAKERA brand mark components (Horizontal, Vertical, Icon-Only, Monochrome).
 * Strictly zero gradients per BAKERA Brand Master Data.
 */
export const BakeraLogo: React.FC<BakeraLogoProps> = ({
  variant = 'horizontal',
  theme = 'dark',
  size = 'md',
  className = '',
}) => {
  const isMono = variant === 'monochrome';
  const primaryFill = isMono ? 'currentColor' : theme === 'light' ? '#FFFDF8' : '#543724';
  const accentFill = isMono ? 'currentColor' : theme === 'light' ? '#B98246' : '#B98246';
  const textColor = isMono ? 'currentColor' : theme === 'light' ? '#FFFDF8' : '#543724';

  const iconPx = size === 'sm' ? 24 : size === 'lg' ? 40 : 30;
  const wordmarkClass =
    size === 'sm'
      ? 'text-lg tracking-[0.14em]'
      : size === 'lg'
        ? 'text-3xl tracking-[0.18em]'
        : 'text-xl tracking-[0.16em]';

  // Solid geometric artisan oven-arch & grain monogram (zero gradients)
  const mark = (
    <svg
      width={iconPx}
      height={iconPx}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="3" y="3" width="34" height="34" rx="8" stroke={primaryFill} strokeWidth="2.5" />
      <path
        d="M12 29V18C12 13.5817 15.5817 10 20 10C24.4183 10 28 13.5817 28 18V29"
        stroke={primaryFill}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path d="M10 29H30" stroke={primaryFill} strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M20 15V25M16.5 18.5L20 21.5L23.5 18.5"
        stroke={accentFill}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  if (variant === 'icon') {
    return <span className={`inline-flex items-center ${className}`}>{mark}</span>;
  }

  if (variant === 'vertical') {
    return (
      <span className={`inline-flex flex-col items-center gap-2 ${className}`} style={{ color: textColor }}>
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
