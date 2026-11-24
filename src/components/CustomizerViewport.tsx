import React from 'react';
import { ArrowLeft, Box, Loader2 } from 'lucide-react';
import cart01 from '../assets/cart01.webp';
import iframeDummyImg from '../assets/iframeDummyImg.webp';
import golfCourseBg from '../assets/golf-course-bg.jpg';
import { DEFAULT_ENCLOSURE_IMG, ENCLOSURE_IMAGE_MAP } from '../data/customizerConfig';
import type { CartColorConfig, CartEnclosureConfig } from '../data';

export interface CustomizerViewportProps {
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  useIframe: boolean;
  iframeUrl: string;
  iframeReloadKey?: number;
  cartImage?: string;
  brandName: string;
  selectedOption: 'studio' | 'environment';
  onEnvToggle?: (isEnvironment: boolean) => void;
  selectedColor: CartColorConfig;
  selectedEnclosure: CartEnclosureConfig | null;
  isStudioLightingOn: boolean;
  isDetailDrawerOpen: boolean;
  isSwitchingCart?: boolean;
  switchingToTitle?: string;
  onBackToCategories: () => void;
  onBackToBrands: () => void;
}

const GolfCourseMiniIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M9 3v14" />
    <path d="M9 3.5l8 3-8 3" fill="currentColor" fillOpacity="0.18" />
    <ellipse cx="9" cy="18.5" rx="5.5" ry="2" />
  </svg>
);

export const CustomizerViewport: React.FC<CustomizerViewportProps> = ({
  iframeRef,
  useIframe,
  iframeUrl,
  iframeReloadKey = 0,
  cartImage,
  brandName,
  selectedOption,
  onEnvToggle,
  selectedColor,
  selectedEnclosure,
  isStudioLightingOn,
  isDetailDrawerOpen,
  isSwitchingCart = false,
  switchingToTitle,
  onBackToCategories,
  onBackToBrands,
}) => {
  return (
    <div className="relative w-full h-[43%] min-h-[220px] md:h-full md:flex-1 min-w-0 overflow-hidden bg-[#eae8e4]">
      {/* 3D Viewport with StreamPixel Iframe OR High-Res Fallback Asset */}
      <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#eae8e4]">
        {useIframe && iframeUrl ? (
          <iframe
            key={`${iframeUrl}-${iframeReloadKey}`}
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
                className="w-full h-full object-cover select-none pointer-events-none transition-all duration-300"
                style={{
                  filter: `${selectedColor.cartTintFilter || 'none'} ${
                    isStudioLightingOn ? 'brightness(1)' : 'brightness(0.7)'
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
                <div className="relative z-10 w-full max-w-[820px] px-4 pb-6 md:pb-12 flex flex-col items-center justify-center">
                  <div className="relative w-full flex items-center justify-center">
                    <div className="absolute bottom-7 w-[70%] h-8 rounded-[50%] blur-xl bg-black/60 pointer-events-none" />
                    <img
                      src={
                        selectedEnclosure
                          ? ENCLOSURE_IMAGE_MAP[selectedEnclosure.imageKey || ''] ||
                            ENCLOSURE_IMAGE_MAP[selectedEnclosure.id] ||
                            DEFAULT_ENCLOSURE_IMG
                          : cartImage || cart01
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

      {/* Viewport-Only Loading Overlay while switching cart models in StreamPixel iframe */}
      {isSwitchingCart && (
        <div
          id="viewport-cart-switching-overlay"
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-30 flex items-center justify-center bg-[#141a15]/78 backdrop-blur-md p-5 select-none animate-in fade-in duration-200"
        >
          <div className="w-full max-w-[360px] rounded-[14px] bg-[#1e2720]/95 border border-white/15 px-6 py-5 sm:px-7 sm:py-6 text-center shadow-[0_20px_50px_rgba(0,0,0,0.45)] space-y-3">
            <div className="relative w-12 h-12 mx-auto flex items-center justify-center">
              <span className="absolute inset-0 rounded-full border-2 border-[#94DF25]/25" />
              <Loader2 className="w-9 h-9 text-[#94DF25] animate-spin" strokeWidth={2.2} />
            </div>

            <div className="space-y-1">
              <p className="font-['Poppins',sans-serif] text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B0E31E]">
                SWITCHING CART
              </p>
              <h3 className="font-['Poppins',sans-serif] text-base sm:text-lg font-semibold text-white leading-snug">
                {switchingToTitle
                  ? `Loading ${switchingToTitle}`
                  : 'We are switching the cart'}
              </h3>
              <p className="font-['Poppins',sans-serif] text-xs text-white/80 leading-relaxed">
                Reloading 3D StreamPixel view and resetting your cart configuration...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Top Overlay: Back Button (Left) + Floating Environment Toggle (Right) */}
      <div className="absolute top-3 sm:top-4 left-3 sm:left-5 right-3 sm:right-5 z-20 flex items-center justify-between pointer-events-none">
        <button
          type="button"
          onClick={isDetailDrawerOpen ? onBackToCategories : onBackToBrands}
          className="pointer-events-auto group inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-white bg-black/30 hover:bg-black/45 backdrop-blur-xs px-3 py-1.5 rounded-[4px] border border-white/15 transition-all cursor-pointer drop-shadow-xs"
          id="btn-back-to-carts"
        >
          <ArrowLeft
            className="w-4 h-4 text-white transition-transform duration-200 group-hover:-translate-x-0.5"
            strokeWidth={2.3}
          />
          <span className="tracking-tight">
            {isDetailDrawerOpen ? 'Back to Category' : 'Back to Brands'}
          </span>
        </button>

        {/* Floating Studio / Golf Course Toggle Pill (Top-Right of 3D Viewport) */}
        {onEnvToggle && (
          <div
            id="tour-env-toggle"
            className="flex pointer-events-auto items-center gap-1 bg-[#3c4d3f]/90 backdrop-blur-md border border-white/15 rounded-[6px] p-1 shadow-[0_6px_20px_rgba(0,0,0,0.2)] select-none"
            role="group"
            aria-label="Toggle Environment"
          >
            <button
              type="button"
              onClick={() => onEnvToggle(false)}
              aria-pressed={selectedOption === 'studio'}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-[4px] text-[10px] sm:text-xs font-medium uppercase tracking-wider cursor-pointer transition-all duration-200 whitespace-nowrap ${
                selectedOption === 'studio'
                  ? 'bg-[#94DF25] hover:bg-[#82ca1a] text-[#111418] shadow-xs'
                  : 'bg-transparent text-white/90 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Box className="w-3.5 h-3.5 shrink-0" strokeWidth={2.1} />
              <span>Studio</span>
            </button>
            <button
              type="button"
              onClick={() => onEnvToggle(true)}
              aria-pressed={selectedOption === 'environment'}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-[4px] text-[10px] sm:text-xs font-medium uppercase tracking-wider cursor-pointer transition-all duration-200 whitespace-nowrap ${
                selectedOption === 'environment'
                  ? 'bg-[#94DF25] hover:bg-[#82ca1a] text-[#111418] shadow-xs'
                  : 'bg-transparent text-white/90 hover:bg-white/10 hover:text-white'
              }`}
            >
              <GolfCourseMiniIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Golf Course</span>
              <span className="sm:hidden">Course</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomizerViewport;
