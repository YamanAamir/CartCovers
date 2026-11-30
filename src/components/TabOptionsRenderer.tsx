import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import {
  ACCESSORY_OPTIONS,
  DEFAULT_ENCLOSURE_IMG,
  ENCLOSURE_IMAGE_MAP,
  SEAT_TAB_ICON_SRC,
  UPGRADE_CATEGORIES,
  WHEEL_IMAGE_MAP,
  WHEEL_TAB_ICON_SRC,
  type AccessoryOption,
  type TabType,
  type UpgradeTabType,
} from '../data/customizerConfig';
import golfCartIcon1 from '../assets/golf-cart1.webp';
import golfCartIcon2 from '../assets/golf-cart2.webp';
import golfCartIcon3 from '../assets/golf-cart3.webp';
import golfCartIcon4 from '../assets/golf-cart4.webp';
import golfCartIcon5 from '../assets/golf-cart5.webp';
import type { BrandGroup, CartModelItem } from './BrandSelector';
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
  // Carts (all brands)
  brandGroups?: BrandGroup[];
  currentModelId?: string;
  onSwitchModel?: (model: CartModelItem) => void;
  isSwitchingCart?: boolean;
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
  accessoryOptions?: AccessoryOption[];
  selectedAccessories: string[];
  focusedAccessoryId: string;
  onToggleAccessory: (accessoryId: string) => void;
  // Upgrade Categories (Lithium, Lift Kits, AC Kits, Body Kits, Cables, Chargers)
  selectedUpgrades: Record<UpgradeTabType, string>;
  onSelectUpgrade: (category: UpgradeTabType, itemId: string) => void;
}

const renderBadgeImage = (src: string) => (
  <img
    src={src}
    alt=""
    aria-hidden="true"
    className="w-4 h-4 sm:w-[18px] sm:h-[18px] object-contain pointer-events-none select-none"
  />
);

interface UnifiedOptionCardProps {
  id?: string;
  itemId: string;
  trackIndex?: number;
  name: string;
  priceLabel?: string;
  isSelected: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  ariaPressed?: boolean;
  badgeIcon: React.ReactNode;
  media: React.ReactNode;
  onClick: () => void;
}

const UnifiedOptionCard: React.FC<UnifiedOptionCardProps> = ({
  id,
  itemId,
  trackIndex,
  name,
  priceLabel,
  isSelected,
  disabled = false,
  ariaLabel,
  ariaPressed,
  badgeIcon,
  media,
  onClick,
}) => (
  <button
    id={id}
    type="button"
    data-item-id={itemId}
    data-track-index={trackIndex}
    data-selected={isSelected ? 'true' : 'false'}
    disabled={disabled}
    aria-label={ariaLabel}
    aria-pressed={ariaPressed}
    onClick={onClick}
    className={`group w-full rounded-[14px] p-3 flex flex-col justify-between text-left transition-all duration-200 cursor-pointer select-none shadow-[0_6px_20px_rgba(0,0,0,0.06)] ${
      isSelected
        ? 'bg-[#dff1ca] border-[1.5px] border-[#7BB628]/60'
        : 'bg-white border border-[#eceef1] hover:border-[#7BB628]/60 hover:shadow-[0_10px_24px_rgba(112,172,31,0.12)] hover:-translate-y-0.5'
    } ${disabled ? 'opacity-65 cursor-wait' : ''}`}
  >
    <div className="relative w-full h-[78px] sm:h-[86px] flex items-center justify-end mb-2">
      <span
        className={`absolute top-0 left-0 w-7 h-7 sm:w-8 sm:h-8 rounded-[8px] flex items-center justify-center z-10 transition-colors ${
          isSelected ? 'bg-[#c7e5a4] text-[#558815]' : 'bg-[#dff1ca] text-[#6aa61b]'
        }`}
      >
        {badgeIcon}
      </span>
      {media}
    </div>

    <div className="flex items-end justify-between gap-2 mt-auto pt-0.5">
      <div className="flex-1 min-w-0">
        <span className="text-xs sm:text-[13px] font-bold text-[#111418] leading-snug line-clamp-2 block">
          {name}
        </span>
        {priceLabel && (
          <span
            className={`text-[11px] font-semibold leading-none block mt-1 ${
              isSelected ? 'text-[#4e8012]' : 'text-[#6b7280]'
            }`}
          >
            {priceLabel}
          </span>
        )}
      </div>

      {isSelected ? (
        <span className="w-6 h-6 rounded-full bg-[#7BB628] text-white flex items-center justify-center shrink-0 shadow-xs">
          <Check className="w-3.5 h-3.5 stroke-[3]" />
        </span>
      ) : (
        <span className="w-6 h-6 rounded-full border-[1.5px] border-[#b8bec7] bg-white group-hover:border-[#7BB628] shrink-0 transition-colors" />
      )}
    </div>
  </button>
);

