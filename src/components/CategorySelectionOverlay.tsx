import React, { useRef, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  Lock,
  Palette,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Mousewheel } from 'swiper/modules';
import type { Swiper as SwiperType } from 'swiper';
import 'swiper/css';
import { CATEGORY_CARD_IMAGE_MAP, type TabType } from '../data/customizerConfig';

export interface CategoryTabItem {
  id: TabType;
  label: string;
  iconSrc: string;
  previewImg: string;
  disabled: boolean;
}

export interface CategorySelectionOverlayProps {
  showCategoryOverlay: boolean;
  isCategoryOverlayVisible: boolean;
  tabsList: CategoryTabItem[];
  selectedOverlayCategory: TabType | null;
  categorySliderRef?: React.RefObject<HTMLDivElement | null>;
  onBack: () => void;
  onSelectCategory: (tabId: TabType) => void;
  onPrevCategoryScroll?: () => void;
  onNextCategoryScroll?: () => void;
}

const GolfCartMiniBadgeIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M5 6h10" />
    <path d="M7 6v5" />
    <path d="M14 6l1.5 5" />
    <path d="M4 11h13.5l1.5 3.5a1.5 1.5 0 0 1-1.4 2H5.5a1.5 1.5 0 0 1-1.5-1.5V11Z" />
    <circle cx="7.5" cy="17.5" r="2" />
    <circle cx="16.5" cy="17.5" r="2" />
  </svg>
);

const renderCategoryBadgeIcon = (tabId: TabType) => {
  switch (tabId) {
    case 'carts':
      return <GolfCartMiniBadgeIcon className="w-3.5 h-3.5" />;
    case 'enclosure':
      return <ShieldCheck className="w-3.5 h-3.5" strokeWidth={2.1} />;
    case 'enclosureColors':
      return <Palette className="w-3.5 h-3.5" strokeWidth={2.1} />;
    case 'cartColor':
    case 'color':
      return <Layers className="w-3.5 h-3.5" strokeWidth={2.1} />;
    case 'accessories':
      return <ShoppingBag className="w-3.5 h-3.5" strokeWidth={2.1} />;
    default:
      return <Sparkles className="w-3.5 h-3.5" strokeWidth={2.1} />;
  }
};

