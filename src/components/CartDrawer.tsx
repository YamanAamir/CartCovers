import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, Trash2, X } from 'lucide-react';
import type { BrandOption } from './BrandSelector';
import type { CartEnclosureConfig } from '../data';
import type { TabType } from '../data/customizerConfig';
import checkoutImg1 from '../assets/checkoutImg1.png';
import checkoutImg2 from '../assets/checkoutImg2.png';
import cartEnclosureImg from '../assets/cart-enclosure.jpg';

export interface ConfigurationSummaryItem {
  id: string;
  label: string;
  value: string;
  image?: string;
  colorHex?: string;
  priceLabel?: string;
  onRemove?: () => void;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  brand: BrandOption;
  totalPrice: number;
  configurationItems: ConfigurationSummaryItem[];
  selectedEnclosure?: CartEnclosureConfig | null;
  enclosureImage?: string;
  enclosureTitle?: string;
  onRemoveEnclosure?: () => void;
  onProceedToCheckout?: () => void;
  onClearCart?: () => void;
  onSaveBuild?: () => void;
  onSelectTab?: (tabId: TabType) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  brand,
  totalPrice,
  configurationItems,
  selectedEnclosure,
  enclosureImage,
  enclosureTitle,
  onRemoveEnclosure,
  onProceedToCheckout,
  onClearCart,
  onSelectTab,
}) => {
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

  const handleTrashEnclosure = () => {
    if (onRemoveEnclosure) {
      onRemoveEnclosure();
    } else if (onClearCart) {
      onClearCart();
    }
  };
  const CHAMFER_CLIP_PATH =
    'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)';

  const displayEnclosureTitle = enclosureTitle || `${brand.name} Custom Enclosure`;
  const displayEnclosureImg = enclosureImage || cartEnclosureImg;

  return (
    <>
      {/* Dimmed Backdrop */}
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-[2px] z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-In Side Drawer */}
      <aside
        className={`fixed top-0 right-0 h-full w-full max-w-[400px] sm:max-w-[420px] bg-[#1a1c20] text-white z-50 shadow-[-10px_0_30px_rgba(0,0,0,0.6)] flex flex-col border-l border-[#2e313b] transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? 'translate-x-0' : 'translate-x-full'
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
          <h2 className="text-lg font-medium tracking-tight text-white m-0 font-['Kdam_Thmor_Pro']">
            Your Cart
          </h2>
        </div>

        {/* Scrollable Drawer Body */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-5 space-y-5">
          {/* Enclosure Product Card (Cart item card replacing cart with enclosure) */}
          {selectedEnclosure ? (
            <div className="flex items-start gap-3.5">
              {/* Enclosure Thumbnail */}
              <div className="w-[84px] h-[72px] sm:w-[92px] sm:h-[78px] shrink-0 flex items-center justify-center overflow-hidden">
                <img
                  src={displayEnclosureImg}
                  alt={displayEnclosureTitle}
                  className="w-full h-full object-cover mix-blend-lighten"
                />
              </div>

              {/* Enclosure Item Info */}
              <div className="flex-1 min-w-0 flex flex-col justify-between self-stretch">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] text-gray-400 uppercase tracking-widest block font-['Kdam_Thmor_Pro']">
                      {brand.name} Enclosure
                    </span>
                    <h3 className="text-sm font-medium text-white tracking-tight leading-tight truncate mt-0.5 font-['Kdam_Thmor_Pro']">
                      {displayEnclosureTitle}
                    </h3>
                    <p className="text-sm font-medium text-[#D1453E] mt-1.5 font-['Kdam_Thmor_Pro']">
                      ${totalPrice.toLocaleString()}
                    </p>
                  </div>
                  {onRemoveEnclosure && (
                    <button
                      type="button"
                      onClick={handleTrashEnclosure}
                      className="text-gray-400 hover:text-[#D1453E] transition-colors p-1 cursor-pointer shrink-0"
                      title="Remove Enclosure"
                      aria-label="Remove Enclosure"
                    >
                      <Trash2 className="w-4 h-4 stroke-[1.8]" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-row items-center justify-between">
              <h3 className="text-sm font-medium text-white tracking-tight font-['Kdam_Thmor_Pro']">
                No Enclosure Selected
              </h3>
              {onSelectTab && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectTab('enclosure');
                  }}
                  
                  className="bg-[#D1453E] hover:bg-[#b8312a] text-white text-xs font-medium py-1.5 px-3.5 transition-all duration-150 active:scale-95 cursor-pointer font-['Kdam_Thmor_Pro']"
                >
                  Select Enclosure
                </button>
              )}
            </div>
          )}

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
              <span className="text-xs sm:text-sm font-medium text-gray-100 tracking-wide font-['Kdam_Thmor_Pro']">
                Configuration Summary
              </span>
            </div>

            {/* Configuration Items Table with Thumbnail / Swatch for Every Item */}
            <div className="divide-y divide-[#2a2d36] text-xs">
              {configurationItems.length === 0 ? (
                <div className="py-4 text-center text-gray-400 text-xs font-normal font-['Kdam_Thmor_Pro']">
                  No active options selected.
                </div>
              ) : (
                configurationItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-2.5 gap-3 group"
                  >
                    {/* Item Image / Swatch Thumbnail */}
                    <div className="w-8 h-8 rounded-[2px] bg-[#14161a] border border-[#3b3e48] shrink-0 flex items-center justify-center overflow-hidden">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.label}
                          className="w-full h-full object-cover"
                        />
                      ) : item.colorHex ? (
                        <div
                          className="w-full h-full"
                          style={{ backgroundColor: item.colorHex }}
                        />
                      ) : (
                        <div className="w-full h-full bg-[#2a2d36]" />
                      )}
                    </div>

                    {/* Label & Value */}
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                      <span className="text-gray-400 text-[11px] font-normal leading-none truncate font-['Kdam_Thmor_Pro']">
                        {item.label}
                      </span>
                      <span className="text-gray-200 text-xs font-medium leading-tight truncate mt-1">
                        {item.value}
                      </span>
                    </div>

                    {/* Optional Price Label */}
                    {item.priceLabel && (
                      <span className="text-[#D1453E] text-[11px] font-normal shrink-0 font-['Kdam_Thmor_Pro']">
                        {item.priceLabel}
                      </span>
                    )}

                    {/* Delete / Reset Button */}
                    {item.onRemove && (
                      <button
                        type="button"
                        onClick={item.onRemove}
                        title={`Remove ${item.label}`}
                        aria-label={`Remove or reset ${item.label}`}
                        className="text-gray-400 hover:text-[#D1453E] hover:bg-white/5 transition-colors p-1 cursor-pointer shrink-0 rounded-[2px]"
                      >
                        <X className="w-3.5 h-3.5 stroke-[2]" />
                      </button>
                    )}
                  </div>
                )))}
            </div>
          </div>
        </div>

        {/* Footer: Subtotal, Shipping Note & Proceed Button */}
        <div className="shrink-0 px-5 pt-4 pb-5 border-t border-[#2e313b] bg-[#1a1c20] space-y-3">
          {/* Subtotal */}
          <div className="flex items-center justify-between">
            <span className="text-base sm:text-lg font-medium text-white tracking-tight font-['Kdam_Thmor_Pro']">
              Subtotal
            </span>
            <span className="text-base sm:text-lg font-medium text-white tracking-tight font-['Kdam_Thmor_Pro']">
              ${totalPrice.toLocaleString()}
            </span>
          </div>

          {/* Delivery / Shipping Line */}
          <div className="flex items-center gap-2.5 text-gray-400 text-xs py-1">
            <img
              src={checkoutImg1}
              alt="Shipping"
              className="w-5 h-4 object-contain shrink-0"
            />
            <span className="text-[11.5px] leading-tight font-normal">
              Shipping &amp; tax calculated at checkout
            </span>
          </div>

          {/* Proceed to Checkout Button */}
          <button
            type="button"
            onClick={onProceedToCheckout}
            id="btn-proceed-to-checkout"
            style={{ clipPath: CHAMFER_CLIP_PATH }}
            className="w-full bg-[#D1453E] hover:bg-[#b8312a] text-white py-3 sm:py-3.5 px-4 font-medium text-sm tracking-wide flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.99] cursor-pointer shadow-lg group font-['Kdam_Thmor_Pro']"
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