export const TabOptionsRenderer: React.FC<TabOptionsRendererProps> = ({
  activeTab,
  brandGroups = [],
  currentModelId = '',
  onSwitchModel,
  isSwitchingCart = false,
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
  accessoryOptions = ACCESSORY_OPTIONS,
  selectedAccessories,
  onToggleAccessory,
  selectedUpgrades,
  onSelectUpgrade,
}) => {
  switch (activeTab) {
    case 'carts':
      return (
        <div className="flex flex-col gap-5 pb-1">
          {brandGroups.map((group) => (
            <div key={group.id} className="space-y-2.5">
              <div>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#7BB628] text-white text-[10px] font-bold uppercase tracking-[1px] leading-none shadow-xs">
                  {group.displayName}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {group.models.map((modelItem) => {
                  const isSelected =
                    modelItem.id.toLowerCase() === currentModelId.toLowerCase();
                  return (
                    <UnifiedOptionCard
                      key={modelItem.id}
                      id={`btn-switch-model-${modelItem.id}`}
                      itemId={modelItem.id}
                      name={modelItem.modelTitle}
                      isSelected={isSelected}
                      disabled={isSwitchingCart}
                      badgeIcon={renderBadgeImage(golfCartIcon1)}
                      media={
                        <img
                          src={modelItem.cartImage}
                          alt={modelItem.modelTitle}
                          className="h-[74px] sm:h-[82px] w-[78%] object-contain object-right transition-transform duration-300 group-hover:scale-105"
                        />
                      }
                      onClick={() => {
                        if (!isSelected && !isSwitchingCart) {
                          onSwitchModel?.(modelItem);
                        }
                      }}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      );

    case 'cartColor':
    case 'color':
      return (
        <div className="grid grid-cols-2 gap-3 pb-1">
          {loopedColorItems.map((item) => {
            const isSelected = item.trackIndex === colorTrackIndex;
            return (
              <UnifiedOptionCard
                key={item.uniqueKey}
                itemId={item.color.id}
                trackIndex={item.trackIndex}
                name={item.color.name}
                priceLabel="Included"
                isSelected={isSelected}
                ariaLabel={`Select ${item.color.name}`}
                badgeIcon={renderBadgeImage(golfCartIcon2)}
                media={
                  <div
                    className="w-[68%] h-[68px] sm:h-[76px] rounded-[10px] border border-black/10 shadow-inner transition-transform duration-300 group-hover:scale-[1.03]"
                    style={{ backgroundColor: item.color.hex }}
                  />
                }
                onClick={() => onSelectColorSwatch(item.trackIndex, item.color)}
              />
            );
          })}
        </div>
      );

    case 'enclosure':
      return (
        <div className="grid grid-cols-2 gap-3 pb-1">
          {enclosureOptions.map((enc) => {
            const isSelected = selectedEnclosure !== null && selectedEnclosure.id === enc.id;
            const imageSrc =
              ENCLOSURE_IMAGE_MAP[enc.imageKey || ''] ||
              ENCLOSURE_IMAGE_MAP[enc.id] ||
              DEFAULT_ENCLOSURE_IMG;

            return (
              <UnifiedOptionCard
                key={enc.id}
                itemId={enc.id}
                name={enc.name}
                priceLabel={`$${enc.price.toFixed(2)}`}
                isSelected={isSelected}
                badgeIcon={renderBadgeImage(golfCartIcon3)}
                media={
                  <img
                    src={imageSrc}
                    alt={enc.name}
                    className="h-[74px] sm:h-[82px] w-[78%] object-contain object-right transition-transform duration-300 group-hover:scale-105"
                  />
                }
                onClick={() => onToggleEnclosure(enc, isSelected)}
              />
            );
          })}
        </div>
      );

    case 'enclosureColors':
      return (
        <div className="grid grid-cols-2 gap-3 pb-1">
          {loopedEnclosureColorItems.map((item) => {
            const isSelected = item.trackIndex === enclosureColorTrackIndex;
            return (
              <UnifiedOptionCard
                key={`enclosure-col-${item.uniqueKey}`}
                itemId={item.color.id}
                trackIndex={item.trackIndex}
                name={item.color.name}
                priceLabel={item.color.price > 0 ? `+$${item.color.price.toFixed(2)}` : 'Included'}
                isSelected={isSelected}
                ariaLabel={`Select ${item.color.name}`}
                badgeIcon={renderBadgeImage(golfCartIcon5)}
                media={
                  <div
                    className="w-[68%] h-[68px] sm:h-[76px] rounded-[10px] border border-black/10 overflow-hidden shadow-inner transition-transform duration-300 group-hover:scale-[1.03]"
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
                  </div>
                }
                onClick={() => onSelectEnclosureColorSwatch(item.trackIndex, item.color)}
              />
            );
          })}
        </div>
      );

    case 'seats':
      return (
        <div className="grid grid-cols-2 gap-3 pb-1">
          {seatOptions.map((seat) => {
            const isSelected = selectedSeats.id === seat.id;
            return (
              <UnifiedOptionCard
                key={seat.id}
                itemId={seat.id}
                name={seat.name}
                priceLabel={seat.price > 0 ? `+$${seat.price.toFixed(2)}` : 'Included'}
                isSelected={isSelected}
                ariaLabel={`Select ${seat.name}`}
                badgeIcon={<Sparkles className="w-4 h-4" strokeWidth={2} />}
                media={
                  <div
                    className="w-[68%] h-[68px] sm:h-[76px] rounded-[10px] border border-black/10 flex items-center justify-center overflow-hidden shadow-inner"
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
                  </div>
                }
                onClick={() => onSelectSeat(seat)}
              />
            );
          })}
        </div>
      );

    case 'wheels':
      return (
        <div className="grid grid-cols-2 gap-3 pb-1">
          {wheelOptions.map((wh) => {
            const isSelected = selectedWheel.id === wh.id;
            const wheelImg = WHEEL_IMAGE_MAP[wh.id] || WHEEL_TAB_ICON_SRC;

            return (
              <UnifiedOptionCard
                key={wh.id}
                itemId={wh.id}
                name={wh.name}
                priceLabel={wh.price > 0 ? `$${wh.price.toFixed(2)}` : 'Included'}
                isSelected={isSelected}
                badgeIcon={<Sparkles className="w-4 h-4" strokeWidth={2} />}
                media={
                  <img
                    src={wheelImg}
                    alt={wh.name}
                    className="h-[74px] sm:h-[82px] w-[78%] object-contain object-right transition-transform duration-300 group-hover:scale-105"
                  />
                }
                onClick={() => onSelectWheel(wh)}
              />
            );
          })}
        </div>
      );

    case 'accessories':
      return (
        <div className="grid grid-cols-2 gap-3 pb-1">
          {accessoryOptions.map((acc) => {
            const isChecked = selectedAccessories.includes(acc.id);
            const AccIcon = acc.icon;
            return (
              <UnifiedOptionCard
                key={acc.id}
                itemId={acc.id}
                name={acc.name}
                priceLabel={`$${acc.price.toFixed(2)}`}
                isSelected={isChecked}
                ariaPressed={isChecked}
                ariaLabel={`Toggle ${acc.name}`}
                badgeIcon={renderBadgeImage(golfCartIcon4)}
                media={
                  <div
                    className={`w-[66%] h-[68px] sm:h-[76px] rounded-[10px] border flex items-center justify-center transition-colors ${
                      isChecked
                        ? 'bg-white/80 border-[#7BB628]/35'
                        : 'bg-[#f4f6f3] border-[#e5e7eb]'
                    }`}
                  >
                    <AccIcon
                      className={`w-7 h-7 transition-transform duration-300 group-hover:scale-110 ${
                        isChecked ? 'text-[#5a8c18]' : 'text-[#4b525d]'
                      }`}
                    />
                  </div>
                }
                onClick={() => onToggleAccessory(acc.id)}
              />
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
        <div className="grid grid-cols-2 gap-3 pb-1">
          {categoryConfig.items.map((item) => {
            const isSelected = selectedId === item.id;
            return (
              <UnifiedOptionCard
                key={item.id}
                itemId={item.id}
                name={item.name}
                priceLabel={item.price > 0 ? `$${item.price.toFixed(2)}` : 'Included'}
                isSelected={isSelected}
                badgeIcon={<Sparkles className="w-4 h-4" strokeWidth={2} />}
                media={
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-[74px] sm:h-[82px] w-[78%] object-cover rounded-[10px] transition-transform duration-300 group-hover:scale-105"
                  />
                }
                onClick={() => onSelectUpgrade(activeTab, item.id)}
              />
            );
          })}
        </div>
      );
    }

    default:
      return null;
  }
};

export default TabOptionsRenderer;
