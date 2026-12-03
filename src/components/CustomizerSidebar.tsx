import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Lock,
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
import TabOptionsRenderer, { type TabOptionsRendererProps } from './TabOptionsRenderer';
import type { BrandGroup, CartModelItem } from './BrandSelector';
import type {
  CartColorConfig,
  EnclosureColorConfig,
} from '../data';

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
  selectedEnclosureColor,
  onSelectCategory,
  onBackToCategories,
  onBackToBrands,
  onSelectTab,
  onPrevTab,
  onNextTab,
  ...rendererProps
}) => {
  void _selectedOverlayCategory;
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
      <aside className="hidden md:flex md:flex-none md:w-[370px] lg:w-[410px] xl:w-[440px] md:h-full bg-white md:border-l border-[#e2e5ea] flex-col z-20 shrink-0 select-none">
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
              className={`shrink-0 px-4 py-3 sm:px-6 sm:py-4 border-t border-[#e5e7eb] bg-white flex items-center gap-2.5 sm:gap-3 transition-opacity ${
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
