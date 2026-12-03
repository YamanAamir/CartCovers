import React from 'react';
import { ArrowLeft, ArrowRight, Box, Check, Lock } from 'lucide-react';
import { useDraggableScroll } from '../utils/useDraggableScroll';
import {
  UPGRADE_CATEGORIES,
  WHEEL_IMAGE_MAP,
  type AccessoryOption,
  type TabType,
  type UpgradeTabType,
} from '../data/customizerConfig';
import { BRAND_GROUPS, type BrandGroup, type CartModelItem } from './BrandSelector';
import type {
  ColorOption,
  EnclosureColorOption,
  EnclosureOption,
  SeatOption,
  WheelOption,
} from './CustomizerPage';
import type { CategoryTabItem } from './CategorySelectionOverlay';

export interface MobileCustomizerBarProps {
  showDetailDrawer: boolean;
  isDetailDrawerVisible: boolean;
  onCloseDrawer: () => void;
  selectedOption: 'studio' | 'environment';
  handleEnvToggle: (isEnvironment: boolean) => void;
  tabsList: CategoryTabItem[];
  activeTab: TabType;
  handleSelectTab: (tab: TabType) => void;
  handlePrevTab: () => void;
  handleNextTab: () => void;
  mobileSliderRef: React.RefObject<HTMLDivElement | null>;
  brandGroups?: BrandGroup[];
  activeCartId: string;
  onSelectCartModel: (model: CartModelItem) => void;
  isSwitchingCart?: boolean;
  colorOptions: ColorOption[];
  selectedColor: ColorOption;
  handleColorSwatchClick: (trackIndex: number, color: ColorOption) => void;
  enclosureOptions: EnclosureOption[];
  selectedEnclosure: EnclosureOption | null;
  onSelectMobileEnclosure: (enc: EnclosureOption, isCurrentlySelected: boolean) => void;
  enclosureImageMap: Record<string, string>;
  defaultEnclosureImg: string;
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
  accessoryOptions: AccessoryOption[];
  selectedAccessories: string[];
  toggleAccessory: (id: string) => void;
  selectedUpgrades?: Record<UpgradeTabType, string>;
  onSelectUpgrade?: (category: UpgradeTabType, itemId: string) => void;
}

const GolfCourseMiniIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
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

interface MobileHorizontalOptionCardProps {
  id: string;
  name: string;
  priceLabel?: string;
  imageSrc?: string;
  icon?: React.ComponentType<{ className?: string }>;
  isSelected: boolean;
  disabled?: boolean;
  locked?: boolean;
  onClick: () => void;
}

const MobileHorizontalOptionCard: React.FC<MobileHorizontalOptionCardProps> = ({
  id,
  name,
  priceLabel,
  imageSrc,
  icon: ItemIcon,
  isSelected,
  disabled = false,
  locked = false,
  onClick,
}) => {
  const isDisabled = disabled || locked;
  return (
    <button
      type="button"
      data-active={isSelected ? 'true' : 'false'}
      data-item-id={id}
      disabled={isDisabled}
      onClick={isDisabled ? undefined : onClick}
      className={`relative shrink-0 h-[82px] w-[215px] sm:w-[235px] rounded-[12px] p-2.5 flex items-center gap-3 text-left transition-all duration-200 select-none shadow-[0_4px_14px_rgba(0,0,0,0.06)] ${
        locked
          ? 'bg-[#f8f9fa] border border-[#e5e7eb] opacity-60 cursor-not-allowed'
          : isSelected
            ? 'bg-[#dff1ca] border-[1.5px] border-[#7BB628] cursor-pointer'
            : 'bg-white border border-[#e2e5ea] hover:border-[#7BB628]/60 cursor-pointer'
      } ${disabled && !locked ? 'opacity-60 cursor-wait' : ''}`}
    >
      <div
        className={`w-[62px] h-[62px] rounded-[8px] border shrink-0 flex items-center justify-center overflow-hidden p-1 ${
          locked
            ? 'bg-[#f1f3f5] border-[#e5e7eb] grayscale'
            : isSelected
              ? 'bg-white border-[#7BB628]/40'
              : 'bg-[#f8faf5] border-[#eceef1]'
        }`}
      >
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={name}
            draggable={false}
            className="w-full h-full object-contain pointer-events-none"
          />
        ) : ItemIcon ? (
          <ItemIcon
            className={`w-6 h-6 ${
              locked ? 'text-[#8c939f]' : isSelected ? 'text-[#5a8c18]' : 'text-[#4b525d]'
            }`}
          />
        ) : null}
      </div>

      <div className="flex-1 min-w-0 flex flex-col justify-center">
        <span
          className={`text-xs font-bold leading-snug line-clamp-2 ${
            locked ? 'text-[#5b626e]' : 'text-[#111418]'
          }`}
        >
          {name}
        </span>
        {priceLabel && (
          <span
            className={`text-[11px] font-semibold mt-1 leading-none ${
              locked ? 'text-[#8c939f]' : isSelected ? 'text-[#4e8012]' : 'text-[#6b7280]'
            }`}
          >
            {priceLabel}
          </span>
        )}
      </div>

      {locked ? (
        <span
          className="w-5 h-5 rounded-full bg-[#e5e7eb] text-[#6b7280] flex items-center justify-center shrink-0"
          title="Locked"
        >
          <Lock className="w-3 h-3 stroke-[2.2]" />
        </span>
      ) : isSelected ? (
        <span className="w-5 h-5 rounded-full bg-[#7BB628] text-white flex items-center justify-center shrink-0 shadow-xs">
          <Check className="w-3 h-3 stroke-[3]" />
        </span>
      ) : (
        <span className="w-5 h-5 rounded-full border-[1.5px] border-[#b8bec7] bg-white shrink-0" />
      )}
    </button>
  );
};

