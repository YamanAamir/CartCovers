import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';

import clubCarLogo from '../assets/ClubCar-logo.webp';
import ezgoLogo from '../assets/Ezgo-logo.webp';
import yamahaLogo from '../assets/yamaha-logo.webp';

import cart01 from '../assets/cart1.webp';
import cart02 from '../assets/cart2.webp';
import cart03 from '../assets/cart3.webp';
import cart04 from '../assets/cart4.webp';
import cart05 from '../assets/cart5.webp';
import cart06 from '../assets/cart6.jpg';
import brandPageBgImage from '../assets/brandPageBgImage.webp';

export interface BrandOption {
  id: string;
  name: string;
  logo: string;
  cartImage: string;
  altText: string;
  shareId?: string;
}

export interface CartModelItem {
  id: string;
  name: string;
  shortLabel?: string;
  modelTitle: string;
  cartImage: string;
  altText: string;
  shareId?: string;
}

export interface BrandGroup {
  id: string;
  name: string;
  displayName: string;
  logo: string;
  models: CartModelItem[];
}

export const BRAND_GROUPS: BrandGroup[] = [
  {
    id: 'club-car',
    name: 'ClubCar',
    displayName: 'Club Car',
    logo: clubCarLogo,
    models: [
      {
        id: 'club-car',
        name: 'ClubCar',
        shortLabel: 'Precedent',
        modelTitle: 'Club Car Onward / Precedent',
        cartImage: cart01,
        altText: 'Club Car Onward / Precedent Golf Cart',
        shareId: '',
      },
      {
        id: 'carryall',
        name: 'Carryall',
        shortLabel: 'Carryall',
        modelTitle: 'Club Car Carryall',
        cartImage: cart04,
        altText: 'Club Car Carryall Golf Cart',
        shareId: '',
      },
    ],
  },
  {
    id: 'ezgo',
    name: 'EZGO',
    displayName: 'EZGO',
    logo: ezgoLogo,
    models: [
      {
        id: 'ezgo',
        name: 'EZGO',
        shortLabel: 'Express / RXV',
        modelTitle: 'EZGO Express RXV',
        cartImage: cart02,
        altText: 'EZGO Express RXV Golf Cart',
        shareId: '',
      },
      {
        id: 'liberty',
        name: 'Liberty',
        shortLabel: 'Liberty',
        modelTitle: 'EZGO Liberty',
        cartImage: cart06,
        altText: 'EZGO Liberty Golf Cart',
        shareId: '',
      },
    ],
  },
  {
    id: 'yamaha',
    name: 'Yamaha',
    displayName: 'Yamaha',
    logo: yamahaLogo,
    models: [
      {
        id: 'yamaha',
        name: 'Yamaha',
        shortLabel: 'Drive2',
        modelTitle: 'Yamaha Drive2',
        cartImage: cart03,
        altText: 'Yamaha Drive2 Golf Cart',
        shareId: '',
      },
      {
        id: 'umax',
        name: 'Umax',
        shortLabel: 'Umax',
        modelTitle: 'Yamaha Umax',
        cartImage: cart05,
        altText: 'Yamaha Umax Golf Cart',
        shareId: '',
      },
    ],
  },
];

export const getBrandGroupByModelId = (modelIdOrParam?: string | null): BrandGroup => {
  if (!modelIdOrParam) return BRAND_GROUPS[0];
  const cleaned = modelIdOrParam.trim().toLowerCase().replace(/\s+/g, '-');
  const directMatch = BRAND_GROUPS.find(
    (g) =>
      g.id === cleaned ||
      g.name.toLowerCase() === cleaned ||
      g.models.some(
        (m) =>
          m.id.toLowerCase() === cleaned ||
          m.name.toLowerCase() === cleaned
      )
  );
  if (directMatch) return directMatch;
  if (cleaned.includes('carryall') || cleaned.includes('club')) return BRAND_GROUPS[0];
  if (cleaned.includes('ezgo') || cleaned.includes('liberty')) return BRAND_GROUPS[1];
  if (cleaned.includes('umax') || cleaned.includes('yamaha')) return BRAND_GROUPS[2];
  return BRAND_GROUPS[0];
};

export const BRAND_OPTIONS: BrandOption[] = BRAND_GROUPS.flatMap((group) =>
  group.models.map((m) => ({
    id: m.id,
    name: m.name,
    logo: group.logo,
    cartImage: m.cartImage,
    altText: m.altText,
    shareId: m.shareId,
  }))
);

