import yamahaData from './yamaha.json';
import ezgoData from './ezgo.json';
import clubcarData from './clubcar.json';
import enclosuresData from './enclosures.json';

import clubcarEnclosures from './enclosures/clubcar.json';
import ezgoEnclosures from './enclosures/ezgo.json';
import yamahaEnclosures from './enclosures/yamaha.json';

// TrueTimber Camo & Pattern WebP Assets for Enclosure Colors
// import ateraPatternImg from '../assets/TrueTimber_Camo/webp/ATERA_Pattern.webp';
// import concealBrownImg from '../assets/TrueTimber_Camo/webp/Conceal_Brown.webp';
import decorativePlaidImg from '../assets/TrueTimber_Camo/webp/decorative_plaid_style_background_design_2809.webp';
// import drtPatternImg from '../assets/TrueTimber_Camo/webp/DRT_Pattern.webp';
// import flatConcealPinkImg from '../assets/TrueTimber_Camo/webp/Flat_Conceal_Pink_Pattern.webp';
// import flatConcealSnowImg from '../assets/TrueTimber_Camo/webp/Flat_Conceal_Snow_Pattern.webp';
// import htcGreenImg from '../assets/TrueTimber_Camo/webp/HTC_Green_Pattern.webp';
// import kanatiPatternImg from '../assets/TrueTimber_Camo/webp/Kanati_Pattern.webp';
// import mc2PatternImg from '../assets/TrueTimber_Camo/webp/MC2_Pattern.webp';
// import mc2SnowImg from '../assets/TrueTimber_Camo/webp/MC2_Snow_Pattern.webp';
import midnightPatternImg from '../assets/TrueTimber_Camo/webp/MIDNIGHT_Pattern.webp';
// import prairiePatternImg from '../assets/TrueTimber_Camo/webp/Prairie_Pattern.webp';
import riftPatternImg from '../assets/TrueTimber_Camo/webp/Rift_Pattern.webp';
// import ripTideImg from '../assets/TrueTimber_Camo/webp/RIP_TIDE_Pattern.webp';
import strataPatternImg from '../assets/TrueTimber_Camo/webp/Strata_Pattern.webp';
// import tundraPatternImg from '../assets/TrueTimber_Camo/webp/Tundra_Pattern.webp';
// import viperWoodland2Img from '../assets/TrueTimber_Camo/webp/ViperWoodland2_Pattern.webp';
// import viperAquaImg from '../assets/TrueTimber_Camo/webp/Viper_Aqua_Pattern.webp';
// import viperSnowImg from '../assets/TrueTimber_Camo/webp/Viper_Snow_Pattern.webp';
// import viperUrbanImg from '../assets/TrueTimber_Camo/webp/Viper_Urban_Pattern.webp';
// import viperWesternImg from '../assets/TrueTimber_Camo/webp/Viper_Western_Pattern.webp';
// import vsxPatternImg from '../assets/TrueTimber_Camo/webp/VSX_Pattern.webp';
// import xrcPatternImg from '../assets/TrueTimber_Camo/webp/XRC_Pattern.webp';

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
  imageSrc?: string;
}

export const EZGO_ENCLOSURE_COLORS: EnclosureColorConfig[] = [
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
];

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
  // {
  //   id: 'ATERA_Pattern',
  //   name: 'Atera Pattern',
  //   hex: '#3B4236',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: ateraPatternImg,
  // },
  // {
  //   id: 'Conceal_Brown',
  //   name: 'Conceal Brown',
  //   hex: '#5A4A3A',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: concealBrownImg,
  // },
  {
    id: 'Burberry',
    name: 'Burberry',
    hex: '#2E3B4E',
    price: 50,
    finish: 'pattern',
    imageSrc: decorativePlaidImg,
  },
  // {
  //   id: 'DRT_Pattern',
  //   name: 'DRT Pattern',
  //   hex: '#6B5B47',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: drtPatternImg,
  // },
  // {
  //   id: 'Flat_Conceal_Pink_Pattern',
  //   name: 'Flat Conceal Pink',
  //   hex: '#9E5B6E',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: flatConcealPinkImg,
  // },
  // {
  //   id: 'Flat_Conceal_Snow_Pattern',
  //   name: 'Flat Conceal Snow',
  //   hex: '#D8DDE2',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: flatConcealSnowImg,
  // },
  // {
  //   id: 'HTC_Green_Pattern',
  //   name: 'HTC Green',
  //   hex: '#3E5238',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: htcGreenImg,
  // },
  // {
  //   id: 'Kanati_Pattern',
  //   name: 'Kanati Pattern',
  //   hex: '#574C3F',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: kanatiPatternImg,
  // },
  // {
  //   id: 'MC2_Pattern',
  //   name: 'MC2 Pattern',
  //   hex: '#5E5846',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: mc2PatternImg,
  // },
  // {
  //   id: 'MC2_Snow_Pattern',
  //   name: 'MC2 Snow',
  //   hex: '#CBD2D9',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: mc2SnowImg,
  // },
  {
    id: 'MIDNIGHT_Pattern',
    name: 'Midnight',
    hex: '#22262B',
    price: 50,
    finish: 'pattern',
    imageSrc: midnightPatternImg,
  },
  // {
  //   id: 'Prairie_Pattern',
  //   name: 'Prairie Pattern',
  //   hex: '#7A684D',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: prairiePatternImg,
  // },
  {
    id: 'Rift_Pattern',
    name: 'Rift',
    hex: '#4C5148',
    price: 50,
    finish: 'pattern',
    imageSrc: riftPatternImg,
  },
  // {
  //   id: 'RIP_TIDE_Pattern',
  //   name: 'Rip Tide',
  //   hex: '#2A5C78',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: ripTideImg,
  // },
  {
    id: 'Strata_Pattern',
    name: 'Strata',
    hex: '#5C5447',
    price: 50,
    finish: 'pattern',
    imageSrc: strataPatternImg,
  },
  // {
  //   id: 'Tundra_Pattern',
  //   name: 'Tundra Pattern',
  //   hex: '#8A8D8F',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: tundraPatternImg,
  // },
  // {
  //   id: 'ViperWoodland2_Pattern',
  //   name: 'Viper Woodland 2',
  //   hex: '#444E3B',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: viperWoodland2Img,
  // },
  // {
  //   id: 'Viper_Aqua_Pattern',
  //   name: 'Viper Aqua',
  //   hex: '#31687A',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: viperAquaImg,
  // },
  // {
  //   id: 'Viper_Snow_Pattern',
  //   name: 'Viper Snow',
  //   hex: '#D5DADF',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: viperSnowImg,
  // },
  // {
  //   id: 'Viper_Urban_Pattern',
  //   name: 'Viper Urban',
  //   hex: '#52575D',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: viperUrbanImg,
  // },
  // {
  //   id: 'Viper_Western_Pattern',
  //   name: 'Viper Western',
  //   hex: '#73644E',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: viperWesternImg,
  // },
  // {
  //   id: 'VSX_Pattern',
  //   name: 'VSX Pattern',
  //   hex: '#4F5249',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: vsxPatternImg,
  // },
  // {
  //   id: 'XRC_Pattern',
  //   name: 'XRC Pattern',
  //   hex: '#3A3E42',
  //   price: 50,
  //   finish: 'pattern',
  //   imageSrc: xrcPatternImg,
  // },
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
  wheelName?: string;
  size: string;
  price: number;
  swatchHex: string;
  imageSrc?: string;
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
    enclosureColorId?: string;
    seatId: string;
    wheelId: string;
    accessoryIds: string[];
    environment: 'studio' | 'environment';
  };
}

