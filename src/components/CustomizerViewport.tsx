import React, { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import cart01 from '../assets/cart01.webp';
import iframeDummyImg from '../assets/iframeDummyImg.webp';
import golfCourseBg from '../assets/golf-course-bg.jpg';
import { DEFAULT_ENCLOSURE_IMG, ENCLOSURE_IMAGE_MAP } from '../data/customizerConfig';
import type { CartColorConfig, CartEnclosureConfig } from '../data';
import { extractStreamPixelAppId } from '../utils/pixelStreaming';
import StreamPixelPlayer from './StreamPixelPlayer';
import CartSwitchLoadingOverlay from './CartSwitchLoadingOverlay';

export interface CustomizerViewportProps {
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  useIframe: boolean;
  iframeUrl: string;
  iframeReloadKey?: number;
  cartImage?: string;
  brandName: string;
  selectedOption: 'studio' | 'environment';
  onEnvToggle?: (isEnvironment: boolean) => void;
  showFoldToggle?: boolean;
  isFolded?: boolean;
  onFoldToggle?: (folded: boolean) => void;
  selectedColor: CartColorConfig;
  selectedEnclosure: CartEnclosureConfig | null;
  isStudioLightingOn: boolean;
  isDetailDrawerOpen?: boolean;
  isSwitchingCart?: boolean;
  switchingToTitle?: string;
  onBackToCategories?: () => void;
  onBackToBrands?: () => void;
}

/** Rolled-up enclosure panel icon for FOLD */
const EnclosureFoldIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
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
    <rect x="3" y="4" width="18" height="5" rx="2.5" />
    <line x1="7.5" y1="4.5" x2="7.5" y2="8.5" />
    <line x1="16.5" y1="4.5" x2="16.5" y2="8.5" />
    <path d="M12 20V12.5" />
    <path d="M8.5 15.5L12 12l3.5 3.5" />
  </svg>
);

