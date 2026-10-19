import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';

import clubCarLogo from '../assets/ClubCar-logo.png';
import ezgoLogo from '../assets/Ezgo-logo.png';
import yamahaLogo from '../assets/yamaha-logo.png';

import cart01 from '../assets/cart01.png';
import cart02 from '../assets/cart02.png';
import cart03 from '../assets/cart03.png';

export interface BrandOption {
  id: string;
  name: string;
  logo: string;
  cartImage: string;
  altText: string;
}

export const BRAND_OPTIONS: BrandOption[] = [
  {
    id: 'club-car',
    name: 'Club Car',
    logo: clubCarLogo,
    cartImage: cart01,
    altText: 'Club Car Golf Cart in Gloss Black',
  },
  {
    id: 'ezgo',
    name: 'EZGO',
    logo: ezgoLogo,
    cartImage: cart02,
    altText: 'EZGO Golf Cart in Gunmetal Gray',
  },
  {
    id: 'yamaha',
    name: 'Yamaha',
    logo: yamahaLogo,
    cartImage: cart03,
    altText: 'Yamaha Golf Cart in Pearl White',
  },
];

interface BrandSelectorProps {
  onSelectBrand?: (brand: BrandOption) => void;
  selectedBrandId?: string;
}

export const BrandSelector: React.FC<BrandSelectorProps> = ({
  onSelectBrand,
  selectedBrandId: externalSelectedBrandId,
}) => {
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(null);

  const currentSelectedId = externalSelectedBrandId !== undefined
    ? externalSelectedBrandId
    : internalSelectedId;

  const handleSelect = (brand: BrandOption) => {
    setInternalSelectedId(brand.id);
    if (onSelectBrand) {
      onSelectBrand(brand);
    }
  };

  const getLogoSizeClass = (brandId: string) => {
    switch (brandId) {
      case 'yamaha':
        return 'max-h-[38px] md:max-h-[44px] max-w-[200px]';
      case 'club-car':
        return 'max-h-[42px] md:max-h-[42px] max-w-[170px]';
      case 'ezgo':
        return 'max-h-[36px] md:max-h-[42px] max-w-[190px]';
      default:
        return 'max-h-[40px] md:max-h-[46px] max-w-[180px]';
    }
  };

  return (
    <main className="relative flex-1 h-[calc(100vh-56px)] max-h-[calc(100vh-56px)] w-full flex flex-col items-center justify-between py-2 sm:py-3 px-4 sm:px-6 md:px-8 box-border bg-white overflow-hidden select-none">
      {/* Ambient studio shadow overlay */}
      <div
        className="absolute top-0 left-0 w-full h-[380px] pointer-events-none z-1 opacity-55 bg-[radial-gradient(ellipse_700px_320px_at_12%_12%,rgba(0,0,0,0.05)_0%,transparent_70%),radial-gradient(ellipse_850px_420px_at_85%_20%,rgba(0,0,0,0.04)_0%,transparent_65%),linear-gradient(125deg,transparent_20%,rgba(0,0,0,0.03)_38%,transparent_52%)]"
        aria-hidden="true"
      />

      {/* Hero Section */}
      <section className="relative z-2 text-center shrink-0 max-w-[850px] mt-1 mb-1 sm:mb-2">
        <div className="flex flex-col items-center mb-1">
          <span className="font-['Kdam_Thmor_Pro',sans-serif] text-[11px] sm:text-[12.5px] font-medium text-[#cb3a32] tracking-[2.5px] uppercase">
            START YOUR BUILD
          </span>
          <div className="w-[30px] h-[2px] bg-[#cb3a32] mt-1 rounded-full" aria-hidden="true" />
        </div>

        <h1 className="font-['Kdam_Thmor_Pro',sans-serif] text-2xl sm:text-3xl md:text-[38px] font-semibold text-[#111418] tracking-tight my-1 sm:my-1.5 leading-tight">
          Choose your cart brand
        </h1>
        <p className="font-sans text-xs sm:text-sm text-[#4b525d] m-0 font-normal tracking-wide">
          Select your brand to find the right enclosure for your cart.
        </p>
      </section>

      {/* 3 Brand Columns */}
      <section className="relative z-2 w-full max-w-[1450px] flex-1 min-h-0 flex flex-col pb-2 md:pb-4" aria-label="Golf Cart Brands">
        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-r border-[#bfbfc5] flex-1 min-h-0 bg-transparent w-full">
          {BRAND_OPTIONS.map((brand, index) => {
            const isSelected = currentSelectedId === brand.id;
            return (
              <article
                key={brand.id}
                id={`brand-card-${brand.id}`}
                className={`group relative flex flex-col items-center justify-start gap-5 p-3 sm:p-4 md:p-6 cursor-pointer bg-transparent transition-all duration-200 box-border outline-hidden h-full min-h-0 focus-visible:ring-2 focus-visible:ring-[#cb3a32] hover:bg-white/45 ${index !== BRAND_OPTIONS.length - 1 ? 'border-b md:border-b-0 md:border-r border-[#bfbfc5]' : ''
                  } ${isSelected ? 'bg-white/70 shadow-inner' : ''}`}
                onClick={() => handleSelect(brand)}
                tabIndex={0}
                role="button"
                aria-pressed={isSelected}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelect(brand);
                  }
                }}
              >
                {/* Brand Logo Header */}
                <div className="h-10 md:h-12 flex items-center justify-center w-full shrink-0">
                  <img
                    src={brand.logo}
                    alt={`${brand.name} logo`}
                    className={`w-auto object-contain transition-transform duration-200 contrast-105 ${getLogoSizeClass(brand.id)}`}
                  />
                </div>

                {/* Cart Image Display */}
                <img
                  src={brand.cartImage}
                  alt={brand.altText}
                  loading={index === 0 ? 'eager' : 'lazy'}
                />

                {/* Select Action Button */}
                <div className="w-full flex justify-center shrink-0 mt-1 sm:mt-2">
                  <button
                    type="button"
                    className={`inline-flex items-center justify-center gap-2 w-[82%] sm:w-[78%] max-w-[260px] h-9 sm:h-10 rounded-[2px] font-medium text-xs sm:text-sm tracking-[0.2px] cursor-pointer transition-all duration-200 select-none ${isSelected
                        ? 'bg-[#1a1a1a] text-white shadow-[0_2px_8px_rgba(0,0,0,0.25)] hover:bg-[#2a2a2a]'
                        : 'bg-[#cb3a32] text-white shadow-[0_2px_4px_rgba(203,58,50,0.2)] hover:bg-[#b73028] hover:shadow-[0_4px_12px_rgba(183,48,40,0.35)] hover:-translate-y-0.5 active:translate-y-0 active:bg-[#a32720]'
                      }`}
                    id={`btn-select-${brand.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelect(brand);
                    }}
                  >
                    <span>{isSelected ? 'Selected' : 'Select'}</span>
                    <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2.5} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
};

export default BrandSelector;