export const MobileCustomizerBar: React.FC<MobileCustomizerBarProps> = ({
  showDetailDrawer,
  isDetailDrawerVisible,
  selectedOption,
  handleEnvToggle,
  tabsList,
  activeTab,
  handleSelectTab,
  handlePrevTab,
  handleNextTab,
  mobileSliderRef,
  brandGroups = BRAND_GROUPS,
  activeCartId,
  onSelectCartModel,
  isSwitchingCart = false,
  colorOptions,
  selectedColor,
  handleColorSwatchClick,
  enclosureOptions,
  selectedEnclosure,
  onSelectMobileEnclosure,
  enclosureImageMap,
  defaultEnclosureImg,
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
  toggleAccessory,
  selectedUpgrades,
  onSelectUpgrade,
}) => {
  useDraggableScroll(mobileSliderRef, `${activeTab}-${showDetailDrawer}`);

  if (!showDetailDrawer) return null;

  const enabledTabs = tabsList.filter((t) => !t.disabled);
  const currentTabIndex = enabledTabs.findIndex(
    (t) => t.id === (activeTab === 'color' ? 'cartColor' : activeTab)
  );
  const isFirstTab = currentTabIndex <= 0;
  const isLastTab = currentTabIndex >= enabledTabs.length - 1;

  const renderMobileTabContent = () => {
    switch (activeTab) {
      case 'carts': {
        const totalModels = brandGroups.reduce((sum, g) => sum + g.models.length, 0);
        return (
          <div className="flex flex-col justify-center flex-1 w-full min-w-0 h-full overflow-hidden">
            <div
              ref={mobileSliderRef}
              className={`w-full flex items-center gap-3 flex-1 overflow-x-auto overflow-y-hidden touch-pan-x no-scrollbar py-1.5 px-3.5 ${
                totalModels <= 1 ? 'justify-center' : 'justify-start'
              }`}
            >
              {brandGroups.map((group, groupIndex) => (
                <React.Fragment key={group.id}>
                  {groupIndex > 0 && (
                    <div
                      aria-hidden="true"
                      className="shrink-0 h-[56px] w-[1.5px] rounded-full bg-gradient-to-b from-transparent via-[#7BB628]/55 to-transparent"
                    />
                  )}
                  {group.models.map((cartModel) => {
                    const isSelected = activeCartId.toLowerCase() === cartModel.id.toLowerCase();
                    return (
                      <MobileHorizontalOptionCard
                        key={cartModel.id}
                        id={cartModel.id}
                        name={cartModel.modelTitle}
                        imageSrc={cartModel.cartImage}
                        isSelected={isSelected}
                        disabled={isSwitchingCart}
                        onClick={() => {
                          if (!isSelected && !isSwitchingCart) {
                            onSelectCartModel(cartModel);
                          }
                        }}
                      />
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        );
      }

      case 'cartColor':
      case 'color':
        return (
          <div className="flex flex-col justify-center flex-1 w-full min-w-0 h-full overflow-hidden">
            <div
              ref={mobileSliderRef}
              className="w-full flex items-center gap-3 flex-1 overflow-x-auto overflow-y-hidden touch-pan-x no-scrollbar py-2 px-4 justify-start"
            >
              {colorOptions.map((color) => {
                const isSelected = selectedColor.id === color.id;
                return (
                  <button
                    key={color.id}
                    type="button"
                    data-active={isSelected ? 'true' : 'false'}
                    data-item-id={color.id}
                    onClick={() => {
                      const idx = colorOptions.findIndex((c) => c.id === color.id);
                      if (idx >= 0) {
                        handleColorSwatchClick(idx, color);
                      }
                    }}
                    aria-label={`Select ${color.name}`}
                    className={`relative shrink-0 w-[56px] h-[44px] rounded-[10px] cursor-pointer transition-all duration-150 flex items-center justify-center ${
                      isSelected
                        ? 'ring-2 ring-[#7BB628] ring-offset-2 ring-offset-white scale-105 shadow-md'
                        : 'border border-black/15 opacity-90 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: color.hex }}
                  >
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-[#7BB628] text-white flex items-center justify-center shadow-sm border border-white">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="w-full text-center pb-0.5">
              <span className="text-[#111418] text-xs font-semibold font-['Poppins',sans-serif] tracking-wide">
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
              className={`w-full flex items-center gap-3 flex-1 overflow-x-auto overflow-y-hidden touch-pan-x no-scrollbar py-1.5 px-3.5 ${
                enclosureOptions.length <= 1 ? 'justify-center' : 'justify-start'
              }`}
            >
              {enclosureOptions.map((enc) => {
                const isSelected = selectedEnclosure !== null && selectedEnclosure.id === enc.id;
                const imageSrc =
                  enclosureImageMap[enc.imageKey || ''] ||
                  enclosureImageMap[enc.id] ||
                  defaultEnclosureImg;
                return (
                  <MobileHorizontalOptionCard
                    key={enc.id}
                    id={enc.id}
                    name={enc.name}
                    priceLabel={`$${enc.price.toFixed(2)}`}
                    imageSrc={imageSrc}
                    isSelected={isSelected}
                    onClick={() => onSelectMobileEnclosure(enc, isSelected)}
                  />
                );
              })}
            </div>
          </div>
        );

      case 'enclosureColors':
        return (
          <div className="relative flex flex-col justify-center flex-1 w-full min-w-0 h-full overflow-hidden">
            {!selectedEnclosure ? (
              <div className="relative flex items-center justify-between py-2 px-4 text-left select-none">
                <div className="min-w-0 flex-1 pr-3">
                  <span className="text-[#111418] text-xs font-bold font-['Poppins',sans-serif] uppercase tracking-wider block">
                    Enclosure Required
                  </span>
                  <p className="text-[#6b7280] text-[11px] leading-snug mt-0.5">
                    Select an enclosure first to customize its colors.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectTab('enclosure')}
                  className="shrink-0 rounded-[8px] bg-[#70AC1F] hover:bg-[#5e9418] text-white text-xs font-semibold font-['Poppins',sans-serif] uppercase tracking-wider px-3 py-2 transition-all active:scale-95 cursor-pointer flex items-center gap-1"
                >
                  <span>Select</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <>
                <div
                  ref={mobileSliderRef}
                  className="w-full flex items-center gap-3 flex-1 overflow-x-auto overflow-y-hidden touch-pan-x no-scrollbar py-2 px-4 justify-start"
                >
                  {enclosureColorOptions.map((color) => {
                    const isSelected = selectedEnclosureColor.id === color.id;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        data-active={isSelected ? 'true' : 'false'}
                        data-item-id={color.id}
                        onClick={() => {
                          const idx = enclosureColorOptions.findIndex((c) => c.id === color.id);
                          if (idx >= 0) {
                            handleEnclosureColorSwatchClick(idx, color);
                          }
                        }}
                        aria-label={`Select ${color.name}`}
                        className={`relative shrink-0 w-[56px] h-[44px] rounded-[10px] overflow-hidden cursor-pointer transition-all duration-150 flex items-center justify-center ${
                          isSelected
                            ? 'ring-2 ring-[#7BB628] ring-offset-2 ring-offset-white scale-105 shadow-md'
                            : 'border border-black/15 opacity-90 hover:opacity-100'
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
                        {isSelected && (
                          <span className="absolute w-5 h-5 rounded-full bg-[#7BB628] text-white flex items-center justify-center shadow-sm border border-white">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="w-full text-center pb-0.5">
                  <span className="text-[#111418] text-xs font-semibold font-['Poppins',sans-serif] tracking-wide">
                    {selectedEnclosureColor.name}
                    {selectedEnclosureColor.price > 0
                      ? ` (+$${selectedEnclosureColor.price.toFixed(2)})`
                      : ''}
                  </span>
                </div>
              </>
            )}
          </div>
        );

      case 'accessories':
        return (
          <div className="flex flex-col justify-center flex-1 w-full min-w-0 h-full overflow-hidden">
            <div
              ref={mobileSliderRef}
              className="w-full flex items-center gap-3 flex-1 overflow-x-auto overflow-y-hidden touch-pan-x no-scrollbar py-1.5 px-3.5 justify-start"
            >
              {accessoryOptions.map((acc) => {
                const isLocked = Boolean(acc.disabled);
                const isChecked = !isLocked && selectedAccessories.includes(acc.id);
                return (
                  <MobileHorizontalOptionCard
                    key={acc.id}
                    id={acc.id}
                    name={acc.name}
                    priceLabel={isLocked ? 'Locked' : `$${acc.price.toFixed(2)}`}
                    imageSrc={acc.image}
                    icon={acc.icon}
                    isSelected={isChecked}
                    locked={isLocked}
                    onClick={() => {
                      if (!isLocked) toggleAccessory(acc.id);
                    }}
                  />
                );
              })}
            </div>
          </div>
        );

      case 'seats':
        return (
          <div className="flex flex-col justify-center flex-1 w-full min-w-0 h-full overflow-hidden">
            <div
              ref={mobileSliderRef}
              className="w-full flex items-center gap-3 flex-1 overflow-x-auto overflow-y-hidden touch-pan-x no-scrollbar py-2 px-4 justify-start"
            >
              {seatOptions.map((seat) => {
                const isSelected = selectedSeats.id === seat.id;
                return (
                  <button
                    key={seat.id}
                    type="button"
                    onClick={() => onSelectMobileSeat(seat)}
                    className={`relative shrink-0 w-[52px] h-[44px] rounded-[10px] cursor-pointer flex items-center justify-center transition-all duration-150 ${
                      isSelected
                        ? 'ring-2 ring-[#7BB628] ring-offset-2 ring-offset-white scale-105'
                        : 'border border-black/15 opacity-90'
                    }`}
                    style={{
                      background:
                        seat.id === 'crimson-black'
                          ? 'linear-gradient(135deg, #731f24 50%, #1c1c1e 50%)'
                          : seat.swatchHex,
                    }}
                  >
                    <img
                      src={seatTabIconSrc}
                      alt=""
                      className="w-5 h-5 opacity-45 filter brightness-150"
                    />
                  </button>
                );
              })}
            </div>
            <div className="w-full text-center pb-0.5">
              <span className="text-[#111418] text-xs font-semibold tracking-wide">
                {selectedSeats.displayName || selectedSeats.colorName}
              </span>
            </div>
          </div>
        );

      case 'wheels':
        return (
          <div className="flex flex-col justify-center flex-1 w-full min-w-0 h-full overflow-hidden">
            <div
              ref={mobileSliderRef}
              className="w-full flex items-center gap-3 flex-1 overflow-x-auto overflow-y-hidden touch-pan-x no-scrollbar py-1.5 px-3.5 justify-start"
            >
              {wheelOptions.map((wh) => {
                const isSelected = selectedWheel.id === wh.id;
                const wheelImg = WHEEL_IMAGE_MAP[wh.id] || wheelTabIconSrc;
                return (
                  <MobileHorizontalOptionCard
                    key={wh.id}
                    id={wh.id}
                    name={wh.name}
                    priceLabel={wh.price > 0 ? `$${wh.price.toFixed(2)}` : 'Included'}
                    imageSrc={wheelImg}
                    isSelected={isSelected}
                    onClick={() => onSelectMobileWheel(wh)}
                  />
                );
              })}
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
              className="w-full flex items-center gap-3 flex-1 overflow-x-auto overflow-y-hidden touch-pan-x no-scrollbar py-1.5 px-3.5 justify-start"
            >
              {categoryConfig.items.map((item) => (
                <MobileHorizontalOptionCard
                  key={item.id}
                  id={item.id}
                  name={item.name}
                  priceLabel={item.price > 0 ? `$${item.price.toFixed(2)}` : 'Included'}
                  imageSrc={item.image}
                  isSelected={selectedId === item.id}
                  onClick={() => onSelectUpgrade?.(activeTab, item.id)}
                />
              ))}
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
      className={`flex md:hidden absolute bottom-0 left-0 right-0 z-30 flex-col items-center w-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isDetailDrawerVisible
          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
          : 'opacity-0 translate-y-6 scale-[0.98] pointer-events-none'
      }`}
    >
      {/* Mobile Studio / Golf Course Floating Toggle Pill (CartCovers Theme) */}
      <div className="flex md:hidden pointer-events-auto mb-2 z-30 select-none">
        <div
          className="relative flex items-center h-[36px] w-[112px] p-1 rounded-[8px] bg-[#3c4d3f]/95 backdrop-blur-md border border-white/15 shadow-[0_6px_20px_rgba(0,0,0,0.28)]"
          role="group"
          aria-label="Toggle Environment Mobile"
        >
          {/* Sliding Green Indicator */}
          <div
            className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-[5px] bg-[#94DF25] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform pointer-events-none shadow-xs"
            style={{
              transform:
                selectedOption === 'environment' ? 'translateX(100%)' : 'translateX(0%)',
            }}
          />

          <button
            type="button"
            onClick={() => handleEnvToggle(false)}
            aria-pressed={selectedOption === 'studio'}
            aria-label="Studio environment"
            className={`relative z-10 w-1/2 h-full flex items-center justify-center cursor-pointer transition-colors duration-200 ${
              selectedOption === 'studio' ? 'text-[#111418]' : 'text-white/85 hover:text-white'
            }`}
          >
            <Box className="w-4 h-4" strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={() => handleEnvToggle(true)}
            aria-pressed={selectedOption === 'environment'}
            aria-label="Golf course environment"
            className={`relative z-10 w-1/2 h-full flex items-center justify-center cursor-pointer transition-colors duration-200 ${
              selectedOption === 'environment'
                ? 'text-[#111418]'
                : 'text-white/85 hover:text-white'
            }`}
          >
            <GolfCourseMiniIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mobile Bottom White Customizer Bar (CartCovers Theme) */}
      <div className="relative flex md:hidden flex-col w-full h-[166px] min-h-[166px] max-h-[166px] bg-white border-t border-[#e2e5ea] rounded-t-[16px] shadow-[0_-8px_30px_rgba(0,0,0,0.16)] pointer-events-auto overflow-hidden">
        {/* Options Slider */}
        <div className="w-full pt-2 pb-1 flex flex-col justify-center h-[108px] min-h-[108px] max-h-[108px] overflow-hidden">
          <div className="flex items-center w-full h-full min-w-0 overflow-hidden">
            {renderMobileTabContent()}
          </div>
        </div>

        {/* Prev / Next Action Buttons */}
        <div
          className={`px-3 pb-3 pt-1 flex items-center gap-2.5 h-[58px] min-h-[58px] max-h-[58px] shrink-0 transition-opacity ${
            isSwitchingCart ? 'pointer-events-none opacity-60' : ''
          }`}
        >
          {!isFirstTab && (
            <button
              type="button"
              onClick={handlePrevTab}
              className="flex-1 h-[42px] rounded-[8px] bg-white hover:bg-[#f3f4f6] border border-[#d1d5db] text-[#111418] px-4 uppercase text-xs font-semibold tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer group"
            >
              <ArrowLeft className="w-4 h-4 stroke-[2.3] transition-transform duration-200 group-hover:-translate-x-0.5" />
              <span>Prev</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleNextTab}
            className={`${
              isFirstTab ? 'w-full' : 'flex-[1.25]'
            } h-[42px] rounded-[8px] bg-[#70AC1F] hover:bg-[#5e9418] active:bg-[#4e7c12] text-white px-4 uppercase text-xs font-semibold tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs group`}
          >
            <span>{isLastTab ? 'View Cart' : 'Next'}</span>
            <ArrowRight className="w-4 h-4 stroke-[2.3] transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MobileCustomizerBar;
