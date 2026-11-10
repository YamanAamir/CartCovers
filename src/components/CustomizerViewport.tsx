import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import cart01 from '../assets/cart01.webp';
import iframeDummyImg from '../assets/iframeDummyImg.webp';
import golfCourseBg from '../assets/golf-course-bg.jpg';
import CartIcon from '../assets/cartIcon.webp';
import EnvWhite from '../assets/EnvWhite.webp';
import StudioWhite from '../assets/StudioWhite.webp';
import { DEFAULT_ENCLOSURE_IMG, ENCLOSURE_IMAGE_MAP } from '../data/customizerConfig';
import type { CartColorConfig, CartEnclosureConfig } from '../data';

const CHAMFER_CLIP_PATH =
  'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)';

export interface CustomizerViewportProps {
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  useIframe: boolean;
  iframeUrl: string;
  brandName: string;
  selectedOption: 'studio' | 'environment';
  onEnvToggle?: (isEnvironment: boolean) => void;
  selectedColor: CartColorConfig;
  selectedEnclosure: CartEnclosureConfig | null;
  isStudioLightingOn: boolean;
  totalPrice: number;
  isCartDrawerOpen: boolean;
  isDetailDrawerOpen: boolean;
  onBackToCategories: () => void;
  onBackToBrands: () => void;
  onToggleCartDrawer: () => void;
}

