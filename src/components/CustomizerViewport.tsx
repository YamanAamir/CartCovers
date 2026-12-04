import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Box, ShoppingCart } from 'lucide-react';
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
  cartTotalPrice?: number;
  cartItemCount?: number;
  isCartDrawerOpen?: boolean;
  onToggleCartDrawer?: () => void;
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
  cartTotalPrice,
  cartItemCount = 0,
  isCartDrawerOpen = false,
  onToggleCartDrawer,
}) => {
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);
  const streamPixelAppId = useMemo(() => extractStreamPixelAppId(iframeUrl), [iframeUrl]);
  const shouldUseSdk = Boolean(streamPixelAppId) && fallbackUrl !== iframeUrl;
  const showBottomCartWidget = Boolean(onToggleCartDrawer && typeof cartTotalPrice === 'number');
  const isStudio = selectedOption === 'studio';

  const studioBtnRef = useRef<HTMLButtonElement | null>(null);
  const courseBtnRef = useRef<HTMLButtonElement | null>(null);
  const togglePillRef = useRef<HTMLSpanElement | null>(null);
  const hasMeasuredPillRef = useRef(false);

  useLayoutEffect(() => {
    const syncPill = (animate: boolean) => {
      const pill = togglePillRef.current;
      const activeBtn = selectedOption === 'studio' ? studioBtnRef.current : courseBtnRef.current;
      if (!pill || !activeBtn) return;

      if (!animate) {
        pill.style.transition = 'none';
      } else {
        pill.style.transition =
          'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), width 320ms cubic-bezier(0.22, 1, 0.36, 1)';
      }

      pill.style.width = `${activeBtn.offsetWidth}px`;
      pill.style.transform = `translate3d(${activeBtn.offsetLeft}px, 0, 0)`;
      pill.style.opacity = '1';

      if (!animate) {
        // Force reflow so subsequent toggles animate smoothly
        void pill.offsetWidth;
        pill.style.transition =
          'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), width 320ms cubic-bezier(0.22, 1, 0.36, 1)';
      }
    };

    syncPill(hasMeasuredPillRef.current);
    hasMeasuredPillRef.current = true;

    const handleResize = () => syncPill(false);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [selectedOption]);

  return (
    <div className="relative w-full h-full flex-1 min-h-0 min-w-0 overflow-hidden bg-[#eae8e4]">
      {/* 3D Viewport with StreamPixel SDK (same-origin) / Iframe Fallback OR High-Res Asset */}
      <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#eae8e4]">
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
          <div className="relative w-full h-full flex items-center justify-center bg-[#eae8e4] overflow-hidden">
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
          {onEnvToggle && !isDetailDrawerOpen && (
            <div
              id="tour-env-toggle-mobile"
              className="relative flex pointer-events-auto items-center gap-1 bg-[#3c4d3f]/90 backdrop-blur-md border border-white/15 rounded-[6px] p-1 shadow-[0_6px_20px_rgba(0,0,0,0.2)] select-none"
              role="group"
              aria-label="Toggle Environment"
            >
              {/* Sliding Active Pill Indicator */}
              <span
                ref={togglePillRef}
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-1 bottom-1 rounded-[4px] bg-[#94DF25] shadow-xs opacity-0 will-change-transform"
              />

              <button
                ref={studioBtnRef}
                type="button"
                onClick={() => onEnvToggle(false)}
                aria-pressed={selectedOption === 'studio'}
                className={`relative z-10 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-[4px] text-[10px] font-medium uppercase tracking-wider cursor-pointer transition-colors duration-250 whitespace-nowrap ${selectedOption === 'studio'
                    ? 'text-[#111418]'
                    : 'text-white/90 hover:text-white'
                  }`}
              >
                <Box className="w-3.5 h-3.5 shrink-0" strokeWidth={2.1} />
                <span>Studio</span>
              </button>
              <button
                ref={courseBtnRef}
                type="button"
                onClick={() => onEnvToggle(true)}
                aria-pressed={selectedOption === 'environment'}
                className={`relative z-10 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-[4px] text-[10px] font-medium uppercase tracking-wider cursor-pointer transition-colors duration-250 whitespace-nowrap ${selectedOption === 'environment'
                    ? 'text-[#111418]'
                    : 'text-white/90 hover:text-white'
                  }`}
              >
                <GolfCourseMiniIcon className="w-3.5 h-3.5 shrink-0" />
                <span>Course</span>
              </button>
            </div>
          )}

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

      {/* Desktop Top-Right Fold / Unfold Toggle (Visible only for supported foldable enclosures) */}
      {onFoldToggle && showFoldToggle && selectedEnclosure && (
        <div className="hidden md:flex absolute top-4 right-4 lg:top-5 lg:right-5 z-20 pointer-events-none select-none">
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
              <span className="font-['Poppins',sans-serif] text-[11px] lg:text-xs font-semibold uppercase tracking-[0.07em] whitespace-nowrap">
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
              <span className="font-['Poppins',sans-serif] text-[11px] lg:text-xs font-semibold uppercase tracking-[0.07em] whitespace-nowrap">
                Unfold
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Desktop Bottom Overlay: Equal Fixed-Width Rectangular Studio/Golf Course Toggle (Left) + Cart Dock (Right) */}
      <div
        className="hidden md:flex absolute bottom-0 left-0 right-0 z-20 items-end justify-between pointer-events-none select-none [--dock-w:244px] lg:[--dock-w:268px] xl:[--dock-w:284px] [--strip-w:56px] lg:[--strip-w:64px] xl:[--strip-w:68px]"
      >
        {/* Bottom-Left: Sliding Two-Tab Studio / Golf Course Dock (Both Labels Always Clear, Sliding White + Lime Accent Panel on Active) */}
        {onEnvToggle ? (
          <div
            id="tour-env-toggle"
            role="group"
            aria-label="Toggle Environment"
            className="pointer-events-auto relative grid grid-cols-2 items-stretch w-[264px] lg:w-[292px] xl:w-[308px] max-w-[49%] h-[52px] lg:h-[56px] bg-[#2b3b32]/95 backdrop-blur-md border-t border-r border-white/12 shadow-[0_-4px_24px_rgba(0,0,0,0.26)] overflow-hidden"
          >
            {/* Sliding Active White Surface + Top CartCovers Lime Accent Bar */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 left-0 w-1/2 bg-white shadow-[0_2px_18px_rgba(0,0,0,0.18)] transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              style={{
                transform: isStudio ? 'translate3d(0%, 0, 0)' : 'translate3d(100%, 0, 0)',
              }}
            >
              <span className="block w-full h-[3px] bg-[#8DD62B]" />
            </div>

            {/* Studio Tab */}
            <button
              type="button"
              onClick={() => onEnvToggle(false)}
              aria-pressed={isStudio}
              title="Switch to Studio Environment"
              className={`group relative z-10 h-full flex items-center justify-center gap-2 px-2.5 lg:px-3 cursor-pointer transition-colors duration-300 ${
                isStudio
                  ? 'text-[#111418]'
                  : 'text-white/65 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <Box
                className={`w-[17px] h-[17px] lg:w-[19px] lg:h-[19px] shrink-0 transition-all duration-300 ${
                  isStudio
                    ? 'text-[#5f9917] scale-105'
                    : 'text-white/70 group-hover:text-white group-hover:scale-105'
                }`}
                strokeWidth={2.1}
              />
              <span className="font-['Poppins',sans-serif] text-[11px] lg:text-xs font-semibold uppercase tracking-[0.07em] whitespace-nowrap">
                Studio
              </span>
              
            </button>

            {/* Golf Course Tab */}
            <button
              type="button"
              onClick={() => onEnvToggle(true)}
              aria-pressed={!isStudio}
              title="Switch to Golf Course Environment"
              className={`group relative z-10 h-full flex items-center justify-center gap-1.5 lg:gap-2 px-2 lg:px-3 cursor-pointer transition-colors duration-300 ${
                !isStudio
                  ? 'text-[#111418]'
                  : 'text-white/65 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <GolfCourseMiniIcon
                className={`w-[17px] h-[17px] lg:w-[19px] lg:h-[19px] shrink-0 transition-all duration-300 ${
                  !isStudio
                    ? 'text-[#5f9917] scale-105'
                    : 'text-white/70 group-hover:text-white group-hover:scale-105'
                }`}
              />
              <span className="font-['Poppins',sans-serif] text-[11px] lg:text-xs font-semibold uppercase tracking-[0.06em] whitespace-nowrap">
                Golf Course
              </span>
              
            </button>
          </div>
        ) : (
          <div />
        )}

        {/* Bottom-Right: Exact Same Fixed-Width Rectangle & Lime Arrow Strip as Left Toggle Dock */}
        {showBottomCartWidget && (
          <button
            type="button"
            id="btn-view-cart"
            onClick={onToggleCartDrawer}
            title={isCartDrawerOpen ? 'Close cart' : 'View your cart'}
            className="pointer-events-auto group relative flex items-stretch w-[var(--dock-w)] max-w-[48%] h-[52px] lg:h-[56px] shadow-[0_-4px_24px_rgba(0,0,0,0.24)] cursor-pointer focus:outline-none overflow-hidden"
          >
            {/* Left White Arrow Box (identical --strip-w width to active environment icon box) */}
            <span
              className="w-[var(--strip-w)] h-full bg-white group-hover:bg-[#f4f6f3] text-[#1B2B22] flex items-center justify-center shrink-0 transition-colors duration-200"
            >
              <ArrowLeft
                className={`w-[19px] h-[19px] lg:w-[21px] lg:h-[21px] transition-transform duration-300`}
                strokeWidth={2.2}
              />
            </span>

            {/* Right Dark Forest Green Cart Info Panel */}
            <div className="flex-1 min-w-0 h-full flex items-center justify-end gap-3 px-4 lg:px-5 bg-[#324339] group-hover:bg-[#2a3930] transition-colors duration-200">
              <div
                id="cart-calculated-price"
                className="text-white flex flex-col items-end justify-center leading-tight font-['Poppins',sans-serif] min-w-0"
              >
                <span className="text-[14px] lg:text-[17px] font-bold tracking-tight truncate">
                  $
                  {cartTotalPrice!.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
                <span className="text-[9px] lg:text-[10px] font-semibold mt-0.5 underline underline-offset-2 uppercase text-white/90 tracking-wider whitespace-nowrap leading-none">
                  View Your Cart
                </span>
              </div>

              <div className="relative w-9 h-9 lg:w-10 lg:h-10 rounded-[6px] border border-white/55 flex items-center justify-center shrink-0">
                <ShoppingCart
                  className="w-[18px] h-[18px] lg:w-5 lg:h-5 text-white"
                  strokeWidth={1.9}
                />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#94DF25] text-[#111418] text-[10px] font-bold flex items-center justify-center leading-none shadow-xs">
                    {cartItemCount}
                  </span>
                )}
              </div>
            </div>
          </button>
        )}
      </div>
    </div>
  );
};

export default CustomizerViewport;
