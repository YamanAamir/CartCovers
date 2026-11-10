import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

import clubCarLogo from '../assets/ClubCar-logo.webp';
import ezgoLogo from '../assets/Ezgo-logo.webp';
import yamahaLogo from '../assets/yamaha-logo.webp';
import evolutionLogo from '../assets/evolution-logo.svg';
import iconLogo from '../assets/icon-logo.svg';

import cart01 from '../assets/cart1.webp';
import cart02 from '../assets/cart2.webp';
import cart03 from '../assets/cart3.webp';
import cart04 from '../assets/cart4.webp';
import cart05 from '../assets/cart5.webp';
import frontPageBg from '../assets/frontPageBg.webp';

const CHAMFER_CLIP_PATH =
  'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)';

export interface BrandOption {
  id: string;
  name: string;
  logo: string;
  cartImage: string;
  altText: string;
  shareId?: string;
}

export const BRAND_OPTIONS: BrandOption[] = [
  {
    id: 'club-car',
    name: 'ClubCar',
    logo: clubCarLogo,
    cartImage: cart01,
    altText: 'Club Car Golf Cart in Gloss Black',
    shareId: '',
  },
  {
    id: 'ezgo',
    name: 'EZGO',
    logo: ezgoLogo,
    cartImage: cart02,
    altText: 'EZGO Golf Cart in Gunmetal Gray',
    shareId: '',
  },
  {
    id: 'yamaha',
    name: 'Yamaha',
    logo: yamahaLogo,
    cartImage: cart03,
    altText: 'Yamaha Golf Cart in Pearl White',
    shareId: '',
  },
  {
    id: 'evolution',
    name: 'Evolution',
    logo: evolutionLogo,
    cartImage: cart04,
    altText: 'Evolution Golf Cart',
    shareId: '',
  },
  {
    id: 'icon',
    name: 'Icon',
    logo: iconLogo,
    cartImage: cart05,
    altText: 'Icon Golf Cart',
    shareId: '',
  },
];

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
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(null);
  const [mobileActiveId, setMobileActiveId] = useState<string>('club-car');
  const [slideIndex, setSlideIndex] = useState(0);

  const maxSlide = Math.max(0, BRAND_OPTIONS.length - 3);

  const handlePrevSlide = () => {
    setSlideIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextSlide = () => {
    setSlideIndex((prev) => Math.min(maxSlide, prev + 1));
  };

  useEffect(() => {
    document.title = 'Choose Cart Brand | Golf Carts Modified';
  }, []);

  // Keyboard navigation for desktop slider
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        setSlideIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'ArrowRight') {
        setSlideIndex((prev) => Math.min(maxSlide, prev + 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [maxSlide]);

  // Touch swipe support for mobile
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchEndX, setTouchEndX] = useState<number | null>(null);

  const currentSelectedId = externalSelectedBrandId !== undefined
    ? externalSelectedBrandId
    : internalSelectedId;

  const activeMobileBrand = BRAND_OPTIONS.find((b) => b.id === (mobileActiveId || currentSelectedId)) || BRAND_OPTIONS[0];

  const handleSelect = (brand: BrandOption) => {
    setInternalSelectedId(brand.id);
    setMobileActiveId(brand.id);
    if (onSelectBrand) {
      onSelectBrand(brand);
    }
    navigate(`/product/${brand.id}`, { state: { showExperienceLoading: true } });
  };

  const handlePrevMobileBrand = () => {
    const currentIndex = BRAND_OPTIONS.findIndex((b) => b.id === activeMobileBrand.id);
    const prevIndex = (currentIndex - 1 + BRAND_OPTIONS.length) % BRAND_OPTIONS.length;
    setMobileActiveId(BRAND_OPTIONS[prevIndex].id);
  };

  const handleNextMobileBrand = () => {
    const currentIndex = BRAND_OPTIONS.findIndex((b) => b.id === activeMobileBrand.id);
    const nextIndex = (currentIndex + 1) % BRAND_OPTIONS.length;
    setMobileActiveId(BRAND_OPTIONS[nextIndex].id);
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
    const isLeftSwipe = distance > 45;
    const isRightSwipe = distance < -45;

    if (isLeftSwipe) {
      handleNextMobileBrand();
    }
    if (isRightSwipe) {
      handlePrevMobileBrand();
    }
  };

  const getLogoSizeClass = (brandId: string) => {
    switch (brandId) {
      case 'yamaha':
        return 'max-h-[30px] max-w-[150px] sm:max-h-[36px] sm:max-w-[180px] md:max-h-[44px] md:max-w-[200px] lg:max-h-[50px] lg:max-w-[230px] xl:max-h-[54px] xl:max-w-[250px] 2xl:max-h-[62px] 2xl:max-w-[280px] min-[2560px]:max-h-[72px] min-[2560px]:max-w-[320px] min-[3840px]:max-h-[88px] min-[3840px]:max-w-[380px]';

      case 'club-car':
        return 'max-h-[30px] max-w-[135px] sm:max-h-[36px] sm:max-w-[160px] md:max-h-[44px] md:max-w-[180px] lg:max-h-[50px] lg:max-w-[200px] xl:max-h-[54px] xl:max-w-[220px] 2xl:max-h-[62px] 2xl:max-w-[250px] min-[2560px]:max-h-[72px] min-[2560px]:max-w-[290px] min-[3840px]:max-h-[88px] min-[3840px]:max-w-[340px]';

      case 'ezgo':
        return 'max-h-[28px] max-w-[145px] sm:max-h-[34px] sm:max-w-[170px] md:max-h-[42px] md:max-w-[190px] lg:max-h-[48px] lg:max-w-[220px] xl:max-h-[52px] xl:max-w-[240px] 2xl:max-h-[60px] 2xl:max-w-[270px] min-[2560px]:max-h-[70px] min-[2560px]:max-w-[310px] min-[3840px]:max-h-[86px] min-[3840px]:max-w-[360px]';

      case 'evolution':
        return 'max-h-[28px] max-w-[155px] sm:max-h-[34px] sm:max-w-[180px] md:max-h-[42px] md:max-w-[200px] lg:max-h-[48px] lg:max-w-[230px] xl:max-h-[52px] xl:max-w-[250px] 2xl:max-h-[60px] 2xl:max-w-[280px] min-[2560px]:max-h-[70px] min-[2560px]:max-w-[320px] min-[3840px]:max-h-[86px] min-[3840px]:max-w-[370px]';

      case 'icon':
        return 'max-h-[28px] max-w-[140px] sm:max-h-[34px] sm:max-w-[165px] md:max-h-[42px] md:max-w-[190px] lg:max-h-[48px] lg:max-w-[210px] xl:max-h-[52px] xl:max-w-[230px] 2xl:max-h-[60px] 2xl:max-w-[260px] min-[2560px]:max-h-[70px] min-[2560px]:max-w-[300px] min-[3840px]:max-h-[86px] min-[3840px]:max-w-[350px]';

      default:
        return 'max-h-[30px] max-w-[140px] sm:max-h-[36px] sm:max-w-[165px] md:max-h-[44px] md:max-w-[190px] lg:max-h-[50px] lg:max-w-[210px] xl:max-h-[54px] xl:max-w-[230px] 2xl:max-h-[62px] 2xl:max-w-[260px] min-[2560px]:max-h-[72px] min-[2560px]:max-w-[300px] min-[3840px]:max-h-[88px] min-[3840px]:max-w-[350px]';
    }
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
        {/* Mobile Dedicated Top Row with Back Button (Eliminates title overlap) */}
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
          <p className="font-['Kdam_Thmor_Pro',sans-serif] text-[11px] sm:text-xs text-[#4b525d] mt-0.5 font-normal tracking-wide px-4 max-w-[300px] mx-auto">
            Select your brand to find the right enclosure for your cart.
          </p>
        </section>

        {/* Active Cart Logo (Only active brand logo is displayed above the cart!) */}
        <div className="w-full flex items-center justify-center pt-2 pb-1 shrink-0 h-10 sm:h-12">
          <img
            key={activeMobileBrand.id}
            src={activeMobileBrand.logo}
            alt={`${activeMobileBrand.name} logo`}
            className={`object-contain transition-all duration-300 contrast-105 max-h-[26px] sm:max-h-[32px] max-w-[150px] sm:max-w-[180px]`}
          />
        </div>

        {/* Mobile Cart Showcase Display (Clean, no floating side arrows) */}
        <div
          className="flex-1 w-full min-h-0 flex items-center justify-center py-1 px-2 relative cursor-pointer"
          onClick={() => handleSelect(activeMobileBrand)}
        >
          <img
            key={activeMobileBrand.id}
            src={activeMobileBrand.cartImage}
            alt={activeMobileBrand.altText}
            className="w-auto max-w-full max-h-full sm:max-h-[300px] object-contain select-none pointer-events-none drop-shadow-sm transition-all duration-300"
          />
        </div>

        {/* Mobile Action Controls: [<] [ Select Brand -> ] [>] with Chamfered Shape */}
        <div className="w-full max-w-[360px] mx-auto flex items-center justify-center gap-2.5 pt-1 pb-1 sm:pb-2 px-1 shrink-0">
          {/* Prev Brand Button */}
          <button
            type="button"
            onClick={handlePrevMobileBrand}
            style={{ clipPath: CHAMFER_CLIP_PATH }}
            className="h-11 sm:h-12 w-12 sm:w-14 bg-[#D1453E] hover:bg-[#b73028] active:bg-[#a32720] text-white flex items-center justify-center cursor-pointer shadow-md transition-all active:scale-95 shrink-0"
            aria-label="Previous brand"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
          </button>

          {/* Select Brand CTA Button */}
          <button
            type="button"
            style={{ clipPath: CHAMFER_CLIP_PATH }}
            className="flex-1 h-11 sm:h-12 bg-[#D1453E] hover:bg-[#b73028] active:bg-[#a32720] text-white font-['Kdam_Thmor_Pro',sans-serif] text-sm sm:text-base font-medium flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all active:scale-98"
            id={`btn-select-mobile-${activeMobileBrand.id}`}
            onClick={() => handleSelect(activeMobileBrand)}
          >
            <span>Select {activeMobileBrand.name}</span>
            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" strokeWidth={2.5} />
          </button>

          {/* Next Brand Button */}
          <button
            type="button"
            onClick={handleNextMobileBrand}
            style={{ clipPath: CHAMFER_CLIP_PATH }}
            className="h-11 sm:h-12 w-12 sm:w-14 bg-[#D1453E] hover:bg-[#b73028] active:bg-[#a32720] text-white flex items-center justify-center cursor-pointer shadow-md transition-all active:scale-95 shrink-0"
            aria-label="Next brand"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Desktop View (>= lg) */}
      <div className="hidden lg:flex w-full max-w-[1920px] mx-auto flex-1 flex-col items-center justify-around">
        {/* Hero Section */}
        <section className="relative z-2 text-center shrink-0 max-w-[900px] mt-0.5">
          <div className="flex flex-col items-center mb-1">
            <span className="font-['Kdam_Thmor_Pro',sans-serif] text-[11px] sm:text-[15px] font-medium text-[#DC4B40] tracking-[3px] uppercase">
              START YOUR BUILD
            </span>
            <div className="w-[42px] h-[2px] bg-[#DC4B40]/80 mt-2 rounded-full" aria-hidden="true" />
          </div>

          <h1 className="font-['Kdam_Thmor_Pro',sans-serif] text-2xl sm:text-3xl md:text-[38px] lg:text-[3.3rem] text-[#111418] tracking-tight my-0.5 leading-tight">
            Choose your cart brand
          </h1>
          <p className="font-['Kdam_Thmor_Pro',sans-serif] text-xs sm:text-sm md:text-[14px] text-[#4b525d] m-0 mt-2 font-normal tracking-wide">
            Select your brand to find the right enclosure for your cart.
          </p>
        </section>

        {/* 3 Visible Brand Columns Slider */}
        <section
          className="relative z-2 w-full flex-1 min-h-[55vh] max-h-[65vh] flex items-center justify-center mb-1 sm:mb-2 "
          aria-label="Golf Cart Brands"
        >
          {/* Desktop Slider Prev Arrow (Large, Transparent, Black) */}
          <button
            type="button"
            onClick={handlePrevSlide}
            disabled={slideIndex === 0}
            className="absolute lg:-left-4 top-1/2 -translate-y-1/2 z-30 p-2 bg-transparent text-[#111418] hover:text-[#D1453E] hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer disabled:opacity-20 disabled:pointer-events-none disabled:cursor-not-allowed outline-hidden"
            aria-label="Previous carts"
          >
            <ChevronLeft className="w-12 h-12 lg:w-16 lg:h-16 stroke-[1]" />
          </button>

          {/* Desktop Slider Next Arrow (Large, Transparent, Black) */}
          <button
            type="button"
            onClick={handleNextSlide}
            disabled={slideIndex >= maxSlide}
            className="absolute -right-4 top-1/2 -translate-y-1/2 z-30 p-2 bg-transparent text-[#111418] hover:text-[#D1453E] hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer disabled:opacity-20 disabled:pointer-events-none disabled:cursor-not-allowed outline-hidden"
            aria-label="Next carts"
          >
            <ChevronRight className="w-12 h-12 lg:w-16 lg:h-16 stroke-[1]" />
          </button>

          {/* Slider Container with Fading Border Frame */}
          <div className="relative w-full h-full overflow-hidden">
            {/* Stationary Fading Grid Borders Overlay (3 Bay Window) */}
            <div
              className="pointer-events-none absolute inset-0 z-10 border-t border-l border-r border-[#7D7D7D] grid grid-cols-3"
              style={{
                WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 62%, rgba(0,0,0,0) 100%)',
                maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 62%, rgba(0,0,0,0) 100%)',
              }}
              aria-hidden="true"
            >
              <div className="border-r border-[#7D7D7D]" />
              <div className="border-r border-[#7D7D7D]" />
              <div />
            </div>

            {/* Sliding Track (5 carts, 3 visible per screen) */}
            <div
              className="flex h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.25,1,0.5,1)]"
              style={{
                transform: `translateX(-${slideIndex * (100 / 3)}%)`,
              }}
            >
              {BRAND_OPTIONS.map((brand, index) => {
                const isSelected = currentSelectedId === brand.id;
                return (
                  <article
                    key={brand.id}
                    id={`brand-card-${brand.id}`}
                    className={`w-1/3 shrink-0 group relative flex flex-col items-center justify-between p-3 sm:p-4 md:py-5 md:px-7 cursor-pointer bg-transparent transition-all duration-200 box-border outline-hidden h-full focus-visible:ring-2 focus-visible:ring-[#D1453E] ${isSelected ? 'bg-white/70 shadow-inner' : ''
                      }`}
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
                    <div className="flex-1 flex items-center justify-center w-full min-h-0 px-2 py-1 sm:px-3 md:px-4 2xl:px-5 min-[2560px]:px-6">
                      <img
                        src={brand.cartImage}
                        alt={brand.altText}
                        className="w-auto h-auto max-h-[150px] max-w-full object-contain select-none pointer-events-none transition-transform duration-300 group-hover:scale-105 sm:max-h-[190px] md:max-h-[230px] lg:max-h-[280px] xl:max-h-[420px] 2xl:max-h-[560px] min-[1920px]:max-h-[420px] min-[2560px]:max-h-[520px] min-[3840px]:max-h-[680px]"
                        loading={index === 0 ? 'eager' : 'lazy'}
                      />
                    </div>

                    {/* Select Action Button */}
                    <div className="w-full flex justify-center shrink-0 mt-1 pb-1 sm:mt-2 sm:pb-2 2xl:mt-3 2xl:pb-3">
                      <button
                        type="button"
                        className={`inline-flex items-center justify-center gap-2 w-[85%] sm:w-[80%] max-w-[280px] sm:max-w-[320px] xl:max-w-4/5 2xl:max-w-4/5 min-[2560px]:max-w-[440px] min-[3840px]:max-w-[520px] h-9 sm:h-10 md:h-11 xl:h-10 2xl:h-13 min-[2560px]:h-14 min-[3840px]:h-16 rounded-[2px] font-medium text-xs sm:text-sm md:text-[15px] 2xl:text-[20px] min-[2560px]:text-lg min-[3840px]:text-xl tracking-[0.2px] cursor-pointer transition-all duration-200 select-none ${isSelected
                            ? 'bg-[#1a1a1a] text-white shadow-[0_2px_8px_rgba(0,0,0,0.25)] hover:bg-[#2a2a2a]'
                            : 'bg-[#D1453E] text-white shadow-[0_2px_4px_rgba(203,58,50,0.2)] hover:bg-[#b73028] hover:shadow-[0_4px_12px_rgba(183,48,40,0.35)] hover:-translate-y-0.5 active:translate-y-0 active:bg-[#a32720]'
                          }`}
                        id={`btn-select-${brand.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelect(brand);
                        }}
                      >
                        <span>{isSelected ? 'Selected' : 'Select'}</span>
                        <ArrowRight
                          className="w-4 h-4 sm:w-[18px] sm:h-[18px] 2xl:w-5 2xl:h-5 min-[2560px]:w-6 min-[2560px]:h-6 min-[3840px]:w-7 min-[3840px]:h-7 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                          strokeWidth={2.5}
                        />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

      </div>
    </main>
  );
};

export default BrandSelector;
