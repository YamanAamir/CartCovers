import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { fetchCartCoversProductsForModel } from '../services/cartCoversApi';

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

  // Prefetch live product prices as the user selects a brand
  useEffect(() => {
    const primaryModel = activeGroup.models[0];
    if (!primaryModel) return;
    fetchCartCoversProductsForModel(primaryModel.id).catch(() => {
      // CustomizerPage will retry or fall back to local defaults if offline
    });
  }, [activeGroup]);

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

      {/* Top Bar: Back Button (aligned directly beneath Header logo; overlaid on desktop so hero vertical centering matches LandingPage) */}
      <div className="relative lg:absolute lg:top-0 lg:left-0 lg:right-0 z-30 w-full px-3 sm:px-5 md:px-6 pt-3.5 sm:pt-5 shrink-0 pointer-events-none">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="pointer-events-auto inline-flex items-center gap-2 lg:gap-2.5 text-xs sm:text-sm lg:text-[15px] xl:text-base 2xl:text-lg font-medium text-[#111418] hover:text-[#5e9418] font-['Poppins',sans-serif] transition-colors cursor-pointer group py-1"
          title="Back to Home"
          aria-label="Back to Home"
        >
          <ArrowLeft className="w-4 h-4 xl:w-5 xl:h-5 stroke-[2.2] transition-transform duration-150 group-hover:-translate-x-0.5" />
          <span>Back</span>
        </button>
      </div>

      {/* Main Content Area: Exact LandingPage Desktop Left Alignment (same pl, vertical centering, typography rhythm & CTA position) */}
      <div className="relative z-20 flex-1 min-h-0 w-full h-full px-4 sm:px-8 md:px-10 lg:pl-[6.5vw] xl:pl-[7.5vw] 2xl:pl-[5vw] lg:pr-[5vw] xl:pr-[5.5vw] 2xl:pr-[5vw] pt-4 pb-8 sm:pb-10 lg:pt-8 lg:pb-8 flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-6 sm:gap-8 lg:gap-10 xl:gap-12 2xl:gap-16 overflow-y-auto no-scrollbar">
        {/* Left Column: Exact LandingPage Rhythm (Eyebrow + Line -> Headline -> Subtitle -> Continue CTA) */}
        <section className="w-full lg:w-auto lg:max-w-[44%] xl:max-w-[42%] text-center lg:text-left shrink-0 flex flex-col items-center lg:items-start">
          {/* Eyebrow + Accent Horizontal Line (matches 3D CONFIGURATOR ---- on LandingPage) */}
          <div className="flex items-center justify-center lg:justify-start gap-3 lg:gap-4 xl:gap-5 mb-3 lg:mb-4 xl:mb-5">
            <span className="font-['Poppins',sans-serif] text-[clamp(0.75rem,1.05vw,1rem)] font-medium text-[#111418] tracking-[0.26em] uppercase whitespace-nowrap">
              START YOUR BUILD
            </span>
            <span
              className="w-10 sm:w-14 lg:w-20 xl:w-28 2xl:w-36 h-[2px] bg-[#649f1a] inline-block shrink-0 rounded-full"
              aria-hidden="true"
            />
          </div>

          {/* Main Headline (exact same font-size scale & line-height as LandingPage) */}
          <h1 className="font-['Poppins',sans-serif] text-[clamp(2.1rem,8vw,3.1rem)] lg:text-[clamp(2.75rem,min(5.2vw,10vh),6.85rem)] font-light text-[#111418] tracking-tight leading-[1.05] mb-4 lg:mb-5 xl:mb-6">
            <span className="block whitespace-nowrap">Choose</span>
            <span className="block whitespace-nowrap">
              Your <span className="text-[#5e9418]">Brand</span>
            </span>
          </h1>

          {/* Subtitle Description (exact same font-size & bottom spacing as LandingPage) */}
          <p className="font-['Poppins',sans-serif] text-[clamp(0.82rem,3.3vw,1rem)] lg:text-[clamp(0.9rem,min(1.28vw,2.4vh),1.45rem)] text-[#1f242c] leading-relaxed font-normal max-w-[330px] sm:max-w-[420px] lg:max-w-[380px] xl:max-w-[460px] 2xl:max-w-[540px] lg:mb-8 xl:mb-10 mx-auto lg:mx-0">
            Select your preferred manufacturer to begin customizing your golf cart.
          </p>

          {/* Desktop Continue CTA — sits at the EXACT same (x, y) spot as Start Building on LandingPage */}
          <button
            type="button"
            id={`btn-select-${activeGroup.id}`}
            onClick={() => handleContinue(activeGroup)}
            className="hidden lg:inline-flex items-center justify-center gap-3.5 lg:gap-4 rounded-[6px] bg-[#B0E31E] hover:bg-[#9ed018] active:bg-[#8cb814] text-[#111418] px-6 py-3 lg:px-8 lg:py-3.5 xl:px-9 xl:py-4 2xl:px-11 2xl:py-4.5 text-sm lg:text-base xl:text-lg 2xl:text-[19px] font-['Poppins',sans-serif] font-medium transition-all duration-200 cursor-pointer shadow-[0_8px_24px_rgba(0,0,0,0.16)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] group select-none w-fit"
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4 lg:w-[18px] lg:h-[18px] xl:w-5 xl:h-5 stroke-[2.2] transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </section>

        {/* Vertical Divider */}
        <div
          className="hidden lg:block w-px h-[280px] xl:h-[340px] 2xl:h-[400px] bg-[#111418]/20 shrink-0"
          aria-hidden="true"
        />

        {/* Right Column: 3 Clean Square White Brand Cards */}
        <section
          className="w-full lg:flex-1 max-w-[560px] md:max-w-[680px] lg:max-w-[min(740px,120vh)] xl:max-w-[min(900px,125vh)] 2xl:max-w-[min(1060px,130vh)] grid grid-cols-3 gap-2.5 sm:gap-4 md:gap-5 xl:gap-6 2xl:gap-8"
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
                className={`group relative w-full aspect-square rounded-[16px] sm:rounded-[24px] lg:rounded-[28px] xl:rounded-[32px] bg-white p-3 sm:p-5 lg:p-7 xl:p-9 flex items-center justify-center transition-all duration-200 cursor-pointer outline-none ${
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
                      ? 'w-[82%] sm:w-[76%] max-h-[34%] sm:max-h-[28%]'
                      : 'w-[82%] sm:w-[76%] max-h-[38%] sm:max-h-[32%]'
                  }`}
                />
              </button>
            );
          })}
        </section>

        {/* Mobile / Tablet Continue CTA — centered below the 3 brand cards */}
        <div className="flex lg:hidden w-full max-w-[560px] md:max-w-[680px] justify-center pt-1">
          <button
            type="button"
            id={`btn-select-mobile-${activeGroup.id}`}
            onClick={() => handleContinue(activeGroup)}
            className="w-full sm:w-auto sm:min-w-[220px] inline-flex items-center justify-center gap-3 rounded-[8px] bg-[#B0E31E] hover:bg-[#9ed018] active:bg-[#8cb814] text-[#111418] font-['Poppins',sans-serif] text-sm sm:text-[15px] font-medium px-8 py-3.5 shadow-[0_6px_18px_rgba(0,0,0,0.12)] active:scale-[0.99] transition-all duration-200 cursor-pointer group"
          >
            <span>Continue</span>
            <ArrowRight className="w-[18px] h-[18px] stroke-[2.2] transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </main>
  );
};

export default BrandSelector;
