import React, { useState } from 'react';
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
      className={`${isOverlay ? 'fixed inset-0 z-[99999]' : 'relative min-h-screen w-full'
        } bg-white flex flex-col justify-between overflow-hidden select-none transition-opacity duration-600 ease-out ${isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
    >
      <div className="w-full pt-16 sm:pt-20 md:pt-24 flex items-center justify-center px-4">
        <p className="text-xs sm:text-sm md:text-[15px] font-bold tracking-[0.28em] text-[#D1453E] uppercase text-center font-sans">
          PREPARING YOUR EXPERIENCE
        </p>
      </div>

      <div className="w-full flex-1 flex items-center justify-center px-4 sm:px-8 md:px-16 max-w-6xl mx-auto my-auto">
        <LoadingProgressSvg
          duration={duration}
          mode="docked"
          autoPlay={true}
          loop={false}
          onComplete={handleAnimationComplete}
          className="w-full"
        />
      </div>

      <div className="w-full pb-14 sm:pb-18 md:pb-20 flex flex-col items-center justify-center text-center px-6">
        <h2 className="text-xl sm:text-2xl md:text-[32px] font-bold text-[#111418] tracking-tight leading-snug">
          Personalize your cart to suit your preferences.
        </h2>
        <p className="text-xs sm:text-sm md:text-base text-[#6c727f] mt-2.5 font-normal tracking-wide">
          A few moments until your perfect ride.
        </p>
      </div>

      {/* Solid Black Footer Bar spanning bottom edge */}
      <div className="w-full h-3 sm:h-4 bg-[#080808] shrink-0" />
    </div>
  );
};

export default ExperienceLoadingScreen;
