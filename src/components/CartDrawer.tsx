import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ShoppingBag, Trash2, X } from 'lucide-react';
import type { BrandOption } from './BrandSelector';
import type { CartEnclosureConfig } from '../data';
import type { TabType } from '../data/customizerConfig';
import checkoutImg1 from '../assets/checkoutImg1.webp';
import checkoutImg2 from '../assets/checkoutImg2.webp';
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

const formatUsd = (amount: number): string =>
  `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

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

  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartYRef = useRef<number | null>(null);
  const dragLastYRef = useRef<number>(0);
  const dragLastTimeRef = useRef<number>(0);
  const dragVelocityRef = useRef<number>(0);
  const dragOffsetRef = useRef<number>(0);
  const isMouseDownRef = useRef<boolean>(false);
  const bodyScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setDragOffsetY(0);
      dragOffsetRef.current = 0;
      setIsDragging(false);
      dragStartYRef.current = null;
      isMouseDownRef.current = false;
    }
  }, [isOpen]);

  const startDrag = (clientY: number) => {
    if (window.innerWidth >= 640) return;
    dragStartYRef.current = clientY;
    dragLastYRef.current = clientY;
    dragLastTimeRef.current = performance.now();
    dragVelocityRef.current = 0;
    dragOffsetRef.current = 0;
  };

  const moveDrag = (clientY: number, cancelableEvent?: { preventDefault: () => void }) => {
    if (dragStartYRef.current === null || window.innerWidth >= 640) return;
    const deltaY = clientY - dragStartYRef.current;
    const now = performance.now();
    const dt = Math.max(4, now - dragLastTimeRef.current);
    const instVel = (clientY - dragLastYRef.current) / dt;
    dragVelocityRef.current = dragVelocityRef.current * 0.5 + instVel * 0.5;
    dragLastYRef.current = clientY;
    dragLastTimeRef.current = now;

    if (deltaY > 4) {
      cancelableEvent?.preventDefault();
      setIsDragging(true);
      dragOffsetRef.current = deltaY;
      setDragOffsetY(deltaY);
    } else if (deltaY <= 0) {
      dragOffsetRef.current = 0;
      setDragOffsetY(0);
    }
  };

  const endDrag = () => {
    if (dragStartYRef.current === null) return;
    const finalOffset = dragOffsetRef.current;
    const finalVel = dragVelocityRef.current;
    dragStartYRef.current = null;
    isMouseDownRef.current = false;
    setIsDragging(false);

    if (finalOffset > 70 || (finalOffset > 25 && finalVel > 0.45)) {
      setDragOffsetY(0);
      dragOffsetRef.current = 0;
      onClose();
    } else {
      setDragOffsetY(0);
      dragOffsetRef.current = 0;
    }
  };

  useEffect(() => {
    const onWindowMouseMove = (e: MouseEvent) => {
      if (!isMouseDownRef.current) return;
      moveDrag(e.clientY, e);
    };
    const onWindowMouseUp = () => {
      if (!isMouseDownRef.current) return;
      endDrag();
    };
    window.addEventListener('mousemove', onWindowMouseMove);
    window.addEventListener('mouseup', onWindowMouseUp);
    return () => {
      window.removeEventListener('mousemove', onWindowMouseMove);
      window.removeEventListener('mouseup', onWindowMouseUp);
    };
  }, [onClose]);

  const handleTrashEnclosure = () => {
    if (onRemoveEnclosure) {
      onRemoveEnclosure();
    } else if (onClearCart) {
      onClearCart();
    }
  };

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

      {/* Slide-In Side Drawer (Bottom 68vh Sheet on Mobile, Full-Height Side Drawer on Desktop) */}
      <aside
        className={`fixed bottom-0 left-0 right-0 h-[68vh] max-h-[70vh] w-full rounded-t-2xl border-t border-[#e5e7eb] sm:rounded-none sm:border-t-0 sm:border-l sm:top-0 sm:bottom-auto sm:left-auto sm:right-0 sm:h-full sm:max-h-none sm:max-w-[420px] bg-white text-[#111418] z-50 shadow-[0_-10px_30px_rgba(0,0,0,0.16)] sm:shadow-[-10px_0_30px_rgba(0,0,0,0.15)] flex flex-col transform ${isDragging
            ? 'transition-none'
            : 'transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]'
          } ${isOpen
            ? 'translate-y-0 sm:translate-x-0'
            : 'translate-y-full sm:translate-y-0 sm:translate-x-full'
          }`}
        style={
          isOpen && dragOffsetY > 0
            ? { transform: `translateY(${dragOffsetY}px)` }
            : undefined
        }
        role="dialog"
        aria-modal="true"
        aria-label="Your Cart"
      >
        {/* Mobile Top Drag Handle + Header Drag Zone */}
        <div
          onTouchStart={(e) => startDrag(e.touches[0].clientY)}
          onTouchMove={(e) => moveDrag(e.touches[0].clientY)}
          onTouchEnd={endDrag}
          onMouseDown={(e) => {
            if (e.button !== 0) return;
            isMouseDownRef.current = true;
            startDrag(e.clientY);
          }}
          className="shrink-0 select-none touch-none sm:touch-auto cursor-grab active:cursor-grabbing sm:cursor-default"
        >
          {/* Mobile Top Grab Handle */}
          <div className="w-10 h-1 bg-[#d1d5db] rounded-full mx-auto mt-2.5 mb-0.5 sm:hidden shrink-0" />

          {/* Header: Back arrow in Green + "Your Cart" */}
          <div className="flex items-center gap-3 px-5 py-3 sm:py-4 border-b border-[#e5e7eb] shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="p-1 -ml-1 text-[#70AC1F] hover:text-[#5e9418] transition-transform duration-150 hover:-translate-x-0.5 cursor-pointer"
              aria-label="Back / Close Cart"
              id="btn-close-cart-drawer"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
            </button>
            <h2 className="text-lg font-medium tracking-tight text-[#111418] m-0 font-['Poppins',sans-serif]">
              Your Cart
            </h2>
          </div>
        </div>

        {/* Scrollable Drawer Body */}
        <div
          ref={bodyScrollRef}
          onTouchStart={(e) => {
            if (bodyScrollRef.current && bodyScrollRef.current.scrollTop <= 0) {
              startDrag(e.touches[0].clientY);
            }
          }}
          onTouchMove={(e) => {
            if (bodyScrollRef.current && bodyScrollRef.current.scrollTop <= 0) {
              moveDrag(e.touches[0].clientY);
            }
          }}
          onTouchEnd={endDrag}
          className="flex-1 overflow-y-auto no-scrollbar px-5 py-3.5 sm:py-5 space-y-4 sm:space-y-5"
        >
          {/* Enclosure Product Card (Cart item card replacing cart with enclosure) */}
          {selectedEnclosure ? (
            <div className="flex items-start gap-3.5">
              {/* Enclosure Thumbnail */}
              <div className="w-[84px] h-[72px] sm:w-[92px] sm:h-[78px] shrink-0 flex items-center justify-center overflow-hidden rounded-[6px] bg-[#f3f4f6] border border-[#e5e7eb] p-1">
                <img
                  src={displayEnclosureImg}
                  alt={displayEnclosureTitle}
                  className="w-full h-full object-contain"
                />
              </div>

              {/* Enclosure Item Info */}
              <div className="flex-1 min-w-0 flex flex-col justify-between self-stretch">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] text-[#6b7280] uppercase tracking-widest block font-['Poppins',sans-serif]">
                      {brand.name} Enclosure
                    </span>
                    <h3 className="text-sm font-medium text-[#111418] tracking-tight leading-tight truncate mt-0.5 font-['Poppins',sans-serif]">
                      {displayEnclosureTitle}
                    </h3>
                    <p className="text-sm font-medium text-[#70AC1F] mt-1.5 font-['Poppins',sans-serif]">
                      {formatUsd(selectedEnclosure.price)}
                    </p>
                  </div>
                  {onRemoveEnclosure && (
                    <button
                      type="button"
                      onClick={handleTrashEnclosure}
                      className="text-[#6b7280] hover:text-[#70AC1F] transition-colors p-1 cursor-pointer shrink-0"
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
              <h3 className="text-sm font-medium text-[#111418] tracking-tight font-['Poppins',sans-serif]">
                No Enclosure Selected
              </h3>
              {onSelectTab && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectTab('enclosure');
                  }}
                  className="bg-[#70AC1F] hover:bg-[#5e9418] text-white text-xs font-medium py-1.5 px-3.5 rounded-[4px] transition-all duration-150 active:scale-95 cursor-pointer font-['Poppins',sans-serif]"
                >
                  Select Enclosure
                </button>
              )}
            </div>
          )}

          {/* Divider */}
          <div className="h-px bg-[#e5e7eb] w-full" />

          {/* Configuration Summary Section */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <img
                src={checkoutImg2}
                alt="Configuration Summary"
                className="w-5 h-5 object-contain shrink-0 brightness-0 opacity-75"
              />
              <span className="text-xs sm:text-sm font-medium text-[#111418] tracking-wide font-['Poppins',sans-serif]">
                Configuration Summary
              </span>
            </div>

            {/* Configuration Items Table with Thumbnail / Swatch for Every Item */}
            <div className="divide-y divide-[#e5e7eb] text-xs">
              {configurationItems.length === 0 ? (
                <div className="py-4 text-center text-[#6b7280] text-xs font-normal font-['Poppins',sans-serif]">
                  No active options selected.
                </div>
              ) : (
                configurationItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-2.5 gap-3 group"
                  >
                    {/* Item Image / Swatch Thumbnail */}
                    <div className="w-8 h-8 rounded-[4px] bg-[#f3f4f6] border border-[#e5e7eb] shrink-0 flex items-center justify-center overflow-hidden">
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
                        <ShoppingBag className="w-4 h-4 text-[#70AC1F]" strokeWidth={2.1} />
                      )}
                    </div>

                    {/* Label & Value */}
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                      <span className="text-[#6b7280] text-[11px] font-normal leading-none truncate font-['Poppins',sans-serif]">
                        {item.label}
                      </span>
                      <span className="text-[#111418] text-xs font-medium leading-tight truncate mt-1">
                        {item.value}
                      </span>
                    </div>

                    {/* Optional Price Label */}
                    {item.priceLabel && (
                      <span className="text-[#5a8c18] text-[11px] font-medium shrink-0 font-['Poppins',sans-serif]">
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
                        className="text-[#6b7280] hover:text-[#70AC1F] hover:bg-[#f3f4f6] transition-colors p-1 cursor-pointer shrink-0 rounded-[4px]"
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
        <div className="shrink-0 px-5 pt-3 pb-4 sm:pt-4 sm:pb-5 border-t border-[#e5e7eb] bg-white space-y-2.5 sm:space-y-3">
          {/* Subtotal */}
          <div className="flex items-center justify-between">
            <span className="text-base sm:text-lg font-medium text-[#111418] tracking-tight font-['Poppins',sans-serif]">
              Subtotal
            </span>
            <span className="text-base sm:text-lg font-medium text-[#111418] tracking-tight font-['Poppins',sans-serif]">
              {formatUsd(totalPrice)}
            </span>
          </div>

          {/* Delivery / Shipping Line */}
          <div className="flex items-center gap-2.5 text-[#6b7280] text-xs py-1">
            <img
              src={checkoutImg1}
              alt="Shipping"
              className="w-5 h-4 object-contain shrink-0 brightness-0 opacity-60"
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
            className="w-full rounded-[6px] bg-[#70AC1F] hover:bg-[#5e9418] active:bg-[#4e7c12] text-white py-3 sm:py-3.5 px-4 font-medium text-sm tracking-wide flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.99] cursor-pointer shadow-md group font-['Poppins',sans-serif]"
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