export const CustomizerViewport: React.FC<CustomizerViewportProps> = ({
  iframeRef,
  useIframe,
  iframeUrl,
  brandName,
  selectedOption,
  onEnvToggle,
  selectedColor,
  selectedEnclosure,
  isStudioLightingOn,
  totalPrice,
  isCartDrawerOpen,
  isDetailDrawerOpen,
  onBackToCategories,
  onBackToBrands,
  onToggleCartDrawer,
}) => {
  const [hoveredEnv, setHoveredEnv] = useState<'studio' | 'environment' | null>(null);
  const isHoveringActiveEnv = hoveredEnv !== null && hoveredEnv === selectedOption;

  return (
    <>
      {/* 3D Viewport with StreamPixel Iframe OR High-Res Fallback Asset */}
      <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#111215]">
        {useIframe && iframeUrl ? (
          <iframe
            ref={iframeRef}
            src={iframeUrl}
            title={`${brandName} 3D StreamPixel Configurator`}
            className="w-full h-full border-0 select-none"
            allow="autoplay; fullscreen; microphone; camera; xr-spatial-tracking"
            allowFullScreen
          />
        ) : (
          /* High-res asset fallback (Image Mode) */
          <div className="relative w-full h-full flex items-center justify-center bg-[#eae8e4] overflow-hidden">
            {selectedOption === 'studio' ? (
              <img
                src={iframeDummyImg}
                alt={`${brandName} Studio View`}
                className="w-full h-full object-contain md:object-cover select-none pointer-events-none transition-all duration-300"
                style={{
                  filter: `${selectedColor.cartTintFilter || 'none'} ${isStudioLightingOn ? 'brightness(1)' : 'brightness(0.7)'
                    }`,
                }}
              />
            ) : (
              <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                <img
                  src={golfCourseBg}
                  alt="Golf Course Fairway Background"
                  className="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.98]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20 pointer-events-none" />
                <div className="relative z-10 w-full max-w-[820px] px-4 pb-14 sm:pb-24 md:pb-28 flex flex-col items-center justify-center">
                  <div className="relative w-full flex items-center justify-center">
                    <div className="absolute bottom-7 w-[70%] h-8 rounded-[50%] blur-xl bg-black/60 pointer-events-none" />
                    <img
                      src={
                        selectedEnclosure
                          ? ENCLOSURE_IMAGE_MAP[selectedEnclosure.imageKey || ''] ||
                          ENCLOSURE_IMAGE_MAP[selectedEnclosure.id] ||
                          DEFAULT_ENCLOSURE_IMG
                          : cart01
                      }
                      alt={`${brandName} ${selectedEnclosure ? selectedEnclosure.name : 'Cart'}`}
                      className="relative w-full max-h-[450px] object-contain drop-shadow-2xl transition-all duration-300"
                      style={{
                        filter: selectedColor.cartTintFilter || 'none',
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sub-Header: Back Button + Environment Toggle & View Your Cart */}
      <div className="absolute top-2 sm:top-4 left-0 right-0 w-full flex items-start justify-between px-3 sm:px-6 z-30 pointer-events-none">
        {/* Left Column: Back Button & Environment Toggle Directly Underneath */}
        <div className="flex flex-col items-start gap-2 sm:gap-2.5 pointer-events-auto">


          {/* Sliding Chamfered Studio / Golf Course Environment Toggle */}
          <div
            id="tour-env-toggle"
            className="relative hidden md:flex items-center h-[29px] sm:h-[38px] min-w-[260px] sm:min-w-[290px] overflow-hidden bg-[#2D2C2C]/90 backdrop-blur-md shadow-xl select-none"
            role="group"
            aria-label="Toggle Environment"
            style={{ clipPath: CHAMFER_CLIP_PATH }}
            onMouseLeave={() => setHoveredEnv(null)}
          >
            {/* Sliding Chamfered Red Indicator (#D2453E -> #ad2b24 on active hover) */}
            <div
              className={`absolute top-0 bottom-0 left-0 w-1/2 shadow-[0_4px_20px_rgba(209,69,62,0.65)] transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform pointer-events-none ${isHoveringActiveEnv ? 'bg-[#ad2b24]' : 'bg-[#D2453E]'
                }`}
              style={{
                clipPath: CHAMFER_CLIP_PATH,
                transform:
                  selectedOption === 'environment' ? 'translateX(100%)' : 'translateX(0%)',
              }}
            />

            <button
              type="button"
              onClick={() => onEnvToggle?.(false)}
              onMouseEnter={() => setHoveredEnv('studio')}
              aria-pressed={selectedOption === 'studio'}
              className={`group relative z-10 w-1/2 h-full flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 cursor-pointer select-none transition-colors duration-200 active:scale-[0.98] ${selectedOption === 'studio' ? 'text-white' : 'text-[#8b919d] hover:text-white'
                }`}
            >
              <img
                src={StudioWhite}
                alt="Studio"
                className={`w-4 h-4 sm:w-[18px] sm:h-[18px] object-contain shrink-0 transition-all duration-200 ${selectedOption === 'studio'
                    ? 'brightness-100 opacity-100 filter drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]'
                    : 'opacity-65 group-hover:opacity-100 brightness-90'
                  }`}
              />
              <span className="text-xs uppercase sm:text-sm md:text-[12px] tracking-wide whitespace-nowrap">
                Studio
              </span>
            </button>

            <button
              type="button"
              onClick={() => onEnvToggle?.(true)}
              onMouseEnter={() => setHoveredEnv('environment')}
              aria-pressed={selectedOption === 'environment'}
              className={`group relative z-10 w-1/2 h-full flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 cursor-pointer select-none transition-colors duration-200 active:scale-[0.98] ${selectedOption === 'environment' ? 'text-white' : 'text-[#8b919d] hover:text-white'
                }`}
            >
              <img
                src={EnvWhite}
                alt="Golf Course"
                className={`w-4 h-4 sm:w-[18px] sm:h-[18px] object-contain shrink-0 transition-all duration-200 ${selectedOption === 'environment'
                    ? 'brightness-100 opacity-100 filter drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]'
                    : 'opacity-65 group-hover:opacity-100 brightness-90'
                  }`}
              />
              <span className="text-xs uppercase sm:text-sm md:text-[12px] tracking-wide whitespace-nowrap">
                Golf Course
              </span>
            </button>
          </div>
          <div className="flex items-center h-[44px] sm:h-[52px]">
            <button
              type="button"
              onClick={isDetailDrawerOpen ? onBackToCategories : onBackToBrands}
              className="group inline-flex items-center gap-2 text-sm text-white transition-colors cursor-pointer"
              id="btn-back-to-carts"
            >
              <ArrowLeft
                className="w-5 h-5 sm:w-4 sm:h-4 text-white transition-transform duration-200 group-hover:-translate-x-1"
                strokeWidth={2.5}
              />
              <span className="hidden sm:inline tracking-tight text-[15px]">
                {isDetailDrawerOpen ? 'Back to Category' : 'Back to Brands'}
              </span>
            </button>
          </div>
        </div>

        {/* Top-Right: Cart Calculated Price & View Your Cart Widget (Chamfered shape + #D2453E / hover:#ad2b24) */}
        <div className="flex items-center h-[44px] sm:h-[52px]">
          <button
            type="button"
            id="btn-view-cart"
            onClick={onToggleCartDrawer}
            title={isCartDrawerOpen ? 'Close cart' : 'View your cart'}
            style={{
              clipPath:
                'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)',
            }}
            className="group inline-flex items-center justify-center px-3 sm:px-4 gap-2 sm:gap-4 py-1.5 sm:py-2 pointer-events-auto select-none bg-[#D2453E] hover:bg-[#ad2b24] transition-all duration-200 cursor-pointer"
          >
            <img
              className="h-5 sm:h-7 w-auto object-contain shrink-0"
              src={CartIcon}
              alt="Cart"
            />
            <div
              id="cart-calculated-price"
              className="text-white flex flex-col items-end justify-center text-xs sm:text-base leading-tight font-['Kdam_Thmor_Pro']"
            >
              ${totalPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span className="text-[8.5px] sm:text-[9px] mt-0.5 sm:mt-1 underline uppercase font-['Kdam_Thmor_Pro'] text-white tracking-wide whitespace-nowrap leading-none">
                view your cart
              </span>
            </div>
          </button>
        </div>
      </div>
    </>
  );
};

export default CustomizerViewport;
