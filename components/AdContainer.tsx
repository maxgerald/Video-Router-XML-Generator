'use client';

import React, { useEffect } from 'react';

interface AdContainerProps {
  adSlot: string;
  adClient: string;
  adFormat?: 'auto' | 'horizontal' | 'vertical' | 'rectangle';
  className?: string;
  style?: React.CSSProperties;
}

/**
 * AdSense Ad Container Component
 * Place this component where you want ads to appear
 */
export function AdContainer({
  adSlot,
  adClient,
  adFormat = 'auto',
  className = '',
  style
}: AdContainerProps) {
  useEffect(() => {
    // Initialize AdSense ads
    if (typeof window !== 'undefined' && (window as any).adsbygoogle) {
      try {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
      } catch (e) {
        console.error('AdSense initialization error:', e);
      }
    }
  }, []);

  return (
    <div className={`ad-container ${className}`} style={style}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block', ...style }}
        data-ad-client={adClient}
        data-ad-slot={adSlot}
        data-ad-format={adFormat}
        data-full-width-responsive="true"
      />
    </div>
  );
}

/**
 * Example usage:
 * 
 * <AdContainer
 *   adClient="ca-pub-XXXXXXXXXX"
 *   adSlot="1234567890"
 *   adFormat="auto"
 *   className="ad-header"
 * />
 */

