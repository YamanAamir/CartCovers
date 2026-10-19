import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';

import clubCarLogo from '../assets/ClubCar-logo.png';
import ezgoLogo from '../assets/Ezgo-logo.png';
import yamahaLogo from '../assets/yamaha-logo.png';

import cart01 from '../assets/cart1.png';
import cart02 from '../assets/cart2.png';
import cart03 from '../assets/cart3.png';
import frontPageBg from '../assets/frontPageBg.png'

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
        return 'max-h-[42px] md:max-h-[50px] lg:max-h-[54px] max-w-[230px]';
      case 'club-car':
        return 'max-h-[44px] md:max-h-[50px] lg:max-h-[54px] max-w-[200px]';
      case 'ezgo':
        return 'max-h-[40px] md:max-h-[48px] lg:max-h-[52px] max-w-[220px]';
      default:
        return 'max-h-[42px] md:max-h-[50px] lg:max-h-[54px] max-w-[210px]';
    }
  };

  return (
    <main
      className="relative flex-1 h-[calc(100vh-56px)] max-h-[calc(100vh-56px)] w-full flex flex-col items-center justify-between pt-2 pb-3 sm:pt-3 sm:pb-4 px-4 sm:px-6 md:px-8 box-border bg-cover bg-bottom bg-no-repeat overflow-hidden select-none"
      style={{ backgroundImage: `url(${frontPageBg})` }}
    >
      {/* Container */}
      <div className="w-full max-w-[1520px] mx-auto flex-1 flex flex-col items-center justify-around">
        {/* Hero Section */}
        <section className="relative z-2 text-center shrink-0 max-w-[900px] mt-1 sm:mt-1.5">
          <div className="flex flex-col items-center mb-1">
            <span className="font-['Kdam_Thmor_Pro',sans-serif] text-[11px] sm:text-[13px] font-medium text-[#DC4B40] tracking-[3px] uppercase">
              START YOUR BUILD
            </span>
            <div className="w-[32px] h-[2px] bg-[#DC4B40] mt-1 rounded-full" aria-hidden="true" />
          </div>

          <h1 className="font-['Kdam_Thmor_Pro',sans-serif] text-2xl sm:text-3xl md:text-[40px] lg:text-[44px] text-[#111418] tracking-tight my-0.5 sm:my-1 leading-tight">
            Choose your cart brand
          </h1>
          <p className="font-['Kdam_Thmor_Pro',sans-serif] text-xs sm:text-sm md:text-[15px] text-[#4b525d] m-0 font-normal tracking-wide">
            Select your brand to find the right enclosure for your cart.
          </p>
        </section>

        {/* 3 Brand Columns */}
        <section className="relative z-2 w-full h-[510px] sm:h-[530px] md:h-[545px] lg:h-[555px] flex flex-col mb-1 sm:mb-2" aria-label="Golf Cart Brands">
          <div className="relative grid grid-cols-1 md:grid-cols-3 h-full bg-transparent w-full">
            {/* Fading Grid Borders Overlay */}
            <div
              className="pointer-events-none absolute inset-0 z-10  border-t-2 border-l-2 border-r-2 border-[#7D7D7D] grid grid-cols-1 md:grid-cols-3"
              style={{
                WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 62%, rgba(0,0,0,0) 100%)',
                maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 62%, rgba(0,0,0,0) 100%)',
              }}
              aria-hidden="true"
            >
              <div className="border-b md:border-b-0 md:border-r-2 border-[#7D7D7D]" />
              <div className="border-b md:border-b-0 md:border-r-2 border-[#7D7D7D]" />
              <div />
            </div>

            {BRAND_OPTIONS.map((brand, index) => {
              const isSelected = currentSelectedId === brand.id;
              return (
                <article
                  key={brand.id}
                  id={`brand-card-${brand.id}`}
                  className={`group relative flex flex-col items-center justify-between p-3 sm:p-4 md:py-5 md:px-7 cursor-pointer bg-transparent transition-all duration-200 box-border outline-hidden h-full focus-visible:ring-2 focus-visible:ring-[#DC4B40] ${isSelected ? 'bg-white/70 shadow-inner' : ''
                    }`}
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
                  <div className="h-11 md:h-14 flex items-center justify-center w-full shrink-0">
                    <img
                      src={brand.logo}
                      alt={`${brand.name} logo`}
                      className={`w-auto object-contain transition-transform duration-200 contrast-105 ${getLogoSizeClass(brand.id)}`}
                    />
                  </div>

                  {/* Cart Image Display */}
                  <div className="flex-1 flex items-center justify-center w-full min-h-0 px-2 py-1">
                    <img
                      src={brand.cartImage}
                      alt={brand.altText}
                      className="max-h-[240px] sm:max-h-[270px] md:max-h-[295px] lg:max-h-[310px] w-auto max-w-full object-contain select-none pointer-events-none transition-transform duration-300 group-hover:scale-105"
                      loading={index === 0 ? 'eager' : 'lazy'}
                    />
                  </div>

                  {/* Select Action Button */}
                  <div className="w-full flex justify-center shrink-0 mt-1 sm:mt-2">
                    <button
                      type="button"
                      className={`inline-flex items-center justify-center gap-2.5 w-[85%] sm:w-[80%] max-w-[320px] h-10 sm:h-11 rounded-[2px] font-medium text-xs sm:text-sm md:text-[15px] tracking-[0.2px] cursor-pointer transition-all duration-200 select-none ${isSelected
                        ? 'bg-[#1a1a1a] text-white shadow-[0_2px_8px_rgba(0,0,0,0.25)] hover:bg-[#2a2a2a]'
                        : 'bg-[#DC4B40] text-white shadow-[0_2px_4px_rgba(203,58,50,0.2)] hover:bg-[#b73028] hover:shadow-[0_4px_12px_rgba(183,48,40,0.35)] hover:-translate-y-0.5 active:translate-y-0 active:bg-[#a32720]'
                        }`}
                      id={`btn-select-${brand.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelect(brand);
                      }}
                    >
                      <span>{isSelected ? 'Selected' : 'Select'}</span>
                      <ArrowRight className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2.5} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
};

export default BrandSelector;

