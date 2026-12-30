import React from 'react';

interface BrandLogoMarkProps {
  name: string;
  slug: string;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogoMark: React.FC<BrandLogoMarkProps> = ({
  name,
  slug,
  size = 'md',
}) => {
  const heightClass = size === 'sm' ? 'h-5' : size === 'lg' ? 'h-8' : 'h-7';

  switch (slug) {
    case 'apple-iphone':
    case 'apple':
      return (
        <div className="flex items-center gap-2 text-neutral-900">
          <svg viewBox="0 0 24 24" className={`${heightClass} w-auto fill-current`} aria-hidden="true">
            <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
          </svg>
          <span className="font-display font-semibold tracking-tight text-base">iPhone</span>
        </div>
      );
    case 'samsung':
      return (
        <span className="font-display font-extrabold tracking-[0.14em] text-[#1428A0] text-lg uppercase">
          SAMSUNG
        </span>
      );
    case 'vivo':
      return (
        <span className="font-display font-bold tracking-[0.04em] text-[#415FFF] text-2xl lowercase">
          vivo
        </span>
      );
    case 'oppo':
      return (
        <span className="font-display font-semibold tracking-[0.08em] text-[#046A38] text-2xl lowercase">
          oppo
        </span>
      );
    case 'realme':
      return (
        <span className="font-display font-bold tracking-tight text-[#1A1A1A] text-xl lowercase px-2 py-0.5 bg-[#FFC915] rounded-sm">
          realme
        </span>
      );
    case 'redmi':
      return (
        <span className="font-display font-bold tracking-tight text-[#FF6900] text-xl">
          Redmi
        </span>
      );
    case 'oneplus':
      return (
        <div className="flex items-center gap-1.5 text-[#EB0028]">
          <span className="inline-flex items-center justify-center w-6 h-6 border-2 border-[#EB0028] font-display font-bold text-xs leading-none">
            1+
          </span>
          <span className="font-display font-semibold tracking-[0.06em] text-neutral-900 text-sm uppercase">
            OnePlus
          </span>
        </div>
      );
    default:
      return (
        <span className="font-display font-semibold text-neutral-900 tracking-tight text-base">
          {name}
        </span>
      );
  }
};
