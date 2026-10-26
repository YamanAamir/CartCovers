import yamahaData from './yamaha.json';
import ezgoData from './ezgo.json';
import clubcarData from './clubcar.json';

import enclosuresData from './enclosures.json';

export interface CartColorConfig {
  id: string;
  name: string;
  hex: string;
  price: number;
  finish?: string;
  cartTintFilter?: string;
}

export interface EnclosureColorConfig {
  id: string;
  name: string;
  hex: string;
  price: number;
  finish?: string;
  patternCss?: string;
}

export const DEFAULT_ENCLOSURE_COLORS: EnclosureColorConfig[] = [
  {
    id: '_Black',
    name: 'Black',
    hex: '#18181A',
    price: 0,
    finish: 'canvas',
  },
  {
    id: '_Beige',
    name: 'Beige',
    hex: '#D4C4A8',
    price: 0,
    finish: 'canvas',
  },
  {
    id: '_pattern1',
    name: 'Pattern 1',
    hex: '#374151',
    price: 50,
    finish: 'pattern',
    patternCss: 'repeating-linear-gradient(45deg, #1f2937, #1f2937 6px, #4b5563 6px, #4b5563 12px)',
  },
  {
    id: '_pattern2',
    name: 'Pattern 2',
    hex: '#475569',
    price: 50,
    finish: 'pattern',
    patternCss: 'repeating-linear-gradient(-45deg, #334155, #334155 6px, #94a3b8 6px, #94a3b8 12px)',
  },
];

export interface CartEnclosureConfig {
  id: string;
  name: string;
  brandTag?: string;
  sides: string;
  price: number;
  msrp?: number;
  imageKey?: string;
  description: string;
  features?: string[];
  salesSheetUrl?: string;
}

export interface CartSeatConfig {
  id: string;
  name: string;
  colorName: string;
  displayName?: string;
  swatchHex: string;
  price: number;
}

export interface CartWheelConfig {
  id: string;
  name: string;
  displayName?: string;
  size: string;
  price: number;
  swatchHex: string;
}

export interface CartAccessoryConfig {
  id: string;
  name: string;
  price: number;
  description: string;
}

export interface ModelConfig {
  brand: {
    id: string;
    name: string;
    modelName: string;
    tagline: string;
    basePrice: number;
    cartImage: string;
    altText: string;
  };
  pricing: {
    basePrice: number;
    currency: string;
    currencySymbol: string;
    shippingNote: string;
  };
  colors: CartColorConfig[];
  enclosures: CartEnclosureConfig[];
  enclosureColors?: EnclosureColorConfig[];
  seats: CartSeatConfig[];
  wheels: CartWheelConfig[];
  accessories: CartAccessoryConfig[];
  defaults: {
    colorId: string;
    enclosureId?: string | null;
    seatId: string;
    wheelId: string;
    accessoryIds: string[];
    environment: 'studio' | 'environment';
  };
}

export const MODEL_CONFIGS: Record<string, ModelConfig> = {
  yamaha: yamahaData as ModelConfig,
  ezgo: ezgoData as ModelConfig,
  'club-car': clubcarData as ModelConfig,
  clubcar: clubcarData as ModelConfig,
};

export function getModelConfig(brandIdOrParam?: string | null): ModelConfig {
  if (!brandIdOrParam) return MODEL_CONFIGS['club-car'] || (clubcarData as ModelConfig);
  const cleaned = brandIdOrParam.toLowerCase().trim().replace(/\s+/g, '-');
  if (cleaned.includes('yamaha')) return MODEL_CONFIGS.yamaha;
  if (cleaned.includes('ezgo')) return MODEL_CONFIGS.ezgo;
  return MODEL_CONFIGS['club-car'] || MODEL_CONFIGS['clubcar'] || (clubcarData as ModelConfig);
}

import clubcarEnclosures from './enclosures/clubcar.json';
import ezgoEnclosures from './enclosures/ezgo.json';
import yamahaEnclosures from './enclosures/yamaha.json';

export const enclosuresByBrand: Record<string, CartEnclosureConfig[]> = {
  clubcar: clubcarEnclosures as CartEnclosureConfig[],
  'club-car': clubcarEnclosures as CartEnclosureConfig[],
  ezgo: ezgoEnclosures as CartEnclosureConfig[],
  yamaha: yamahaEnclosures as CartEnclosureConfig[],
};

export { enclosuresData, clubcarEnclosures, ezgoEnclosures, yamahaEnclosures };

export { yamahaData, ezgoData, clubcarData };
