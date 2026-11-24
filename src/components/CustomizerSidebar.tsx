import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, Check, ChevronRight, Lock, Sparkles, X } from 'lucide-react';
import {
  ENABLED_TAB_IDS,
  ENCLOSURE_IMAGE_MAP,
  PREVIEW_IMAGE_MAP,
  TAB_PANEL_TITLES,
  WHEEL_IMAGE_MAP,
  type TabConfigItem,
  type TabType,
} from '../data/customizerConfig';
import TabOptionsRenderer, { type TabOptionsRendererProps } from './TabOptionsRenderer';
import type { CartModelItem } from './BrandSelector';
import type {
  CartColorConfig,
  EnclosureColorConfig,
} from '../data';

export interface CustomizerSidebarProps extends TabOptionsRendererProps {
  brandDisplayTitle: string;
  currentModelId: string;
  brandModels: CartModelItem[];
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
  cartColor: 'Body Color',
  color: 'Body Color',
  enclosure: 'Enclosure',
  enclosureColors: 'Enclosure Color',
  wheels: 'Wheels & Tires',
  seats: 'Seat Type',
  accessories: 'Audio & Accessories',
};

export const CustomizerSidebar: React.FC<CustomizerSidebarProps> = ({
  brandDisplayTitle,
  currentModelId,
  brandModels,
  onSwitchModel,
  isSwitchingCart = false,
  tabsList,
  isDetailDrawerOpen,
  selectedOverlayCategory,
  selectedColor,
  enclosureImg,
  selectedEnclosureColor,
  onSelectCategory,
  onBackToCategories,
  onBackToBrands,
  onSelectTab,
  onPrevTab,
  onNextTab,
  ...rendererProps
}) => {
  const { activeTab, selectedEnclosure, selectedWheel } = rendererProps;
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

  const highlightedCategoryId =
    selectedOverlayCategory || normalizedActiveTab || enabledTabs[0]?.id || 'cartColor';

  const panelTitle =
    CATEGORY_ROW_TITLES[activeTab] ||
    TAB_PANEL_TITLES[activeTab] ||
    (activeTab === 'color' ? 'Body Color' : 'Customize');

  const getCurrentSelectionSubtitle = (tab: TabConfigItem): string => {
    if (tab.disabled) return 'Coming Soon';
    switch (tab.id) {
      case 'cartColor':
      case 'color':
        return selectedColor.name;
      case 'enclosure':
        return selectedEnclosure ? selectedEnclosure.name : 'Select an enclosure';
      case 'enclosureColors':
        return selectedEnclosure ? selectedEnclosureColor.name : 'Select enclosure first';
      case 'wheels':
        return selectedWheel.displayName || selectedWheel.name;
      default:
        return tab.panelTitle;
    }
  };

  const renderCategoryThumbnail = (tab: TabConfigItem) => {
    if (tab.id === 'cartColor' || tab.id === 'color') {
      return (
        <div
          className="w-11 h-11 rounded-[6px] border border-black/10 shrink-0 shadow-inner"
          style={{ backgroundColor: selectedColor.hex }}
        />
      );
    }

    if (tab.id === 'enclosureColors') {
      return (
        <div
          className="w-11 h-11 rounded-[6px] border border-[#e2e5ea] shrink-0 overflow-hidden shadow-inner"
          style={{
            background: selectedEnclosureColor.patternCss || selectedEnclosureColor.hex,
            backgroundColor: selectedEnclosureColor.hex,
          }}
        >
          {selectedEnclosureColor.imageSrc && (
            <img
              src={selectedEnclosureColor.imageSrc}
              alt={selectedEnclosureColor.name}
              className="w-full h-full object-cover"
            />
          )}
        </div>
      );
    }

    if (tab.id === 'enclosure') {
      const firstEnc = rendererProps.enclosureOptions[0];
      const defaultEncThumb = firstEnc
        ? ENCLOSURE_IMAGE_MAP[firstEnc.imageKey || ''] || ENCLOSURE_IMAGE_MAP[firstEnc.id]
        : undefined;
      return (
        <div className="w-11 h-11 rounded-[6px] border border-[#e2e5ea] bg-white shrink-0 overflow-hidden flex items-center justify-center p-0.5">
          <img
            src={selectedEnclosure ? enclosureImg : defaultEncThumb || enclosureImg || tab.previewImg}
            alt={tab.label}
            className="w-full h-full object-contain"
          />
        </div>
      );
    }

    if (tab.id === 'wheels') {
      const wheelThumb = WHEEL_IMAGE_MAP[selectedWheel.id] || PREVIEW_IMAGE_MAP.wheelAndTires;
      return (
        <div className="w-11 h-11 rounded-[6px] border border-[#e2e5ea] bg-white shrink-0 overflow-hidden flex items-center justify-center p-0.5">
          <img
            src={wheelThumb}
            alt={tab.label}
            className="w-full h-full object-contain"
          />
        </div>
      );
    }

    return (
      <div className="w-11 h-11 rounded-[6px] border border-[#e2e5ea] bg-[#f3f4f6] shrink-0 overflow-hidden flex items-center justify-center">
        <img
          src={tab.previewImg || tab.iconSrc}
          alt={tab.label}
          className={`w-full h-full object-cover ${tab.disabled ? 'grayscale-[55%] opacity-85' : ''}`}
        />
      </div>
    );
  };

  return (
    <>
      <aside className="w-full flex-1 min-h-0 md:flex-none md:w-[360px] lg:w-[400px] xl:w-[430px] md:h-full bg-white border-t md:border-t-0 md:border-l border-[#e2e5ea] flex flex-col z-20 shrink-0 select-none">
        {!isDetailDrawerOpen ? (
          /* ================================================================
             VIEW 1: Category Selection List (matches Image 2 design)
             ================================================================ */
          <>
            <div className="px-4 pt-3.5 pb-2.5 sm:px-6 sm:pt-6 sm:pb-3.5 shrink-0">
              <span className="text-[10px] sm:text-[11px] font-semibold tracking-[1.5px] uppercase text-[#6b7280] block">
                CUSTOMIZE YOUR CART
              </span>
              <h1 className="text-lg sm:text-2xl lg:text-[26px] font-bold text-[#111418] tracking-tight leading-tight mt-0.5 sm:mt-1">
                {brandDisplayTitle}
              </h1>
              <p className="text-xs sm:text-[13px] text-[#6b7280] mt-0.5 sm:mt-1">
                Build and personalize your golf cart.
              </p>

              {/* Model / Cart Switcher within Active Brand */}
              {brandModels.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-[#eceef1]" id="cart-model-switcher">
                  <span className="text-[10px] font-semibold tracking-[1.2px] uppercase text-[#6b7280] block mb-1.5">
                    {brandModels.length > 1 ? 'Select Cart Model' : 'Cart Model'}
                  </span>
                  <div
                    className={`grid gap-2 ${
                      brandModels.length > 1 ? 'grid-cols-2' : 'grid-cols-1'
                    }`}
                  >
                    {brandModels.map((modelItem) => {
                      const isModelActive =
                        modelItem.id.toLowerCase() === currentModelId.toLowerCase();
                      const label = modelItem.shortLabel || modelItem.name;
                      return (
                        <button
                          key={modelItem.id}
                          type="button"
                          id={`btn-switch-model-${modelItem.id}`}
                          data-model-id={modelItem.id}
                          aria-pressed={isModelActive}
                          disabled={isSwitchingCart || brandModels.length === 1}
                          onClick={() => {
                            if (!isModelActive && !isSwitchingCart) {
                              onSwitchModel(modelItem);
                            }
                          }}
                          className={`flex items-center gap-2 px-2.5 py-2 rounded-[8px] text-left transition-all duration-150 ${
                            isModelActive
                              ? 'border-[1.5px] border-[#70AC1F] bg-[#eef8e1] text-[#111418] shadow-xs'
                              : 'border border-[#e2e5ea] bg-white hover:border-[#70AC1F]/60 hover:bg-[#f9fafb] text-[#4b525d] cursor-pointer'
                          } ${isSwitchingCart ? 'opacity-65 cursor-wait' : ''}`}
                        >
                          <img
                            src={modelItem.cartImage}
                            alt={label}
                            className="w-8 h-6 object-contain shrink-0 rounded-[3px]"
                          />
                          <span className="text-xs font-semibold leading-tight truncate flex-1">
                            {label}
                          </span>
                          {isModelActive && (
                            <span className="w-4 h-4 rounded-full bg-[#70AC1F] text-white flex items-center justify-center shrink-0">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div
              className={`flex-1 min-h-0 overflow-y-auto thin-scrollbar px-4 sm:px-6 py-1.5 sm:py-2 space-y-2.5 transition-opacity ${
                isSwitchingCart ? 'pointer-events-none opacity-60' : ''
              }`}
            >
              {tabsList.map((tab) => {
                const isLocked = Boolean(tab.disabled);
                const isHighlighted = !isLocked && highlightedCategoryId === tab.id;
                const displayTitle = CATEGORY_ROW_TITLES[tab.id] || tab.label;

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
                    className={`group w-full p-2.5 sm:p-3 rounded-[8px] flex items-center gap-3.5 text-left transition-all duration-200 cursor-pointer ${
                      isHighlighted
                        ? 'border-[1.5px] border-[#70AC1F] bg-[#eef8e1] shadow-xs'
                        : isLocked
                          ? 'border border-[#e5e7eb] bg-[#f9fafb] hover:border-[#d1d5db] opacity-80'
                          : 'border border-[#e2e5ea] bg-white hover:border-[#70AC1F]/60 hover:bg-[#f9fafb]'
                    }`}
                  >
                    {renderCategoryThumbnail(tab)}

                    <div className="flex-1 min-w-0">
                      <span className="text-sm sm:text-[15px] font-bold text-[#111418] leading-snug block truncate">
                        {displayTitle}
                      </span>
                      <span
                        className={`text-xs leading-snug block truncate mt-0.5 ${
                          isHighlighted ? 'text-[#4b525d]' : 'text-[#6b7280]'
                        }`}
                      >
                        {getCurrentSelectionSubtitle(tab)}
                      </span>
                    </div>

                    {isLocked ? (
                      <Lock className="w-4 h-4 text-[#9ca3af] shrink-0" strokeWidth={2} />
                    ) : (
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${
                          isHighlighted
                            ? 'text-[#70AC1F]'
                            : 'text-[#111418] group-hover:text-[#70AC1F]'
                        }`}
                        strokeWidth={2.2}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div
              className={`shrink-0 px-4 py-3 sm:px-6 sm:py-4 border-t border-[#e5e7eb] bg-white flex items-center gap-2.5 sm:gap-3 transition-opacity ${
                isSwitchingCart ? 'pointer-events-none opacity-60' : ''
              }`}
            >
              <button
                type="button"
                onClick={onBackToBrands}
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
                onClick={() => {
                  const targetTab =
                    enabledTabs.find((t) => t.id === highlightedCategoryId)?.id ||
                    enabledTabs[0]?.id ||
                    'cartColor';
                  onSelectCategory(targetTab);
                }}
                className="flex-[1.3] h-10 sm:h-11 rounded-[6px] bg-[#70AC1F] hover:bg-[#5e9418] active:bg-[#4e7c12] text-white text-xs sm:text-sm font-medium uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs group"
              >
                <span>Next</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={2.2}
                />
              </button>
            </div>
          </>
        ) : (
          /* ================================================================
             VIEW 2: Active Category Options View
             ================================================================ */
          <>
            <div className="px-4 pt-3 pb-3 sm:px-6 sm:pt-4 sm:pb-3.5 border-b border-[#e5e7eb] shrink-0 bg-white">
              <button
                type="button"
                id="btn-sidebar-back-to-categories"
                onClick={onBackToCategories}
                disabled={isSwitchingCart}
                className="group inline-flex items-center gap-1.5 px-2.5 py-1 mb-2.5 rounded-[6px] border border-[#e2e5ea] bg-[#f9fafb] hover:bg-[#eef8e1] hover:border-[#70AC1F]/50 text-[#111418] text-xs font-medium transition-all duration-150 cursor-pointer disabled:pointer-events-none disabled:opacity-60"
                aria-label="Back to categories"
              >
                <ArrowLeft
                  className="w-3.5 h-3.5 text-[#4b525d] group-hover:text-[#70AC1F] transition-transform duration-150 group-hover:-translate-x-0.5"
                  strokeWidth={2.3}
                />
                <span>Back to Categories</span>
              </button>

              <span className="text-[10px] sm:text-[11px] font-semibold tracking-[1.5px] uppercase text-[#6b7280] block mb-0.5">
                CUSTOMIZE YOUR CART
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-[#111418] leading-tight">
                {panelTitle}
              </h2>
              <p className="text-xs text-[#6b7280] mt-0.5 truncate">
                {activeTab === 'enclosureColors' && !selectedEnclosure
                  ? 'Select an enclosure first to unlock colors'
                  : `Selected: ${
                      activeTab === 'cartColor' || activeTab === 'color'
                        ? selectedColor.name
                        : activeTab === 'enclosure'
                          ? selectedEnclosure
                            ? selectedEnclosure.name
                            : 'None'
                          : activeTab === 'enclosureColors'
                            ? selectedEnclosureColor.name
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
                <TabOptionsRenderer {...rendererProps} />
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
