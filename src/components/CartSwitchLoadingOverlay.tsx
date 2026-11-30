import React, { useEffect, useState } from 'react';
import cartCoversIcon from '../assets/Icon.webp';

export interface CartSwitchLoadingOverlayProps {
  isLoading: boolean;
  cartName: string;
}

const getStatusMessages = (cartName: string): string[] => [
  `Loading ${cartName} 3D model`,
  'Preparing custom studio bay',
  'Calibrating body paint & finish',
  'Preparing enclosures & accessories',
  'Setting up studio lighting',
  'Finalizing your customizer',
];

export const CartSwitchLoadingOverlay: React.FC<CartSwitchLoadingOverlayProps> = ({
  isLoading,
  cartName,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [prevSessionKey, setPrevSessionKey] = useState(`${isLoading}:${cartName}`);
  const displayCartName = cartName.trim() || 'Golf Cart';
  const messages = getStatusMessages(displayCartName);

  const sessionKey = `${isLoading}:${cartName}`;
  if (sessionKey !== prevSessionKey) {
    setPrevSessionKey(sessionKey);
    if (isLoading) {
      setStepIndex(0);
    }
  }

  // Cycle status text & segmented progress dashes while loading
  useEffect(() => {
    if (!isLoading) return;
    const interval = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % messages.length);
    }, 2200);
    return () => clearInterval(interval);
  }, [isLoading, messages.length]);

  const activeStep = isLoading ? stepIndex % messages.length : 0;

  return (
    <div
      id="viewport-cart-switching-overlay"
      className={`absolute inset-0 z-30 flex flex-col items-center justify-center px-5 select-none transition-opacity duration-500 ease-out ${
        isLoading ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 46%, #243528 0%, #17231a 52%, #0e1610 100%)',
      }}
      role="status"
      aria-live="polite"
      aria-hidden={!isLoading}
      aria-label={`Loading ${displayCartName}`}
    >
      {/* Concentric Circular Loader + Centered CartCovers Icon */}
      <div className="relative w-[184px] h-[184px] sm:w-[222px] sm:h-[222px] flex items-center justify-center">
        {/* 1. Outer Slowly Rotating Dashed Ring */}
        <svg
          viewBox="0 0 220 220"
          className="absolute inset-0 w-full h-full animate-[spin_28s_linear_infinite]"
          aria-hidden="true"
        >
          <circle
            cx="110"
            cy="110"
            r="102"
            fill="none"
            stroke="rgba(148, 223, 37, 0.28)"
            strokeWidth="1.25"
            strokeDasharray="4 6"
          />
        </svg>

        {/* 2. Middle Subtle Hairline Track */}
        <svg
          viewBox="0 0 220 220"
          className="absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          <circle
            cx="110"
            cy="110"
            r="88"
            fill="none"
            stroke="rgba(255, 255, 255, 0.14)"
            strokeWidth="1"
          />
          <circle
            cx="110"
            cy="110"
            r="78"
            fill="none"
            stroke="rgba(148, 223, 37, 0.14)"
            strokeWidth="2.5"
          />
        </svg>

        {/* 3. Sweeping CartCovers Green Arc Ring */}
        <svg
          viewBox="0 0 220 220"
          className="absolute inset-0 w-full h-full animate-[spin_2.2s_linear_infinite]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="cartCoversArcGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#94DF25" stopOpacity="1" />
              <stop offset="65%" stopColor="#70AC1F" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#70AC1F" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <circle
            cx="110"
            cy="110"
            r="78"
            fill="none"
            stroke="url(#cartCoversArcGradient)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray="310 190"
          />
        </svg>

        {/* 4. Center CartCovers Icon */}
        <div className="relative z-10 flex items-center justify-center w-[92px] h-[92px] sm:w-[110px] sm:h-[110px]">
          <img
            src={cartCoversIcon}
            alt="CartCovers"
            className="w-full h-full rounded-full object-contain shadow-[0_8px_28px_rgba(0,0,0,0.38)]"
            draggable={false}
          />
        </div>
      </div>

      {/* Status Text */}
      <p className="relative z-10 mt-6 sm:mt-7 text-sm sm:text-[17px] font-medium text-white/95 font-['Poppins',sans-serif] tracking-wide text-center px-4">
        {messages[activeStep]}
      </p>

      {/* 6 Segmented Progress Dashes */}
      <div
        className="relative z-10 mt-3.5 sm:mt-4 flex items-center justify-center gap-2"
        aria-hidden="true"
      >
        {messages.map((_, idx) => {
          const isActive = idx === activeStep;
          return (
            <span
              key={idx}
              className={`h-[2.5px] rounded-full transition-all duration-300 ${
                isActive ? 'w-7 bg-[#94DF25]' : 'w-4 bg-white/20'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};

export default CartSwitchLoadingOverlay;
