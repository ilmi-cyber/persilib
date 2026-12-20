import React, { useState } from 'react';
import { BookMarked } from 'lucide-react';

export const BRAND_LOGO_SRC = '/assets/aistudio/image_302f70ad.png';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-9 h-9 rounded-lg',
  md: 'w-10 h-10 rounded-lg',
  lg: 'w-12 h-12 rounded-xl',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'sm', className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <div
        className={`bg-[#004969] text-[#B1D8FF] flex items-center justify-center shrink-0 ${SIZE_MAP[size]} ${className}`}
      >
        <BookMarked className="w-5 h-5" />
      </div>
    );
  }

  return (
    <div
      className={`relative bg-white border border-[#D3DBE2] overflow-hidden flex items-center justify-center shrink-0 shadow-xs ${SIZE_MAP[size]} ${className}`}
    >
      <img
        src={BRAND_LOGO_SRC}
        alt="Logo Ilmie Library"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-contain scale-[2.95] pointer-events-none select-none"
        style={{ objectPosition: '51% 50%' }}
      />
    </div>
  );
};
