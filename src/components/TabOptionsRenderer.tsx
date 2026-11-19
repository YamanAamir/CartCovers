import React from 'react';
import { Check } from 'lucide-react';
import {
  ACCESSORY_OPTIONS,
  DEFAULT_ENCLOSURE_IMG,
  ENCLOSURE_IMAGE_MAP,
  SEAT_TAB_ICON_SRC,
  UPGRADE_CATEGORIES,
  WHEEL_IMAGE_MAP,
  WHEEL_TAB_ICON_SRC,
  type TabType,
  type UpgradeTabType,
} from '../data/customizerConfig';
import type {
  CartColorConfig,
  CartEnclosureConfig,
  CartSeatConfig,
  CartWheelConfig,
  EnclosureColorConfig,
} from '../data';

export interface LoopedCarouselColorItem<T> {
  uniqueKey: string;
  trackIndex: number;
  colorIndex: number;
  color: T;
}

export interface TabOptionsRendererProps {
  activeTab: TabType;
  brandName: string;
  // Cart Colors
  loopedColorItems: LoopedCarouselColorItem<CartColorConfig>[];
  colorTrackIndex: number;
  onSelectColorSwatch: (trackIndex: number, color: CartColorConfig) => void;
  // Enclosures
  enclosureOptions: CartEnclosureConfig[];
  selectedEnclosure: CartEnclosureConfig | null;
  onToggleEnclosure: (enc: CartEnclosureConfig, isSelected: boolean) => void;
  // Enclosure Colors
  loopedEnclosureColorItems: LoopedCarouselColorItem<EnclosureColorConfig>[];
  enclosureColorTrackIndex: number;
  onSelectEnclosureColorSwatch: (trackIndex: number, color: EnclosureColorConfig) => void;
  // Seats
  seatOptions: CartSeatConfig[];
  selectedSeats: CartSeatConfig;
  onSelectSeat: (seat: CartSeatConfig) => void;
  // Wheels
  wheelOptions: CartWheelConfig[];
  selectedWheel: CartWheelConfig;
  onSelectWheel: (wheel: CartWheelConfig) => void;
  // Accessories
  selectedAccessories: string[];
  focusedAccessoryId: string;
  onToggleAccessory: (accessoryId: string) => void;
  // Upgrade Categories (Lithium, Lift Kits, AC Kits, Body Kits, Cables, Chargers)
  selectedUpgrades: Record<UpgradeTabType, string>;
  onSelectUpgrade: (category: UpgradeTabType, itemId: string) => void;
}

interface LightOptionCardProps {
  id: string;
  tag: string;
  name: string;
  priceLabel: string;
  imageSrc: string;
  isSelected: boolean;
  imageContain?: boolean;
  subtitleHint?: string;
  onClick: () => void;
}

const LightOptionCard: React.FC<LightOptionCardProps> = ({
  id,
  tag,
  name,
  priceLabel,
  imageSrc,
  isSelected,
  imageContain = false,
  subtitleHint,
  onClick,
}) => (
  <button
    type="button"
    data-item-id={id}
    data-selected={isSelected ? 'true' : 'false'}
    onClick={onClick}
    className={`group w-full p-3 rounded-[8px] flex items-center gap-3.5 text-left transition-all duration-200 cursor-pointer select-none ${
      isSelected
        ? 'border-[1.5px] border-[#70AC1F] bg-[#eef8e1] shadow-xs'
        : 'border border-[#e2e5ea] bg-white hover:border-[#70AC1F]/60 hover:bg-[#f9fafb]'
    }`}
  >
    <div className="w-16 h-14 rounded-[6px] bg-white border border-[#e5e7eb] shrink-0 flex items-center justify-center overflow-hidden p-1">
      <img
        src={imageSrc}
        alt={name}
        className={`w-full h-full transition-transform duration-300 group-hover:scale-105 ${
          imageContain ? 'object-contain' : 'object-cover rounded-[4px]'
        }`}
      />
    </div>

    <div className="flex-1 min-w-0 flex flex-col justify-center">
      <span className="text-[10px] uppercase tracking-wider font-semibold text-[#70AC1F] leading-none">
        {tag}
      </span>
      <span className="text-sm font-bold text-[#111418] leading-snug mt-1 line-clamp-2">
        {name}
      </span>
      <div className="flex items-center gap-2 mt-1">
        <span
          className={`text-xs font-semibold leading-none ${
            isSelected ? 'text-[#5a8c18]' : 'text-[#4b525d]'
          }`}
        >
          {priceLabel}
        </span>
        {subtitleHint && (
          <span className="text-[10px] text-[#6b7280] leading-none">• {subtitleHint}</span>
        )}
      </div>
    </div>

    {isSelected && (
      <span className="w-6 h-6 rounded-full bg-[#70AC1F] text-white flex items-center justify-center shrink-0 shadow-xs">
        <Check className="w-3.5 h-3.5 stroke-[2.8]" />
      </span>
    )}
  </button>
);

