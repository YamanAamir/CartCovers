import type { CartEnclosureConfig } from '../data';
import type { AccessoryOption } from '../data/customizerConfig';

export const CARTCOVERS_PRODUCTS_API_URL = 'https://dev.cartcovers.com/api/customizer/products';

export interface CartCoversProductSearchPayload {
  brand?: string;
  model?: string;
  product?: string;
  page?: number;
  limit?: number;
}

export interface CartCoversApiItem {
  id: string;
  name: string;
  slug?: string | null;
  url?: string | null;
  shortDescription?: string | null;
  price?: number | string | null;
  regularPrice?: number | string | null;
  brands?: string[];
  colors?: string[];
  image?: string | null;
  images?: string[];
  inStock?: boolean;
  stock?: number | string | null;
}

export interface CartCoversProductSearchResponse {
  filters?: {
    brand: string | null;
    model: string | null;
    product: string | null;
  };
  page: number;
  limit: number;
  total: number;
  pages: number;
  items: CartCoversApiItem[];
}

const searchPromiseCache = new Map<string, Promise<CartCoversProductSearchResponse>>();

/**
 * Calls `POST https://dev.cartcovers.com/api/customizer/products` with JSON payload
 * `{ brand, model, product, page, limit }` and caches in-flight/resolved responses.
 */
export async function searchCartCoversProducts(
  payload: CartCoversProductSearchPayload
): Promise<CartCoversProductSearchResponse> {
  const cacheKey = JSON.stringify(payload);
  const cached = searchPromiseCache.get(cacheKey);
  if (cached) return cached;

  const promise = (async () => {
    const res = await fetch(CARTCOVERS_PRODUCTS_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(
        `POST ${CARTCOVERS_PRODUCTS_API_URL} failed with HTTP ${res.status}`
      );
    }

    const data = (await res.json()) as Partial<CartCoversProductSearchResponse> & {
      products?: CartCoversApiItem[];
    };

    const items = Array.isArray(data.items)
      ? data.items
      : Array.isArray(data.products)
        ? data.products
        : [];

    return {
      filters: data.filters,
      page: Number(data.page) || payload.page || 1,
      limit: Number(data.limit) || payload.limit || 20,
      total: Number(data.total) || items.length,
      pages: Number(data.pages) || 1,
      items,
    };
  })().catch((err) => {
    searchPromiseCache.delete(cacheKey);
    throw err;
  });

  searchPromiseCache.set(cacheKey, promise);
  return promise;
}

export type CartCoversProductCategory = 'Enclosure' | 'Accessories' | 'Cover';

/**
 * Resolves the API `{ brand, model }` filter pair for a configurator cart model ID.
 */
export function resolveBrandAndModelForApi(cartModelId: string): {
  brand?: string;
  model: string;
} {
  const normalized = cartModelId.trim().toLowerCase();

  switch (normalized) {
    case 'club-car':
    case 'clubcar':
    case 'precedent':
      return { brand: 'ClubCar', model: 'Precedent' };
    case 'carryall':
      return { brand: 'ClubCar', model: 'Carryall' };
    case 'ezgo':
      return { brand: 'E-Z-GO', model: 'RXV' };
    case 'liberty':
      return { brand: 'E-Z-GO', model: 'Liberty' };
    case 'yamaha':
      return { brand: 'Yamaha', model: 'Drive2' };
    case 'umax':
      return { brand: 'Yamaha', model: 'Umax' };
    default:
      return { model: cartModelId };
  }
}

/**
 * Builds a `{ brand, model, product, page, limit }` POST payload for a cart model and product category.
 */
export function buildProductSearchPayload(
  cartModelId: string,
  product: CartCoversProductCategory = 'Enclosure',
  page = 1,
  limit = 20
): CartCoversProductSearchPayload {
  const { brand, model } = resolveBrandAndModelForApi(cartModelId);
  return {
    ...(brand ? { brand } : {}),
    model,
    product,
    page,
    limit,
  };
}

/**
 * Builds the canonical `{ brand, model, product: "Enclosure", page: 1, limit: 20 }`
 * POST payload for a 3D configurator cart model.
 */
export function buildEnclosureSearchPayloadForModel(
  cartModelId: string
): CartCoversProductSearchPayload {
  return buildProductSearchPayload(cartModelId, 'Enclosure', 1, 20);
}

function mergeUniqueApiItems(...lists: CartCoversApiItem[][]): CartCoversApiItem[] {
  const seen = new Set<string>();
  const combined: CartCoversApiItem[] = [];
  for (const list of lists) {
    for (const item of list) {
      if (item && item.id && !seen.has(item.id)) {
        seen.add(item.id);
        combined.push(item);
      }
    }
  }
  return combined;
}

/**
 * Fetches products for a specific brand/model + product category (`Enclosure`, `Accessories`, or `Cover`)
 * via `POST https://dev.cartcovers.com/api/customizer/products`.
 */
