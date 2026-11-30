import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Box } from 'lucide-react';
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
  selectedColor: CartColorConfig;
  selectedEnclosure: CartEnclosureConfig | null;
  isStudioLightingOn: boolean;
  isDetailDrawerOpen?: boolean;
  isSwitchingCart?: boolean;
  switchingToTitle?: string;
  onBackToCategories?: () => void;
  onBackToBrands?: () => void;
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
  isDetailDrawerOpen = false,
  isSwitchingCart = false,
  switchingToTitle,
  onBackToCategories,
  onBackToBrands,
}) => {
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);
  const streamPixelAppId = useMemo(() => extractStreamPixelAppId(iframeUrl), [iframeUrl]);
  const shouldUseSdk = Boolean(streamPixelAppId) && fallbackUrl !== iframeUrl;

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

      {/* Viewport-Only Loading Overlay while switching cart models in StreamPixel */}
      <CartSwitchLoadingOverlay
        isLoading={isSwitchingCart}
        cartName={switchingToTitle || brandName}
      />

      {/* Top Overlay: Mobile Back Button + Floating Environment Toggle (Desktop Top-Left / Mobile Top-Right when categories shown) */}
      <div className="absolute top-3 sm:top-4 left-3 sm:left-5 right-3 sm:right-5 z-20 flex items-center justify-between md:justify-start pointer-events-none">
        {(onBackToCategories || onBackToBrands) && (
          <button
            type="button"
            id="btn-mobile-back"
            onClick={isDetailDrawerOpen ? onBackToCategories : onBackToBrands}
            className="flex md:hidden pointer-events-auto group items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[#e2e5ea] bg-white/95 hover:bg-[#eef8e1] hover:border-[#7BB628]/60 text-[#111418] text-xs font-semibold shadow-[0_4px_14px_rgba(0,0,0,0.18)] backdrop-blur-xs transition-all cursor-pointer"
          >
            <ArrowLeft
              className="w-3.5 h-3.5 text-[#111418] group-hover:text-[#5e9418] transition-transform duration-150 group-hover:-translate-x-0.5"
              strokeWidth={2.3}
            />
            <span>{isDetailDrawerOpen ? 'Back to Categories' : 'Back to Brands'}</span>
          </button>
        )}

        {onEnvToggle && (
          <div
            id="tour-env-toggle"
            className={`relative ${
              isDetailDrawerOpen ? 'hidden md:flex' : 'flex'
            } pointer-events-auto items-center gap-1 bg-[#3c4d3f]/90 backdrop-blur-md border border-white/15 rounded-[6px] p-1 shadow-[0_6px_20px_rgba(0,0,0,0.2)] select-none`}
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
              className={`relative z-10 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-[4px] text-[10px] sm:text-xs font-medium uppercase tracking-wider cursor-pointer transition-colors duration-250 whitespace-nowrap ${
                selectedOption === 'studio'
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
              className={`relative z-10 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-[4px] text-[10px] sm:text-xs font-medium uppercase tracking-wider cursor-pointer transition-colors duration-250 whitespace-nowrap ${
                selectedOption === 'environment'
                  ? 'text-[#111418]'
                  : 'text-white/90 hover:text-white'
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
