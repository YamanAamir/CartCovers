import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

import clubCarLogo from '../assets/ClubCar-logo.webp';
import ezgoLogo from '../assets/Ezgo-logo.webp';
import yamahaLogo from '../assets/yamaha-logo.webp';

import cart01 from '../assets/cart1.webp';
import cart02 from '../assets/cart2.webp';
import cart03 from '../assets/cart3.webp';
import cart04 from '../assets/cart4.webp';
import cart05 from '../assets/cart5.webp';
import frontPageBg from '../assets/frontPageBg.webp';

const CHAMFER_CLIP_PATH =
  'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)';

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
        modelTitle: 'Club Car Onward / Precedent',
        cartImage: cart01,
        altText: 'Club Car Onward / Precedent Golf Cart',
        shareId: '',
      },
      {
        id: 'carryall',
        name: 'Carryall',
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
        modelTitle: 'EZGO Express / RXV',
        cartImage: cart02,
        altText: 'EZGO Express / RXV Golf Cart',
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
        modelTitle: 'Yamaha Drive2',
        cartImage: cart03,
        altText: 'Yamaha Drive2 Golf Cart',
        shareId: '',
      },
      {
        id: 'umax',
        name: 'Umax',
        modelTitle: 'Yamaha Umax',
        cartImage: cart05,
        altText: 'Yamaha Umax Golf Cart',
        shareId: '',
      },
    ],
  },
];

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
  const [activeBrandId, setActiveBrandId] = useState<string>('club-car');
  const [mobileModelIndex, setMobileModelIndex] = useState<number>(0);

  // Synchronize initial active brand if an external ID is provided
  useEffect(() => {
    if (externalSelectedBrandId) {
      const foundGroup = BRAND_GROUPS.find(
        (g) => g.id === externalSelectedBrandId || g.models.some((m) => m.id === externalSelectedBrandId)
      );
      if (foundGroup) {
        setActiveBrandId(foundGroup.id);
        const mIdx = foundGroup.models.findIndex((m) => m.id === externalSelectedBrandId);
        if (mIdx >= 0) setMobileModelIndex(mIdx);
      }
    }
  }, [externalSelectedBrandId]);

  useEffect(() => {
    document.title = 'Choose Cart Brand | Golf Carts Modified';
  }, []);

  const activeGroup =
    BRAND_GROUPS.find((g) => g.id === activeBrandId) || BRAND_GROUPS[0];

  const handleSelect = (model: CartModelItem | BrandOption) => {
    const option: BrandOption = {
      id: model.id,
      name: model.name,
      logo: activeGroup.logo,
      cartImage: model.cartImage,
      altText: model.altText,
      shareId: model.shareId,
    };
    if (onSelectBrand) {
      onSelectBrand(option);
    }
    navigate(`/product/${model.id}`, { state: { showExperienceLoading: true } });
  };

  // Keyboard navigation for desktop switching between brands
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const currentIdx = BRAND_GROUPS.findIndex((g) => g.id === activeBrandId);
      if (e.key === 'ArrowLeft') {
        const prevIdx = (currentIdx - 1 + BRAND_GROUPS.length) % BRAND_GROUPS.length;
        setActiveBrandId(BRAND_GROUPS[prevIdx].id);
        setMobileModelIndex(0);
      } else if (e.key === 'ArrowRight') {
        const nextIdx = (currentIdx + 1) % BRAND_GROUPS.length;
        setActiveBrandId(BRAND_GROUPS[nextIdx].id);
        setMobileModelIndex(0);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeBrandId]);

  // Touch swipe support for mobile
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchEndX, setTouchEndX] = useState<number | null>(null);

  const handlePrevMobile = () => {
    if (activeGroup.models.length > 1) {
      setMobileModelIndex((prev) => (prev - 1 + activeGroup.models.length) % activeGroup.models.length);
    } else {
      const currentBrandIdx = BRAND_GROUPS.findIndex((g) => g.id === activeBrandId);
      const prevBrandIdx = (currentBrandIdx - 1 + BRAND_GROUPS.length) % BRAND_GROUPS.length;
      setActiveBrandId(BRAND_GROUPS[prevBrandIdx].id);
      setMobileModelIndex(0);
    }
  };

  const handleNextMobile = () => {
    if (activeGroup.models.length > 1) {
      setMobileModelIndex((prev) => (prev + 1) % activeGroup.models.length);
    } else {
      const currentBrandIdx = BRAND_GROUPS.findIndex((g) => g.id === activeBrandId);
      const nextBrandIdx = (currentBrandIdx + 1) % BRAND_GROUPS.length;
      setActiveBrandId(BRAND_GROUPS[nextBrandIdx].id);
      setMobileModelIndex(0);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEndX(null);
    setTouchStartX(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEndX(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStartX || !touchEndX) return;
    const distance = touchStartX - touchEndX;
    if (distance > 45) {
      handleNextMobile();
    } else if (distance < -45) {
      handlePrevMobile();
    }
  };

  const activeMobileModel =
    activeGroup.models[mobileModelIndex] || activeGroup.models[0];

  const getLogoSizeClass = (brandId: string) => {
    switch (brandId) {
      case 'yamaha':
        return 'max-h-[28px] max-w-[130px] sm:max-h-[34px] sm:max-w-[160px] md:max-h-[40px] md:max-w-[190px] lg:max-h-[46px] lg:max-w-[210px] xl:max-h-[50px] xl:max-w-[230px]';
      case 'club-car':
        return 'max-h-[28px] max-w-[125px] sm:max-h-[34px] sm:max-w-[150px] md:max-h-[40px] md:max-w-[180px] lg:max-h-[46px] lg:max-w-[200px] xl:max-h-[50px] xl:max-w-[220px]';
      case 'ezgo':
        return 'max-h-[26px] max-w-[130px] sm:max-h-[32px] sm:max-w-[155px] md:max-h-[38px] md:max-w-[185px] lg:max-h-[44px] lg:max-w-[210px] xl:max-h-[48px] xl:max-w-[230px]';
      default:
        return 'max-h-[28px] max-w-[130px] sm:max-h-[34px] sm:max-w-[160px] md:max-h-[40px] md:max-w-[190px] lg:max-h-[46px] lg:max-w-[210px] xl:max-h-[50px] xl:max-w-[230px]';
    }
  };

  /** Renders the brand logo selector strip with vertical separators and no active border box. */
  const renderBrandLogoBar = (variant: 'mobile' | 'desktop') => {
    const isMobile = variant === 'mobile';
    return (
      <nav
        aria-label="Cart Brands"
        className={
          isMobile
            ? 'w-full flex items-center justify-center gap-3.5 sm:gap-5 pt-2 pb-1 shrink-0'
            : 'flex items-center justify-center gap-6 sm:gap-9 md:gap-12 mt-4 mb-2'
        }
      >
        {BRAND_GROUPS.map((group, idx) => {
          const isActive = activeBrandId === group.id;
          return (
            <React.Fragment key={group.id}>
              {idx > 0 && (
                <span
                  className={`${
                    isMobile ? 'w-[1px] h-5 sm:h-6' : 'w-[1.5px] min-w-[1px] h-8 sm:h-9'
                  } bg-[#26282e]/55 shrink-0`}
                  aria-hidden="true"
                />
              )}
              <button
                type="button"
                onClick={() => {
                  setActiveBrandId(group.id);
                  setMobileModelIndex(0);
                }}
                className={`relative border-0 bg-transparent transition-all duration-300 cursor-pointer outline-none focus:outline-none focus-visible:outline-none focus:ring-0 ${
                  isMobile ? 'p-1' : 'p-1.5 sm:p-2'
                } ${
                  isActive
                    ? 'opacity-100 scale-105 sm:scale-110'
                    : 'opacity-35 hover:opacity-75 scale-100'
                }`}
                aria-label={`Select ${group.displayName}`}
                aria-pressed={isActive}
              >
                <img
                  src={group.logo}
                  alt={`${group.displayName} logo`}
                  className={`object-contain transition-transform duration-300 contrast-105 ${
                    isMobile
                      ? 'max-h-[22px] sm:max-h-[26px] max-w-[95px] sm:max-w-[120px]'
                      : getLogoSizeClass(group.id)
                  }`}
                />
              </button>
            </React.Fragment>
          );
        })}
      </nav>
    );
  };

  return (
    <main
      className="relative flex-1 min-h-0 h-full w-full flex flex-col items-center justify-between pt-1 sm:pt-2 pb-2 sm:pb-4 px-0 lg:px-8 box-border bg-cover bg-bottom bg-no-repeat overflow-hidden select-none"
      style={{ backgroundImage: `url(${frontPageBg})` }}
    >
      {/* Back to Landing Page Button (Desktop: top-left corner) */}
      <button
        type="button"
        onClick={() => navigate('/')}
        className="hidden lg:inline-flex absolute top-6 left-6 z-40 items-center gap-1.5 text-sm xl:text-base text-[#4b525d] hover:text-[#111418] font-['Kdam_Thmor_Pro',sans-serif] transition-colors cursor-pointer group py-1 px-2 rounded-xs"
        title="Back to Home"
        aria-label="Back to Home"
      >
        <ArrowLeft className="w-5 h-5 stroke-[2.2] transition-transform duration-150 group-hover:-translate-x-0.5" />
        <span>Back</span>
      </button>

      {/* Mobile / Tablet View (< lg) */}
      <div
        className="flex lg:hidden w-full h-full max-w-[500px] mx-auto flex-col items-center justify-between px-3 pt-1 pb-3 select-none overflow-y-auto no-scrollbar"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Mobile Top Row with Back Button */}
        <div className="w-full flex items-center justify-start shrink-0 pt-1 pb-0.5">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#4b525d] hover:text-[#111418] font-['Kdam_Thmor_Pro',sans-serif] transition-colors cursor-pointer py-1 px-1 rounded-xs"
            title="Back to Home"
            aria-label="Back to Home"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
            <span>Back</span>
          </button>
        </div>

        {/* Mobile Hero Section */}
        <section className="relative z-2 text-center shrink-0 w-full pt-0.5">
          <div className="flex flex-col items-center mb-0.5 justify-center">
            <span className="font-['Kdam_Thmor_Pro',sans-serif] text-[10px] sm:text-[11px] font-medium text-[#D1453E] tracking-[2px] uppercase">
              START YOUR BUILD
            </span>
            <div className="w-[28px] h-[2px] bg-[#D1453E] mt-0.5 rounded-full" aria-hidden="true" />
          </div>

          <h1 className="font-['Kdam_Thmor_Pro',sans-serif] text-[22px] sm:text-[28px] text-[#111418] tracking-tight my-0.5 leading-tight">
            Choose your cart brand
          </h1>
          <p className="font-['Kdam_Thmor_Pro',sans-serif] text-[11px] sm:text-xs text-[#4b525d] mt-0.5 font-normal tracking-wide px-4 max-w-[320px] mx-auto">
            Select your brand to find the right enclosure for your cart.
          </p>
        </section>

        {/* Mobile Brand Selector Bar: [Club Car] | [EZGO] | [YAMAHA] */}
        {renderBrandLogoBar('mobile')}

        {/* Mobile Cart Showcase Display */}
        <div
          className="flex-1 w-full min-h-0 flex flex-col items-center justify-center py-1 px-2 relative cursor-pointer"
          onClick={() => handleSelect(activeMobileModel)}
        >
          <img
            key={activeMobileModel.id}
            src={activeMobileModel.cartImage}
            alt={activeMobileModel.altText}
            className="w-auto max-w-full max-h-full sm:max-h-[280px] object-contain select-none pointer-events-none drop-shadow-md transition-all duration-300"
          />
          <h2 className="font-['Kdam_Thmor_Pro',sans-serif] text-xs sm:text-sm text-[#111418] tracking-[1.5px] uppercase font-medium mt-2 text-center">
            {activeMobileModel.modelTitle}
          </h2>
        </div>

        {/* Mobile Action Controls: [<] [ Select -> ] [>] with Chamfered Shape */}
        <div className="w-full max-w-[360px] mx-auto flex items-center justify-center gap-2.5 pt-1 pb-1 sm:pb-2 px-1 shrink-0">
          {/* Prev Brand/Model Button */}
          <button
            type="button"
            onClick={handlePrevMobile}
            style={{ clipPath: CHAMFER_CLIP_PATH }}
            className="h-11 sm:h-12 w-12 sm:w-14 bg-[#D1453E] hover:bg-[#b73028] active:bg-[#a32720] text-white flex items-center justify-center cursor-pointer shadow-md transition-all active:scale-95 shrink-0"
            aria-label="Previous cart"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
          </button>

          {/* Select CTA Button */}
          <button
            type="button"
            style={{ clipPath: CHAMFER_CLIP_PATH }}
            className="flex-1 h-11 sm:h-12 bg-[#D1453E] hover:bg-[#b73028] active:bg-[#a32720] text-white font-['Kdam_Thmor_Pro',sans-serif] text-sm sm:text-base font-medium flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all active:scale-98"
            id={`btn-select-mobile-${activeMobileModel.id}`}
            onClick={() => handleSelect(activeMobileModel)}
          >
            <span>Select</span>
            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" strokeWidth={2.5} />
          </button>

          {/* Next Brand/Model Button */}
          <button
            type="button"
            onClick={handleNextMobile}
            style={{ clipPath: CHAMFER_CLIP_PATH }}
            className="h-11 sm:h-12 w-12 sm:w-14 bg-[#D1453E] hover:bg-[#b73028] active:bg-[#a32720] text-white flex items-center justify-center cursor-pointer shadow-md transition-all active:scale-95 shrink-0"
            aria-label="Next cart"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Desktop View (>= lg) */}
      <div className="hidden lg:flex w-full max-w-[1920px] mx-auto flex-1 flex-col items-center justify-between py-4">
        {/* Hero Section */}
        <section className="relative z-2 text-center shrink-0 max-w-[900px] mt-1">
          <div className="flex flex-col items-center mb-1">
            <span className="font-['Kdam_Thmor_Pro',sans-serif] text-[13px] sm:text-[15px] font-medium text-[#DC4B40] tracking-[3px] uppercase">
              START YOUR BUILD
            </span>
            <div className="w-[42px] h-[2px] bg-[#DC4B40]/80 mt-1.5 rounded-full" aria-hidden="true" />
          </div>

          <h1 className="font-['Kdam_Thmor_Pro',sans-serif] text-3xl sm:text-4xl md:text-[44px] lg:text-[3.2rem] text-[#111418] tracking-tight my-1 leading-tight">
            Choose your cart brand
          </h1>
          <p className="font-['Kdam_Thmor_Pro',sans-serif] text-xs sm:text-sm md:text-[14px] text-[#4b525d] m-0 mt-1.5 font-normal tracking-wide">
            Select your brand to find the right enclosure for your cart.
          </p>

          {/* Top Brand Selector Bar: [ Club Car ] | [ EZGO ] | [ YAMAHA ] */}
          {renderBrandLogoBar('desktop')}
        </section>

        {/* Dynamic Carts Showcase Display Area (Matching Image 2) */}
        <section
          className="relative z-2 w-full flex-1 min-h-[46vh] max-h-[64vh] flex items-center justify-center my-auto px-6 md:px-12"
          aria-label={`${activeGroup.displayName} Cart Models`}
        >
          <div
            className={`w-full max-w-[1300px] flex items-center justify-center transition-all duration-500 ${
              activeGroup.models.length === 1
                ? 'max-w-[560px]'
                : 'gap-8 md:gap-14 lg:gap-20'
            }`}
          >
            {activeGroup.models.map((model) => (
              <article
                key={model.id}
                id={`brand-card-${model.id}`}
                onClick={() => handleSelect(model)}
                className="group relative flex-1 max-w-[560px] flex flex-col items-center justify-between cursor-pointer transition-all duration-300 hover:-translate-y-1"
                tabIndex={0}
                role="button"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelect(model);
                  }
                }}
              >
                {/* Cart Image Display */}
                <div className="flex-1 w-full min-h-[220px] max-h-[380px] xl:max-h-[430px] flex items-center justify-center px-3 py-2">
                  <img
                    src={model.cartImage}
                    alt={model.altText}
                    className="w-auto h-auto max-h-[240px] sm:max-h-[300px] md:max-h-[360px] xl:max-h-[410px] max-w-full object-contain select-none pointer-events-none drop-shadow-md transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                {/* Model Title */}
                <h2 className="font-['Kdam_Thmor_Pro',sans-serif] text-sm sm:text-base md:text-[17px] text-[#111418] tracking-[1.5px] uppercase font-medium mt-3 mb-2.5 text-center">
                  {model.modelTitle}
                </h2>

                {/* Chamfered Red Select Button (Image 2 style) */}
                <button
                  type="button"
                  style={{ clipPath: CHAMFER_CLIP_PATH }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelect(model);
                  }}
                  className="w-[180px] sm:w-[210px] md:w-[230px] h-10 sm:h-11 bg-[#D1453E] hover:bg-[#b73028] active:bg-[#a32720] text-white font-['Kdam_Thmor_Pro',sans-serif] text-sm sm:text-base font-medium flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg transition-all active:scale-98"
                  id={`btn-select-${model.id}`}
                >
                  <span>Select</span>
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
                </button>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};

export default BrandSelector;