export async function fetchCartCoversProductsForCategory(
  cartModelId: string,
  product: CartCoversProductCategory
): Promise<CartCoversApiItem[]> {
  const payload = buildProductSearchPayload(cartModelId, product, 1, 20);
  const primaryRes = await searchCartCoversProducts(payload);
  let items = primaryRes.items;

  if (product === 'Enclosure') {
    // Some model SKUs (e.g. Carryall / Umax) have empty `brands: []` in WP sync;
    // retry by model + product when brand-filtered search yields 0 items.
    if (items.length === 0 && payload.brand && payload.model) {
      const modelOnlyRes = await searchCartCoversProducts({
        model: payload.model,
        product: 'Enclosure',
        page: 1,
        limit: 20,
      });
      items = modelOnlyRes.items;
    }
    return items;
  }

  // Accessories / Covers include universal products (e.g. Storage Cover, Cooler, Quiksand)
  // that may omit brand/model tags, so merge the category-wide listing too.
  const universalRes = await searchCartCoversProducts({
    product,
    page: 1,
    limit: 20,
  });

  return mergeUniqueApiItems(items, universalRes.items);
}

/**
 * Fetches enclosure + accessory product metadata for the active cart model via
 * `POST https://dev.cartcovers.com/api/customizer/products`.
 */
export async function fetchCartCoversProductsForModel(
  cartModelId: string
): Promise<CartCoversApiItem[]> {
  const [enclosureItems, catalogRes] = await Promise.all([
    fetchCartCoversProductsForCategory(cartModelId, 'Enclosure'),
    searchCartCoversProducts({ page: 1, limit: 50 }),
  ]);

  return mergeUniqueApiItems(enclosureItems, catalogRes.items);
}

function isApiItemInStock(item: CartCoversApiItem): boolean {
  if (item.inStock === false) return false;
  if (item.stock !== undefined && item.stock !== null && item.stock !== '') {
    const numericStock = Number(item.stock);
    if (Number.isFinite(numericStock) && numericStock <= 0) return false;
  }
  return true;
}

function resolveItemPricing(item: CartCoversApiItem): {
  unitPrice: number;
  regularPrice: number;
} {
  const rawPrice = Number(item.price);
  const rawReg = Number(item.regularPrice);
  const cleanPrice = Number.isFinite(rawPrice) && rawPrice > 0 ? rawPrice : 0;
  const cleanReg = Number.isFinite(rawReg) && rawReg > 0 ? rawReg : 0;
  const unitPrice = cleanPrice > 0 ? cleanPrice : cleanReg;
  return {
    unitPrice,
    regularPrice: cleanReg || unitPrice,
  };
}