export const getBrandByParam = (param?: string | null): BrandOption => {
  if (!param) return BRAND_OPTIONS[0];
  const cleaned = param.trim().toLowerCase().replace(/\+/g, ' ');
  const normalizedSlug = cleaned.replace(/\s+/g, '-');

  const match = BRAND_OPTIONS.find((b) => {
    const brandId = b.id.toLowerCase();
    const brandName = b.name.toLowerCase();
    const brandSlug = brandName.replace(/\s+/g, '-');
    return (
      brandId === cleaned ||
      brandId === normalizedSlug ||
      brandName === cleaned ||
      brandSlug === normalizedSlug
    );
  });

  return match || BRAND_OPTIONS[0];
};

interface BrandSelectorProps {
  onSelectBrand?: (brand: BrandOption) => void;
  selectedBrandId?: string;
}

export const BrandSelector: React.FC<BrandSelectorProps> = ({
  onSelectBrand,
  selectedBrandId: externalSelectedBrandId,
}) => {
  const navigate = useNavigate();
  const [activeBrandId, setActiveBrandId] = useState<string>(() => {
    if (externalSelectedBrandId) {
      const found = BRAND_GROUPS.find(
        (g) =>
          g.id === externalSelectedBrandId ||
          g.models.some((m) => m.id === externalSelectedBrandId)
      );
      if (found) return found.id;
    }
    return 'club-car';
  });

  useEffect(() => {
    document.title = 'Choose Your Brand | CartCovers';
  }, []);

  const activeGroup =
    BRAND_GROUPS.find((g) => g.id === activeBrandId) || BRAND_GROUPS[0];

  const handleContinue = (group: BrandGroup = activeGroup) => {
    const primaryModel = group.models[0];
    const option: BrandOption = {
      id: primaryModel.id,
      name: primaryModel.name,
      logo: group.logo,
      cartImage: primaryModel.cartImage,
      altText: primaryModel.altText,
      shareId: primaryModel.shareId,
    };
    if (onSelectBrand) {
      onSelectBrand(option);
    }
    navigate(`/product/${primaryModel.id}`, { state: { showExperienceLoading: true } });
  };

  // Keyboard navigation between brands
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const currentIdx = BRAND_GROUPS.findIndex((g) => g.id === activeBrandId);
      if (e.key === 'ArrowLeft') {
        const prevIdx = (currentIdx - 1 + BRAND_GROUPS.length) % BRAND_GROUPS.length;
        setActiveBrandId(BRAND_GROUPS[prevIdx].id);
      } else if (e.key === 'ArrowRight') {
        const nextIdx = (currentIdx + 1) % BRAND_GROUPS.length;
        setActiveBrandId(BRAND_GROUPS[nextIdx].id);
      } else if (e.key === 'Enter') {
        handleContinue(BRAND_GROUPS[currentIdx] || BRAND_GROUPS[0]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeBrandId]);

  return (
    <main className="relative flex-1 min-h-0 h-full w-full flex flex-col justify-between overflow-hidden select-none bg-white">
      {/* Pre-blurred Brand Page Golf Course Backdrop (scaled slightly to crop baked-in 38px transparent frame edges) */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-[1.06] pointer-events-none"
        style={{ backgroundImage: `url(${brandPageBgImage})` }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-br from-white/40 via-white/10 to-[#dce7d4]/30 pointer-events-none"
        aria-hidden="true"
      />

      {/* Top Bar: Back Button */}
      <div className="relative z-20 w-full px-6 sm:px-8 md:px-10 pt-4 sm:pt-6 shrink-0">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#111418] hover:text-[#5e9418] font-['Poppins',sans-serif] transition-colors cursor-pointer group py-1"
          title="Back to Home"
          aria-label="Back to Home"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2.2] transition-transform duration-150 group-hover:-translate-x-0.5" />
          <span>Back</span>
        </button>
      </div>

      {/* Main Content Area: Left Headline + Vertical Divider + Right 3 Brand Cards */}
      <div className="relative z-20 flex-1 min-h-0 w-full max-w-[1440px] mx-auto px-4 sm:px-8 md:px-10 py-4 flex flex-col lg:flex-row items-center justify-center gap-6 sm:gap-8 lg:gap-12 overflow-y-auto no-scrollbar">
        {/* Left Column: Title + Green Underline + Description */}
        <section className="w-full lg:w-[32%] max-w-[460px] lg:max-w-[380px] text-center lg:text-left shrink-0">
          <span className="font-['Poppins',sans-serif] text-xs sm:text-[13px] xl:text-[14px] font-medium text-[#111418] tracking-[0.26em] uppercase block">
            START YOUR BUILD
          </span>

          <h1 className="font-['Poppins',sans-serif] text-4xl sm:text-[46px] lg:text-[50px] xl:text-[56px] 2xl:text-[62px] font-medium text-[#111418] tracking-tight leading-[1.08] mt-3">
            <span className="block">Choose</span>
            <span>Your </span>
            <span className="text-[#5e9418]">Brand</span>
          </h1>

          <div
            className="w-14 sm:w-16 h-[3.5px] bg-[#649f1a] mt-5 mb-5 sm:mb-7 mx-auto lg:mx-0 rounded-full"
            aria-hidden="true"
          />

          <p className="font-['Poppins',sans-serif] text-sm sm:text-[15px] xl:text-[16px] 2xl:text-[17px] text-[#1f242c] leading-relaxed font-normal max-w-[340px] mx-auto lg:mx-0">
            Select your preferred manufacturer to begin customizing your golf cart.
          </p>
        </section>

        {/* Vertical Divider */}
        <div
          className="hidden lg:block w-px h-[280px] xl:h-[320px] bg-[#111418]/20 shrink-0"
          aria-hidden="true"
        />

        {/* Right Column: 3 Square White Brand Cards (3-column grid on mobile & desktop) */}
        <section
          className="w-full lg:flex-1 max-w-[800px] grid grid-cols-3 gap-2.5 sm:gap-5"
          aria-label="Cart Brands"
        >
          {BRAND_GROUPS.map((group) => {
            const isSelected = activeBrandId === group.id;
            return (
              <button
                key={group.id}
                id={`brand-card-${group.id}`}
                type="button"
                onClick={() => setActiveBrandId(group.id)}
                onDoubleClick={() => handleContinue(group)}
                aria-pressed={isSelected}
                aria-label={`Select ${group.displayName}`}
                style={
                  isSelected
                    ? {
                        border: '2px solid transparent',
                        backgroundImage:
                          'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 100%), linear-gradient(180deg, #98DF19 0%, #4E7A14 55%, #273F0E 100%)',
                        backgroundOrigin: 'border-box',
                        backgroundClip: 'padding-box, border-box',
                      }
                    : undefined
                }
                className={`group relative w-full aspect-square rounded-[16px] sm:rounded-[28px] bg-white p-3 sm:p-6 flex items-center justify-center transition-all duration-200 cursor-pointer outline-none ${
                  isSelected
                    ? 'shadow-[0_14px_34px_rgba(0,0,0,0.12)] scale-[1.01]'
                    : 'border border-black/8 shadow-[0_8px_24px_rgba(0,0,0,0.06)] hover:border-[#70AC1F]/55 hover:shadow-[0_12px_28px_rgba(0,0,0,0.09)] hover:-translate-y-0.5'
                }`}
              >
                <img
                  src={group.logo}
                  alt={`${group.displayName} logo`}
                  className={`object-contain transition-transform duration-200 group-hover:scale-105 ${
                    group.id === 'ezgo'
                      ? 'max-h-[30px] sm:max-h-[54px] max-w-[88%] sm:max-w-[78%]'
                      : 'max-h-[34px] sm:max-h-[60px] max-w-[88%] sm:max-w-[78%]'
                  }`}
                />
              </button>
            );
          })}
        </section>
      </div>

      {/* Bottom Bar: Right-Aligned Continue CTA Button */}
      <div className="relative z-20 w-full max-w-[1440px] mx-auto px-6 sm:px-8 md:px-10 pb-6 sm:pb-8 flex justify-end shrink-0">
        <button
          type="button"
          id={`btn-select-${activeGroup.id}`}
          onClick={() => handleContinue(activeGroup)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-3.5 rounded-[6px] bg-[#B0E31E] hover:bg-[#9ed018] active:bg-[#8cb814] text-[#111418] font-['Poppins',sans-serif] text-sm sm:text-[15px] lg:text-base font-medium px-8 py-3.5 lg:px-9 lg:py-4 shadow-[0_6px_18px_rgba(0,0,0,0.12)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer group"
        >
          <span>Continue</span>
          <ArrowRight className="w-[18px] h-[18px] stroke-[2.2] transition-transform duration-200 group-hover:translate-x-1" />
        </button>
      </div>
    </main>
  );
};

export default BrandSelector;
