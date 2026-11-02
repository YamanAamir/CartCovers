import React from 'react';
import { Check } from 'lucide-react';
import {
  ACCESSORY_OPTIONS,
  DEFAULT_ENCLOSURE_IMG,
  ENCLOSURE_IMAGE_MAP,
  SEAT_TAB_ICON_SRC,
  UPGRADE_CATEGORIES,
  WHEEL_TAB_ICON_SRC,
  getCarouselOpacity,
  getCarouselScale,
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

interface SkewedOptionCardProps {
  id: string;
  tag: string;
  name: string;
  priceLabel: string;
  imageSrc: string;
  isSelected: boolean;
  imageContain?: boolean;
  onClick: () => void;
}

const SkewedOptionCard: React.FC<SkewedOptionCardProps> = ({
  id,
  tag,
  name,
  priceLabel,
  imageSrc,
  isSelected,
  imageContain = false,
  onClick,
}) => (
  <div
    data-item-id={id}
    data-selected={isSelected ? 'true' : 'false'}
    onClick={onClick}
    className={`group relative top-1 shrink-0 cursor-pointer select-none transition-all duration-300 ${isSelected ? 'z-20' : 'z-10'
      }`}
  >
    <div
      className={`relative h-[88px] sm:h-[84px] w-[275px] sm:w-[280px] flex overflow-visible rounded-[2px] transition-all duration-300 ${isSelected
        ? 'border border-[#D1453E] bg-gradient-to-r from-[#D1453E] via-[#D84B44] to-[#B8312A]'
        : 'border border-[#444754] bg-gradient-to-r from-[#202227] via-[#272930] to-[#1E2024]'
        }`}
      style={{ transform: 'skewX(-20deg)' }}
    >
      <div
        className={`w-[44%] relative -top-3 sm:-top-2 -left-2 h-[calc(100%+12px)] sm:h-[calc(85%+14px)] z-20 flex items-center justify-center border-r overflow-hidden transition-all duration-300 ${isSelected ? 'bg-[#E2E4E9] border-r-[#26282E]' : 'bg-[#D5D7DC] border-r-[#383A43]'
          }`}
      >
        {imageContain ? (
          <div className="w-full h-full flex items-center justify-center p-1 overflow-hidden">
            <img
              src={imageSrc}
              alt={name}
              className="w-full h-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-100"
              style={{ transform: 'skewX(20deg) scale(0.92)' }}
            />
          </div>
        ) : (
          <img
            src={imageSrc}
            alt={name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            style={{ transform: 'skewX(20deg) scale(0.92)' }}
          />
        )}
      </div>
      <div
        className="w-[55%] h-full flex flex-col justify-between py-2 sm:py-2.5 px-3 sm:px-1.5 transition-colors duration-200"
        style={{ transform: 'skewX(-1deg)' }}
      >
        <div className="flex flex-col justify-between h-full w-full">
          <span
            className="text-[10px] sm:text-[9px] uppercase font-['Kdam_Thmor_Pro'] tracking-widest leading-none text-white/90"
            style={{ transform: 'skewX(11deg)' }}
          >
            {tag}
          </span>
          <span
            style={{ transform: 'skewX(11deg)' }}
            className="text-[12px] sm:text-[11px] font-['Kdam_Thmor_Pro'] text-white leading-tight line-clamp-2"
          >
            {name}
          </span>
          <div
            className="flex items-center justify-between mt-auto pt-1"
            style={{ transform: 'skewX(11deg)' }}
          >
            <span className="text-[12px] sm:text-[11px] font-['Kdam_Thmor_Pro'] text-white leading-none">
              {priceLabel}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
);


const CHAMFER_CLIP_PATH =
  'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)';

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
        <>
          {loopedColorItems.map((item) => {
            const distance = Math.abs(item.trackIndex - colorTrackIndex);
            const isSelected = item.trackIndex === colorTrackIndex;
            return (
              <div
                key={item.uniqueKey}
                data-track-index={item.trackIndex}
                data-item-id={item.color.id}
                data-selected={isSelected ? 'true' : 'false'}
                className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-[transform,opacity] duration-200 ease-out will-change-transform"
                style={{
                  transform: `scale(${getCarouselScale(distance, isSelected)})`,
                  opacity: getCarouselOpacity(distance, isSelected),
                  zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
                  // clipPath: CHAMFER_CLIP_PATH
                }}
              >
                <button
                  type="button"
                  onClick={() => onSelectColorSwatch(item.trackIndex, item.color)}
                  aria-label={`Select ${item.color.name}`}
                  className={`w-[52px] h-[52px] sm:w-[100px] sm:h-[74px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative ${isSelected
                    ? ' ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
                    : 'hover:border-white/80'
                    }`}
                  style={{
                    backgroundColor: item.color.hex,
                    clipPath: CHAMFER_CLIP_PATH
                  }}
                />
                <div
                  style={{
                    clipPath: CHAMFER_CLIP_PATH,
                    backgroundColor: isSelected ? "rgba(210, 69, 62, 1)" : item.color.hex,
                    backgroundImage: isSelected
                      ? "none"
                      : "linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6))",
                  }}
                  className={`w-[52px] h-[52px] sm:w-[100px] sm:h-[74px] absolute -z-10 left-1.5 top-1.5 ${isSelected ? "" : "shadow-xl"
                    }`}
                />
                <div
                  className={`absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${isSelected ? 'opacity-100' : 'opacity-0 select-none'
                    }`}
                >
                  <span className="text-white text-xs sm:text-[11px] tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                    {item.color.name}
                  </span>
                </div>
              </div>
            );
          })}
        </>
      );

    case 'enclosure':
      return (
        <>
          {enclosureOptions.map((enc) => {
            const isSelected = selectedEnclosure !== null && selectedEnclosure.id === enc.id;
            const imageSrc =
              ENCLOSURE_IMAGE_MAP[enc.imageKey || ''] ||
              ENCLOSURE_IMAGE_MAP[enc.id] ||
              DEFAULT_ENCLOSURE_IMG;

            return (
              <SkewedOptionCard
                key={enc.id}
                id={enc.id}
                tag={enc.brandTag || brandName.toUpperCase()}
                name={enc.name}
                priceLabel={`$${enc.price.toFixed(2)}`}
                imageSrc={imageSrc}
                isSelected={isSelected}
                imageContain={true}
                onClick={() => onToggleEnclosure(enc, isSelected)}
              />
            );
          })}
        </>
      );

    case 'enclosureColors':
      return (
        <>
          {loopedEnclosureColorItems.map((item) => {
            const distance = Math.abs(item.trackIndex - enclosureColorTrackIndex);
            const isSelected = item.trackIndex === enclosureColorTrackIndex;
            return (
              <div
                key={`enclosure-col-${item.uniqueKey}`}
                data-track-index={item.trackIndex}
                data-item-id={item.color.id}
                data-selected={isSelected ? 'true' : 'false'}
                className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-[transform,opacity] duration-200 ease-out will-change-transform"
                style={{
                  transform: `scale(${getCarouselScale(distance, isSelected)})`,
                  opacity: getCarouselOpacity(distance, isSelected),
                  zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
                }}
              >
                <button
                  type="button"
                  onClick={() => onSelectEnclosureColorSwatch(item.trackIndex, item.color)}
                  aria-label={`Select ${item.color.name}`}
                  className={`w-[52px] h-[52px] sm:w-[100px] sm:h-[74px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative overflow-hidden ${isSelected
                    ? 'border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
                    : 'border-[#fff]/50 hover:border-white/80'
                    }`}
                  style={{
                    background: item.color.patternCss || item.color.hex,
                    backgroundColor: item.color.hex,
                    clipPath: CHAMFER_CLIP_PATH,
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
                </button>
                <div
                  style={{
                    clipPath: CHAMFER_CLIP_PATH,
                    backgroundColor: isSelected ? "rgba(210, 69, 62, 1)" : (item.color.hex || "#18181A"),
                    backgroundImage: isSelected
                      ? "none"
                      : "linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6))",
                  }}
                  className={`w-[52px] h-[52px] sm:w-[100px] sm:h-[74px] absolute -z-10 left-1.5 top-1.5 ${isSelected ? "" : "shadow-xl"
                    }`}
                />
                <div
                  className={`absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${isSelected ? 'opacity-100' : 'opacity-0 select-none'
                    }`}
                >
                  <span className="text-white text-xs sm:text-[11px] tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                    {item.color.name}
                  </span>
                </div>
              </div>
            );
          })}
        </>
      );

    case 'seats':
      return (
        <>
          {seatOptions.map((seat, index) => {
            const selectedIndex = seatOptions.findIndex((s) => s.id === selectedSeats.id);
            const distance = Math.abs(index - selectedIndex);
            const isSelected = selectedSeats.id === seat.id;
            return (
              <div
                key={seat.id}
                data-item-id={seat.id}
                data-selected={isSelected ? 'true' : 'false'}
                className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-[transform,opacity] duration-200 ease-out will-change-transform"
                style={{
                  transform: `scale(${getCarouselScale(distance, isSelected)})`,
                  opacity: getCarouselOpacity(distance, isSelected),
                  zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
                }}
              >
                <button
                  type="button"
                  onClick={() => onSelectSeat(seat)}
                  aria-label={`Select ${seat.name}`}
                  className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative flex items-center justify-center overflow-hidden ${isSelected
                    ? 'border-[1px] border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
                    : 'border-[1px] border-[#fff]/40 hover:border-white/80'
                    }`}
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
                    className="w-5 h-5 sm:w-7 sm:h-7 object-contain opacity-40 filter brightness-150 drop-shadow pointer-events-none"
                  />
                  {seat.price > 0 && (
                    <span className="absolute bottom-1 right-1 text-[8px] sm:text-[9px] font-bold px-1 rounded-xs bg-black/85 text-[#D1453E] leading-tight">
                      +${seat.price}
                    </span>
                  )}
                </button>
                <div
                  className={`absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${isSelected ? 'opacity-100' : 'opacity-0 select-none'
                    }`}
                >
                  <span className="text-white text-xs sm:text-[11px] tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                    {seat.name} {seat.price > 0 ? `(+${seat.price})` : '(Included)'}
                  </span>
                </div>
              </div>
            );
          })}
        </>
      );

    case 'wheels':
      return (
        <>
          {wheelOptions.map((wh, index) => {
            const selectedIndex = wheelOptions.findIndex((w) => w.id === selectedWheel.id);
            const distance = Math.abs(index - selectedIndex);
            const isSelected = selectedWheel.id === wh.id;
            return (
              <div
                key={wh.id}
                data-item-id={wh.id}
                data-selected={isSelected ? 'true' : 'false'}
                className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-[transform,opacity] duration-200 ease-out will-change-transform"
                style={{
                  transform: `scale(${getCarouselScale(distance, isSelected)})`,
                  opacity: getCarouselOpacity(distance, isSelected),
                  zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
                }}
              >
                <button
                  type="button"
                  onClick={() => onSelectWheel(wh)}
                  aria-label={`Select ${wh.name}`}
                  className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative bg-[#181a1f] flex items-center justify-center overflow-hidden ${isSelected
                    ? 'border-[1px] border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
                    : 'border-[1px] border-[#fff]/40 hover:border-white/80'
                    }`}
                >
                  <div
                    className="w-7 h-7 sm:w-10 sm:h-10 rounded-full border border-white/30 flex items-center justify-center shadow-inner"
                    style={{ backgroundColor: wh.swatchHex }}
                  >
                    <img
                      src={WHEEL_TAB_ICON_SRC}
                      alt=""
                      className="w-4 h-4 sm:w-6 sm:h-6 object-contain filter invert opacity-90"
                    />
                  </div>
                  <span className="absolute top-1 left-1 text-[8px] sm:text-[9px] font-bold px-1 rounded-xs bg-black/85 text-white/90 leading-tight">
                    {wh.size}
                  </span>
                  {wh.price > 0 && (
                    <span className="absolute bottom-1 right-1 text-[8px] sm:text-[9px] font-bold px-1 rounded-xs bg-black/85 text-[#D1453E] leading-tight">
                      +${wh.price}
                    </span>
                  )}
                </button>
                <div
                  className={`absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${isSelected ? 'opacity-100' : 'opacity-0 select-none'
                    }`}
                >
                  <span className="text-white text-xs sm:text-[11px] tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                    {wh.name} {wh.price > 0 ? `(+${wh.price})` : '(Included)'}
                  </span>
                </div>
              </div>
            );
          })}
        </>
      );

    case 'accessories':
      return (
        <>
          {ACCESSORY_OPTIONS.map((acc, index) => {
            const selectedIndex = ACCESSORY_OPTIONS.findIndex((a) => a.id === focusedAccessoryId);
            const distance = Math.abs(index - selectedIndex);
            const isSelected = focusedAccessoryId === acc.id;
            const isChecked = selectedAccessories.includes(acc.id);
            const AccIcon = acc.icon;
            return (
              <div
                key={acc.id}
                data-item-id={acc.id}
                data-selected={isSelected ? 'true' : 'false'}
                className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-[transform,opacity] duration-200 ease-out will-change-transform"
                style={{
                  transform: `scale(${getCarouselScale(distance, isSelected)})`,
                  opacity: getCarouselOpacity(distance, isSelected),
                  zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
                }}
              >
                <button
                  type="button"
                  onClick={() => onToggleAccessory(acc.id)}
                  aria-label={`Toggle ${acc.name}`}
                  className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative bg-[#1c1e24] flex items-center justify-center overflow-hidden ${isSelected
                    ? 'border-[1px] border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
                    : 'border-[1px] border-[#fff]/40 hover:border-white/80'
                    }`}
                >
                  <AccIcon
                    className={`w-6 h-6 sm:w-8 sm:h-8 transition-colors duration-200 ${isChecked ? 'text-white' : 'text-gray-300'
                      }`}
                  />
                  {isChecked && (
                    <span className="absolute top-1 left-1 w-3.5 h-3.5 bg-[#D1453E] text-white flex items-center justify-center text-[9px] shadow-sm">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                  <span className="absolute bottom-1 right-1 text-[8px] sm:text-[9px] font-bold px-1 rounded-xs bg-black/85 text-[#D1453E] leading-tight">
                    +${acc.price}
                  </span>
                </button>
                <div
                  className={`absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${isSelected ? 'opacity-100' : 'opacity-0 select-none'
                    }`}
                >
                  <span className="text-white text-xs sm:text-[11px] tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                    {acc.name} (+${acc.price})
                  </span>
                </div>
              </div>
            );
          })}
        </>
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
        <div className="flex items-center gap-4 sm:gap-6 justify-center w-full px-4">
          {categoryConfig.items.map((item) => (
            <SkewedOptionCard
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
