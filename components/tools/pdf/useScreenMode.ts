'use client';

import { useEffect, useState } from 'react';

export type ScreenMode = 'mobile' | 'tablet' | 'desktop';

export function useScreenMode(): {
  screenMode: ScreenMode;
  isMobile: boolean;
  isDesktop: boolean;
  viewportWidth: number;
} {
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateSize = () => {
      setViewportWidth(window.innerWidth);
    };

    updateSize();
    window.addEventListener('resize', updateSize, { passive: true });
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const screenMode: ScreenMode =
    viewportWidth < 640 ? 'mobile' : viewportWidth < 1024 ? 'tablet' : 'desktop';

  return {
    screenMode,
    isMobile: screenMode === 'mobile',
    isDesktop: screenMode === 'desktop',
    viewportWidth,
  };
}