export const TabOptionsRenderer: React.FC<TabOptionsRendererProps> = ({
  activeTab,
  brandName,
  loopedColorItems,
  colorTrackIndex,
  onSelectColorSwatch,
  enclosureOptions,
  selectedEnclosure,
  onToggleEnclosure,
  loopedEnclosureColorItems,
  enclosureColorTrackIndex,
  onSelectEnclosureColorSwatch,
  seatOptions,
  selectedSeats,
  onSelectSeat,
  wheelOptions,
  selectedWheel,
  onSelectWheel,
  selectedAccessories,
  focusedAccessoryId,
  onToggleAccessory,
  selectedUpgrades,
  onSelectUpgrade,
}) => {
  switch (activeTab) {
    case 'cartColor':
    case 'color':
      return (
        <div className="grid grid-cols-2 gap-2.5">
          {loopedColorItems.map((item) => {
            const isSelected = item.trackIndex === colorTrackIndex;
            return (
              <button
                key={item.uniqueKey}
                type="button"
                data-track-index={item.trackIndex}
                data-item-id={item.color.id}
                data-selected={isSelected ? 'true' : 'false'}
                onClick={() => onSelectColorSwatch(item.trackIndex, item.color)}
                aria-label={`Select ${item.color.name}`}
                className={`group flex flex-col p-2.5 rounded-[8px] text-left transition-all duration-200 cursor-pointer select-none ${
                  isSelected
                    ? 'border-[1.5px] border-[#70AC1F] bg-[#eef8e1] shadow-xs'
                    : 'border border-[#e2e5ea] bg-white hover:border-[#70AC1F]/60 hover:bg-[#f9fafb]'
                }`}
              >
                <div
                  className="relative w-full h-14 sm:h-16 rounded-[6px] border border-black/10 overflow-hidden shadow-inner"
                  style={{ backgroundColor: item.color.hex }}
                >
                  {isSelected && (
                    <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#70AC1F] text-white flex items-center justify-center shadow-sm border border-white">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>

                <span className="text-xs font-bold text-[#111418] leading-snug mt-2 line-clamp-2">
                  {item.color.name}
                </span>
                <span
                  className={`text-[11px] font-medium mt-0.5 ${
                    isSelected ? 'text-[#5a8c18]' : 'text-[#6b7280]'
                  }`}
                >
                  {item.color.price > 0 ? `+$${item.color.price.toFixed(2)}` : 'Included'}
                </span>
              </button>
            );
          })}
        </div>
      );

    case 'enclosure':
      return (
        <div className="flex flex-col gap-2.5">
          {enclosureOptions.map((enc) => {
            const isSelected = selectedEnclosure !== null && selectedEnclosure.id === enc.id;
            const imageSrc =
              ENCLOSURE_IMAGE_MAP[enc.imageKey || ''] ||
              ENCLOSURE_IMAGE_MAP[enc.id] ||
              DEFAULT_ENCLOSURE_IMG;

            return (
              <LightOptionCard
                key={enc.id}
                id={enc.id}
                tag={enc.brandTag || brandName.toUpperCase()}
                name={enc.name}
                priceLabel={`$${enc.price.toFixed(2)}`}
                imageSrc={imageSrc}
                isSelected={isSelected}
                imageContain={true}
                subtitleHint={isSelected ? 'Tap to remove' : undefined}
                onClick={() => onToggleEnclosure(enc, isSelected)}
              />
            );
          })}
        </div>
      );

    case 'enclosureColors':
      return (
        <div className="grid grid-cols-2 gap-2.5">
          {loopedEnclosureColorItems.map((item) => {
            const isSelected = item.trackIndex === enclosureColorTrackIndex;
            return (
              <button
                key={`enclosure-col-${item.uniqueKey}`}
                type="button"
                data-track-index={item.trackIndex}
                data-item-id={item.color.id}
                data-selected={isSelected ? 'true' : 'false'}
                onClick={() => onSelectEnclosureColorSwatch(item.trackIndex, item.color)}
                aria-label={`Select ${item.color.name}`}
                className={`group flex flex-col p-2.5 rounded-[8px] text-left transition-all duration-200 cursor-pointer select-none ${
                  isSelected
                    ? 'border-[1.5px] border-[#70AC1F] bg-[#eef8e1] shadow-xs'
                    : 'border border-[#e2e5ea] bg-white hover:border-[#70AC1F]/60 hover:bg-[#f9fafb]'
                }`}
              >
                <div
                  className="relative w-full h-14 sm:h-16 rounded-[6px] border border-black/10 overflow-hidden shadow-inner"
                  style={{
                    background: item.color.patternCss || item.color.hex,
                    backgroundColor: item.color.hex,
                  }}
                >
                  {item.color.imageSrc && (
                    <img
                      src={item.color.imageSrc}
                      alt={item.color.name}
                      draggable={false}
                      className="w-full h-full object-cover pointer-events-none select-none"
                    />
                  )}
                  {isSelected && (
                    <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#70AC1F] text-white flex items-center justify-center shadow-sm border border-white">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>

                <span className="text-xs font-bold text-[#111418] leading-snug mt-2 line-clamp-2">
                  {item.color.name}
                </span>
                <span
                  className={`text-[11px] font-medium mt-0.5 ${
                    isSelected ? 'text-[#5a8c18]' : 'text-[#6b7280]'
                  }`}
                >
                  {item.color.price > 0 ? `+$${item.color.price.toFixed(2)}` : 'Included'}
                </span>
              </button>
            );
          })}
        </div>
      );

    case 'seats':
      return (
        <div className="grid grid-cols-2 gap-2.5">
          {seatOptions.map((seat) => {
            const isSelected = selectedSeats.id === seat.id;
            return (
              <button
                key={seat.id}
                type="button"
                data-item-id={seat.id}
                data-selected={isSelected ? 'true' : 'false'}
                onClick={() => onSelectSeat(seat)}
                aria-label={`Select ${seat.name}`}
                className={`group flex flex-col p-2.5 rounded-[8px] text-left transition-all duration-200 cursor-pointer select-none ${
                  isSelected
                    ? 'border-[1.5px] border-[#70AC1F] bg-[#eef8e1] shadow-xs'
                    : 'border border-[#e2e5ea] bg-white hover:border-[#70AC1F]/60 hover:bg-[#f9fafb]'
                }`}
              >
                <div
                  className="relative w-full h-14 sm:h-16 rounded-[6px] border border-black/10 flex items-center justify-center overflow-hidden"
                  style={{
                    background:
                      seat.id === 'crimson-black'
                        ? 'linear-gradient(135deg, #731f24 50%, #1c1c1e 50%)'
                        : seat.swatchHex,
                  }}
                >
                  <img
                    src={SEAT_TAB_ICON_SRC}
                    alt=""
                    className="w-6 h-6 object-contain opacity-45 drop-shadow pointer-events-none"
                  />
                  {isSelected && (
                    <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#70AC1F] text-white flex items-center justify-center shadow-sm border border-white">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>

                <span className="text-xs font-bold text-[#111418] leading-snug mt-2 line-clamp-2">
                  {seat.name}
                </span>
                <span
                  className={`text-[11px] font-medium mt-0.5 ${
                    isSelected ? 'text-[#5a8c18]' : 'text-[#6b7280]'
                  }`}
                >
                  {seat.price > 0 ? `+$${seat.price.toFixed(2)}` : 'Included'}
                </span>
              </button>
            );
          })}
        </div>
      );

    case 'wheels':
      return (
        <div className="flex flex-col gap-2.5">
          {wheelOptions.map((wh) => {
            const isSelected = selectedWheel.id === wh.id;
            const wheelImg = WHEEL_IMAGE_MAP[wh.id] || WHEEL_TAB_ICON_SRC;
            const lowerName = wh.name.toLowerCase();
            const tag = lowerName.includes('gladiator')
              ? 'GLADIATOR'
              : lowerName.includes('x comp')
                ? 'X COMP'
                : brandName.toUpperCase();

            return (
              <LightOptionCard
                key={wh.id}
                id={wh.id}
                tag={tag}
                name={wh.name}
                priceLabel={wh.price > 0 ? `$${wh.price.toFixed(2)}` : 'Included'}
                imageSrc={wheelImg}
                isSelected={isSelected}
                imageContain={wh.id !== 'standard'}
                onClick={() => onSelectWheel(wh)}
              />
            );
          })}
        </div>
      );

    case 'accessories':
      return (
        <div className="flex flex-col gap-2.5">
          {ACCESSORY_OPTIONS.map((acc) => {
            const isSelected = focusedAccessoryId === acc.id;
            const isChecked = selectedAccessories.includes(acc.id);
            const AccIcon = acc.icon;
            return (
              <button
                key={acc.id}
                type="button"
                data-item-id={acc.id}
                data-selected={isSelected ? 'true' : 'false'}
                onClick={() => onToggleAccessory(acc.id)}
                aria-label={`Toggle ${acc.name}`}
                className={`w-full p-3 rounded-[8px] flex items-center gap-3.5 text-left transition-all duration-200 cursor-pointer select-none ${
                  isChecked
                    ? 'border-[1.5px] border-[#70AC1F] bg-[#eef8e1] shadow-xs'
                    : 'border border-[#e2e5ea] bg-white hover:border-[#70AC1F]/60 hover:bg-[#f9fafb]'
                }`}
              >
                <div className="w-12 h-12 rounded-[6px] bg-[#f3f4f6] border border-[#e5e7eb] flex items-center justify-center shrink-0">
                  <AccIcon
                    className={`w-5 h-5 ${isChecked ? 'text-[#70AC1F]' : 'text-[#4b525d]'}`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-bold text-[#111418] leading-snug block">
                    {acc.name}
                  </span>
                  <span className="text-xs font-medium text-[#6b7280] mt-0.5 block">
                    +${acc.price.toFixed(2)}
                  </span>
                </div>
                {isChecked && (
                  <span className="w-6 h-6 rounded-full bg-[#70AC1F] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      );

    case 'lithiumBatteries':
    case 'liftKits':
    case 'acKits':
    case 'bodyKits':
    case 'cables':
    case 'chargers': {
      const categoryConfig = UPGRADE_CATEGORIES[activeTab];
      const selectedId = selectedUpgrades[activeTab];
      return (
        <div className="flex flex-col gap-2.5">
          {categoryConfig.items.map((item) => (
            <LightOptionCard
              key={item.id}
              id={item.id}
              tag={item.tag}
              name={item.name}
              priceLabel={item.price > 0 ? `+$${item.price.toFixed(2)}` : 'Included'}
              imageSrc={item.image}
              isSelected={selectedId === item.id}
              onClick={() => onSelectUpgrade(activeTab, item.id)}
            />
          ))}
        </div>
      );
    }

    default:
      return null;
  }
};

export default TabOptionsRenderer;
