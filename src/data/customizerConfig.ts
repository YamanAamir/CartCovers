import type React from 'react';
import { Volume2, Sparkles, Shield, Layers } from 'lucide-react';
import customizerOptionsJson from './customizerOptions.json';

import cartEnclosureImg from '../assets/cart-enclosure.jpg';
import clubCarEnclosureImg from '../assets/ClubCar-enclosure.webp';
import ezgoEnclosureImg from '../assets/ezgo-enclosure.webp';
import yamahaEnclosureImg from '../assets/yamaha-enclosure.webp';

// Tab icon assets
import tab03Img from '../assets/tab03.webp';
import tab04Img from '../assets/tab04.webp';
import tabCartColorImg from '../assets/tab_cart_color.svg';
import tabEnclosuresImg from '../assets/tab_enclosures.svg';
import tabSeatsImg from '../assets/tab_seats.svg';
import tabWheelsImg from '../assets/tab_wheels.svg';
import tabAudioImg from '../assets/tab_audio.svg';
import tabEncloColorImg from '../assets/tab_enclo_color.svg';
import tabLithiumImg from '../assets/tab_lithium.svg';
import tabLiftKitImg from '../assets/tab_lift_kit.svg';
import tabAcKitImg from '../assets/tab_ac_kit.svg';
import tabBodyKitImg from '../assets/tab_body_kit.svg';
import tabCablesImg from '../assets/tab_cables.svg';
import tabChargersImg from '../assets/tab_chargers.svg';

// Category Preview & Upgrade Images
import cartColorsPreviewImg from '../assets/Cart_Colors.jpg';
import enclosuresPreviewImg from '../assets/Enclosures.jpg';
import enclosureColorsPreviewImg from '../assets/Enclosure_Colors.jpg';
import wheelAndTiresImg from '../assets/wheel_and_tires.webp';
import xCompXtImg from '../assets/x_comp_xt.png';
import xCompAtImg from '../assets/x_comp_at.png';
import xCompHtImg from '../assets/x_comp_ht.png';
import gladiatorApImg from '../assets/gladiator_ap.png';
import seatsImg from '../assets/Seats.webp';
import audioImg from '../assets/Audio.webp';
import lithiumBatteriesImg from '../assets/lithium_batteries.webp';
import liftKitImg from '../assets/Lift_Kit.webp';
import acKitsImg from '../assets/AC_Kits.webp';
import bodyKitsImg from '../assets/Body_kits.webp';
import cablesImg from '../assets/Cables.webp';
import chargersImg from '../assets/Chargers.webp';

export type TabType =
  | 'cartColor'
  | 'enclosure'
  | 'enclosureColors'
  | 'wheels'
  | 'seats'
  | 'accessories'
  | 'lithiumBatteries'
  | 'liftKits'
  | 'acKits'
  | 'bodyKits'
  | 'cables'
  | 'chargers'
  | 'color';

export type UpgradeTabType =
  | 'lithiumBatteries'
  | 'liftKits'
  | 'acKits'
  | 'bodyKits'
  | 'cables'
  | 'chargers';

export interface TabConfigItem {
  id: TabType;
  label: string;
  panelTitle: string;
  iconSrc: string;
  previewImg: string;
  disabled: boolean;
}

export interface AccessoryOption {
  id: string;
  name: string;
  price: number;
  icon: React.ComponentType<{ className?: string }>;
}

export interface UpgradeCardItem {
  id: string;
  name: string;
  tag: string;
  price: number;
  image: string;
}

const TAB_ICON_MAP: Record<string, string> = {
  tabCartColor: tabCartColorImg,
  tabEnclosures: tabEnclosuresImg,
  tabEncloColor: tabEncloColorImg,
  tabWheels: tabWheelsImg,
  tabSeats: tabSeatsImg,
  tabAudio: tabAudioImg,
  tabLithium: tabLithiumImg,
  tabLiftKit: tabLiftKitImg,
  tabAcKit: tabAcKitImg,
  tabBodyKit: tabBodyKitImg,
  tabCables: tabCablesImg,
  tabChargers: tabChargersImg,
};

