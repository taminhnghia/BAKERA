import React, { useEffect, useRef, useState } from 'react';

interface LazySectionProps {
  children: React.ReactNode;
  minHeight?: number;
  className?: string;
}

/**
 * Defers mounting of offscreen homepage sections & images until they approach
 * the viewport, reducing initial DOM weight and preserving mobile LCP/CLS.
 */
export const LazySection: React.FC<LazySectionProps> = ({
  children,
  minHeight = 260,
  className = '',
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '280px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={hostRef}
      className={className}
      style={visible ? undefined : { minHeight }}
    >
      {visible ? (
        <div className="bakera-fade-up">{children}</div>
      ) : (
        <div
          className="w-full rounded-2xl bakera-skeleton"
          style={{ height: Math.min(minHeight, 260) }}
          aria-hidden="true"
        />
      )}
    </div>
  );
};
