import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  ChevronUp,
  Lock,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ACCESSORY_OPTIONS,
  CATEGORY_CARD_IMAGE_MAP,
  ENABLED_TAB_IDS,
  TAB_PANEL_TITLES,
  type TabConfigItem,
  type TabType,
} from '../data/customizerConfig';
import golfCartIcon1 from '../assets/golf-cart1.webp';
import golfCartIcon2 from '../assets/golf-cart2.webp';
import golfCartIcon3 from '../assets/golf-cart3.webp';
import golfCartIcon4 from '../assets/golf-cart4.webp';
import golfCartIcon5 from '../assets/golf-cart5.webp';
import checkoutImg2 from '../assets/checkoutImg2.webp';
import TabOptionsRenderer, { type TabOptionsRendererProps } from './TabOptionsRenderer';
import type { BrandGroup, CartModelItem } from './BrandSelector';
import type { ConfigurationSummaryItem } from './CartDrawer';
import type {
  CartColorConfig,
  EnclosureColorConfig,
} from '../data';

const formatUsd = (amount: number): string =>
  `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export interface CustomizerSidebarProps extends TabOptionsRendererProps {
  brandDisplayTitle: string;
  activeCartImage: string;
  currentModelId: string;
  brandGroups: BrandGroup[];
  onSwitchModel: (model: CartModelItem) => void;
  isSwitchingCart?: boolean;
  tabsList: TabConfigItem[];
  isDetailDrawerOpen: boolean;
  selectedOverlayCategory: TabType | null;
  selectedColor: CartColorConfig;
  enclosureImg: string;
  selectedEnclosureColor: EnclosureColorConfig;
  onSelectCategory: (tabId: TabType) => void;
  onBackToCategories: () => void;
  onBackToBrands: () => void;
  onSelectTab: (tabId: TabType) => void;
  onPrevTab: () => void;
  onNextTab: () => void;
  // Inline Desktop Cart Bar & Upward-Sliding Cart View
  cartTotalPrice: number;
  cartItemCount: number;
  isCartOpen: boolean;
  onToggleCart: () => void;
  onCloseCart: () => void;
  configurationItems: ConfigurationSummaryItem[];
  onRemoveEnclosure?: () => void;
  onProceedToCheckout?: () => void;
  onClearCart?: () => void;
}

const CATEGORY_ROW_TITLES: Partial<Record<TabType, string>> = {
  carts: 'Carts',
  enclosure: 'Enclosures',
  enclosureColors: 'Enclosure Colors',
  cartColor: 'Cart Colors',
  color: 'Cart Colors',
  accessories: 'Accessories',
  wheels: 'Wheels & Tires',
  seats: 'Seat Type',
};

export const CustomizerSidebar: React.FC<CustomizerSidebarProps> = ({
  brandDisplayTitle,
  activeCartImage,
  currentModelId,
  brandGroups,
  onSwitchModel,
  isSwitchingCart = false,
  tabsList,
  isDetailDrawerOpen,
  selectedOverlayCategory: _selectedOverlayCategory,
  selectedColor,
  enclosureImg: _enclosureImg,
  selectedEnclosureColor,
  onSelectCategory,
  onBackToCategories,
  onBackToBrands,
  onSelectTab,
  onPrevTab,
  onNextTab,
  cartTotalPrice,
  cartItemCount,
  isCartOpen,
  onToggleCart,
  onCloseCart,
  configurationItems,
  onRemoveEnclosure: _onRemoveEnclosure,
  onProceedToCheckout: _onProceedToCheckout,
  onClearCart,
  ...rendererProps
}) => {
  void _selectedOverlayCategory;
  void _enclosureImg;
  void _onRemoveEnclosure;
  void _onProceedToCheckout;
  const {
    activeTab,
    selectedEnclosure,
    selectedWheel,
    selectedAccessories,
    accessoryOptions = ACCESSORY_OPTIONS,
  } = rendererProps;
  const [lockedModalCategory, setLockedModalCategory] = useState<TabConfigItem | null>(null);

  useEffect(() => {
    if (!lockedModalCategory) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLockedModalCategory(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lockedModalCategory]);

  useEffect(() => {
    if (!isCartOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseCart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCartOpen, onCloseCart]);

  const enabledTabs = tabsList.filter((t) => !t.disabled && ENABLED_TAB_IDS.has(t.id));
  const normalizedActiveTab = activeTab === 'color' ? 'cartColor' : activeTab;
  const currentTabIndex = enabledTabs.findIndex((t) => t.id === normalizedActiveTab);
  const isFirstTab = currentTabIndex <= 0;
  const isLastTab = currentTabIndex >= enabledTabs.length - 1;

  const panelTitle =
    CATEGORY_ROW_TITLES[activeTab] ||
    TAB_PANEL_TITLES[activeTab] ||
    (activeTab === 'color' ? 'Cart Colors' : 'Customize');

  const getCurrentSelectionSubtitle = (tab: TabConfigItem): string => {
    if (tab.disabled) return 'Coming Soon';
    switch (tab.id) {
      case 'carts':
        return brandDisplayTitle;
      case 'cartColor':
      case 'color':
        return selectedColor.name;
      case 'enclosure': {
        if (selectedEnclosure) return selectedEnclosure.name;
        const count = rendererProps.enclosureOptions.length;
        return `${count} ${count === 1 ? 'enclosure' : 'enclosures'} available`;
      }
      case 'enclosureColors':
        return selectedEnclosure ? selectedEnclosureColor.name : 'Select enclosure first';
      case 'accessories': {
        if (selectedAccessories.length === 0) {
          const unlockedCount = accessoryOptions.filter((a) => !a.disabled).length;
          return `${unlockedCount} ${unlockedCount === 1 ? 'accessory' : 'accessories'} available`;
        }
        if (selectedAccessories.length === 1) {
          const single =
            accessoryOptions.find((a) => a.id === selectedAccessories[0]) ||
            ACCESSORY_OPTIONS.find((a) => a.id === selectedAccessories[0]);
          return single ? single.name : '1 accessory selected';
        }
        return `${selectedAccessories.length} accessories selected`;
      }
      case 'wheels':
        return selectedWheel.displayName || selectedWheel.name;
      default:
        return tab.panelTitle;
    }
  };

  const renderCategoryBadgeIcon = (tabId: TabType) => {
    const iconMap: Partial<Record<TabType, string>> = {
      carts: golfCartIcon1,
      cartColor: golfCartIcon2,
      color: golfCartIcon2,
      enclosure: golfCartIcon3,
      accessories: golfCartIcon4,
      enclosureColors: golfCartIcon5,
    };
    const iconSrc = iconMap[tabId];
    if (iconSrc) {
      return (
        <img
          src={iconSrc}
          alt=""
          aria-hidden="true"
          className="w-4 h-4 sm:w-[18px] sm:h-[18px] object-contain pointer-events-none select-none"
        />
      );
    }
    return <Sparkles className="w-4 h-4" strokeWidth={2} />;
  };

  const getCategoryCardImage = (tab: TabConfigItem): string => {
    return (
      CATEGORY_CARD_IMAGE_MAP[tab.id] ||
      (tab.id === 'carts' ? activeCartImage : tab.previewImg || tab.iconSrc)
    );
  };

  return (
    <>
      <aside className="hidden md:flex md:flex-none md:w-[370px] lg:w-[410px] xl:w-[440px] md:h-full bg-white flex-col z-20 shrink-0 select-none overflow-hidden">
        {/* Main Sidepanel Content Area: Previous window stays visible while Dark Green Cart Bar rises upward */}
        <div className="relative flex-1 min-h-0 overflow-hidden">
          {/* LAYER 1: Category Grid OR Active Options + Prev/Next (reserves bottom space for collapsed Cart bar) */}
          <div className="h-full flex flex-col bg-white pb-[54px] lg:pb-[58px]">
            {!isDetailDrawerOpen ? (
              /* ================================================================
                 VIEW 1: 2-Column Category Grid (matches Figma mockup)
                 ================================================================ */
              <>
                <div className="px-4 pt-3.5 pb-3 sm:px-6 sm:pt-5 sm:pb-3.5 shrink-0">
                  <div className="flex justify-end mb-3">
                    <button
                      type="button"
                      id="btn-sidebar-back-to-brands"
                      onClick={onBackToBrands}
                      disabled={isSwitchingCart}
                      className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[#d6d8dc] bg-[#f3f3f3] hover:bg-[#eef8e1] hover:border-[#7BB628]/60 text-[#111418] text-xs font-medium transition-all duration-150 cursor-pointer disabled:pointer-events-none disabled:opacity-60"
                      aria-label="Back to brands"
                    >
                      <ArrowLeft
                        className="w-3.5 h-3.5 text-[#111418] group-hover:text-[#5e9418] transition-transform duration-150 group-hover:-translate-x-0.5"
                        strokeWidth={2.2}
                      />
                      <span>Back to Brands</span>
                    </button>
                  </div>

                  <h1 className="text-[22px] sm:text-[26px] font-bold text-[#111418] tracking-tight leading-tight">
                    {brandDisplayTitle}
                  </h1>
                  <p className="text-xs sm:text-[13px] text-[#6b7280] mt-1">
                    Build and personalize your golf cart.
                  </p>
                </div>

                <div
                  className={`flex-1 min-h-0 overflow-y-auto thin-scrollbar px-4 sm:px-6 py-2 pb-4 transition-opacity ${
                    isSwitchingCart ? 'pointer-events-none opacity-60' : ''
                  }`}
                >
                  <div className="grid grid-cols-2 gap-3.5">
                    {tabsList.map((tab) => {
                      const isLocked = Boolean(tab.disabled);
                      const displayTitle = CATEGORY_ROW_TITLES[tab.id] || tab.label;
                      const cardImage = getCategoryCardImage(tab);

                      return (
                        <button
                          key={tab.id}
                          id={`cat-card-${tab.id}`}
                          data-cat-id={tab.id}
                          type="button"
                          onClick={() => {
                            if (isLocked) {
                              setLockedModalCategory(tab);
                            } else {
                              onSelectCategory(tab.id);
                            }
                          }}
                          className={`group w-full rounded-[14px] p-3 flex flex-col justify-between text-left transition-all duration-200 cursor-pointer bg-white shadow-[0_6px_22px_rgba(0,0,0,0.06)] hover:shadow-[0_10px_26px_rgba(112,172,31,0.16)] hover:border-[#7BB628]/60 hover:-translate-y-0.5 border border-[#e5e7eb] ${
                            isLocked ? 'opacity-75' : 'opacity-100'
                          }`}
                        >
                          <div className="relative w-full h-[80px] sm:h-[90px] flex items-center justify-end mb-2">
                            <span className="absolute top-0 left-0 w-7 h-7 sm:w-8 sm:h-8 rounded-[8px] bg-[#dff1ca] text-[#6aa61b] flex items-center justify-center z-10">
                              {renderCategoryBadgeIcon(tab.id)}
                            </span>
                            <img
                              src={cardImage}
                              alt={displayTitle}
                              className={`h-[76px] sm:h-[86px] w-[78%] object-contain object-right transition-transform duration-300 group-hover:scale-105 ${
                                isLocked ? 'grayscale-[55%] opacity-85' : 'opacity-100'
                              }`}
                            />
                          </div>

                          <div className="flex items-end justify-between gap-1.5 mt-auto">
                            <div className="min-w-0 flex-1">
                              <span className="text-[13px] sm:text-sm font-bold text-[#111418] leading-tight block truncate">
                                {displayTitle}
                              </span>
                              <span className="text-[10.5px] sm:text-[11px] text-[#6b7280] leading-snug block truncate mt-0.5">
                                {getCurrentSelectionSubtitle(tab)}
                              </span>
                            </div>

                            {isLocked ? (
                              <span className="w-6 h-6 rounded-full bg-[#e5e7eb] text-[#6b7280] flex items-center justify-center shrink-0">
                                <Lock className="w-3 h-3" strokeWidth={2.2} />
                              </span>
                            ) : (
                              <span className="w-6 h-6 rounded-full bg-[#7BB628] group-hover:bg-[#659c1a] text-white flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:translate-x-0.5">
                                <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              /* ================================================================
                 VIEW 2: Active Category Options View
                 ================================================================ */
              <>
                <div className="px-4 pt-3.5 pb-3 sm:px-6 sm:pt-5 sm:pb-3.5 border-b border-[#e5e7eb] shrink-0 bg-white">
                  <div className="flex justify-end mb-2.5">
                    <button
                      type="button"
                      id="btn-sidebar-back-to-categories"
                      onClick={onBackToCategories}
                      disabled={isSwitchingCart}
                      className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[#d6d8dc] bg-[#f3f3f3] hover:bg-[#eef8e1] hover:border-[#7BB628]/60 text-[#111418] text-xs font-medium transition-all duration-150 cursor-pointer disabled:pointer-events-none disabled:opacity-60"
                      aria-label="Back to categories"
                    >
                      <ArrowLeft
                        className="w-3.5 h-3.5 text-[#111418] group-hover:text-[#5e9418] transition-transform duration-150 group-hover:-translate-x-0.5"
                        strokeWidth={2.2}
                      />
                      <span>Back to Categories</span>
                    </button>
                  </div>

                  <h2 className="text-[22px] sm:text-[26px] font-bold text-[#111418] tracking-tight leading-tight">
                    {panelTitle}
                  </h2>
                  <p className="text-xs sm:text-[13px] text-[#6b7280] mt-1 truncate">
                    {activeTab === 'enclosureColors' && !selectedEnclosure
                      ? 'Select an enclosure first to unlock colors'
                      : `Selected : ${
                          activeTab === 'carts'
                            ? brandDisplayTitle
                            : activeTab === 'cartColor' || activeTab === 'color'
                              ? selectedColor.name
                              : activeTab === 'enclosure'
                                ? selectedEnclosure
                                  ? selectedEnclosure.name
                                  : 'None'
                                : activeTab === 'enclosureColors'
                                  ? selectedEnclosureColor.name
                                  : activeTab === 'accessories'
                                    ? selectedAccessories.length === 0
                                      ? 'None'
                                      : `${selectedAccessories.length} ${
                                          selectedAccessories.length === 1 ? 'item' : 'items'
                                        }`
                                    : selectedWheel.displayName || selectedWheel.name
                        }`}
                  </p>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto thin-scrollbar px-4 sm:px-6 py-3 sm:py-4 bg-white">
                  {activeTab === 'enclosureColors' && !selectedEnclosure ? (
                    <div className="rounded-[8px] border border-[#70AC1F]/35 bg-[#f8faf5] p-5 text-center space-y-3 my-2">
                      <span className="text-sm font-bold text-[#111418] uppercase tracking-wider block">
                        Enclosure Required
                      </span>
                      <p className="text-xs text-[#4b525d] leading-relaxed">
                        Please select an enclosure first to customize its matching canvas &amp; rail
                        colors.
                      </p>
                      <button
                        type="button"
                        onClick={() => onSelectTab('enclosure')}
                        className="inline-flex items-center gap-1.5 bg-[#70AC1F] hover:bg-[#5e9418] text-white text-xs font-medium uppercase tracking-wider px-4 py-2.5 rounded-[6px] transition-colors cursor-pointer group"
                      >
                        <span>Select Enclosure</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  ) : (
                    <TabOptionsRenderer
                      {...rendererProps}
                      brandGroups={brandGroups}
                      currentModelId={currentModelId}
                      onSwitchModel={onSwitchModel}
                      isSwitchingCart={isSwitchingCart}
                    />
                  )}
                </div>

                <div
                  className={`shrink-0 px-4 py-3 sm:px-6 sm:py-3.5 border-t border-[#e5e7eb] bg-white flex items-center gap-2.5 sm:gap-3 transition-opacity ${
                    isSwitchingCart ? 'pointer-events-none opacity-60' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (isFirstTab) {
                        onBackToCategories();
                      } else {
                        onPrevTab();
                      }
                    }}
                    className="flex-1 h-10 sm:h-11 rounded-[6px] bg-white hover:bg-[#f3f4f6] border border-[#d1d5db] text-[#111418] text-xs sm:text-sm font-medium uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer group"
                  >
                    <ArrowLeft
                      className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5"
                      strokeWidth={2.2}
                    />
                    <span>Prev</span>
                  </button>

                  <button
                    type="button"
                    onClick={onNextTab}
                    className="flex-[1.3] h-10 sm:h-11 rounded-[6px] bg-[#70AC1F] hover:bg-[#5e9418] active:bg-[#4e7c12] text-white text-xs sm:text-sm font-medium uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs group"
                  >
                    <span>{isLastTab ? 'View Cart' : 'Next'}</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      strokeWidth={2.2}
                    />
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Subtle Clickable Scrim Over Exposed Upper Portion of Previous Window */}
          <div
            onClick={onCloseCart}
            aria-hidden="true"
            className={`absolute inset-0 z-10 bg-black/20 backdrop-blur-[1px] transition-opacity duration-300 ${
              isCartOpen ? 'opacity-100 pointer-events-auto cursor-pointer' : 'opacity-0 pointer-events-none'
            }`}
          />

          {/* LAYER 2: Unified Rising Cart Panel — Compact auto height (capped at 46%), Dark Green Bar rises showing SUBTOTAL, Items below, Checkout at bottom */}
          <div
            id="sidebar-inline-cart"
            className={`absolute bottom-0 left-0 right-0 z-20 max-h-[46%] flex flex-col bg-white shadow-[0_-10px_32px_rgba(0,0,0,0.18)] transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
              isCartOpen
                ? 'translate-y-0'
                : 'translate-y-[calc(100%-54px)] lg:translate-y-[calc(100%-58px)]'
            }`}
          >
            {/* Dark Forest Green Cart Bar (Rides up on click; Left compact sharp white arrowhead box is a child div inside dark green bar) */}
            <button
              type="button"
              id="btn-view-cart"
              onClick={onToggleCart}
              title={isCartOpen ? 'Close cart' : 'View your cart'}
              aria-expanded={isCartOpen}
              className="shrink-0 group w-full h-[54px] lg:h-[58px] px-3.5 lg:px-4 bg-[#324339] hover:bg-[#2a3930] flex items-center justify-between gap-3 cursor-pointer focus:outline-none transition-colors duration-200"
            >
              {/* Compact Square White Arrowhead Box (Child div inside Dark Green Bar, sharp corners) */}
              <div className="w-8 h-8 lg:w-9 lg:h-9 rounded bg-white group-hover:bg-[#f4f6f3] text-[#1B2B22] flex items-center justify-center shrink-0 shadow-xs transition-colors duration-200">
                <ChevronUp
                  className={`w-[18px] h-[18px] lg:w-5 lg:h-5 transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isCartOpen ? 'rotate-180' : 'rotate-0 group-hover:-translate-y-0.5'
                  }`}
                  strokeWidth={2.6}
                />
              </div>

              {/* Price + Label (VIEW YOUR CART when closed -> SUBTOTAL when expanded) + Cart Icon Box */}
              <div className="flex items-center justify-end gap-3 min-w-0">
                <div
                  id="cart-calculated-price"
                  className="text-white flex flex-col items-end justify-center leading-tight font-['Poppins',sans-serif] min-w-0"
                >
                  <span className="text-[15px] lg:text-[17px] font-bold tracking-tight truncate">
                    {formatUsd(cartTotalPrice)}
                  </span>
                  <span
                    className={`text-[9px] lg:text-[10px] font-semibold mt-0.5 uppercase text-white/90 tracking-wider whitespace-nowrap leading-none ${
                      isCartOpen ? '' : 'underline underline-offset-2'
                    }`}
                  >
                    {isCartOpen ? 'Subtotal' : 'View Your Cart'}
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

            {/* Scrollable Selected Items Section */}
            <div
              aria-hidden={!isCartOpen}
              className={`flex-1 min-h-0 overflow-y-auto thin-scrollbar px-4 sm:px-5 py-3 bg-white ${
                isCartOpen ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={checkoutImg2}
                    alt=""
                    aria-hidden="true"
                    className="w-4 h-4 object-contain shrink-0 brightness-0 opacity-75"
                  />
                  <span className="text-[11px] font-semibold text-[#111418] uppercase tracking-wider font-['Poppins',sans-serif] truncate">
                    Selected Items ({cartItemCount})
                  </span>
                </div>

                {onClearCart && cartItemCount > 0 && (
                  <button
                    type="button"
                    tabIndex={isCartOpen ? 0 : -1}
                    onClick={onClearCart}
                    className="text-[11px] font-medium text-[#6b7280] hover:text-red-600 transition-colors cursor-pointer px-1.5 py-0.5 rounded-[4px] hover:bg-[#f3f4f6] shrink-0"
                  >
                    Clear All
                  </button>
                )}
              </div>

              <div className="divide-y divide-[#eceef1] border-t border-b border-[#eceef1]">
                {configurationItems.length === 0 ? (
                  <div className="py-5 text-center space-y-2.5">
                    <p className="text-[#6b7280] text-xs font-['Poppins',sans-serif]">
                      No products selected yet.
                    </p>
                    <button
                      type="button"
                      tabIndex={isCartOpen ? 0 : -1}
                      onClick={() => {
                        onCloseCart();
                        onSelectCategory('enclosure');
                      }}
                      className="inline-flex items-center gap-1.5 bg-[#eef8e1] hover:bg-[#dff1ca] border border-[#7BB628]/40 text-[#4e8012] text-xs font-semibold py-1.5 px-3 rounded-[6px] transition-colors cursor-pointer font-['Poppins',sans-serif]"
                    >
                      <span>Browse Enclosures</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  configurationItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between py-2.5 gap-3"
                    >
                      <div className="w-9 h-9 rounded-[6px] bg-[#f3f4f6] border border-[#e5e7eb] shrink-0 flex items-center justify-center overflow-hidden">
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

                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <span className="text-[#6b7280] text-[10.5px] leading-none truncate font-['Poppins',sans-serif]">
                          {item.label}
                        </span>
                        <span className="text-[#111418] text-xs font-semibold leading-tight truncate mt-1">
                          {item.value}
                        </span>
                      </div>

                      {item.priceLabel && (
                        <span className="text-[#5a8c18] text-xs font-semibold shrink-0 font-['Poppins',sans-serif]">
                          {item.priceLabel}
                        </span>
                      )}

                      {item.onRemove && (
                        <button
                          type="button"
                          tabIndex={isCartOpen ? 0 : -1}
                          onClick={item.onRemove}
                          title={`Remove ${item.label}`}
                          aria-label={`Remove ${item.label}`}
                          className="text-[#6b7280] hover:text-red-600 hover:bg-[#f3f4f6] transition-colors p-1 cursor-pointer shrink-0 rounded-[4px]"
                        >
                          <X className="w-3.5 h-3.5 stroke-[2.2]" />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Checkout CTA hidden per user request (Checkout page removed)
            <button
              type="button"
              id="btn-sidebar-proceed-to-checkout"
              tabIndex={isCartOpen ? 0 : -1}
              onClick={onProceedToCheckout}
              className={`shrink-0 w-full h-[54px] lg:h-[58px] bg-[#70AC1F] hover:bg-[#5e9418] active:bg-[#4e7c12] text-white font-semibold text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer group font-['Poppins',sans-serif] ${
                isCartOpen ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
            </button>
            */}
          </div>
        </div>
      </aside>

      {/* Coming Soon Modal for Locked Categories (White & Green Light Theme) */}
      {lockedModalCategory &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200"
            onClick={() => setLockedModalCategory(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="coming-soon-title"
          >
            <div
              className="relative w-full max-w-[360px] sm:max-w-[400px] bg-white border border-[#e2e5ea] rounded-[10px] p-6 sm:p-7 shadow-[0_25px_60px_rgba(0,0,0,0.2)] text-center transition-all animate-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLockedModalCategory(null)}
                className="absolute top-3.5 right-3.5 text-[#6b7280] hover:text-[#111418] transition-colors p-1 cursor-pointer rounded-xs"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5 stroke-[2.2]" />
              </button>

              <div className="w-14 h-14 rounded-full bg-[#70AC1F] text-white flex items-center justify-center mx-auto mb-4 shadow-sm">
                <Lock className="w-6 h-6 stroke-[2.2]" />
              </div>

              <div className="flex items-center justify-center gap-2 mb-1.5">
                <span className="font-['Poppins',sans-serif] text-[10px] sm:text-[11px] font-medium text-[#70AC1F] tracking-[2.5px] uppercase">
                  3D CONFIGURATOR
                </span>
              </div>

              <h3
                id="coming-soon-title"
                className="font-['Poppins',sans-serif] text-2xl sm:text-[26px] text-[#111418] tracking-wide leading-tight mb-2 font-bold"
              >
                {lockedModalCategory.label}
              </h3>

              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-[4px] bg-[#eef8e1] border border-[#70AC1F]/35 text-[#5a8c18] text-[11px] font-['Poppins',sans-serif] tracking-wider uppercase mb-3.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Coming Soon</span>
              </div>

              <p className="font-['Poppins',sans-serif] text-xs sm:text-[13px] text-[#4b525d] leading-relaxed max-w-[310px] mx-auto mb-6 font-normal">
                3D visualization and customization options for{' '}
                <span className="text-[#111418] font-semibold">{lockedModalCategory.label}</span> are
                currently in development and will be unlocked soon.
              </p>

              <button
                type="button"
                onClick={() => setLockedModalCategory(null)}
                className="w-full h-11 rounded-[6px] bg-[#70AC1F] hover:bg-[#5e9418] active:bg-[#4e7c12] text-white font-['Poppins',sans-serif] text-sm tracking-wider uppercase transition-all duration-200 cursor-pointer shadow-sm font-medium"
              >
                Got It
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default CustomizerSidebar;
