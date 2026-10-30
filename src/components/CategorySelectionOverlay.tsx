import React, { useRef } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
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

  if (!showCategoryOverlay) return null;

  return (
    /* MOBILE & DESKTOP VIEW: Floating Bottom Category Cards Swiper Slider over 3D Iframe (2 cards visible on mobile, 6 on desktop) */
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
        {/* Scroll Left Button (Reveals Previous 2 Cards on Mobile / Previous 6 on Desktop) */}
        <button
          type="button"
          onClick={() => swiperRef.current?.slidePrev()}
          aria-label="Previous categories"
          className="absolute -left-7 lg:-left-10 w-8 h-8 sm:w-9 sm:h-9 bg-transparent text-white/80 hover:text-white flex items-center justify-center shrink-0 cursor-pointer transition-all active:scale-90 z-20"
        >
          <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
        </button>

        {/* Swiper Track: 2 Visible on Mobile (<768px), 6 Visible on Desktop (>=768px) */}
        <div className="w-full min-w-0 overflow-hidden py-1.5 px-0.5">
          <Swiper
            modules={[Mousewheel]}
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            observer={true}
            observeParents={true}
            slidesPerView={2}
            slidesPerGroup={2}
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
                slidesPerView: 2,
                slidesPerGroup: 2,
                spaceBetween: 10,
              },
              768: {
                slidesPerView: 6,
                slidesPerGroup: 6,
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
              const isTabDisabled =
                Boolean(tab.disabled) ||
                (tab.id !== 'cartColor' &&
                  tab.id !== 'enclosure' &&
                  tab.id !== 'enclosureColors');
              return (
                <SwiperSlide key={tab.id} className="!h-auto">
                  <button
                    id={`cat-card-${tab.id}`}
                    data-cat-id={tab.id}
                    type="button"
                    disabled={isTabDisabled}
                    onClick={() => {
                      if (isTabDisabled) return;
                      onSelectCategory(tab.id);
                    }}
                    className={`group relative w-full select-none transition-transform duration-300 block ${
                      isTabDisabled
                        ? 'opacity-40 cursor-not-allowed'
                        : 'cursor-pointer hover:-translate-y-1'
                    }`}
                  >
                    {/* Chamfered Border Outer Wrapper (Proportional Portrait Ratio & Chamfer) */}
                    <div
                      data-cat-box="true"
                      className={`w-full aspect-[156/220] max-h-[205px] sm:max-h-[220px] p-[1.5px] transition-all duration-200 bg-[#646464] ${
                        isTabDisabled ? '' : 'group-hover:bg-[#D2453E]'
                      }`}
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
                        {/* Top Preview Image (76% height - preserves portrait image ratio) */}
                        <div className="h-[76%] w-full overflow-hidden bg-[#121316] relative">
                          <img
                            src={tab.previewImg || tab.iconSrc}
                            alt={tab.label}
                            draggable={false}
                            className={`w-full h-full object-cover object-center select-none pointer-events-none transition-transform duration-500 ${
                              isTabDisabled ? 'grayscale opacity-70' : 'group-hover:scale-105'
                            }`}
                          />
                        </div>

                        {/* Bottom Footer Area (24% height - turns solid red #D2453E on hover) */}
                        <div
                          className={`h-[24%] w-full px-2.5 lg:px-3.5 py-1.5 lg:py-2 flex items-center justify-between gap-1.5 lg:gap-2 transition-colors duration-200 bg-[#222327] ${
                            isTabDisabled ? '' : 'group-hover:bg-[#D2453E]'
                          }`}
                        >
                          <span
                            className={`text-[12px] sm:text-[11px] lg:text-[15px] font-['Kdam_Thmor_Pro'] leading-tight text-left line-clamp-2 ${
                              isTabDisabled ? 'text-[#8b919d]' : 'text-white'
                            }`}
                          >
                            {tab.label}
                          </span>
                          <ArrowRight
                            className={`w-3.5 h-3.5 lg:w-4.5 lg:h-4.5 shrink-0 transition-all duration-200 ${
                              isTabDisabled
                                ? 'text-[#646464]'
                                : 'text-[#D2453E] group-hover:translate-x-1 group-hover:text-white'
                            }`}
                            strokeWidth={2.2}
                          />
                        </div>
                      </div>
                    </div>
                  </button>
                </SwiperSlide>
              );
            })}
          </Swiper>
        </div>

        {/* Scroll Right Button (Reveals Next 2 Cards on Mobile / Next 6 on Desktop) */}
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
  );
};

export default CategorySelectionOverlay;
