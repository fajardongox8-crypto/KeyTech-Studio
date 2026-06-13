import React from 'react';

export const PlatformLogo = ({ platform, className = "" }: { platform: 'Shopee' | 'Tokopedia' | 'TikTok', className?: string }) => {
  const domains = {
    Shopee: 'shopee.co.id',
    Tokopedia: 'tokopedia.com',
    TikTok: 'tiktok.com'
  };
  
  return (
    <img 
      src={`https://www.google.com/s2/favicons?domain=${domains[platform]}&sz=64`}
      alt={`${platform} logo`}
      className={`w-5 h-5 rounded-md object-contain bg-white ${className}`}
      referrerPolicy="no-referrer"
    />
  );
};