const replaceLeadingCartPrefix = (id: string, cartPrefix: string): string =>
  id.replace(/^(ClubCar|Yamaha|EZGO|Carryall|Umax)_/i, `${cartPrefix}_`);

const withCartPrefix = (
  baseConfig: ModelConfig,
  cartPrefix: string,
  brandId: string,
  modelName: string
): ModelConfig => ({
  ...baseConfig,
  brand: {
    ...baseConfig.brand,
    id: brandId,
    name: cartPrefix,
    modelName,
  },
  colors: baseConfig.colors.map((c) => ({
    ...c,
    id: replaceLeadingCartPrefix(c.id, cartPrefix),
  })),
  enclosures: baseConfig.enclosures.map((enc) => ({
    ...enc,
    id: replaceLeadingCartPrefix(enc.id, cartPrefix),
  })),
  defaults: {
    ...baseConfig.defaults,
    colorId: replaceLeadingCartPrefix(baseConfig.defaults.colorId, cartPrefix),
    enclosureId: baseConfig.defaults.enclosureId
      ? replaceLeadingCartPrefix(baseConfig.defaults.enclosureId, cartPrefix)
      : baseConfig.defaults.enclosureId,
  },
});

const carryallConfig = withCartPrefix(
  clubcarData as ModelConfig,
  'Carryall',
  'carryall',
  'Club Car Carryall'
);

const umaxConfig = withCartPrefix(
  yamahaData as ModelConfig,
  'Umax',
  'umax',
  'Yamaha Umax'
);

export const MODEL_CONFIGS: Record<string, ModelConfig> = {
  yamaha: yamahaData as ModelConfig,
  umax: umaxConfig,
  ezgo: ezgoData as ModelConfig,
  'club-car': clubcarData as ModelConfig,
  clubcar: clubcarData as ModelConfig,
  carryall: carryallConfig,
};

export function getModelConfig(brandIdOrParam?: string | null): ModelConfig {
  if (!brandIdOrParam) return MODEL_CONFIGS['club-car'] || (clubcarData as ModelConfig);
  const cleaned = brandIdOrParam.toLowerCase().trim().replace(/\s+/g, '-');
  if (cleaned.includes('umax')) return MODEL_CONFIGS.umax;
  if (cleaned.includes('carryall')) return MODEL_CONFIGS.carryall;
  if (cleaned.includes('yamaha')) return MODEL_CONFIGS.yamaha;
  if (cleaned.includes('ezgo')) return MODEL_CONFIGS.ezgo;
  return MODEL_CONFIGS['club-car'] || MODEL_CONFIGS['clubcar'] || (clubcarData as ModelConfig);
}

export const enclosuresByBrand: Record<string, CartEnclosureConfig[]> = {
  clubcar: clubcarEnclosures as CartEnclosureConfig[],
  'club-car': clubcarEnclosures as CartEnclosureConfig[],
  carryall: carryallConfig.enclosures,
  ezgo: ezgoEnclosures as CartEnclosureConfig[],
  yamaha: yamahaEnclosures as CartEnclosureConfig[],
  umax: umaxConfig.enclosures,
};

export { enclosuresData, clubcarEnclosures, ezgoEnclosures, yamahaEnclosures };

export { yamahaData, ezgoData, clubcarData };
