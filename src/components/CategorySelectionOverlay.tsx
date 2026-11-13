import React, { useRef, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Lock, X, Sparkles } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Mousewheel } from 'swiper/modules';
import type { Swiper as SwiperType } from 'swiper';
import 'swiper/css';
import type { TabType } from '../data/customizerConfig';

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

export const CategorySelectionOverlay: React.FC<CategorySelectionOverlayProps> = ({
  showCategoryOverlay,
  isCategoryOverlayVisible,
  tabsList,
  onSelectCategory,
}) => {
  const swiperRef = useRef<SwiperType | null>(null);
  const [lockedModalCategory, setLockedModalCategory] = useState<CategoryTabItem | null>(null);

  // Close Coming Soon modal on Escape key press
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
      {/* MOBILE & DESKTOP VIEW: Floating Bottom Category Cards Swiper Slider over 3D Iframe */}
      <div
        id="category-selection-overlay"
        className={`flex justify-center absolute bottom-3 left-0 right-0 z-30 px-8 sm:px-9 lg:px-14 pointer-events-none select-none transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isCategoryOverlayVisible
            ? 'opacity-100 translate-y-0 scale-100'
            : 'opacity-0 translate-y-6 scale-[0.98]'
        }`}
      >
        <div
          className={`relative flex w-full max-w-5xl min-w-0 items-center justify-between py-1 ${
            isCategoryOverlayVisible ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          {/* Scroll Left Button */}
          <button
            type="button"
            onClick={() => swiperRef.current?.slidePrev()}
            aria-label="Previous categories"
            className="absolute -left-7 lg:-left-10 w-8 h-8 sm:w-9 sm:h-9 bg-transparent text-white/80 hover:text-white flex items-center justify-center shrink-0 cursor-pointer transition-all active:scale-90 z-20"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
          </button>

          {/* Swiper Track: 3 Visible on Mobile/Tablet (<1024px), 6 Visible on Desktop (>=1024px) */}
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
              speed={550}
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
              breakpoints={{
                0: {
                  slidesPerView: 3,
                  slidesPerGroup: 3,
                  spaceBetween: 10,
                },
                768: {
                  slidesPerView: 3,
                  slidesPerGroup: 3,
                  spaceBetween: 10,
                },
                1024: {
                  slidesPerView: 6,
                  slidesPerGroup: 6,
                  spaceBetween: 16,
                },
              }}
              className="w-full !overflow-visible"
            >
              {tabsList.map((tab) => {
                const isLocked = Boolean(tab.disabled);

                return (
                  <SwiperSlide key={tab.id} className="!h-auto">
                    <button
                      id={`cat-card-${tab.id}`}
                      data-cat-id={tab.id}
                      type="button"
                      onClick={() => {
                        if (isLocked) {
                          setLockedModalCategory(tab);
                        } else {
                          onSelectCategory(tab.id);
                        }
                      }}
                      className="group relative w-full select-none transition-transform duration-300 block cursor-pointer hover:-translate-y-1"
                    >
                      {/* Chamfered Border Outer Wrapper */}
                      <div
                        data-cat-box="true"
                        className="w-full aspect-[156/220] max-h-[205px] sm:max-h-[220px] p-[1.5px] transition-all duration-200 bg-[#646464] group-hover:bg-[#D2453E]"
                        style={{
                          clipPath:
                            'polygon(18px 0, 100% 0, 100% calc(100% - 18px), calc(100% - 18px) 100%, 0 100%, 0 18px)',
                        }}
                      >
                        {/* Inner Chamfered Card Content */}
                        <div
                          className="w-full h-full flex flex-col overflow-hidden bg-[#18191c]"
                          style={{
                            clipPath:
                              'polygon(18px 0, 100% 0, 100% calc(100% - 18px), calc(100% - 18px) 100%, 0 100%, 0 18px)',
                          }}
                        >
                          {/* Top Preview Image (76% height) */}
                          <div className="h-[76%] w-full overflow-hidden bg-[#121316] relative">
                            <img
                              src={tab.previewImg || tab.iconSrc}
                              alt={tab.label}
                              draggable={false}
                              className={`w-full h-full object-cover object-center select-none pointer-events-none transition-all duration-500 group-hover:scale-105 ${
                                isLocked
                                  ? 'grayscale-[75%] brightness-90 group-hover:grayscale-[55%] group-hover:brightness-95'
                                  : ''
                              }`}
                            />

                            {/* Need For Speed Style: Locked Item Dark Vignette + Minimal Top Lock Badge */}
                            {isLocked && (
                              <>
                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/25 pointer-events-none transition-opacity duration-300 group-hover:opacity-70" />
                                <div
                                  className="absolute top-2 right-2 z-10 flex items-center justify-center w-6 h-6 lg:w-7 lg:h-7 rounded-[2px] bg-[#141619]/80 backdrop-blur-xs border border-white/20 text-white/90 group-hover:border-[#D2453E] group-hover:text-[#D2453E] transition-all duration-200 shadow-md pointer-events-none"
                                  title="Feature Locked"
                                >
                                  <Lock className="w-3 h-3 lg:w-3.5 lg:h-3.5 stroke-[2.2]" />
                                </div>
                              </>
                            )}
                          </div>

                          {/* Bottom Footer Area (24% height - turns solid red #D2453E on hover) */}
                          <div className="h-[24%] w-full px-2.5 lg:px-3.5 py-1.5 lg:py-2 flex items-center justify-start transition-colors duration-200 bg-[#222327] group-hover:bg-[#D2453E]">
                            <span className="text-[10px] lg:text-[15px] font-['Kdam_Thmor_Pro'] leading-tight text-left line-clamp-2 text-white">
                              {tab.label}
                            </span>
                          </div>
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
            className="absolute -right-7 lg:-right-10 w-8 h-8 sm:w-9 sm:h-9 bg-transparent text-white/80 hover:text-white flex items-center justify-center shrink-0 cursor-pointer transition-all active:scale-90 z-20"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Minimal "Coming Soon" Modal Popup for Locked Categories */}
      {lockedModalCategory &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200"
            onClick={() => setLockedModalCategory(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="coming-soon-title"
          >
            {/* Modal Dialog Card with Chamfered Corners */}
            <div
              className="relative w-full max-w-[360px] sm:max-w-[400px] bg-[#18191c] border border-[#383b42] p-6 sm:p-7 shadow-[0_25px_60px_rgba(0,0,0,0.85)] text-center transition-all animate-in zoom-in-95 duration-200"
              style={{
                clipPath:
                  'polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setLockedModalCategory(null)}
                className="absolute top-3.5 right-3.5 text-[#8b919d] hover:text-white transition-colors p-1 cursor-pointer rounded-xs"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5 stroke-[2.2]" />
              </button>

              {/* Glowing Minimal Lock Icon */}
              <div className="w-14 h-14 rounded-full bg-[#22242a] border border-[#D2453E]/50 text-[#D2453E] flex items-center justify-center mx-auto mb-4 shadow-[0_0_24px_rgba(210,69,62,0.3)]">
                <Lock className="w-6 h-6 stroke-[2.2]" />
              </div>

              {/* Small Category Tagline */}
              <div className="flex items-center justify-center gap-2 mb-1.5">
                <span className="font-['Kdam_Thmor_Pro'] text-[10px] sm:text-[11px] font-medium text-[#D2453E] tracking-[2.5px] uppercase">
                  3D CONFIGURATOR
                </span>
              </div>

              {/* Category Name */}
              <h3
                id="coming-soon-title"
                className="font-['Kdam_Thmor_Pro'] text-2xl sm:text-[28px] text-white tracking-wide leading-tight mb-2 font-normal"
              >
                {lockedModalCategory.label}
              </h3>

              {/* Coming Soon Pill Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-[2px] bg-[#D2453E]/15 border border-[#D2453E]/40 text-[#D2453E] text-[11px] font-['Kdam_Thmor_Pro'] tracking-wider uppercase mb-3.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Coming Soon</span>
              </div>

              {/* Description */}
              <p className="font-['Kdam_Thmor_Pro'] text-xs sm:text-[13px] text-[#8b919d] leading-relaxed max-w-[310px] mx-auto mb-6 font-normal">
                3D visualization and customization options for{' '}
                <span className="text-white font-medium">{lockedModalCategory.label}</span> are currently in development and will be unlocked soon.
              </p>

              {/* Action Button */}
              <button
                type="button"
                onClick={() => setLockedModalCategory(null)}
                style={{
                  clipPath:
                    'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)',
                }}
                className="w-full h-11 bg-[#D2453E] hover:bg-[#b8332d] active:bg-[#a12822] text-white font-['Kdam_Thmor_Pro'] text-sm tracking-wider uppercase transition-all duration-200 cursor-pointer shadow-lg active:scale-98 font-medium"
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