export const CategorySelectionOverlay: React.FC<CategorySelectionOverlayProps> = ({
  showCategoryOverlay,
  isCategoryOverlayVisible,
  tabsList,
  selectedOverlayCategory,
  onSelectCategory,
}) => {
  const swiperRef = useRef<SwiperType | null>(null);
  const [lockedModalCategory, setLockedModalCategory] = useState<CategoryTabItem | null>(null);

  useEffect(() => {
    if (!lockedModalCategory) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLockedModalCategory(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lockedModalCategory]);

  if (!showCategoryOverlay) return null;

  return (
    <>
      {/* MOBILE-ONLY VIEW (< md): Floating Bottom Category Cards Swiper Slider over 3D Viewport */}
      <div
        id="category-selection-overlay"
        className={`flex md:hidden justify-center absolute bottom-3 left-0 right-0 z-30 px-8 sm:px-9 pointer-events-none select-none transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isCategoryOverlayVisible
            ? 'opacity-100 translate-y-0 scale-100'
            : 'opacity-0 translate-y-6 scale-[0.98]'
        }`}
      >
        <div
          className={`relative flex w-full max-w-2xl min-w-0 items-center justify-between py-1 ${
            isCategoryOverlayVisible ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          {/* Scroll Left Button */}
          <button
            type="button"
            onClick={() => swiperRef.current?.slidePrev()}
            aria-label="Previous categories"
            className="absolute -left-7 w-7 h-7 rounded-full bg-white/90 hover:bg-white border border-[#e2e5ea] text-[#111418] hover:text-[#5e9418] shadow-md flex items-center justify-center shrink-0 cursor-pointer transition-all active:scale-90 z-20"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
          </button>

          {/* Swiper Track: 3 Visible Cards on Mobile (matching Customizer layout) */}
          <div className="w-full min-w-0 overflow-hidden py-1.5 px-0.5">
            <Swiper
              modules={[Mousewheel]}
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
              }}
              observer={true}
              observeParents={true}
              slidesPerView={3}
              slidesPerGroup={3}
              spaceBetween={10}
              speed={500}
              grabCursor={true}
              simulateTouch={true}
              allowTouchMove={true}
              touchRatio={1.25}
              threshold={3}
              longSwipesRatio={0.18}
              resistanceRatio={0.85}
              touchStartPreventDefault={false}
              mousewheel={{
                forceToAxis: false,
                sensitivity: 1,
                releaseOnEdges: true,
              }}
              className="w-full !overflow-visible"
            >
              {tabsList.map((tab) => {
                const isLocked = Boolean(tab.disabled);
                const isActive = !isLocked && selectedOverlayCategory === tab.id;
                const cardImage = CATEGORY_CARD_IMAGE_MAP[tab.id] || tab.previewImg || tab.iconSrc;

                return (
                  <SwiperSlide key={tab.id} className="!h-auto">
                    <button
                      id={`mobile-cat-card-${tab.id}`}
                      data-cat-id={tab.id}
                      type="button"
                      onClick={() => {
                        if (isLocked) {
                          setLockedModalCategory(tab);
                        } else {
                          onSelectCategory(tab.id);
                        }
                      }}
                      className="group relative w-full select-none transition-transform duration-200 block cursor-pointer active:scale-[0.97]"
                    >
                      <div
                        data-cat-box="true"
                        className={`w-full aspect-[156/198] max-h-[156px] rounded-[14px] flex flex-col overflow-hidden bg-white shadow-[0_8px_22px_rgba(0,0,0,0.22)] transition-all duration-200 ${
                          isActive
                            ? 'border-[2px] border-[#7BB628]'
                            : 'border border-[#e2e5ea] group-hover:border-[#7BB628]/70'
                        }`}
                      >
                        {/* Top Preview Image Area */}
                        <div className="h-[72%] w-full relative overflow-hidden bg-white flex items-center justify-center p-2 pt-3">
                          <span className="absolute top-1.5 left-1.5 w-6 h-6 rounded-[6px] bg-[#dff1ca] text-[#6aa61b] flex items-center justify-center z-10">
                            {renderCategoryBadgeIcon(tab.id)}
                          </span>

                          <img
                            src={cardImage}
                            alt={tab.label}
                            draggable={false}
                            className={`w-full h-full object-contain select-none pointer-events-none transition-transform duration-300 group-hover:scale-105 ${
                              isLocked ? 'grayscale-[70%] opacity-75' : ''
                            }`}
                          />

                          {isLocked && (
                            <div
                              className="absolute top-1.5 right-1.5 z-10 flex items-center justify-center w-5 h-5 rounded-full bg-[#f3f4f6] border border-[#d1d5db] text-[#6b7280] pointer-events-none"
                              title="Feature Locked"
                            >
                              <Lock className="w-2.5 h-2.5 stroke-[2.3]" />
                            </div>
                          )}
                        </div>

                        {/* Bottom Footer Label Area */}
                        <div
                          className={`h-[28%] w-full px-2 py-1 flex items-center justify-center transition-colors duration-200 border-t ${
                            isActive
                              ? 'bg-[#7BB628] border-[#7BB628] text-white'
                              : 'bg-[#f8faf5] border-[#eceef1] text-[#111418] group-hover:bg-[#7BB628] group-hover:text-white'
                          }`}
                        >
                          <span className="text-[11px] font-['Poppins',sans-serif] font-semibold leading-tight text-center line-clamp-2">
                            {tab.label}
                          </span>
                        </div>
                      </div>
                    </button>
                  </SwiperSlide>
                );
              })}
            </Swiper>
          </div>

          {/* Scroll Right Button */}
          <button
            type="button"
            onClick={() => swiperRef.current?.slideNext()}
            aria-label="Next categories"
            className="absolute -right-7 w-7 h-7 rounded-full bg-white/90 hover:bg-white border border-[#e2e5ea] text-[#111418] hover:text-[#5e9418] shadow-md flex items-center justify-center shrink-0 cursor-pointer transition-all active:scale-90 z-20"
          >
            <ChevronRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Coming Soon Modal for Locked Categories (White & Green Theme) */}
      {lockedModalCategory &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200"
            onClick={() => setLockedModalCategory(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-coming-soon-title"
          >
            <div
              className="relative w-full max-w-[340px] bg-white border border-[#e2e5ea] rounded-[12px] p-6 shadow-[0_25px_60px_rgba(0,0,0,0.2)] text-center transition-all animate-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLockedModalCategory(null)}
                className="absolute top-3.5 right-3.5 text-[#6b7280] hover:text-[#111418] transition-colors p-1 cursor-pointer rounded-xs"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5 stroke-[2.2]" />
              </button>

              <div className="w-12 h-12 rounded-full bg-[#70AC1F] text-white flex items-center justify-center mx-auto mb-3.5 shadow-sm">
                <Lock className="w-5 h-5 stroke-[2.2]" />
              </div>

              <span className="font-['Poppins',sans-serif] text-[10px] font-semibold text-[#70AC1F] tracking-[2px] uppercase block mb-1">
                3D CONFIGURATOR
              </span>

              <h3
                id="mobile-coming-soon-title"
                className="font-['Poppins',sans-serif] text-xl text-[#111418] font-bold leading-tight mb-2"
              >
                {lockedModalCategory.label}
              </h3>

              <p className="font-['Poppins',sans-serif] text-xs text-[#4b525d] leading-relaxed mb-5">
                3D visualization and customization options for{' '}
                <span className="text-[#111418] font-semibold">{lockedModalCategory.label}</span> are
                currently in development.
              </p>

              <button
                type="button"
                onClick={() => setLockedModalCategory(null)}
                className="w-full h-10 rounded-[8px] bg-[#70AC1F] hover:bg-[#5e9418] text-white font-['Poppins',sans-serif] text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default CategorySelectionOverlay;
