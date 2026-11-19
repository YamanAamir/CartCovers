import React from 'react';
import { Box, Mail, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import mainLogo from '../assets/mainLogo.webp';

interface HeaderProps {
  onSaveBuild?: () => void;
  onContactUs?: () => void;
  envOption?: 'studio' | 'environment';
  onEnvToggle?: (isEnvironment: boolean) => void;
  cartTotalPrice?: number;
  cartItemCount?: number;
  isCartDrawerOpen?: boolean;
  onToggleCartDrawer?: () => void;
}

const GolfCourseFlagIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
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
    <path d="M9 3v14" />
    <path d="M9 3.5l8 3-8 3" fill="currentColor" fillOpacity="0.18" />
    <ellipse cx="9" cy="18.5" rx="5.5" ry="2" />
  </svg>
);

export const Header: React.FC<HeaderProps> = ({
  onContactUs,
  envOption,
  onEnvToggle,
  cartTotalPrice,
  cartItemCount = 0,
  isCartDrawerOpen = false,
  onToggleCartDrawer,
}) => {
  const showEnvToggle = Boolean(onEnvToggle && envOption);
  const showCartWidget = Boolean(onToggleCartDrawer && typeof cartTotalPrice === 'number');

  return (
    <header className="w-full h-[54px] md:h-[60px] shrink-0 bg-[#ffffff] border-b border-[#e2e5ea] relative z-50 flex items-center">
      <div className="w-full px-3 sm:px-5 md:px-6 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 md:gap-6 lg:gap-8 min-w-0">
          <Link to="/" className="flex items-center shrink-0" title="CartCovers Home">
            <img
              src={mainLogo}
              alt="CartCovers.com"
              className="h-6 sm:h-7 md:h-[34px] w-auto object-contain block transition-transform duration-200 hover:scale-[1.02]"
              id="brand-logo"
            />
          </Link>

          {showEnvToggle && (
            <div
              id="tour-env-toggle"
              className="hidden md:flex items-center gap-1.5 select-none"
              role="group"
              aria-label="Toggle Environment"
            >
              <button
                type="button"
                onClick={() => onEnvToggle?.(false)}
                aria-pressed={envOption === 'studio'}
                className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-[4px] text-xs tracking-wider uppercase cursor-pointer transition-all duration-200 whitespace-nowrap ${
                  envOption === 'studio'
                    ? 'bg-[#70AC1F] hover:bg-[#5e9418] text-white shadow-xs'
                    : 'bg-transparent text-[#111418] hover:bg-[#f3f4f6]'
                }`}
              >
                <Box className="w-4 h-4 shrink-0" strokeWidth={2} />
                <span>Studio</span>
              </button>

              <button
                type="button"
                onClick={() => onEnvToggle?.(true)}
                aria-pressed={envOption === 'environment'}
                className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-[4px] text-xs tracking-wider uppercase cursor-pointer transition-all duration-200 whitespace-nowrap ${
                  envOption === 'environment'
                    ? 'bg-[#70AC1F] hover:bg-[#5e9418] text-white shadow-xs'
                    : 'bg-transparent text-[#111418] hover:bg-[#f3f4f6]'
                }`}
              >
                <GolfCourseFlagIcon className="w-4 h-4 shrink-0" />
                <span>Golf Course</span>
              </button>
            </div>
          )}
        </div>

        <nav className="flex items-center gap-3 sm:gap-5 shrink-0">
          {onContactUs && (
            <button
              type="button"
              className="group inline-flex items-center gap-1.5 sm:gap-2 bg-transparent border-none text-[#111418] hover:text-[#70AC1F] font-medium text-xs md:text-sm cursor-pointer transition-colors duration-200 select-none"
              id="btn-contact-us"
              onClick={onContactUs}
              title="Contact customer support"
            >
              <Mail
                className="w-4 h-4 text-[#111418] group-hover:text-[#70AC1F] shrink-0 transition-colors duration-200"
                strokeWidth={2}
              />
              <span className="hidden sm:inline whitespace-nowrap">Contact Us</span>
            </button>
          )}

          {showCartWidget && (
            <>
              <span className="w-px h-7 bg-[#e2e5ea] shrink-0" aria-hidden="true" />
              <button
                type="button"
                id="btn-view-cart"
                onClick={onToggleCartDrawer}
                title={isCartDrawerOpen ? 'Close cart' : 'View your cart'}
                className="group inline-flex items-center gap-2.5 sm:gap-3 bg-transparent border-none cursor-pointer select-none py-1 transition-colors"
              >
                <div className="relative flex items-center justify-center">
                  <ShoppingCart
                    className="w-5 h-5 sm:w-[22px] sm:h-[22px] text-[#111418] group-hover:text-[#70AC1F] transition-colors"
                    strokeWidth={1.9}
                  />
                  {cartItemCount > 0 && (
                    <span className="absolute -top-2 -right-2 min-w-[17px] h-[17px] px-1 rounded-full bg-[#70AC1F] text-white text-[10px] font-bold flex items-center justify-center leading-none shadow-xs">
                      {cartItemCount}
                    </span>
                  )}
                </div>

                <div
                  id="cart-calculated-price"
                  className="text-[#111418] flex flex-col items-end justify-center text-xs sm:text-[15px] font-bold leading-tight font-['Poppins',sans-serif]"
                >
                  $
                  {cartTotalPrice!.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                  <span className="text-[8.5px] sm:text-[9.5px] mt-0.5 underline uppercase font-['Poppins',sans-serif] text-[#111418] group-hover:text-[#70AC1F] tracking-wide whitespace-nowrap leading-none transition-colors">
                    view your cart
                  </span>
                </div>
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
