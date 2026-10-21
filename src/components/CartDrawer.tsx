import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Trash2, X, Minus, Plus } from 'lucide-react';
import type { BrandOption } from './BrandSelector';
import cart01 from '../assets/cart01.png';
import checkoutImg1 from '../assets/checkoutImg1.png';
import checkoutImg2 from '../assets/checkoutImg2.png';

export interface ConfigurationSummaryItem {
  id: string;
  label: string;
  value: string;
  onRemove?: () => void;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  brand: BrandOption;
  totalPrice: number;
  configurationItems: ConfigurationSummaryItem[];
  cartImage?: string;
  cartTitle?: string;
  onProceedToCheckout?: () => void;
  onClearCart?: () => void;
  onSaveBuild?: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  brand,
  totalPrice,
  configurationItems,
  cartImage,
  cartTitle = 'Golf Cart - 3 Sided',
  onProceedToCheckout,
  onClearCart,
}) => {
  const [quantity, setQuantity] = useState<number>(1);

  // Close drawer on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Prevent background scrolling when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleDecrease = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const handleIncrease = () => {
    setQuantity((prev) => prev + 1);
  };

  const handleTrash = () => {
    if (onClearCart) {
      onClearCart();
    }
    setQuantity(1);
    onClose();
  };

  const subtotal = totalPrice * quantity;

  return (
    <>
      {/* Dimmed Backdrop */}
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-[2px] z-50 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-In Side Drawer */}
      <aside
        className={`fixed top-0 right-0 h-full w-full max-w-[400px] sm:max-w-[420px] bg-[#1a1c20] text-white z-50 shadow-[-10px_0_30px_rgba(0,0,0,0.6)] flex flex-col border-l border-[#2e313b] transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Your Cart"
      >
        {/* Header: Back arrow in Red + "Your Cart" */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#2e313b] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="p-1 -ml-1 text-[#D1453E] hover:text-[#e8534b] transition-transform duration-150 hover:-translate-x-0.5 cursor-pointer"
            aria-label="Back / Close Cart"
            id="btn-close-cart-drawer"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
          </button>
          <h2 className="text-lg font-bold tracking-tight text-white m-0">
            Your Cart
          </h2>
        </div>

        {/* Scrollable Drawer Body */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-5 space-y-5">
          {/* Cart Item Card */}
          <div className="flex items-start gap-4">
            {/* Cart Thumbnail */}
            <div className="w-[84px] h-[70px] sm:w-[94px] sm:h-[76px] bg-white rounded-none p-1 shrink-0 flex items-center justify-center overflow-hidden shadow-sm">
              <img
                src={cartImage || brand.cartImage || cart01}
                alt={cartTitle}
                className="w-full h-full object-contain"
              />
            </div>

            {/* Cart Item Info */}
            <div className="flex-1 min-w-0 flex flex-col justify-between self-stretch">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-[15px] font-semibold text-white tracking-tight leading-tight truncate">
                    {cartTitle}
                  </h3>
                  <p className="text-sm sm:text-[15px] font-bold text-white mt-1">
                    ${subtotal.toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleTrash}
                  className="text-gray-400 hover:text-white transition-colors p-1 cursor-pointer"
                  title="Remove item"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4 stroke-[1.8]" />
                </button>
              </div>

              {/* Quantity Selector: [-] [ 1 ] [+] */}
              <div className="mt-2 inline-flex items-center border border-[#3b3e48] bg-[#14161a] rounded-none w-fit">
                <button
                  type="button"
                  onClick={handleDecrease}
                  aria-label="Decrease quantity"
                  className="w-6 h-6 flex items-center justify-center text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer text-xs"
                >
                  <Minus className="w-3 h-3 stroke-[2.5]" />
                </button>
                <span className="w-7 text-center text-xs font-semibold text-white border-x border-[#3b3e48] py-0.5 select-none">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={handleIncrease}
                  aria-label="Increase quantity"
                  className="w-6 h-6 flex items-center justify-center text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer text-xs"
                >
                  <Plus className="w-3 h-3 stroke-[2.5]" />
                </button>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-[#2e313b] w-full" />

          {/* Configuration Summary Section */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <img
                src={checkoutImg2}
                alt="Configuration Summary"
                className="w-5 h-5 object-contain shrink-0"
              />
              <span className="text-xs sm:text-sm font-semibold text-gray-100 tracking-wide">
                Configuration Summary
              </span>
            </div>

            {/* Configuration Items Table */}
            <div className="divide-y divide-[#2a2d36] text-xs">
              {configurationItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between py-2.5 gap-2 group"
                >
                  <span className="text-gray-400 font-medium w-24 shrink-0">
                    {item.label}
                  </span>
                  <span className="text-gray-200 font-medium flex-1 truncate">
                    {item.value}
                  </span>
                  {item.onRemove && (
                    <button
                      type="button"
                      onClick={item.onRemove}
                      title={`Reset ${item.label}`}
                      aria-label={`Remove or reset ${item.label}`}
                      className="text-gray-400 hover:text-white transition-colors p-0.5 cursor-pointer ml-1"
                    >
                      <X className="w-3.5 h-3.5 stroke-[2]" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer: Subtotal, Shipping Note & Proceed Button */}
        <div className="shrink-0 px-5 pt-4 pb-5 border-t border-[#2e313b] bg-[#1a1c20] space-y-3">
          {/* Subtotal */}
          <div className="flex items-center justify-between">
            <span className="text-base sm:text-lg font-bold text-white tracking-tight">
              Subtotal
            </span>
            <span className="text-base sm:text-lg font-bold text-white tracking-tight">
              ${subtotal.toLocaleString()}
            </span>
          </div>

          {/* Delivery / Shipping Line */}
          <div className="flex items-center gap-2.5 text-gray-400 text-xs py-1">
            <img
              src={checkoutImg1}
              alt="Shipping"
              className="w-5 h-4 object-contain shrink-0"
            />
            <span className="text-[11.5px] leading-tight">
              Shipping &amp; tax calculated at checkout
            </span>
          </div>

          {/* Proceed to Checkout Button */}
          <button
            type="button"
            onClick={onProceedToCheckout}
            id="btn-proceed-to-checkout"
            className="w-full bg-[#D1453E] hover:bg-[#b8312a] text-white py-3 sm:py-3.5 px-4 font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.99] cursor-pointer shadow-lg group"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>
      </aside>
    </>
  );
};

export default CartDrawer;