/** Extended full enclosure panel icon for UNFOLD */
const EnclosureUnfoldIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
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
    <line x1="3" y1="4.5" x2="21" y2="4.5" />
    <path d="M5 4.5v13.5a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5V4.5" />
    <path d="M12 8.5V16" />
    <path d="M8.8 13L12 16.2 15.2 13" />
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
  showFoldToggle = false,
  isFolded = false,
  onFoldToggle,
  selectedColor,
  selectedEnclosure,
  isStudioLightingOn,
  isDetailDrawerOpen = false,
  isSwitchingCart = false,
  switchingToTitle,
  onBackToCategories,
  onBackToBrands,
}) => {
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);
  const streamPixelAppId = useMemo(() => extractStreamPixelAppId(iframeUrl), [iframeUrl]);
  const shouldUseSdk = Boolean(streamPixelAppId) && fallbackUrl !== iframeUrl;

  return (
    <div className="relative w-full h-full flex-1 overflow-hidden bg-[#141615]">
      {/* 3D Viewport with StreamPixel SDK (same-origin) / Iframe Fallback OR High-Res Asset */}
      <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#141615]">
        {useIframe && iframeUrl ? (
          shouldUseSdk && streamPixelAppId ? (
            <StreamPixelPlayer
              key={`${streamPixelAppId}-${iframeReloadKey}`}
              appId={streamPixelAppId}
              onFallbackToIframe={() => setFallbackUrl(iframeUrl)}
            />
          ) : (
            <iframe
              key={`${iframeUrl}-${iframeReloadKey}`}
              ref={iframeRef}
              src={iframeUrl}
              title={`${brandName} 3D StreamPixel Configurator`}
              className="w-full h-full border-0 select-none"
              allow="autoplay; fullscreen; microphone; camera; xr-spatial-tracking"
              allowFullScreen
            />
          )
        ) : (
          /* High-res asset fallback (Image Mode) */
          <div className="relative w-full h-full flex items-center justify-center bg-[#141615] overflow-hidden">
            {selectedOption === 'studio' ? (
              <img
                src={iframeDummyImg}
                alt={`${brandName} Studio View`}
                className="w-full h-full object-cover select-none pointer-events-none transition-all duration-300"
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

      {/* Viewport-Only Loading Overlay while switching cart models in StreamPixel */}
      <CartSwitchLoadingOverlay
        isLoading={isSwitchingCart}
        cartName={switchingToTitle || brandName}
      />

      {/* Top Overlay: Mobile-Only Back Button, Mobile Environment Toggle & Mobile Fold/Unfold Toggle */}
      <div className="flex md:hidden absolute top-3 sm:top-4 left-3 sm:left-5 right-3 sm:right-5 z-20 items-start justify-between gap-2 pointer-events-none">
        {(onBackToCategories || onBackToBrands) ? (
          <button
            type="button"
            id="btn-mobile-back"
            onClick={isDetailDrawerOpen ? onBackToCategories : onBackToBrands}
            className="flex pointer-events-auto group items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[#e2e5ea] bg-white/95 hover:bg-[#eef8e1] hover:border-[#7BB628]/60 text-[#111418] text-xs font-semibold shadow-[0_4px_14px_rgba(0,0,0,0.18)] backdrop-blur-xs transition-all cursor-pointer"
          >
            <ArrowLeft
              className="w-3.5 h-3.5 text-[#111418] group-hover:text-[#5e9418] transition-transform duration-150 group-hover:-translate-x-0.5"
              strokeWidth={2.3}
            />
            <span>{isDetailDrawerOpen ? 'Back to Categories' : 'Back to Brands'}</span>
          </button>
        ) : (
          <div />
        )}

        <div className="flex flex-col items-end gap-2 pointer-events-none">
          {/* Mobile Fold / Unfold Toggle (Visible only for supported foldable enclosures) */}
          {onFoldToggle && showFoldToggle && selectedEnclosure && (
            <div
              id="tour-fold-toggle-mobile"
              role="group"
              aria-label="Toggle Enclosure Fold or Unfold"
              className="relative grid grid-cols-2 pointer-events-auto items-center h-[32px] min-w-[162px] p-1 rounded-[6px] bg-[#2b3b32]/95 backdrop-blur-md border border-white/15 shadow-[0_6px_20px_rgba(0,0,0,0.24)] select-none"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-[4px] bg-[#94DF25] shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                style={{
                  transform: isFolded ? 'translateX(0%)' : 'translateX(100%)',
                }}
              />
              <button
                type="button"
                onClick={() => onFoldToggle(true)}
                aria-pressed={isFolded}
                className={`relative z-10 h-full inline-flex items-center justify-center gap-1 px-2 text-[10px] font-semibold font-['Poppins',sans-serif] uppercase tracking-wider cursor-pointer transition-colors duration-200 whitespace-nowrap ${
                  isFolded ? 'text-[#111418]' : 'text-white/85 hover:text-white'
                }`}
              >
                <EnclosureFoldIcon className="w-3.5 h-3.5 shrink-0" />
                <span>Fold</span>
              </button>
              <button
                type="button"
                onClick={() => onFoldToggle(false)}
                aria-pressed={!isFolded}
                className={`relative z-10 h-full inline-flex items-center justify-center gap-1 px-2 text-[10px] font-semibold font-['Poppins',sans-serif] uppercase tracking-wider cursor-pointer transition-colors duration-200 whitespace-nowrap ${
                  !isFolded ? 'text-[#111418]' : 'text-white/85 hover:text-white'
                }`}
              >
                <EnclosureUnfoldIcon className="w-3.5 h-3.5 shrink-0" />
                <span>Unfold</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Desktop Bottom-Right Fold / Unfold Toggle (Visible only for supported foldable enclosures) */}
      {onFoldToggle && showFoldToggle && selectedEnclosure && (
        <div className="hidden md:flex absolute bottom-4 right-4 lg:bottom-5 lg:right-5 z-20 pointer-events-none select-none">
          <div
            id="tour-fold-toggle"
            role="group"
            aria-label="Toggle Enclosure Fold or Unfold"
            className="pointer-events-auto relative grid grid-cols-2 items-stretch w-[212px] lg:w-[232px] h-[42px] lg:h-[46px] rounded-[8px] bg-[#2b3b32]/95 backdrop-blur-md border border-white/15 shadow-[0_8px_24px_rgba(0,0,0,0.28)] overflow-hidden"
          >
            {/* Sliding Active White Surface + Top CartCovers Lime Accent Bar */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 left-0 w-1/2 bg-white shadow-[0_2px_14px_rgba(0,0,0,0.18)] transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              style={{
                transform: isFolded ? 'translate3d(0%, 0, 0)' : 'translate3d(100%, 0, 0)',
              }}
            >
              <span className="block w-full h-[3px] bg-[#8DD62B]" />
            </div>

            {/* Fold Button */}
            <button
              type="button"
              onClick={() => onFoldToggle(true)}
              aria-pressed={isFolded}
              title="Fold Enclosure"
              className={`group relative z-10 h-full flex items-center justify-center gap-1.5 lg:gap-2 px-3 cursor-pointer transition-colors duration-300 ${
                isFolded
                  ? 'text-[#111418]'
                  : 'text-white/75 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <EnclosureFoldIcon
                className={`w-4 h-4 lg:w-[17px] lg:h-[17px] shrink-0 transition-all duration-300 ${
                  isFolded
                    ? 'text-[#5f9917] scale-105'
                    : 'text-white/75 group-hover:text-white group-hover:scale-105'
                }`}
              />
              <span className="font-['Poppins',sans-serif] text-[11px] lg:text-xs font-semibold uppercase tracking-[0.07em] leading-none whitespace-nowrap">
                Fold
              </span>
            </button>

            {/* Unfold Button */}
            <button
              type="button"
              onClick={() => onFoldToggle(false)}
              aria-pressed={!isFolded}
              title="Unfold Enclosure"
              className={`group relative z-10 h-full flex items-center justify-center gap-1.5 lg:gap-2 px-3 cursor-pointer transition-colors duration-300 ${
                !isFolded
                  ? 'text-[#111418]'
                  : 'text-white/75 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <EnclosureUnfoldIcon
                className={`w-4 h-4 lg:w-[17px] lg:h-[17px] shrink-0 transition-all duration-300 ${
                  !isFolded
                    ? 'text-[#5f9917] scale-105'
                    : 'text-white/75 group-hover:text-white group-hover:scale-105'
                }`}
              />
              <span className="font-['Poppins',sans-serif] text-[11px] lg:text-xs font-semibold uppercase tracking-[0.07em] leading-none whitespace-nowrap">
                Unfold
              </span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default CustomizerViewport;
