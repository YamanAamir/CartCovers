import React from 'react';
import { Mail, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import mainLogo from '../assets/mainLogo.webp';

interface HeaderProps {
  variant?: 'default' | 'landing';
  onSaveBuild?: () => void;
  onContactUs?: () => void;
  cartTotalPrice?: number;
  cartItemCount?: number;
  isCartDrawerOpen?: boolean;
  onToggleCartDrawer?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onContactUs,
  cartTotalPrice,
  cartItemCount = 0,
  isCartDrawerOpen = false,
  onToggleCartDrawer,
}) => {
  const showCartWidget = Boolean(onToggleCartDrawer && typeof cartTotalPrice === 'number');

  return (
    <header
      className="w-full h-[54px] md:h-[60px] shrink-0 relative z-50 flex items-center border-b border-[#777777]/40"
      style={{
        background: 'linear-gradient(90deg, #3C483A 0%, #334639 52%, #29423B 100%)',
      }}
    >
      <div className="w-full px-3 sm:px-5 md:px-6 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 md:gap-6 lg:gap-8 min-w-0">
          <Link to="/" className="flex items-center shrink-0" title="CartCovers Home" id="brand-logo">
            <img
              src={mainLogo}
              alt="CartCovers.com"
              className="h-6 sm:h-7 md:h-[34px] w-auto object-contain block transition-transform duration-200 hover:scale-[1.02]"
            />
          </Link>
        </div>

        <nav className="flex items-center gap-3 sm:gap-5 shrink-0">
          {onContactUs && (
            <button
              type="button"
              className="group inline-flex items-center gap-1.5 sm:gap-2 bg-transparent border-none text-white/95 hover:text-[#B0E31E] font-medium text-xs md:text-sm cursor-pointer transition-colors duration-200 select-none"
              id="btn-contact-us"
              onClick={onContactUs}
              title="Contact customer support"
            >
              <Mail
                className="w-4 h-4 text-white/95 group-hover:text-[#B0E31E] shrink-0 transition-colors duration-200"
                strokeWidth={2}
              />
              <span className="hidden sm:inline whitespace-nowrap">Contact Us</span>
            </button>
          )}

          {showCartWidget && (
            <>
              <span className="md:hidden w-px h-7 bg-white/20 shrink-0" aria-hidden="true" />
              <button
                type="button"
                id="btn-view-cart-mobile"
                onClick={onToggleCartDrawer}
                title={isCartDrawerOpen ? 'Close cart' : 'View your cart'}
                className="md:hidden group inline-flex items-center gap-2.5 sm:gap-3 bg-transparent border-none cursor-pointer select-none py-1 transition-colors"
              >
                <div className="relative flex items-center justify-center">
                  <ShoppingCart
                    className="w-5 h-5 sm:w-[22px] sm:h-[22px] text-white group-hover:text-[#B0E31E] transition-colors"
                    strokeWidth={1.9}
                  />
                  {cartItemCount > 0 && (
                    <span className="absolute -top-2 -right-2 min-w-[17px] h-[17px] px-1 rounded-full bg-[#94DF25] text-[#111418] text-[10px] font-bold flex items-center justify-center leading-none shadow-xs">
                      {cartItemCount}
                    </span>
                  )}
                </div>

                <div
                  id="cart-calculated-price"
                  className="text-white flex flex-col items-end justify-center text-xs sm:text-[15px] font-bold leading-tight font-['Poppins',sans-serif]"
                >
                  $
                  {cartTotalPrice!.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                  <span className="text-[8.5px] sm:text-[9.5px] mt-0.5 underline uppercase font-['Poppins',sans-serif] text-white/90 group-hover:text-[#B0E31E] tracking-wide whitespace-nowrap leading-none transition-colors">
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
