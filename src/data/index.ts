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

export interface CartEnclosureConfig {
  id: string;
  name: string;
  brandTag?: string;
  sides: string;
  price: number;
  imageKey?: string;
  description: string;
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
  seats: CartSeatConfig[];
  wheels: CartWheelConfig[];
  accessories: CartAccessoryConfig[];
  defaults: {
    colorId: string;
    enclosureId: string;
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

export { enclosuresData };

export { yamahaData, ezgoData, clubcarData };
