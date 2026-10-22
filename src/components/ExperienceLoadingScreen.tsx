import React, { useState } from 'react';
import Header from './Header';
import LoadingProgressSvg from './LoadingProgressSvg';

export interface ExperienceLoadingScreenProps {
  /** Callback fired when the 16-17s loading completes and finishes fading out */
  onComplete?: () => void;
  /** Duration in seconds (default: 16.5) */
  duration?: number;
  /** Whether this is an overlay on top of another page (default: true) */
  isOverlay?: boolean;
  /** Allow clicking a subtle skip button */
  allowSkip?: boolean;
}

export const ExperienceLoadingScreen: React.FC<ExperienceLoadingScreenProps> = ({
  onComplete,
  duration = 16.5,
  isOverlay = true,
  allowSkip = false,
}) => {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isUnmounted, setIsUnmounted] = useState(false);

  const handleAnimationComplete = () => {
    // Brief pause at 100% so user sees completion, then smooth fade-out
    setTimeout(() => {
      setIsFadingOut(true);
      setTimeout(() => {
        setIsUnmounted(true);
        if (onComplete) onComplete();
      }, 600);
    }, 400);
  };

  const handleSkip = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      setIsUnmounted(true);
      if (onComplete) onComplete();
    }, 400);
  };

  if (isUnmounted) return null;

  return (
    <div
      className={`${
        isOverlay ? 'fixed inset-0 z-[99999]' : 'relative min-h-screen w-full'
      } bg-white flex flex-col justify-between overflow-hidden select-none transition-opacity duration-600 ease-out ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* 1. Top Header with logo and actions */}
      <div className="w-full shrink-0 relative">
        <Header />
        {allowSkip && (
          <button
            type="button"
            onClick={handleSkip}
            className="absolute top-2.5 right-4 z-[60] text-xs font-semibold text-white/90 hover:text-white uppercase tracking-wider px-3 py-1 bg-[#D1453E] hover:bg-[#b83b34] rounded cursor-pointer transition-all shadow-sm"
          >
            Skip
          </button>
        )}
      </div>

      {/* 2. Compact Central Content Area (Reduced spacing above and below the SVG) */}
      <div className="w-full flex-1 flex flex-col items-center justify-center px-4 sm:px-8 md:px-14 max-w-6xl mx-auto py-2 sm:py-3">
        {/* PREPARING YOUR EXPERIENCE */}
        <p className="text-xs sm:text-sm md:text-[14px] font-bold tracking-[0.28em] text-[#D1453E] uppercase text-center font-sans mb-1.5 sm:mb-2 md:mb-3">
          PREPARING YOUR EXPERIENCE
        </p>

        {/* Loading Progress SVG track */}
        <div className="w-full max-w-5xl mx-auto my-20">
          <LoadingProgressSvg
            duration={duration}
            mode="docked"
            autoPlay={true}
            loop={false}
            onComplete={handleAnimationComplete}
            className="w-full"
          />
        </div>

        {/* Bottom Headline & Subtitle */}
        <div className="mt-1.5 sm:mt-2 md:mt-3 text-center px-4">
          <h2 className="text-xl sm:text-2xl md:text-[28px] lg:text-[30px] font-bold text-[#111418] tracking-tight leading-snug">
            Personalize your cart to suit your preferences.
          </h2>
          <p className="text-xs sm:text-sm md:text-[15px] text-[#6c727f] mt-1 sm:mt-1.5 font-normal tracking-wide">
            A few moments until your perfect ride.
          </p>
        </div>
      </div>

      {/* 3. Solid Black Footer Bar */}
      <div className="w-full h-3 sm:h-4 bg-[#080808] shrink-0" />
    </div>
  );
};

export default ExperienceLoadingScreen;
