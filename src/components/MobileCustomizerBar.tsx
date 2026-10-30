import React, { useRef } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useDraggableScroll } from '../utils/useDraggableScroll';
import {
  UPGRADE_CATEGORIES,
  type TabType,
  type UpgradeTabType,
} from '../data/customizerConfig';
import type {
  ColorOption,
  EnclosureColorOption,
  EnclosureOption,
  SeatOption,
  WheelOption,
} from './CustomizerPage';
import type { CategoryTabItem } from './CategorySelectionOverlay';

export interface MobileAccessoryOption {
  id: string;
  name: string;
  price: number;
  icon: React.ComponentType<{ className?: string }>;
}

export interface MobileCustomizerBarProps {
  showDetailDrawer: boolean;
  isDetailDrawerVisible: boolean;
  onCloseDrawer: () => void;
  selectedOption: 'studio' | 'environment';
  handleEnvToggle: (isEnvironment: boolean) => void;
  studioIconSrc: string;
  envIconSrc: string;
  tabsList: CategoryTabItem[];
  activeTab: TabType;
  handleSelectTab: (tab: TabType) => void;
  handlePrevOption: () => void;
  handleNextOption: () => void;
  handlePrevTab: () => void;
  handleNextTab: () => void;
  mobileSliderRef: React.RefObject<HTMLDivElement | null>;
  handleTouchStart: (e: React.TouchEvent) => void;
  handleTouchEnd: (e: React.TouchEvent) => void;
  colorOptions: ColorOption[];
  selectedColor: ColorOption;
  handleColorSwatchClick: (trackIndex: number, color: ColorOption) => void;
  enclosureOptions: EnclosureOption[];
  selectedEnclosure: EnclosureOption | null;
  onSelectMobileEnclosure: (enc: EnclosureOption, isCurrentlySelected: boolean) => void;
  enclosureImageMap: Record<string, string>;
  defaultEnclosureImg: string;
  brandName: string;
  enclosureColorOptions: EnclosureColorOption[];
  selectedEnclosureColor: EnclosureColorOption;
  handleEnclosureColorSwatchClick: (trackIndex: number, color: EnclosureColorOption) => void;
  seatOptions: SeatOption[];
  selectedSeats: SeatOption;
  onSelectMobileSeat: (seat: SeatOption) => void;
  seatTabIconSrc: string;
  wheelOptions: WheelOption[];
  selectedWheel: WheelOption;
  onSelectMobileWheel: (wheel: WheelOption) => void;
  wheelTabIconSrc: string;
  accessoryOptions: MobileAccessoryOption[];
  selectedAccessories: string[];
  focusedAccessoryId: string;
  toggleAccessory: (id: string) => void;
  selectedUpgrades?: Record<UpgradeTabType, string>;
  onSelectUpgrade?: (category: UpgradeTabType, itemId: string) => void;
}

const CHAMFER_CLIP_PATH =
  'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)';

