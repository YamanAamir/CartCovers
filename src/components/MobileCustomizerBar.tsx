import React from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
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
  onCloseDrawer: _onCloseDrawer,
  selectedOption,
  handleEnvToggle,
  studioIconSrc,
  envIconSrc,
  tabsList,
  activeTab,
  handleSelectTab,
  handlePrevTab,
  handleNextTab,
  mobileSliderRef,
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
          <div className="flex flex-col justify-center flex-1 w-full min-w-0 h-full overflow-hidden">
            <div
              ref={mobileSliderRef}
              className="w-full flex items-center gap-3.5 sm:gap-4 flex-1 overflow-x-auto overflow-y-hidden touch-pan-x no-scrollbar py-2 px-3.5 pr-5 justify-start"
            >
              {colorOptions.map((color) => {
                const isSelected = selectedColor.id === color.id;
                return (
                  <div
                    key={color.id}
                    data-active={isSelected ? 'true' : 'false'}
                    data-item-id={color.id}
                    className={`relative z-10 flex flex-col items-center shrink-0 origin-center transition-[transform,opacity] duration-200 ease-out will-change-transform ${
                      isSelected ? 'z-30 scale-105' : 'z-10'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        const idx = colorOptions.findIndex((c) => c.id === color.id);
                        if (idx >= 0) {
                          handleColorSwatchClick(idx, color);
                        }
                      }}
                      aria-label={`Select ${color.name}`}
                      className={`w-[56px] h-[42px] sm:w-[64px] sm:h-[48px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative ${
                        isSelected
                          ? 'border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
                          : 'border-[#fff]/40 hover:border-white/80 opacity-90'
                      }`}
                      style={{
                        backgroundColor: color.hex,
                        clipPath: CHAMFER_CLIP_PATH,
                      }}
                    />
                    {/* Layered 3D Offset Backplate matching desktop */}
                    <div
                      style={{
                        clipPath: CHAMFER_CLIP_PATH,
                        backgroundColor: isSelected ? 'rgba(210, 69, 62, 1)' : color.hex,
                        backgroundImage: isSelected
                          ? 'none'
                          : 'linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6))',
                      }}
                      className={`w-[56px] h-[42px] sm:w-[64px] sm:h-[48px] absolute -z-10 left-1.5 top-1.5 ${
                        isSelected ? '' : 'shadow-xl'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
            <div className="w-full text-center mt-1.5">
              <span className="text-white text-xs sm:text-sm font-['Kdam_Thmor_Pro'] tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                {selectedColor.name}
              </span>
            </div>
          </div>
        );

      case 'enclosure':
        return (
          <div className="flex flex-col justify-center flex-1 w-full min-w-0 h-full overflow-hidden">
            <div
              ref={mobileSliderRef}
              className="w-full flex items-center gap-4 sm:gap-5 flex-1 overflow-x-auto overflow-y-hidden touch-pan-x no-scrollbar py-1 px-5 justify-start"
            >
              {enclosureOptions.map((enc) => {
                const isSelected = selectedEnclosure !== null && selectedEnclosure.id === enc.id;
                return (
                  <div
                    key={enc.id}
                    data-active={isSelected ? 'true' : 'false'}
                    data-item-id={enc.id}
                    onClick={() => onSelectMobileEnclosure(enc, isSelected)}
                    className={`relative top-1 shrink-0 cursor-pointer select-none transition-all duration-300 ${
                      isSelected ? 'z-20' : 'z-10'
                    }`}
                  >
                    <div
                      className={`relative h-[78px] w-[235px] sm:w-[255px] flex overflow-visible rounded-[2px] transition-all duration-300 ${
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
          <div className="relative flex flex-col justify-center flex-1 w-full min-w-0 h-full overflow-hidden">
            {!selectedEnclosure ? (
              <div className="relative flex items-center justify-between py-2 px-3.5 text-left select-none">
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
                  className="w-full flex items-center gap-3.5 sm:gap-4 flex-1 overflow-x-auto overflow-y-hidden touch-pan-x no-scrollbar py-2 px-3.5 pr-5 justify-start"
                >
                  {enclosureColorOptions.map((color) => {
                    const isSelected = selectedEnclosureColor.id === color.id;
                    return (
                      <div
                        key={color.id}
                        data-active={isSelected ? 'true' : 'false'}
                        data-item-id={color.id}
                        className={`relative z-10 flex flex-col items-center shrink-0 origin-center transition-[transform,opacity] duration-200 ease-out will-change-transform ${
                          isSelected ? 'z-30 scale-105' : 'z-10'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            const idx = enclosureColorOptions.findIndex((c) => c.id === color.id);
                            if (idx >= 0) {
                              handleEnclosureColorSwatchClick(idx, color);
                            }
                          }}
                          aria-label={`Select ${color.name}`}
                          className={`w-[56px] h-[42px] sm:w-[64px] sm:h-[48px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative overflow-hidden ${
                            isSelected
                              ? 'border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
                              : 'border-[#fff]/40 hover:border-white/80 opacity-90'
                          }`}
                          style={{
                            background: color.patternCss || color.hex,
                            backgroundColor: color.hex,
                            clipPath: CHAMFER_CLIP_PATH,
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
                        {/* Layered 3D Offset Backplate matching desktop */}
                        <div
                          style={{
                            clipPath: CHAMFER_CLIP_PATH,
                            backgroundColor: isSelected
                              ? 'rgba(210, 69, 62, 1)'
                              : color.hex || '#18181A',
                            backgroundImage: isSelected
                              ? 'none'
                              : 'linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6))',
                          }}
                          className={`w-[56px] h-[42px] sm:w-[64px] sm:h-[48px] absolute -z-10 left-1.5 top-1.5 ${
                            isSelected ? '' : 'shadow-xl'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="w-full text-center mt-1.5">
                  <span className="text-white text-xs sm:text-sm font-['Kdam_Thmor_Pro'] tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                    {selectedEnclosureColor.name}
                  </span>
                </div>
              </>
            )}
          </div>
        );

      case 'seats':
        return (
          <div className="flex flex-col justify-center flex-1 w-full min-w-0 h-full overflow-hidden">
            <div
              ref={mobileSliderRef}
              className="w-full flex items-center gap-2.5 sm:gap-3 flex-1 overflow-x-auto overflow-y-hidden touch-pan-x no-scrollbar py-1 px-3.5 justify-start"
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
          <div className="flex flex-col justify-center flex-1 w-full min-w-0 h-full overflow-hidden">
            <div
              ref={mobileSliderRef}
              className="w-full flex items-center gap-2.5 sm:gap-3 flex-1 overflow-x-auto overflow-y-hidden touch-pan-x no-scrollbar py-1 px-3.5 justify-start"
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
          <div className="flex flex-col justify-center flex-1 w-full min-w-0 h-full overflow-hidden">
            <div
              ref={mobileSliderRef}
              className="w-full flex items-center gap-2.5 sm:gap-3 flex-1 overflow-x-auto overflow-y-hidden touch-pan-x no-scrollbar py-1 px-3.5 justify-start"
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
          <div className="flex flex-col justify-center flex-1 w-full min-w-0 h-full overflow-hidden">
            <div
              ref={mobileSliderRef}
              className="w-full flex items-center gap-4 sm:gap-5 flex-1 overflow-x-auto overflow-y-hidden touch-pan-x no-scrollbar py-1 px-5 justify-start"
            >
              {categoryConfig.items.map((item) => {
                const isSelected = selectedId === item.id;
                return (
                  <div
                    key={item.id}
                    data-active={isSelected ? 'true' : 'false'}
                    data-item-id={item.id}
                    onClick={() => onSelectUpgrade?.(activeTab, item.id)}
                    className={`relative top-1 shrink-0 cursor-pointer select-none transition-all duration-300 ${
                      isSelected ? 'z-20' : 'z-10'
                    }`}
                  >
                    <div
                      className={`relative h-[78px] w-[235px] sm:w-[255px] flex overflow-visible rounded-[2px] transition-all duration-300 ${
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
      <div className="relative flex md:hidden flex-col w-full h-[166px] min-h-[166px] max-h-[166px] bg-[#1B1D20] border-t border-[#262832] shadow-[0_-8px_30px_rgba(0,0,0,0.6)] pointer-events-auto overflow-hidden">
        {/* Floating Close Button */}
        {/* <button
          type="button"
          onClick={onCloseDrawer}
          aria-label="Close customizer"
          className="absolute top-2 right-2.5 z-30 p-1.5 text-white/70 hover:text-white bg-[#141518]/60 hover:bg-[#202227] rounded-full cursor-pointer transition-colors"
        >
          <X className="w-4 h-4 text-white hover:text-[#D2453E]" />
        </button> */}

        {/* 2. Middle Options Slider */}
        <div className="w-full pt-2 pb-1 flex flex-col justify-center h-[110px] min-h-[110px] max-h-[110px] overflow-hidden">
          <div className="flex items-center w-full h-full min-w-0 overflow-hidden">
            {renderMobileTabContent()}
          </div>
        </div>

        {/* 3. Prev / Next Buttons (Only Next on Tab Index 0, Chamfered shape + #D2453E / hover:#ad2b24) */}
        <div className="px-3 pb-3 pt-1 flex items-center gap-2 h-[56px] min-h-[56px] max-h-[56px] shrink-0">
          {!isFirstTab && (
            <button
              type="button"
              onClick={handlePrevTab}
              style={{ clipPath: CHAMFER_CLIP_PATH }}
              className="w-1/2 h-[42px] bg-[#D2453E] hover:bg-[#ad2b24] text-white px-4 uppercase text-sm tracking-wide flex items-center justify-between gap-2 transition-all duration-200 cursor-pointer group"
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
            } h-[42px] bg-[#D2453E] hover:bg-[#ad2b24] text-white px-4 uppercase text-sm tracking-wide flex items-center gap-2 transition-all duration-200 cursor-pointer group`}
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