function normalizeMatchText(s: string): string {
  return s
    .toLowerCase()
    .replace(/[×]/g, 'x')
    .replace(/e-z-go|ez-go/g, 'ezgo')
    .replace(/drive\s*2/g, 'drive2')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function findMatchingRowsForEnclosure(
  enc: CartEnclosureConfig,
  apiItems: CartCoversApiItem[]
): CartCoversApiItem[] {
  const encId = (enc.id || '').toLowerCase();
  const encName = normalizeMatchText(enc.name);

  return apiItems.filter((row) => {
    const rName = normalizeMatchText(row.name || '');
    if (!rName) return false;
    if (rName === encName) return true;

    if (encId === 'clubcar_precedent_rail_enclosure') {
      return rName.includes('precedent') && rName.includes('rail');
    }
    if (encId === 'clubcar_precedent_3sided_enclosure') {
      return rName.includes('3 sided') && rName.includes('precedent');
    }
    if (
      encId === 'clubcar_3x4_precedent_enclosure' ||
      encId === 'clubcar_precedent_3x4_enclosure' ||
      (encId.includes('precedent') && encId.includes('3x4'))
    ) {
      return (rName.includes('3 x 4') || rName.includes('3x4')) && rName.includes('precedent');
    }
    if (encId === 'carryall_502_hoodie_enclosure') {
      return rName.includes('carryall') && rName.includes('502');
    }
    if (encId === 'carryall_hoodie_enclosure') {
      return rName.includes('carryall') && !rName.includes('502') && rName.includes('hoodie');
    }
    if (encId === 'ezgo_rxv_3sided_enclosure' || encId === '3_sided_enclosure_rxv') {
      return rName.includes('3 sided') && rName.includes('rxv');
    }
    if (encId === 'liberty_fin_enclosure') {
      return rName.includes('liberty') && rName.includes('fin');
    }
    if (encId === 'yamaha_rail_enclosure') {
      return rName.includes('yamaha') && rName.includes('rail');
    }
    if (encId === 'yamaha_3side_drive2') {
      return rName.includes('3 sided') && rName.includes('yamaha') && rName.includes('drive2');
    }
    if (encId === 'yamaha_3x4_drive_drive2') {
      return (
        (rName.includes('3 x 4') || rName.includes('3x4')) &&
        rName.includes('yamaha') &&
        rName.includes('drive') &&
        !rName.includes('g22')
      );
    }
    if (encId === 'yamaha_3x4_g22_gps_advanced') {
      return rName.includes('g22') || rName.includes('gps') || rName.includes('advanced');
    }
    if (encId === 'umax_hoodie') {
      return rName.includes('umax') && rName.includes('hoodie');
    }

    return false;
  });
}

/**
 * Hydrates local configurator Enclosures with live API `id`, `slug`, `url`, `price`, `msrp`, and `inStock`,
 * hiding any matched enclosure that is out of stock while keeping all 3D configurator assets & Unreal IDs unchanged.
 */
export function hydrateCartCoversEnclosures(
  baseEnclosures: CartEnclosureConfig[],
  apiItems: CartCoversApiItem[]
): CartEnclosureConfig[] {
  if (!apiItems || apiItems.length === 0) return baseEnclosures;

  const hydrated: CartEnclosureConfig[] = [];

  for (const enc of baseEnclosures) {
    const matched = findMatchingRowsForEnclosure(enc, apiItems);
    if (matched.length === 0) {
      hydrated.push(enc);
      continue;
    }

    const inStockRows = matched.filter(isApiItemInStock);
    if (inStockRows.length === 0) {
      continue;
    }

    const primary = inStockRows[0];
    const { unitPrice, regularPrice } = resolveItemPricing(primary);

    hydrated.push({
      ...enc,
      apiProductId: primary.id,
      slug: primary.slug ?? null,
      productUrl: primary.url ?? null,
      inStock: true,
      availableColors: Array.isArray(primary.colors) ? primary.colors : undefined,
      description: primary.shortDescription?.trim() || enc.description,
      price: unitPrice > 0 ? unitPrice : enc.price,
      msrp: regularPrice > 0 ? regularPrice : enc.msrp,
    });
  }

  return hydrated;
}

function findMatchingRowsForAccessory(
  acc: AccessoryOption,
  apiItems: CartCoversApiItem[]
): CartCoversApiItem[] {
  const id = acc.id.toLowerCase();
  const targetName = normalizeMatchText(acc.name);

  return apiItems.filter((row) => {
    const rName = normalizeMatchText(row.name || '');
    if (!rName) return false;
    if (rName === targetName) return true;

    if (id === 'cart-cover') {
      return rName.includes('storage cover');
    }
    if (id === 'clubcar-cabana-bag-cover') {
      return rName.includes('cabana bag cover') && rName.includes('precedent');
    }
    if (id === 'yamaha-cabana-bag-cover') {
      return rName.includes('cabana bag cover') && rName.includes('yamaha');
    }
    if (id === 'divot-station-yamaha') {
      return rName.includes('divot station');
    }
    if (id === 'ranger-protector-yamaha') {
      return rName.includes('ranger protector') && rName.includes('yamaha');
    }
    if (id === 'ranger-protector') {
      return rName === 'ranger protector';
    }
    if (id === 'golf-car-cooler') {
      return rName.includes('golf car cooler');
    }
    if (id === 'iron-maid-club-cleaner') {
      return rName.includes('iron maid');
    }
    if (id === 'quiksand-dual-bottle-kit') {
      return rName.includes('quiksand') && rName.includes('dual');
    }
    if (id === 'quiksand-bottle') {
      return rName.includes('quiksand') && !rName.includes('dual');
    }
    if (id === 'sand-and-speed-bottle') {
      return rName.includes('sand and speed');
    }
    if (id === 'jam-cleats') {
      return rName.includes('jam cleats');
    }

    return false;
  });
}

export function hydrateCartCoversAccessories(
  baseAccessories: AccessoryOption[],
  apiItems: CartCoversApiItem[]
): AccessoryOption[] {
  if (!apiItems || apiItems.length === 0) return baseAccessories;

  const hydrated: AccessoryOption[] = [];

  for (const acc of baseAccessories) {
    const matched = findMatchingRowsForAccessory(acc, apiItems);
    if (matched.length === 0) {
      hydrated.push(acc);
      continue;
    }

    const inStockRows = matched.filter(isApiItemInStock);
    if (inStockRows.length === 0) {
      continue;
    }

    const primary = inStockRows[0];
    const { unitPrice, regularPrice } = resolveItemPricing(primary);

    hydrated.push({
      ...acc,
      apiProductId: primary.id,
      slug: primary.slug ?? null,
      productUrl: primary.url || acc.productUrl,
      inStock: true,
      price: unitPrice > 0 ? unitPrice : acc.price,
      msrp: regularPrice > 0 ? regularPrice : acc.msrp,
    });
  }

  return hydrated;
}