export const MobileCustomizerBar: React.FC<MobileCustomizerBarProps> = ({
  showDetailDrawer,
  isDetailDrawerVisible,
  onCloseDrawer,
  selectedOption,
  handleEnvToggle,
  studioIconSrc,
  envIconSrc,
  tabsList,
  activeTab,
  handleSelectTab,
  handlePrevOption,
  handleNextOption,
  handlePrevTab,
  handleNextTab,
  mobileSliderRef,
  handleTouchStart,
  handleTouchEnd,
  colorOptions,
  selectedColor,
  handleColorSwatchClick,
  enclosureOptions,
  selectedEnclosure,
  onSelectMobileEnclosure,
  enclosureImageMap,
  defaultEnclosureImg,
  brandName,
  enclosureColorOptions,
  selectedEnclosureColor,
  handleEnclosureColorSwatchClick,
  seatOptions,
  selectedSeats,
  onSelectMobileSeat,
  seatTabIconSrc,
  wheelOptions,
  selectedWheel,
  onSelectMobileWheel,
  wheelTabIconSrc,
  accessoryOptions,
  selectedAccessories,
  focusedAccessoryId,
  toggleAccessory,
  selectedUpgrades,
  onSelectUpgrade,
}) => {
  const mobileTabsRef = useRef<HTMLDivElement>(null);
  useDraggableScroll(mobileTabsRef, showDetailDrawer);
  useDraggableScroll(mobileSliderRef, `${activeTab}-${showDetailDrawer}`);

  if (!showDetailDrawer) return null;

  const enabledTabs = tabsList.filter(
    (t) =>
      !t.disabled &&
      (t.id === 'cartColor' || t.id === 'enclosure' || t.id === 'enclosureColors')
  );
  const currentTabIndex = enabledTabs.findIndex(
    (t) => t.id === (activeTab === 'color' ? 'cartColor' : activeTab)
  );
  const isFirstTab = currentTabIndex <= 0;

  const renderMobileTabContent = () => {
    switch (activeTab) {
      case 'cartColor':
      case 'color':
        return (
          <div className="flex flex-col flex-1 min-w-0">
            <div
              ref={mobileSliderRef}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="flex items-center gap-2 sm:gap-2.5 flex-1 overflow-x-auto no-scrollbar py-1 px-1 justify-start sm:justify-center"
            >
              {colorOptions.map((color) => {
                const isSelected = selectedColor.id === color.id;
                return (
                  <button
                    key={color.id}
                    data-active={isSelected ? 'true' : 'false'}
                    type="button"
                    onClick={() => {
                      const idx = colorOptions.findIndex((c) => c.id === color.id);
                      if (idx >= 0) {
                        const newTrack = 2 * colorOptions.length + idx;
                        handleColorSwatchClick(newTrack, color);
                      }
                    }}
                    aria-label={`Select ${color.name}`}
                    className={`shrink-0 cursor-pointer transition-all duration-200 ${
                      isSelected
                        ? 'w-12 h-12 sm:w-14 sm:h-14 border-2 border-[#D2453E] ring-2 ring-[#D2453E]/50 ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_12px_rgba(209,69,62,0.5)] z-10 scale-105'
                        : 'w-11 h-11 sm:w-12 sm:h-12 border border-[#444751] hover:border-white/70 opacity-80'
                    }`}
                    style={{ backgroundColor: color.hex }}
                  />
                );
              })}
            </div>
            <div className="w-full text-center mt-1">
              <span className="text-white text-xs sm:text-sm tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                {selectedColor.name}
              </span>
            </div>
          </div>
        );

      case 'enclosure':
        return (
          <div className="flex flex-col flex-1 min-w-0">
            <div
              ref={mobileSliderRef}
              className="flex items-center gap-3 sm:gap-4 flex-1 overflow-x-auto no-scrollbar py-2 px-10 justify-start"
            >
              {enclosureOptions.map((enc) => {
                const isSelected = selectedEnclosure !== null && selectedEnclosure.id === enc.id;
                return (
                  <div
                    key={enc.id}
                    data-active={isSelected ? 'true' : 'false'}
                    data-item-id={enc.id}
                    onClick={() => onSelectMobileEnclosure(enc, isSelected)}
                    className={`relative shrink-0 cursor-pointer select-none transition-all duration-300 py-1 ${
                      isSelected ? 'z-20' : 'z-10'
                    }`}
                  >
                    <div
                      className={`relative h-[82px] w-[235px] sm:w-[255px] flex overflow-visible rounded-[2px] transition-all duration-300 ${
                        isSelected
                          ? 'border border-[#B8312A] bg-gradient-to-r from-[#D2453E] via-[#D84B44] to-[#B8312A]'
                          : 'border border-[#444754] bg-gradient-to-r from-[#202227] via-[#272930] to-[#1E2024]'
                      }`}
                      style={{ transform: 'skewX(-20deg)' }}
                    >
                      <div
                        className={`w-[44%] relative -top-2 -left-2 h-[calc(85%+14px)] z-20 flex items-center justify-center border-r transition-all duration-300 overflow-hidden ${
                          isSelected ? 'bg-[#E2E4E9] border-r-[#26282E]' : 'bg-[#D5D7DC] border-r-[#383A43]'
                        }`}
                      >
                        <div className="w-full h-full flex items-center justify-center p-1 overflow-hidden">
                          <img
                            src={
                              enclosureImageMap[enc.imageKey || ''] ||
                              enclosureImageMap[enc.id] ||
                              defaultEnclosureImg
                            }
                            alt={enc.name}
                            className="w-full h-full object-contain mix-blend-multiply transition-transform duration-300"
                            style={{ transform: 'skewX(20deg) scale(0.92)' }}
                          />
                        </div>
                      </div>

                      <div
                        className="w-[56%] h-full flex flex-col justify-between py-2 px-2 transition-colors duration-300 bg-transparent"
                        style={{ transform: 'skewX(-1deg)' }}
                      >
                        <div className="flex flex-col justify-between gap-1 h-full w-full">
                          <div className="flex items-center justify-between" style={{ transform: 'skewX(11deg)' }}>
                            <span className="text-[9px] uppercase font-['Kdam_Thmor_Pro'] tracking-widest leading-none text-white">
                              {enc.brandTag || brandName.toUpperCase()}
                            </span>
                          </div>
                          <span
                            style={{ transform: 'skewX(11deg)' }}
                            className="text-[11px] sm:text-[12px] font-['Kdam_Thmor_Pro'] text-white leading-tight line-clamp-2"
                          >
                            {enc.name}
                          </span>
                          <div
                            className="flex items-center justify-between mt-auto pt-1"
                            style={{ transform: 'skewX(11deg)' }}
                          >
                            <span className="text-[13px] sm:text-[14px] font-['Kdam_Thmor_Pro'] text-white leading-none">
                              ${enc.price.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'enclosureColors':
        return (
          <div className="relative flex flex-col flex-1 min-w-0">
            {!selectedEnclosure ? (
              <div className="relative flex items-center justify-between py-2 px-3 text-left select-none">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-white text-xs font-['Kdam_Thmor_Pro'] tracking-wider uppercase truncate">
                        Enclosure Required
                      </span>
                    </div>
                    <p className="text-[#A1A5B0] text-[10px] leading-tight pt-1">
                      Select an enclosure first to customize its colors.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectTab('enclosure')}
                  style={{ clipPath: CHAMFER_CLIP_PATH }}
                  className="ml-2 shrink-0 bg-[#D2453E] hover:bg-[#ad2b24] text-white text-[10px] font-['Kdam_Thmor_Pro'] uppercase tracking-wider px-2.5 py-1.5 transition-all active:scale-95 cursor-pointer flex items-center gap-1"
                >
                  <span>Select</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <>
                <div
                  ref={mobileSliderRef}
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                  className="flex items-center gap-2 sm:gap-2.5 flex-1 overflow-x-auto no-scrollbar py-1 px-1 justify-start sm:justify-center"
                >
                  {enclosureColorOptions.map((color) => {
                    const isSelected = selectedEnclosureColor.id === color.id;
                    return (
                      <button
                        key={color.id}
                        data-active={isSelected ? 'true' : 'false'}
                        type="button"
                        onClick={() => {
                          const idx = enclosureColorOptions.findIndex((c) => c.id === color.id);
                          if (idx >= 0) {
                            const newTrack =
                              enclosureColorOptions.length <= 2
                                ? idx
                                : 2 * enclosureColorOptions.length + idx;
                            handleEnclosureColorSwatchClick(newTrack, color);
                          }
                        }}
                        aria-label={`Select ${color.name}`}
                        className={`shrink-0 cursor-pointer transition-all duration-200 overflow-hidden ${
                          isSelected
                            ? 'w-12 h-12 sm:w-14 sm:h-14 border-2 border-[#D2453E] ring-2 ring-[#D2453E]/50 ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_12px_rgba(209,69,62,0.5)] z-10 scale-105'
                            : 'w-11 h-11 sm:w-12 sm:h-12 border border-[#444751] hover:border-white/70 opacity-80'
                        }`}
                        style={{
                          background: color.patternCss || color.hex,
                          backgroundColor: color.hex,
                        }}
                      >
                        {color.imageSrc && (
                          <img
                            src={color.imageSrc}
                            alt={color.name}
                            draggable={false}
                            className="w-full h-full object-cover pointer-events-none select-none"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="w-full text-center mt-1">
                  <span className="text-white text-xs sm:text-sm font-semibold tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                    {selectedEnclosureColor.name}
                  </span>
                </div>
              </>
            )}
          </div>
        );

      case 'seats':
        return (
          <div className="flex flex-col flex-1 min-w-0">
            <div
              ref={mobileSliderRef}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="flex items-center gap-2 sm:gap-2.5 flex-1 overflow-x-auto no-scrollbar py-1 px-1 justify-start sm:justify-center"
            >
              {seatOptions.map((seat) => {
                const isSelected = selectedSeats.id === seat.id;
                return (
                  <button
                    key={seat.id}
                    data-active={isSelected ? 'true' : 'false'}
                    type="button"
                    onClick={() => onSelectMobileSeat(seat)}
                    className={`relative shrink-0 cursor-pointer flex items-center justify-center transition-all duration-200 ${
                      isSelected
                        ? 'w-12 h-12 sm:w-14 sm:h-14 border-2 border-[#D2453E] ring-2 ring-[#D2453E]/50 ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_12px_rgba(209,69,62,0.5)] z-10 scale-105'
                        : 'w-11 h-11 sm:w-12 sm:h-12 border border-[#444751] hover:border-white/70 opacity-80'
                    }`}
                    style={{
                      background:
                        seat.id === 'crimson-black'
                          ? 'linear-gradient(135deg, #731f24 50%, #1c1c1e 50%)'
                          : seat.swatchHex,
                    }}
                  >
                    <img src={seatTabIconSrc} alt="" className="w-5 h-5 opacity-40 filter brightness-150 drop-shadow" />
                  </button>
                );
              })}
            </div>
            <div className="w-full text-center mt-1">
              <span className="text-white text-xs sm:text-sm font-semibold tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                {selectedSeats.displayName || selectedSeats.colorName}{' '}
                {selectedSeats.price > 0 ? `(+$${selectedSeats.price})` : ''}
              </span>
            </div>
          </div>
        );

      case 'wheels':
        return (
          <div className="flex flex-col flex-1 min-w-0">
            <div
              ref={mobileSliderRef}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="flex items-center gap-2 sm:gap-2.5 flex-1 overflow-x-auto no-scrollbar py-1 px-1 justify-start sm:justify-center"
            >
              {wheelOptions.map((wh) => {
                const isSelected = selectedWheel.id === wh.id;
                return (
                  <button
                    key={wh.id}
                    data-active={isSelected ? 'true' : 'false'}
                    type="button"
                    onClick={() => onSelectMobileWheel(wh)}
                    className={`relative shrink-0 cursor-pointer flex items-center justify-center transition-all duration-200 ${
                      isSelected
                        ? 'w-12 h-12 sm:w-14 sm:h-14 border-2 border-[#D2453E] ring-2 ring-[#D2453E]/50 ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_12px_rgba(209,69,62,0.5)] z-10 scale-105'
                        : 'w-11 h-11 sm:w-12 sm:h-12 border border-[#444751] hover:border-white/70 opacity-80'
                    }`}
                    style={{ backgroundColor: wh.swatchHex }}
                  >
                    <img src={wheelTabIconSrc} alt="" className="w-5 h-5 object-contain filter invert opacity-90" />
                  </button>
                );
              })}
            </div>
            <div className="w-full text-center mt-1">
              <span className="text-white text-xs sm:text-sm font-semibold tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                {selectedWheel.displayName || selectedWheel.name}{' '}
                {selectedWheel.price > 0 ? `(+$${selectedWheel.price})` : ''}
              </span>
            </div>
          </div>
        );

      case 'accessories':
        return (
          <div className="flex flex-col flex-1 min-w-0">
            <div
              ref={mobileSliderRef}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="flex items-center gap-2 sm:gap-2.5 flex-1 overflow-x-auto no-scrollbar py-1 px-1 justify-start sm:justify-center"
            >
              {accessoryOptions.map((acc) => {
                const isChecked = selectedAccessories.includes(acc.id);
                const AccIcon = acc.icon;
                return (
                  <button
                    key={acc.id}
                    data-active={isChecked ? 'true' : 'false'}
                    type="button"
                    onClick={() => toggleAccessory(acc.id)}
                    className={`relative shrink-0 cursor-pointer flex items-center justify-center bg-[#1c1e24] transition-all duration-200 ${
                      isChecked
                        ? 'w-12 h-12 sm:w-14 sm:h-14 border-2 border-[#D2453E] ring-2 ring-[#D2453E]/50 ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_12px_rgba(209,69,62,0.5)] z-10 scale-105'
                        : 'w-11 h-11 sm:w-12 sm:h-12 border border-[#444751] hover:border-white/70 opacity-80'
                    }`}
                  >
                    <AccIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                    {isChecked && (
                      <span className="absolute top-1 left-1 w-3.5 h-3.5 bg-[#D2453E] text-white flex items-center justify-center text-[9px] shadow-sm">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="w-full text-center mt-1">
              {(() => {
                const focusedAcc =
                  accessoryOptions.find((a) => a.id === focusedAccessoryId) || accessoryOptions[0];
                return (
                  <span className="text-white text-xs sm:text-sm font-semibold tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                    {focusedAcc.name} (+${focusedAcc.price})
                  </span>
                );
              })()}
            </div>
          </div>
        );

      case 'lithiumBatteries':
      case 'liftKits':
      case 'acKits':
      case 'bodyKits':
      case 'cables':
      case 'chargers': {
        const categoryConfig = UPGRADE_CATEGORIES[activeTab];
        const selectedId = selectedUpgrades?.[activeTab] ?? categoryConfig.defaultSelectedId;
        return (
          <div className="flex flex-col flex-1 min-w-0">
            <div
              ref={mobileSliderRef}
              className="flex items-center gap-3 sm:gap-4 flex-1 overflow-x-auto no-scrollbar py-2 px-6 justify-start"
            >
              {categoryConfig.items.map((item) => {
                const isSelected = selectedId === item.id;
                return (
                  <div
                    key={item.id}
                    data-active={isSelected ? 'true' : 'false'}
                    data-item-id={item.id}
                    onClick={() => onSelectUpgrade?.(activeTab, item.id)}
                    className={`relative shrink-0 cursor-pointer select-none transition-all duration-300 py-1 ${
                      isSelected ? 'z-20' : 'z-10'
                    }`}
                  >
                    <div
                      className={`relative h-[82px] w-[235px] sm:w-[255px] flex overflow-visible rounded-[2px] transition-all duration-300 ${
                        isSelected
                          ? 'border border-[#B8312A] bg-gradient-to-r from-[#D2453E] via-[#D84B44] to-[#B8312A]'
                          : 'border border-[#444754] bg-gradient-to-r from-[#202227] via-[#272930] to-[#1E2024]'
                      }`}
                      style={{ transform: 'skewX(-20deg)' }}
                    >
                      <div
                        className={`w-[44%] relative -top-2 -left-2 h-[calc(85%+14px)] z-20 flex items-center justify-center border-r transition-all duration-300 overflow-hidden ${
                          isSelected ? 'bg-[#E2E4E9] border-r-[#26282E]' : 'bg-[#D5D7DC] border-r-[#383A43]'
                        }`}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover transition-transform duration-300"
                          style={{ transform: 'skewX(20deg) scale(0.92)' }}
                        />
                      </div>

                      <div
                        className="w-[56%] h-full flex flex-col justify-between py-2 px-2 transition-colors duration-300 bg-transparent"
                        style={{ transform: 'skewX(-1deg)' }}
                      >
                        <div className="flex flex-col justify-between gap-1 h-full w-full">
                          <span
                            className="text-[9px] uppercase font-['Kdam_Thmor_Pro'] tracking-widest leading-none text-white"
                            style={{ transform: 'skewX(11deg)' }}
                          >
                            {item.tag}
                          </span>
                          <span
                            style={{ transform: 'skewX(11deg)' }}
                            className="text-[11px] sm:text-[12px] font-['Kdam_Thmor_Pro'] text-white leading-tight line-clamp-2"
                          >
                            {item.name}
                          </span>
                          <div
                            className="flex items-center justify-between mt-auto pt-1"
                            style={{ transform: 'skewX(11deg)' }}
                          >
                            <span className="text-[12px] sm:text-[13px] font-['Kdam_Thmor_Pro'] text-white leading-none">
                              {item.price > 0 ? `+$${item.price.toFixed(2)}` : 'Included'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div
      className={`flex md:hidden flex-col items-center w-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isDetailDrawerVisible
          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
          : 'opacity-0 translate-y-6 scale-[0.98] pointer-events-none'
      }`}
    >
      {/* Mobile Studio / Golf Course Toggle with Sliding Chamfered Indicator */}
      <div className="flex md:hidden pointer-events-auto mb-1.5 z-30 select-none shadow-xl">
        <div
          className="relative flex items-center h-[34px] w-[108px] overflow-hidden bg-[#222428] shadow-lg"
          role="group"
          aria-label="Toggle Environment Mobile"
          style={{ clipPath: CHAMFER_CLIP_PATH }}
        >
          {/* Sliding Solid Red Chamfered Active Background Indicator */}
          <div
            className="absolute top-0 bottom-0 left-0 w-1/2 bg-[#D2453E] transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform pointer-events-none"
            style={{
              clipPath: CHAMFER_CLIP_PATH,
              transform:
                selectedOption === 'environment' ? 'translateX(100%)' : 'translateX(0%)',
            }}
          />

          {/* Studio Option Button */}
          <button
            type="button"
            onClick={() => handleEnvToggle(false)}
            aria-pressed={selectedOption === 'studio'}
            className={`group relative z-10 w-1/2 h-full flex items-center justify-center px-2.5 cursor-pointer select-none transition-colors duration-200 active:scale-[0.98] ${
              selectedOption === 'studio' ? 'text-white' : 'text-[#8b919d] hover:text-white'
            }`}
          >
            <img
              src={studioIconSrc}
              alt="Studio"
              className={`w-4 h-4 object-contain shrink-0 transition-all duration-200 ${
                selectedOption === 'studio'
                  ? 'brightness-100 opacity-100 filter drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]'
                  : 'opacity-65 group-hover:opacity-100 brightness-90'
              }`}
            />
          </button>

          {/* Golf Course Option Button */}
          <button
            type="button"
            onClick={() => handleEnvToggle(true)}
            aria-pressed={selectedOption === 'environment'}
            className={`group relative z-10 w-1/2 h-full flex items-center justify-center px-2.5 cursor-pointer select-none transition-colors duration-200 active:scale-[0.98] ${
              selectedOption === 'environment' ? 'text-white' : 'text-[#8b919d] hover:text-white'
            }`}
          >
            <img
              src={envIconSrc}
              alt="Golf Course"
              className={`w-5 h-5 object-contain shrink-0 transition-all duration-200 ${
                selectedOption === 'environment'
                  ? 'brightness-100 opacity-100 filter drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]'
                  : 'opacity-65 group-hover:opacity-100 brightness-90'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Mobile Dedicated Customizer Bar */}
      <div className="relative flex md:hidden flex-col w-full bg-[#1B1D20] border-t border-[#262832] shadow-[0_-8px_30px_rgba(0,0,0,0.6)] pointer-events-auto overflow-hidden">
        {/* 1. Mobile Tab Bar + Close Button */}
        <div className="flex items-center justify-between w-full bg-[#16171b] border-b border-[#2e313b] pr-2">
          <div
            ref={mobileTabsRef}
            className="flex items-center overflow-x-auto no-scrollbar flex-1 min-w-0 px-1 py-0.5"
          >
            {tabsList.map((tab) => {
              const isActive =
                activeTab === tab.id || (activeTab === 'color' && tab.id === 'cartColor');
              const isTabDisabled =
                Boolean(tab.disabled) ||
                (tab.id !== 'cartColor' &&
                  tab.id !== 'enclosure' &&
                  tab.id !== 'enclosureColors');
              const tabLabel =
                tab.id === 'cartColor'
                  ? 'Color'
                  : tab.id === 'enclosure'
                    ? 'Enclosure'
                    : tab.id === 'enclosureColors'
                      ? 'Enclo Color'
                      : tab.id === 'accessories'
                        ? 'Accs'
                        : tab.label;
              return (
                <button
                  key={tab.id}
                  type="button"
                  disabled={isTabDisabled}
                  onClick={() => {
                    if (isTabDisabled) return;
                    handleSelectTab(tab.id);
                  }}
                  className={`relative shrink-0 flex flex-col items-center justify-center py-1 px-2 min-w-[60px] sm:min-w-[68px] text-[10px] font-semibold transition-all whitespace-nowrap ${
                    isTabDisabled
                      ? 'opacity-35 cursor-not-allowed text-[#6c727f] bg-transparent'
                      : isActive
                        ? 'bg-[#D2453E] hover:bg-[#ad2b24] text-white shadow-md cursor-pointer'
                        : 'bg-transparent text-[#8b919d] hover:text-white cursor-pointer'
                  }`}
                  style={!isTabDisabled && isActive ? { clipPath: CHAMFER_CLIP_PATH } : undefined}
                >
                  <img
                    src={tab.iconSrc}
                    alt={tabLabel}
                    className={`w-5 h-5 sm:w-6 sm:h-6 object-contain mb-0.5 transition-all ${
                      isTabDisabled
                        ? 'opacity-40 grayscale'
                        : isActive
                          ? 'brightness-100 opacity-100'
                          : 'opacity-65 brightness-90'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onCloseDrawer}
            aria-label="Close customizer"
            className="ml-1 p-1 text-[#8b919d] hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4 text-white hover:text-[#D2453E]" />
          </button>
        </div>

        {/* 2. Middle Options Slider with Left & Right Transparent Arrows */}
        <div className="w-full px-1.5 sm:px-3 py-1.5 flex flex-col">
          <div className="flex items-center justify-between w-full gap-1 sm:gap-2">
            {/* Left Arrow Button */}
            <button
              type="button"
              onClick={handlePrevOption}
              aria-label="Previous option"
              className="w-7 h-9 sm:w-8 sm:h-10 shrink-0 bg-transparent flex items-center justify-center cursor-pointer active:scale-90 transition-all text-white/75 hover:text-white z-20"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
            </button>

            {renderMobileTabContent()}

            {/* Right Arrow Button */}
            <button
              type="button"
              onClick={handleNextOption}
              aria-label="Next option"
              className="w-7 h-9 sm:w-8 sm:h-10 shrink-0 bg-transparent flex items-center justify-center cursor-pointer active:scale-90 transition-all text-white/75 hover:text-white z-20"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* 3. Prev / Next Buttons (Only Next on Tab Index 0, Chamfered shape + #D2453E / hover:#ad2b24) */}
        <div className="px-3 pb-3 pt-1 flex items-center gap-2">
          {!isFirstTab && (
            <button
              type="button"
              onClick={handlePrevTab}
              style={{ clipPath: CHAMFER_CLIP_PATH }}
              className="w-1/2 bg-[#D2453E] hover:bg-[#ad2b24] text-white py-2.5 px-4 uppercase text-sm tracking-wide flex items-center justify-between gap-2 transition-all duration-200 cursor-pointer group"
            >
              <ArrowLeft className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:-translate-x-1" />
              <span>Prev</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleNextTab}
            style={{ clipPath: CHAMFER_CLIP_PATH }}
            className={`${
              isFirstTab ? 'w-full justify-center' : 'w-1/2 justify-between'
            } bg-[#D2453E] hover:bg-[#ad2b24] text-white py-2.5 px-4 uppercase text-sm tracking-wide flex items-center gap-2 transition-all duration-200 cursor-pointer group`}
          >
            <span>Next</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MobileCustomizerBar;