export const PREVIEW_IMAGE_MAP: Record<string, string> = {
  cartColorsPreview: cartColorsPreviewImg,
  enclosuresPreview: enclosuresPreviewImg,
  enclosureColorsPreview: enclosureColorsPreviewImg,
  wheelAndTires: wheelAndTiresImg,
  seats: seatsImg,
  audio: audioImg,
  lithiumBatteries: lithiumBatteriesImg,
  liftKit: liftKitImg,
  acKits: acKitsImg,
  bodyKits: bodyKitsImg,
  cables: cablesImg,
  chargers: chargersImg,
};

const ACCESSORY_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Layers,
  Volume2,
  Sparkles,
  Shield,
};

export const ENCLOSURE_IMAGE_MAP: Record<string, string> = {
  clubcar_enclosure: clubCarEnclosureImg,
  ezgo_enclosure: ezgoEnclosureImg,
  yamaha_enclosure: yamahaEnclosureImg,
  ClubCar_Precedent_Rail_Enclosure: clubCarEnclosureImg,
  '3_sided_Enclosure_RXV': ezgoEnclosureImg,
  Yamaha_Rail_Enclosure: yamahaEnclosureImg,
  cart_enclosure: cartEnclosureImg,
  enclosure_3sided: clubCarEnclosureImg,
  enclosure_hoodie: yamahaEnclosureImg,
  enclosure_3x4: yamahaEnclosureImg,
};

export const DEFAULT_ENCLOSURE_IMG = cartEnclosureImg;
export const SEAT_TAB_ICON_SRC = tab03Img;
export const WHEEL_TAB_ICON_SRC = tab04Img;

export const WHEEL_IMAGE_MAP: Record<string, string> = {
  standard: wheelAndTiresImg,
  'x-comp-xt': xCompXtImg,
  'x-comp-at': xCompAtImg,
  'x-comp-ht': xCompHtImg,
  'gladiator-ap': gladiatorApImg,
};

export const ENABLED_TAB_IDS: ReadonlySet<TabType> = new Set<TabType>([
  'cartColor',
  'enclosure',
  'enclosureColors',
  'wheels',
]);

export const TABS_LIST: TabConfigItem[] = customizerOptionsJson.tabs.map((tab) => {
  const id = tab.id as TabType;
  return {
    id,
    label: tab.label,
    panelTitle: tab.panelTitle,
    iconSrc: TAB_ICON_MAP[tab.iconKey] || tabCartColorImg,
    previewImg: PREVIEW_IMAGE_MAP[tab.previewKey] || cartColorsPreviewImg,
    disabled: Boolean(tab.disabled) || !ENABLED_TAB_IDS.has(id),
  };
});

export const TAB_PANEL_TITLES: Record<string, string> = Object.fromEntries(
  customizerOptionsJson.tabs.map((t) => [t.id, t.panelTitle])
);

export const ACCESSORY_OPTIONS: AccessoryOption[] = customizerOptionsJson.accessories.map((acc) => ({
  id: acc.id,
  name: acc.name,
  price: acc.price,
  icon: ACCESSORY_ICON_MAP[acc.iconKey] || Layers,
}));

export const UPGRADE_CATEGORIES: Record<
  UpgradeTabType,
  {
    defaultSelectedId: string;
    items: UpgradeCardItem[];
  }
> = Object.fromEntries(
  Object.entries(customizerOptionsJson.upgradeCategories).map(([key, cat]) => [
    key,
    {
      defaultSelectedId: cat.defaultSelectedId,
      items: cat.items.map((item) => ({
        id: item.id,
        name: item.name,
        tag: item.tag,
        price: item.price,
        image: PREVIEW_IMAGE_MAP[item.imageKey] || lithiumBatteriesImg,
      })),
    },
  ])
) as Record<
  UpgradeTabType,
  {
    defaultSelectedId: string;
    items: UpgradeCardItem[];
  }
>;

export const getCarouselScale = (distance: number, isSelected: boolean): string => {
  if (isSelected) return '1.14';
  if (distance >= 1) return '0.92';
  return '0.92';
};

export const getCarouselOpacity = (distance: number, isSelected: boolean): number => {
  if (isSelected) return 1;
  if (distance === 1) return 0.82;
  if (distance === 2) return 0.78;
  if (distance === 3) return 0.75;
  return 0.52;
};
