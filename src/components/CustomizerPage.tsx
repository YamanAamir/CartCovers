import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import type { BrandOption, CartModelItem } from './BrandSelector';
import { BRAND_GROUPS, getBrandByParam, getBrandGroupByModelId } from './BrandSelector';
import type { AddToCartState } from './AddToCartButton';
import Header from './Header';
import IframeSettingsModal from './IframeSettingsModal';
import CartDrawer, { type ConfigurationSummaryItem } from './CartDrawer';
import ExperienceLoadingScreen from './ExperienceLoadingScreen';
import {
  fetchCartCoversProductsForCategory,
  fetchCartCoversProductsForModel,
  hydrateCartCoversAccessories,
  hydrateCartCoversEnclosures,
  type CartCoversApiItem,
  type CartCoversBuildLine,
  createCartCoversBuild,
  getBuildId,
  goToCartCovers,
  resolveProductColor,
} from '../services/cartCoversApi';
import CustomizerViewport from './CustomizerViewport';
import CustomizerSidebar from './CustomizerSidebar';
import CategorySelectionOverlay from './CategorySelectionOverlay';
import MobileCustomizerBar from './MobileCustomizerBar';
import {
  getModelConfig,
  type CartColorConfig,
  type EnclosureColorConfig,
  DEFAULT_ENCLOSURE_COLORS,
  EZGO_ENCLOSURE_COLORS,
  type CartEnclosureConfig,
  type CartSeatConfig,
  type CartWheelConfig,
  enclosuresData,
} from '../data';
import {
  ACCESSORY_OPTIONS,
  DEFAULT_ENCLOSURE_IMG,
  ENABLED_TAB_IDS,
  ENCLOSURE_IMAGE_MAP,
  getAccessoriesForBrand,
  PREVIEW_IMAGE_MAP,
  SEAT_TAB_ICON_SRC,
  TABS_LIST,
  UPGRADE_CATEGORIES,
  WHEEL_IMAGE_MAP,
  WHEEL_TAB_ICON_SRC,
  type TabType,
  type UpgradeTabType,
} from '../data/customizerConfig';

import {
  addStreamMessageListener,
  cancelStartupSequence,
  sendStartupSequence,
  sendColorMessage,
  sendRimMessage,
  resetRimGroupState,
  sendInteriorMessage,
  sendEnclosureMessage,
  sendEnclosureColorMessage,
  sendCoverMessage,
  sendFoldMessage,
} from '../utils/pixelStreaming';

declare global {
  interface Window {
    unrealClient?: {
      emitUIInteraction?: (data: Record<string, unknown>) => void;
    };
  }
}

interface CustomizerPageProps {
  brand?: BrandOption;
  modelParam?: string;
  onBack?: () => void;
  onSaveBuild?: () => void;
  onContactUs?: () => void;
}

export type { TabType };
export type ColorOption = CartColorConfig;
export type EnclosureColorOption = EnclosureColorConfig;
export type EnclosureOption = CartEnclosureConfig;
export type SeatOption = CartSeatConfig;
export type WheelOption = CartWheelConfig;

const CART_COVER_ACCESSORY_ID = 'cart-cover';
const TIRE_COVER_ACCESSORY_ID = 'tyre-cover';

// Enclosures that support the Fold / Unfold toggle in Unreal Engine
const FOLDABLE_ENCLOSURE_IDS: ReadonlySet<string> = new Set([
  'clubcar_precedent_rail_enclosure',
  'ezgo_rxv_3sided_enclosure',
  '3_sided_enclosure_rxv',
  'yamaha_rail_enclosure',
]);

const isFoldableEnclosure = (enclosureId?: string | null): boolean =>
  Boolean(enclosureId && FOLDABLE_ENCLOSURE_IDS.has(enclosureId.trim().toLowerCase()));

const BRAND_DISPLAY_TITLES: Record<string, string> = {
  'club-car': 'Club Car Precedent',
  clubcar: 'Club Car Precedent',
  carryall: 'Club Car Carryall',
  ezgo: 'EZGO Express RXV',
  liberty: 'EZGO Liberty',
  yamaha: 'Yamaha Drive2',
  umax: 'Yamaha Umax',
};

export const CustomizerPage: React.FC<CustomizerPageProps> = ({
  brand: propBrand,
  modelParam,
  onBack: propOnBack,
  onSaveBuild: propOnSaveBuild,
  onContactUs: _onContactUs,
}) => {
  const { model, name } = useParams<{ model?: string; name?: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [showExperienceLoading, setShowExperienceLoading] = useState<boolean>(() => {
    return searchParams.get('loading') !== 'false';
  });

  // Resolve cart brand/model from props or URL route/search parameters
  const pathnameMatch = location.pathname.match(/^\/(?:product|customizer)\/([^/?#]+)/i);
  const pathnameModel = pathnameMatch?.[1] ? decodeURIComponent(pathnameMatch[1]) : undefined;
  const paramValue =
    modelParam ||
    model ||
    name ||
    pathnameModel ||
    searchParams.get('model') ||
    searchParams.get('name') ||
    searchParams.get('brand');

  const brand = propBrand || getBrandByParam(paramValue);
  const modelConfig = getModelConfig(brand.id);
  const colorOptions = modelConfig.colors;
  const isEzgoBrand =
    brand.id.toLowerCase().includes('ezgo') || brand.name.toLowerCase().includes('ezgo');
  const enclosureColorOptions: EnclosureColorOption[] = isEzgoBrand
    ? EZGO_ENCLOSURE_COLORS
    : modelConfig.enclosureColors || DEFAULT_ENCLOSURE_COLORS;

  // Dynamic product metadata extraction via `POST https://dev.cartcovers.com/api/customizer/products`
  const [apiItems, setApiItems] = useState<CartCoversApiItem[]>([]);
  const [loadedModelKey, setLoadedModelKey] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    const targetKey = brand.id.toLowerCase();

    fetchCartCoversProductsForModel(brand.id)
      .then((items) => {
        if (cancelled) return;
        setApiItems(items);
        setLoadedModelKey(targetKey);
      })
      .catch((err) => {
        console.warn(`[CartCovers API] Failed to fetch products for ${brand.id}:`, err);
        if (cancelled) return;
        setApiItems([]);
        setLoadedModelKey(targetKey);
      });

    return () => {
      cancelled = true;
    };
  }, [brand.id]);

  const baseEnclosures: EnclosureOption[] = useMemo(
    () =>
      modelConfig.enclosures && modelConfig.enclosures.length > 0
        ? (modelConfig.enclosures as EnclosureOption[])
        : (enclosuresData as unknown as EnclosureOption[]),
    [modelConfig.enclosures]
  );

  const activeApiItems = useMemo(
    () => (loadedModelKey === brand.id.toLowerCase() ? apiItems : []),
    [loadedModelKey, brand.id, apiItems]
  );

  const enclosureOptions: EnclosureOption[] = useMemo(
    () => hydrateCartCoversEnclosures(baseEnclosures, activeApiItems),
    [baseEnclosures, activeApiItems]
  );

  const seatOptions = modelConfig.seats;
  const wheelOptions = modelConfig.wheels;
  const baseAccessories = useMemo(() => getAccessoriesForBrand(brand.id), [brand.id]);
  const brandAccessories = useMemo(
    () => hydrateCartCoversAccessories(baseAccessories, activeApiItems),
    [baseAccessories, activeApiItems]
  );

  const brandDisplayTitle =
    BRAND_DISPLAY_TITLES[brand.id.toLowerCase()] ||
    modelConfig.brand.modelName ||
    brand.name;

  const onBack = propOnBack || (() => navigate('/brands'));
  const onSaveBuild = propOnSaveBuild || (() => {});

  useEffect(() => {
    document.title = `${brand.name} Customizer | CartCovers`;
  }, [brand.name]);

  const [activeTab, setActiveTab] = useState<TabType>('enclosure');
  const [selectedColor, setSelectedColor] = useState<ColorOption>(() => {
    return colorOptions.find((c) => c.id === modelConfig.defaults.colorId) || colorOptions[0];
  });
  const [selectedEnclosureColor, setSelectedEnclosureColor] = useState<EnclosureColorOption>(
    () => {
      const beige = enclosureColorOptions.find(
        (c) =>
          c.id === modelConfig.defaults.enclosureColorId ||
          c.name.toLowerCase() === 'beige' ||
          c.id === '_Beige'
      );
      return beige || enclosureColorOptions[0];
    }
  );
  const [selectedEnclosure, setSelectedEnclosure] = useState<EnclosureOption | null>(null);

  // Sync active selectedEnclosure with hydrated API price/ID (or clear if filtered out of stock)
  useEffect(() => {
    if (!selectedEnclosure || loadedModelKey !== brand.id.toLowerCase()) return;
    const updated = enclosureOptions.find((e) => e.id === selectedEnclosure.id);
    if (!updated) {
      setSelectedEnclosure(null);
      return;
    }
    if (
      updated.price !== selectedEnclosure.price ||
      updated.msrp !== selectedEnclosure.msrp ||
      updated.apiProductId !== selectedEnclosure.apiProductId
    ) {
      setSelectedEnclosure(updated);
    }
  }, [enclosureOptions, selectedEnclosure, loadedModelKey, brand.id]);
  const [selectedSeats, setSelectedSeats] = useState<SeatOption>(() => {
    return seatOptions.find((s) => s.id === modelConfig.defaults.seatId) || seatOptions[0];
  });
  const [selectedWheel, setSelectedWheel] = useState<WheelOption>(() => {
    return wheelOptions.find((w) => w.id === modelConfig.defaults.wheelId) || wheelOptions[0];
  });
  const [selectedAccessories, setSelectedAccessories] = useState<string[]>([]);
  const [focusedAccessoryId, setFocusedAccessoryId] = useState<string>(
    brandAccessories[0]?.id || ''
  );

  // Dynamic upgrade selections initialized from customizerOptions.json
  const [selectedUpgrades, setSelectedUpgrades] = useState<Record<UpgradeTabType, string>>(() => ({
    lithiumBatteries: UPGRADE_CATEGORIES.lithiumBatteries.defaultSelectedId,
    liftKits: UPGRADE_CATEGORIES.liftKits.defaultSelectedId,
    acKits: UPGRADE_CATEGORIES.acKits.defaultSelectedId,
    bodyKits: UPGRADE_CATEGORIES.bodyKits.defaultSelectedId,
    cables: UPGRADE_CATEGORIES.cables.defaultSelectedId,
    chargers: UPGRADE_CATEGORIES.chargers.defaultSelectedId,
  }));

  const handleSelectUpgrade = (category: UpgradeTabType, itemId: string) => {
    setSelectedUpgrades((prev) => ({
      ...prev,
      [category]: itemId,
    }));
  };

  const loopedColorItems = useMemo(() => {
    return colorOptions.map((col, idx) => ({
      uniqueKey: `${col.id}-${idx}`,
      trackIndex: idx,
      colorIndex: idx,
      color: col,
    }));
  }, [colorOptions]);

  const loopedEnclosureColorItems = useMemo(() => {
    return enclosureColorOptions.map((col, idx) => ({
      uniqueKey: `enc-${col.id}-${idx}`,
      trackIndex: idx,
      colorIndex: idx,
      color: col,
    }));
  }, [enclosureColorOptions]);

  const [colorTrackIndex, setColorTrackIndex] = useState<number>(() => {
    const defIdx = colorOptions.findIndex((c) => c.id === modelConfig.defaults.colorId);
    return defIdx >= 0 ? defIdx : 0;
  });
  const activeColorTrackIndexRef = useRef<number>(colorTrackIndex);

  const [enclosureColorTrackIndex, setEnclosureColorTrackIndex] = useState<number>(() => {
    const beigeIdx = enclosureColorOptions.findIndex(
      (c) =>
        c.id === modelConfig.defaults.enclosureColorId ||
        c.name.toLowerCase() === 'beige' ||
        c.id === '_Beige'
    );
    return beigeIdx >= 0 ? beigeIdx : 0;
  });
  const activeEnclosureColorTrackIndexRef = useRef<number>(enclosureColorTrackIndex);
  const hasSelectedEnclosureColorRef = useRef<boolean>(false);
  const isEnclosureHiddenByCoverRef = useRef<boolean>(false);

  const activeTargetIdsRef = useRef({
    enclosure: '',
    color: modelConfig.defaults.colorId,
    enclosureColor:
      DEFAULT_ENCLOSURE_COLORS.find(
        (c) =>
          c.id === modelConfig.defaults.enclosureColorId ||
          c.name.toLowerCase() === 'beige' ||
          c.id === '_Beige'
      )?.id || '_Beige',
    seats: modelConfig.defaults.seatId,
    wheels: modelConfig.defaults.wheelId,
    accessories: modelConfig.defaults.accessoryIds[0] || 'rear-seat',
  });

  useEffect(() => {
    const config = getModelConfig(brand.id);
    const defColor =
      config.colors.find((c) => c.id === config.defaults.colorId) || config.colors[0];
    const brandEnclosures =
      config.enclosures && config.enclosures.length > 0
        ? (config.enclosures as EnclosureOption[])
        : (enclosuresData as unknown as EnclosureOption[]);
    const defEnclosure: EnclosureOption | null = config.defaults.enclosureId
      ? brandEnclosures.find((e) => e.id === config.defaults.enclosureId) || null
      : null;
    const isEzgo =
      brand.id.toLowerCase().includes('ezgo') || brand.name.toLowerCase().includes('ezgo');
    const encColors = isEzgo
      ? EZGO_ENCLOSURE_COLORS
      : config.enclosureColors || DEFAULT_ENCLOSURE_COLORS;
    const defEncColor =
      encColors.find(
        (c) =>
          c.id === config.defaults.enclosureColorId ||
          c.name.toLowerCase() === 'beige' ||
          c.id === '_Beige'
      ) || encColors[0];
    const defSeats =
      config.seats.find((s) => s.id === config.defaults.seatId) || config.seats[0];
    const defWheel =
      config.wheels.find((w) => w.id === config.defaults.wheelId) || config.wheels[0];

    activeTargetIdsRef.current = {
      enclosure: defEnclosure ? defEnclosure.id : '',
      color: defColor.id,
      enclosureColor: defEncColor.id,
      seats: defSeats.id,
      wheels: defWheel.id,
      accessories: config.defaults.accessoryIds[0] || 'rear-seat',
    };

    const defColorIdx = config.colors.findIndex((c) => c.id === config.defaults.colorId);
    const validIdx = defColorIdx >= 0 ? defColorIdx : 0;
    activeColorTrackIndexRef.current = validIdx;
    setColorTrackIndex(validIdx);

    const initialEncTrackIdx = encColors.findIndex(
      (c) =>
        c.id === config.defaults.enclosureColorId ||
        c.name.toLowerCase() === 'beige' ||
        c.id === '_Beige'
    );
    const validEncIdx = initialEncTrackIdx >= 0 ? initialEncTrackIdx : 0;
    activeEnclosureColorTrackIndexRef.current = validEncIdx;
    hasSelectedEnclosureColorRef.current = false;
    isEnclosureHiddenByCoverRef.current = false;
    setEnclosureColorTrackIndex(validEncIdx);

    setSelectedColor(defColor);
    setSelectedEnclosureColor(defEncColor);
    setSelectedEnclosure(defEnclosure);
    setSelectedSeats(defSeats);
    setSelectedWheel(defWheel);
    resetRimGroupState(brand.name);
    setSelectedAccessories([]);
    setFoldStateByEnclosure({});
  }, [brand.id, brand.name]);

  // Empty cart localStorage on refresh/mount as requested
  useEffect(() => {
    try {
      localStorage.removeItem('cart_build');
      localStorage.removeItem('customizer_cart');
    } catch (e) {
      console.warn('Failed to clear cart localStorage:', e);
    }
  }, []);

  // Stream Settings
  const DEFAULT_STREAM_URL = 'https://share.streampixel.io/6ac7661e2b047825b6d0526e';
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [useIframe, setUseIframe] = useState<boolean>(() => {
    const stored = localStorage.getItem('customizer_use_iframe');
    return stored !== null ? stored === 'true' : true;
  });
  const [iframeUrl, setIframeUrl] = useState<string>(() => {
    if (brand.shareId?.trim()) {
      return brand.shareId.startsWith('http')
        ? brand.shareId
        : `https://share.streampixel.io/${brand.shareId.trim()}`;
    }
    return localStorage.getItem('customizer_iframe_url') || DEFAULT_STREAM_URL;
  });
  const [iframeReloadKey, setIframeReloadKey] = useState<number>(0);
  const [isIframeModalOpen, setIsIframeModalOpen] = useState(false);

  // Viewport-only switching state & stream-ready tracking (mirrors Customizer project)
  const [isStreamReady, setIsStreamReady] = useState<boolean>(false);
  const [isSwitchingCart, setIsSwitchingCart] = useState<boolean>(false);
  const [switchingTargetTitle, setSwitchingTargetTitle] = useState<string>('');
  const latestBrandRef = useRef({ id: brand.id, name: brand.name });
  const latestIframeKeyRef = useRef<number>(0);
  const handledLoadingCompleteKeyRef = useRef<number>(-1);
  const iframeReloadSafetyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    latestBrandRef.current = { id: brand.id, name: brand.name };
  }, [brand.id, brand.name]);

  useEffect(() => {
    return () => {
      if (iframeReloadSafetyTimerRef.current) {
        clearTimeout(iframeReloadSafetyTimerRef.current);
      }
    };
  }, []);

  // Default GolfCourse environment & per-enclosure Fold/Unfold saved state
  const selectedOption: 'studio' | 'environment' = 'environment';
  const [foldStateByEnclosure, setFoldStateByEnclosure] = useState<Record<string, boolean>>({});
  const isStudioLightingOn = true;
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  // Sidebar / Mobile overlay view state (Category list vs Detail options)
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  const [showCategoryOverlay, setShowCategoryOverlay] = useState(true);
  const [isCategoryOverlayVisible, setIsCategoryOverlayVisible] = useState(true);
  const [showDetailDrawer, setShowDetailDrawer] = useState(false);
  const [isDetailDrawerVisible, setIsDetailDrawerVisible] = useState(false);
  const [selectedOverlayCategory, setSelectedOverlayCategory] = useState<TabType | null>('enclosure');
  const mobileSliderRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let mountTimer: number | null = null;
    let unmountTimer: number | null = null;
    let raf1: number | null = null;
    let raf2: number | null = null;

    if (isDetailDrawerOpen) {
      setIsCategoryOverlayVisible(false);
      mountTimer = window.setTimeout(() => {
        setShowDetailDrawer(true);
        raf1 = requestAnimationFrame(() => {
          raf2 = requestAnimationFrame(() => {
            setIsDetailDrawerVisible(true);
          });
        });
      }, 140);
      unmountTimer = window.setTimeout(() => {
        setShowCategoryOverlay(false);
      }, 280);
    } else {
      setIsDetailDrawerVisible(false);
      mountTimer = window.setTimeout(() => {
        setShowCategoryOverlay(true);
        raf1 = requestAnimationFrame(() => {
          raf2 = requestAnimationFrame(() => {
            setIsCategoryOverlayVisible(true);
          });
        });
      }, 140);
      unmountTimer = window.setTimeout(() => {
        setShowDetailDrawer(false);
      }, 280);
    }

    return () => {
      if (mountTimer) clearTimeout(mountTimer);
      if (unmountTimer) clearTimeout(unmountTimer);
      if (raf1) cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [isDetailDrawerOpen]);

  // Switch between cart models: clear customizations, reload ONLY the 3D stream until Unreal sends loadingComplete
  const handleSwitchCartModel = (nextModel: CartModelItem) => {
    if (nextModel.id.toLowerCase() === brand.id.toLowerCase()) return;

    cancelStartupSequence();
    resetRimGroupState(nextModel.name);
    latestBrandRef.current = { id: nextModel.id, name: nextModel.name };

    // Clear cart & previous selections so user re-configures from scratch for the new cart
    setSelectedEnclosure(null);
    setSelectedAccessories([]);
    setFoldStateByEnclosure({});
    hasSelectedEnclosureColorRef.current = false;
    isEnclosureHiddenByCoverRef.current = false;
    setIsCartDrawerOpen(false);
    // Keep user on the Carts selection view instead of resetting back to Categories
    setIsDetailDrawerOpen(true);
    setActiveTab('carts');
    setSelectedOverlayCategory('carts');
    setShowExperienceLoading(false);

    try {
      localStorage.removeItem('cart_build');
      localStorage.removeItem('customizer_cart');
    } catch {
      // ignore storage errors
    }

    if (iframeReloadSafetyTimerRef.current) {
      clearTimeout(iframeReloadSafetyTimerRef.current);
      iframeReloadSafetyTimerRef.current = null;
    }

    // Activate viewport-only loading overlay and reload StreamPixel session until loadingComplete arrives
    if (useIframe) {
      setSwitchingTargetTitle(nextModel.modelTitle);
      setIsSwitchingCart(true);
    }

    const nextUrl = nextModel.shareId?.trim()
      ? nextModel.shareId.startsWith('http')
        ? nextModel.shareId
        : `https://share.streampixel.io/${nextModel.shareId.trim()}`
      : localStorage.getItem('customizer_iframe_url') || DEFAULT_STREAM_URL;
    setIframeUrl(nextUrl);
    setIframeReloadKey((prev) => {
      const nextKey = prev + 1;
      latestIframeKeyRef.current = nextKey;
      return nextKey;
    });

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('model');
    nextParams.delete('name');
    nextParams.delete('brand');
    const queryString = nextParams.toString();
    navigate(`/product/${nextModel.id}${queryString ? `?${queryString}` : ''}`, { replace: true });
  };

  // Subscribe to incoming postMessages / SDK events from Unreal / StreamPixel
  // Emit startup sequence (Startup -> Desktop/Mobile -> Studio -> Cart -> DefaultColor) 300ms after loadingComplete
  // and dismiss ExperienceLoadingScreen + cart-switch viewport loader once ready
  useEffect(() => {
    const unsubscribe = addStreamMessageListener((data) => {
      const isLoadingComplete = (() => {
        if (!data) return false;
        if (typeof data === 'object') {
          const rec = data as Record<string, unknown>;
          const msgType = typeof rec.type === 'string' ? rec.type.trim().toLowerCase() : '';
          const msgVal = typeof rec.value === 'string' ? rec.value.trim().toLowerCase() : '';
          return msgType === 'stream-state' && msgVal === 'loadingcomplete';
        }
        if (typeof data === 'string') {
          return data.toLowerCase().includes('loadingcomplete');
        }
        return false;
      })();

      if (isLoadingComplete) {
        const currentKey = latestIframeKeyRef.current;
        if (handledLoadingCompleteKeyRef.current === currentKey) {
          return;
        }
        handledLoadingCompleteKeyRef.current = currentKey;

        // Wait 300ms after receiving loadingComplete, then emit Startup, Desktop/Mobile, Studio, Cart, DefaultColor
        const currentBrand = latestBrandRef.current;
        const cfg = getModelConfig(currentBrand.id);
        sendStartupSequence(currentBrand.name, cfg.defaults.colorId, undefined, 300, true);

        // Dismiss initial ExperienceLoadingScreen AND viewport-only cart-switch loader once startup sequence completes
        setIsStreamReady(true);
        if (iframeReloadSafetyTimerRef.current) {
          clearTimeout(iframeReloadSafetyTimerRef.current);
          iframeReloadSafetyTimerRef.current = null;
        }
        iframeReloadSafetyTimerRef.current = window.setTimeout(() => {
          setIsSwitchingCart(false);
          setSwitchingTargetTitle('');
        }, 850);
      }
    });
    return unsubscribe;
  }, []);

  // Ensure active enclosure color defaults to Beige visually before explicit selection
  useEffect(() => {
    if (activeTab === 'enclosureColors' && !hasSelectedEnclosureColorRef.current) {
      const encColors = isEzgoBrand
        ? EZGO_ENCLOSURE_COLORS
        : modelConfig.enclosureColors || DEFAULT_ENCLOSURE_COLORS;
      const beigeIdx = encColors.findIndex(
        (c) => c.name.toLowerCase() === 'beige' || c.id === '_Beige'
      );
      const validIdx = beigeIdx >= 0 ? beigeIdx : 0;
      const defBeige = encColors[validIdx];

      setSelectedEnclosureColor(defBeige);
      setEnclosureColorTrackIndex(validIdx);
      activeEnclosureColorTrackIndexRef.current = validIdx;
      activeTargetIdsRef.current.enclosureColor = defBeige.id;
    }
  }, [activeTab, brand.id, isEzgoBrand, modelConfig.enclosureColors]);

  const emitEnclosureWithActiveColor = (enc: EnclosureOption) => {
    sendEnclosureMessage(enc.id, enc.name, brand.name);

    if (hasSelectedEnclosureColorRef.current && activeTargetIdsRef.current.enclosureColor) {
      sendEnclosureColorMessage(
        activeTargetIdsRef.current.enclosureColor,
        'metallic',
        selectedEnclosureColor.name,
        enc.id,
        brand.name
      );
    }
  };

  // Show the enclosure mesh matching its saved Fold/Unfold state
  const showActiveEnclosureMesh = (enc: EnclosureOption) => {
    const isEncFolded = isFoldableEnclosure(enc.id) && Boolean(foldStateByEnclosure[enc.id]);
    if (isEncFolded) {
      sendFoldMessage(true, enc.id, brand.name);
    } else {
      emitEnclosureWithActiveColor(enc);
    }
  };

  // Hide whichever enclosure mesh (folded or unfolded) is currently visible in Unreal
  const hideActiveEnclosureMesh = (enc: EnclosureOption) => {
    const isEncFolded = isFoldableEnclosure(enc.id) && Boolean(foldStateByEnclosure[enc.id]);
    if (isEncFolded) {
      sendFoldMessage(true, enc.id, brand.name);
    } else {
      sendEnclosureMessage(enc.id, enc.name, brand.name);
    }
  };

  const handleSelectTab = (tabId: TabType) => {
    setActiveTab(tabId);
    setSelectedOverlayCategory(tabId);
    if (tabId === 'accessories') {
      const targetModelId = brand.id;
      fetchCartCoversProductsForCategory(targetModelId, 'Accessories')
        .then((categoryItems) => {
          if (
            !categoryItems.length ||
            latestBrandRef.current.id.toLowerCase() !== targetModelId.toLowerCase()
          ) {
            return;
          }
          setApiItems((prev) => {
            const byId = new Map(prev.map((item) => [item.id, item]));
            let changed = false;
            for (const item of categoryItems) {
              if (!item.id) continue;
              const existing = byId.get(item.id);
              if (
                !existing ||
                existing.price !== item.price ||
                existing.regularPrice !== item.regularPrice ||
                existing.inStock !== item.inStock
              ) {
                byId.set(item.id, item);
                changed = true;
              }
            }
            return changed ? Array.from(byId.values()) : prev;
          });
        })
        .catch((err) => {
          console.warn(
            `[CartCovers API] Failed to fetch Accessories for ${targetModelId}:`,
            err
          );
        });
    }
    if (tabId === 'enclosureColors' && !hasSelectedEnclosureColorRef.current) {
      const encColors = isEzgoBrand
        ? EZGO_ENCLOSURE_COLORS
        : modelConfig.enclosureColors || DEFAULT_ENCLOSURE_COLORS;
      const beigeIdx = encColors.findIndex(
        (c) => c.name.toLowerCase() === 'beige' || c.id === '_Beige'
      );
      const targetIdx = beigeIdx >= 0 ? beigeIdx : 0;
      const defBeige = encColors[targetIdx];

      setSelectedEnclosureColor(defBeige);
      setEnclosureColorTrackIndex(targetIdx);
      activeEnclosureColorTrackIndexRef.current = targetIdx;
      activeTargetIdsRef.current.enclosureColor = defBeige.id;
    }
  };

  const canShowFoldToggle = Boolean(
    selectedEnclosure &&
      isFoldableEnclosure(selectedEnclosure.id) &&
      !selectedAccessories.includes(CART_COVER_ACCESSORY_ID)
  );
  const isFolded = selectedEnclosure
    ? Boolean(foldStateByEnclosure[selectedEnclosure.id])
    : false;

  const handleFoldToggle = (shouldFold: boolean) => {
    if (!selectedEnclosure || !isFoldableEnclosure(selectedEnclosure.id)) return;
    const currentFolded = Boolean(foldStateByEnclosure[selectedEnclosure.id]);
    if (currentFolded === shouldFold) return;
    setFoldStateByEnclosure((prev) => ({
      ...prev,
      [selectedEnclosure.id]: shouldFold,
    }));

    if (shouldFold) {
      // 1. Turn OFF the active unfolded enclosure first, then 2. Turn ON the folded enclosure
      sendEnclosureMessage(selectedEnclosure.id, selectedEnclosure.name, brand.name);
      sendFoldMessage(true, selectedEnclosure.id, brand.name);
    } else {
      // 1. Turn OFF the folded enclosure first, then 2. Turn ON the active unfolded enclosure
      sendFoldMessage(true, selectedEnclosure.id, brand.name);
      emitEnclosureWithActiveColor(selectedEnclosure);
    }
  };

  const handlePrevTab = () => {
    const enabledTabs = TABS_LIST.filter((t) => !t.disabled);
    const normalizedActive = activeTab === 'color' ? 'cartColor' : activeTab;
    const currentIndex = enabledTabs.findIndex((t) => t.id === normalizedActive);
    if (currentIndex > 0) {
      handleSelectTab(enabledTabs[currentIndex - 1].id);
    }
  };

  const handleNextTab = () => {
    const enabledTabs = TABS_LIST.filter((t) => !t.disabled);
    const normalizedActive = activeTab === 'color' ? 'cartColor' : activeTab;
    const currentIndex = enabledTabs.findIndex((t) => t.id === normalizedActive);
    if (currentIndex >= 0 && currentIndex < enabledTabs.length - 1) {
      handleSelectTab(enabledTabs[currentIndex + 1].id);
    } else {
      const savedBuild = {
        brand: brand.name,
        sides: selectedEnclosure ? selectedEnclosure.sides || selectedEnclosure.name : 'None',
        enclosure: selectedEnclosure ? selectedEnclosure.name : 'None',
        enclosureId: selectedEnclosure ? selectedEnclosure.id : null,
        enclosureColor: selectedEnclosure ? selectedEnclosureColor.name : 'None',
        enclosureColorId: selectedEnclosure ? selectedEnclosureColor.id : null,
        roof: 'Golf Course',
        color: selectedColor.name,
        colorId: selectedColor.id,
        seats: selectedSeats.displayName || selectedSeats.name,
        wheels: selectedWheel.displayName || selectedWheel.name,
        totalPrice,
        quantity: 1,
        timestamp: Date.now(),
      };
      try {
        localStorage.setItem('cart_build', JSON.stringify(savedBuild));
      } catch {
        // ignore storage errors
      }

      setIsCartDrawerOpen(true);
    }
  };

  const toggleAccessory = (id: string) => {
    const accObj =
      brandAccessories.find((a) => a.id === id) || ACCESSORY_OPTIONS.find((a) => a.id === id);
    if (accObj?.disabled) {
      return;
    }

    const isCurrentlySelected = selectedAccessories.includes(id);
    activeTargetIdsRef.current.accessories = id;
    setFocusedAccessoryId(id);
    setSelectedAccessories((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );

    if (id === CART_COVER_ACCESSORY_ID) {
      if (!isCurrentlySelected) {
        // Cart Cover selected: hide active enclosure mesh (folded or unfolded) in Unreal without removing it from UI
        if (selectedEnclosure && !isEnclosureHiddenByCoverRef.current) {
          hideActiveEnclosureMesh(selectedEnclosure);
          isEnclosureHiddenByCoverRef.current = true;
        }
        sendCoverMessage(id, brand.name, selectedWheel?.id);
      } else {
        // Cart Cover deselected: hide cover and restore the same active enclosure mesh (preserving folded/unfolded state)
        sendCoverMessage(id, brand.name, selectedWheel?.id);
        if (isEnclosureHiddenByCoverRef.current && selectedEnclosure) {
          showActiveEnclosureMesh(selectedEnclosure);
          isEnclosureHiddenByCoverRef.current = false;
        }
      }
    } else if (id === TIRE_COVER_ACCESSORY_ID) {
      // Tyre Cover is independent: sends its own postMessage without hiding/restoring enclosures
      sendCoverMessage(id, brand.name, selectedWheel?.id);
    }
  };

  const handleColorSwatchClick = (trackIndex: number, color: ColorOption) => {
    activeColorTrackIndexRef.current = trackIndex;
    setColorTrackIndex(trackIndex);
    activeTargetIdsRef.current.color = color.id;
    setSelectedColor(color);
    sendColorMessage(color.id, 'metallic', color.name, brand.name);
  };

  const handleEnclosureColorSwatchClick = (trackIndex: number, color: EnclosureColorOption) => {
    hasSelectedEnclosureColorRef.current = true;
    activeEnclosureColorTrackIndexRef.current = trackIndex;
    setEnclosureColorTrackIndex(trackIndex);
    activeTargetIdsRef.current.enclosureColor = color.id;
    setSelectedEnclosureColor(color);
    if (selectedEnclosure) {
      sendEnclosureColorMessage(color.id, 'metallic', color.name, selectedEnclosure.id, brand.name);
    }
  };

  const totalPrice =
    (ENABLED_TAB_IDS.has('enclosure') && selectedEnclosure ? selectedEnclosure.price : 0) +
    (ENABLED_TAB_IDS.has('seats') ? selectedSeats.price : 0) +
    (ENABLED_TAB_IDS.has('wheels') ? selectedWheel.price : 0) +
    (ENABLED_TAB_IDS.has('accessories')
      ? selectedAccessories.reduce((acc, curr) => {
          const found =
            brandAccessories.find((a) => a.id === curr) ||
            ACCESSORY_OPTIONS.find((a) => a.id === curr);
          return acc + (found?.price || 0);
        }, 0)
      : 0);

  const enclosureImg = selectedEnclosure
    ? ENCLOSURE_IMAGE_MAP[selectedEnclosure.imageKey || ''] ||
      ENCLOSURE_IMAGE_MAP[selectedEnclosure.id] ||
      DEFAULT_ENCLOSURE_IMG
    : DEFAULT_ENCLOSURE_IMG;

  const handleRemoveEnclosure = () => {
    if (!selectedEnclosure) return;
    const enclosureToRemove = selectedEnclosure;

    if (!isEnclosureHiddenByCoverRef.current) {
      hideActiveEnclosureMesh(enclosureToRemove);
    }
    isEnclosureHiddenByCoverRef.current = false;
    setSelectedEnclosure(null);
    activeTargetIdsRef.current.enclosure = '';

    const remainingTotal =
      (ENABLED_TAB_IDS.has('seats') ? selectedSeats.price : 0) +
      (ENABLED_TAB_IDS.has('wheels') ? selectedWheel.price : 0) +
      (ENABLED_TAB_IDS.has('accessories')
        ? selectedAccessories.reduce((acc, curr) => {
            const found =
              brandAccessories.find((a) => a.id === curr) ||
              ACCESSORY_OPTIONS.find((a) => a.id === curr);
            return acc + (found?.price || 0);
          }, 0)
        : 0);

    try {
      const savedBuild = {
        brand: brand.name,
        sides: 'None',
        enclosure: 'None',
        enclosureId: null,
        enclosureColor: 'None',
        enclosureColorId: null,
        roof: 'Golf Course',
        color: selectedColor.name,
        colorId: selectedColor.id,
        seats: selectedSeats.displayName || selectedSeats.name,
        wheels: selectedWheel.displayName || selectedWheel.name,
        totalPrice: remainingTotal,
        quantity: 1,
        timestamp: Date.now(),
      };
      localStorage.setItem('cart_build', JSON.stringify(savedBuild));
    } catch {
      // ignore storage errors
    }
  };

  // ---- Add the build to the Cart Covers cart ----------------------------------------------------------
  // A message / "continue" link belongs to the build it was made for: once the build changes it is dropped,
  // so the next click sends the build as it is now.
  const buildSignature = [
    selectedEnclosure?.id ?? '',
    selectedEnclosure?.apiProductId ?? '',
    selectedEnclosureColor?.id ?? '',
    selectedAccessories.join(','),
  ].join('|');
  const [addToCartResult, setAddToCartResult] = useState<{ sig: string; state: AddToCartState }>({
    sig: '',
    state: { status: 'idle' },
  });
  const addToCartState: AddToCartState =
    addToCartResult.sig === buildSignature ? addToCartResult.state : { status: 'idle' };
  const setAddToCartState = (state: AddToCartState) => setAddToCartResult({ sig: buildSignature, state });

  /** Cart Covers lines for the current build, and the names of picks that cannot be bought online. */
  const collectBuildLines = () => {
    const lines: CartCoversBuildLine[] = [];
    const notOnline: string[] = [];
    let colorProblem = '';

    if (ENABLED_TAB_IDS.has('enclosure') && selectedEnclosure) {
      if (!selectedEnclosure.apiProductId) {
        notOnline.push(selectedEnclosure.name);
      } else {
        const wanted = ENABLED_TAB_IDS.has('enclosureColors') ? selectedEnclosureColor?.name || '' : '';
        const color = resolveProductColor(wanted, selectedEnclosure.colorOptions);
        if (color === null) {
          colorProblem = `${selectedEnclosure.name} is not sold in ${wanted}. Choose ${(
            selectedEnclosure.colorOptions || []
          ).join(', ')}.`;
        } else {
          lines.push({ productId: selectedEnclosure.apiProductId, quantity: 1, color });
        }
      }
    }

    if (ENABLED_TAB_IDS.has('accessories')) {
      for (const accId of selectedAccessories) {
        const acc =
          brandAccessories.find((a) => a.id === accId) || ACCESSORY_OPTIONS.find((a) => a.id === accId);
        if (!acc) continue;
        if (acc.apiProductId) lines.push({ productId: acc.apiProductId, quantity: 1, color: '' });
        else notOnline.push(acc.name);
      }
    }
    return { lines, notOnline, colorProblem };
  };

  const canAddToCart =
    (ENABLED_TAB_IDS.has('enclosure') && Boolean(selectedEnclosure)) ||
    (ENABLED_TAB_IDS.has('accessories') && selectedAccessories.length > 0);

  const handleAddBuildToCart = async () => {
    const { lines, notOnline, colorProblem } = collectBuildLines();
    if (colorProblem) {
      setAddToCartState({ status: 'error', message: colorProblem });
      return;
    }
    if (lines.length === 0) {
      setAddToCartState({
        status: 'error',
        message: notOnline.length
          ? `${notOnline.join(', ')} cannot be ordered online yet. Contact us and we will help you order it.`
          : 'Pick an enclosure or an accessory first.',
      });
      return;
    }

    setAddToCartState({ status: 'busy' });
    try {
      const group = getBrandGroupByModelId(brand.id);
      const model = group.models.find((m) => m.id === brand.id);
      const result = await createCartCoversBuild({
        brand: group.displayName || brand.name,
        model: model?.shortLabel || model?.name || '',
        buildId: getBuildId(brand.id),
        items: lines,
      });

      const quoteOnly = result.items.filter((i) => i.price == null).map((i) => i.name);
      const skipped = result.skipped.map((s) => s.reason);
      const leftOut = [...notOnline, ...quoteOnly];
      if (leftOut.length === 0 && skipped.length === 0) {
        goToCartCovers(result.cartUrl);
        return;
      }
      if (result.items.every((i) => i.price == null)) {
        setAddToCartState({
          status: 'error',
          message: `${leftOut.join(', ')} ${leftOut.length === 1 ? 'is' : 'are'} priced by quote. Contact us and we will price ${leftOut.length === 1 ? 'it' : 'them'} for you.`,
        });
        return;
      }
      setAddToCartState({
        status: 'notice',
        cartUrl: result.cartUrl,
        message: [
          leftOut.length ? `${leftOut.join(', ')} cannot be added online (contact us to order).` : '',
          skipped.length ? `Not added: ${skipped.join('; ')}.` : '',
          'The rest of your build is ready.',
        ]
          .filter(Boolean)
          .join(' '),
      });
    } catch (err) {
      setAddToCartState({
        status: 'error',
        message: err instanceof Error ? err.message : 'The cart could not be reached. Please try again.',
      });
    }
  };

  const addToCartProps = {
    addToCartState,
    canAddToCart,
    onAddToCart: handleAddBuildToCart,
    onContinueToCart: goToCartCovers,
  };

  const cartItemCount =
    (ENABLED_TAB_IDS.has('enclosure') && selectedEnclosure ? 1 : 0) +
    (ENABLED_TAB_IDS.has('wheels') && selectedWheel.price > 0 ? 1 : 0) +
    (ENABLED_TAB_IDS.has('seats') && selectedSeats.price > 0 ? 1 : 0) +
    (ENABLED_TAB_IDS.has('accessories') ? selectedAccessories.length : 0);

  const configurationItems: ConfigurationSummaryItem[] = [];

  if (ENABLED_TAB_IDS.has('enclosure') && selectedEnclosure) {
    configurationItems.push({
      id: 'enclosure',
      label: 'Enclosure',
      value: selectedEnclosure.name,
      image: enclosureImg,
      priceLabel:
        selectedEnclosure.price > 0 ? `$${selectedEnclosure.price.toFixed(2)}` : 'Included',
      onRemove: handleRemoveEnclosure,
    });
  }

  if (
    ENABLED_TAB_IDS.has('enclosureColors') &&
    selectedEnclosure &&
    selectedEnclosureColor
  ) {
    configurationItems.push({
      id: 'enclosureColor',
      label: 'Enclosure Color',
      value: selectedEnclosureColor.name,
      image: selectedEnclosureColor.imageSrc,
      colorHex: selectedEnclosureColor.hex,
    });
  }

  if (
    (ENABLED_TAB_IDS.has('cartColor') || ENABLED_TAB_IDS.has('color')) &&
    selectedColor
  ) {
    configurationItems.push({
      id: 'color',
      label: 'Cart Color',
      value: selectedColor.name,
      colorHex: selectedColor.hex,
      priceLabel: 'Included',
    });
  }

  if (ENABLED_TAB_IDS.has('seats') && selectedSeats) {
    configurationItems.push({
      id: 'seats',
      label: 'Seats',
      value:
        selectedSeats.displayName ||
        (selectedSeats.colorName
          ? `${selectedSeats.colorName.replace('Camel ', '')} Seats`
          : selectedSeats.name),
      image: PREVIEW_IMAGE_MAP.seats,
      colorHex: selectedSeats.swatchHex,
      priceLabel: selectedSeats.price > 0 ? `+$${selectedSeats.price.toFixed(2)}` : 'Included',
      onRemove: () => {
        setSelectedSeats(seatOptions[0]);
        activeTargetIdsRef.current.seats = seatOptions[0].id;
        sendInteriorMessage(seatOptions[0].id, seatOptions[0].name, brand.name);
      },
    });
  }

  if (ENABLED_TAB_IDS.has('wheels') && selectedWheel) {
    configurationItems.push({
      id: 'wheels',
      label: 'Wheels',
      value:
        selectedWheel.displayName ||
        (selectedWheel.name.includes('Alloy') ? 'Alloy Wheels' : selectedWheel.name),
      image: WHEEL_IMAGE_MAP[selectedWheel.id] || PREVIEW_IMAGE_MAP.wheelAndTires,
      priceLabel: selectedWheel.price > 0 ? `+$${selectedWheel.price.toFixed(2)}` : 'Included',
      onRemove:
        selectedWheel.id !== wheelOptions[0]?.id
          ? () => {
              setSelectedWheel(wheelOptions[0]);
              activeTargetIdsRef.current.wheels = wheelOptions[0].id;
              sendRimMessage(wheelOptions[0].id, wheelOptions[0].name, brand.name);
            }
          : undefined,
    });
  }

  if (ENABLED_TAB_IDS.has('accessories') && selectedAccessories.length > 0) {
    selectedAccessories.forEach((accId) => {
      const accItem =
        brandAccessories.find((a) => a.id === accId) ||
        ACCESSORY_OPTIONS.find((a) => a.id === accId);
      if (accItem) {
        configurationItems.push({
          id: `acc-${accId}`,
          label: 'Accessory',
          value: accItem.name,
          image: accItem.image,
          priceLabel: accItem.price > 0 ? `+$${accItem.price.toFixed(2)}` : undefined,
          onRemove: () => toggleAccessory(accId),
        });
      }
    });
  }

  return (
    <div
      className="flex flex-col flex-1 min-h-0 h-full w-full overflow-hidden select-none bg-[#141615]"
    >
      {/* Top Header with Logo, Contact Us & Cart */}
      <Header
        onSaveBuild={onSaveBuild}
        onContactUs={_onContactUs}
        cartTotalPrice={totalPrice}
        cartItemCount={cartItemCount}
        isCartDrawerOpen={isCartDrawerOpen}
        onToggleCartDrawer={() => setIsCartDrawerOpen((prev) => !prev)}
      />

      {/* Split Layout: Desktop (Left 3D Viewport + Right White Panel) | Mobile (Full 3D Viewport + Floating Bottom Overlays) */}
      <div className="relative flex-1 min-h-0 flex flex-col md:flex-row w-full overflow-hidden">
        <CustomizerViewport
          iframeRef={iframeRef}
          useIframe={useIframe}
          iframeUrl={iframeUrl}
          iframeReloadKey={iframeReloadKey}
          cartImage={brand.cartImage}
          brandName={brand.name}
          selectedOption={selectedOption}
          showFoldToggle={canShowFoldToggle}
          isFolded={isFolded}
          onFoldToggle={handleFoldToggle}
          selectedColor={selectedColor}
          selectedEnclosure={selectedEnclosure}
          isStudioLightingOn={isStudioLightingOn}
          isDetailDrawerOpen={isDetailDrawerOpen}
          isSwitchingCart={isSwitchingCart}
          switchingToTitle={switchingTargetTitle || brandDisplayTitle}
          onBackToCategories={() => setIsDetailDrawerOpen(false)}
          onBackToBrands={onBack}
        />

        <CategorySelectionOverlay
          showCategoryOverlay={showCategoryOverlay}
          isCategoryOverlayVisible={isCategoryOverlayVisible}
          tabsList={TABS_LIST}
          selectedOverlayCategory={selectedOverlayCategory}
          onBack={onBack}
          onSelectCategory={(tabId) => {
            setSelectedOverlayCategory(tabId);
            handleSelectTab(tabId);
            setIsDetailDrawerOpen(true);
          }}
        />

        <MobileCustomizerBar
          showDetailDrawer={showDetailDrawer}
          isDetailDrawerVisible={isDetailDrawerVisible}
          onCloseDrawer={() => setIsDetailDrawerOpen(false)}
          tabsList={TABS_LIST}
          activeTab={activeTab}
          handleSelectTab={handleSelectTab}
          handlePrevTab={handlePrevTab}
          handleNextTab={handleNextTab}
          mobileSliderRef={mobileSliderRef}
          brandGroups={BRAND_GROUPS}
          activeCartId={brand.id}
          onSelectCartModel={handleSwitchCartModel}
          isSwitchingCart={isSwitchingCart}
          colorOptions={colorOptions}
          selectedColor={selectedColor}
          handleColorSwatchClick={handleColorSwatchClick}
          enclosureOptions={enclosureOptions}
          selectedEnclosure={selectedEnclosure}
          onSelectMobileEnclosure={(enc, isSelected) => {
            if (isSelected) {
              handleRemoveEnclosure();
            } else {
              if (
                selectedEnclosure &&
                selectedEnclosure.id !== enc.id &&
                !isEnclosureHiddenByCoverRef.current
              ) {
                hideActiveEnclosureMesh(selectedEnclosure);
              }
              activeTargetIdsRef.current.enclosure = enc.id;
              setSelectedEnclosure(enc);
              if (selectedAccessories.includes(CART_COVER_ACCESSORY_ID)) {
                isEnclosureHiddenByCoverRef.current = true;
              } else {
                isEnclosureHiddenByCoverRef.current = false;
                showActiveEnclosureMesh(enc);
              }
            }
          }}
          enclosureImageMap={ENCLOSURE_IMAGE_MAP}
          defaultEnclosureImg={DEFAULT_ENCLOSURE_IMG}
          enclosureColorOptions={enclosureColorOptions}
          selectedEnclosureColor={selectedEnclosureColor}
          handleEnclosureColorSwatchClick={handleEnclosureColorSwatchClick}
          seatOptions={seatOptions}
          selectedSeats={selectedSeats}
          onSelectMobileSeat={(seat) => {
            activeTargetIdsRef.current.seats = seat.id;
            setSelectedSeats(seat);
            sendInteriorMessage(seat.id, seat.name, brand.name);
          }}
          seatTabIconSrc={SEAT_TAB_ICON_SRC}
          wheelOptions={wheelOptions}
          selectedWheel={selectedWheel}
          onSelectMobileWheel={(wh) => {
            activeTargetIdsRef.current.wheels = wh.id;
            setSelectedWheel(wh);
            sendRimMessage(wh.id, wh.name, brand.name);
          }}
          wheelTabIconSrc={WHEEL_TAB_ICON_SRC}
          accessoryOptions={brandAccessories}
          selectedAccessories={selectedAccessories}
          toggleAccessory={toggleAccessory}
          selectedUpgrades={selectedUpgrades}
          onSelectUpgrade={handleSelectUpgrade}
        />

        <CustomizerSidebar
          brandDisplayTitle={brandDisplayTitle}
          activeCartImage={brand.cartImage}
          currentModelId={brand.id}
          brandGroups={BRAND_GROUPS}
          onSwitchModel={handleSwitchCartModel}
          isSwitchingCart={isSwitchingCart}
          tabsList={TABS_LIST}
          isDetailDrawerOpen={isDetailDrawerOpen}
          selectedOverlayCategory={selectedOverlayCategory}
          selectedColor={selectedColor}
          enclosureImg={enclosureImg}
          selectedEnclosureColor={selectedEnclosureColor}
          onSelectCategory={(tabId) => {
            setSelectedOverlayCategory(tabId);
            handleSelectTab(tabId);
            setIsDetailDrawerOpen(true);
          }}
          onBackToCategories={() => setIsDetailDrawerOpen(false)}
          onBackToBrands={onBack}
          onSelectTab={handleSelectTab}
          onPrevTab={handlePrevTab}
          onNextTab={handleNextTab}
          activeTab={activeTab}
          brandName={brand.name}
          loopedColorItems={loopedColorItems}
          colorTrackIndex={colorTrackIndex}
          onSelectColorSwatch={handleColorSwatchClick}
          enclosureOptions={enclosureOptions}
          selectedEnclosure={selectedEnclosure}
          onToggleEnclosure={(enc, isSelected) => {
            if (isSelected) {
              handleRemoveEnclosure();
            } else {
              if (
                selectedEnclosure &&
                selectedEnclosure.id !== enc.id &&
                !isEnclosureHiddenByCoverRef.current
              ) {
                hideActiveEnclosureMesh(selectedEnclosure);
              }
              activeTargetIdsRef.current.enclosure = enc.id;
              setSelectedEnclosure(enc);
              if (selectedAccessories.includes(CART_COVER_ACCESSORY_ID)) {
                isEnclosureHiddenByCoverRef.current = true;
              } else {
                isEnclosureHiddenByCoverRef.current = false;
                showActiveEnclosureMesh(enc);
              }
            }
          }}
          loopedEnclosureColorItems={loopedEnclosureColorItems}
          enclosureColorTrackIndex={enclosureColorTrackIndex}
          onSelectEnclosureColorSwatch={handleEnclosureColorSwatchClick}
          seatOptions={seatOptions}
          selectedSeats={selectedSeats}
          onSelectSeat={(seat) => {
            activeTargetIdsRef.current.seats = seat.id;
            setSelectedSeats(seat);
            sendInteriorMessage(seat.id, seat.name, brand.name);
          }}
          wheelOptions={wheelOptions}
          selectedWheel={selectedWheel}
          onSelectWheel={(wh) => {
            activeTargetIdsRef.current.wheels = wh.id;
            setSelectedWheel(wh);
            sendRimMessage(wh.id, wh.name, brand.name);
          }}
          accessoryOptions={brandAccessories}
          selectedAccessories={selectedAccessories}
          focusedAccessoryId={focusedAccessoryId}
          onToggleAccessory={toggleAccessory}
          selectedUpgrades={selectedUpgrades}
          onSelectUpgrade={handleSelectUpgrade}
          cartTotalPrice={totalPrice}
          cartItemCount={cartItemCount}
          isCartOpen={isCartDrawerOpen}
          onToggleCart={() => setIsCartDrawerOpen((prev) => !prev)}
          onCloseCart={() => setIsCartDrawerOpen(false)}
          configurationItems={configurationItems}
          onRemoveEnclosure={selectedEnclosure ? handleRemoveEnclosure : undefined}
          {...addToCartProps}
          onClearCart={() => {
            if (selectedAccessories.includes(CART_COVER_ACCESSORY_ID)) {
              sendCoverMessage(CART_COVER_ACCESSORY_ID, brand.name, selectedWheel?.id);
            }
            if (selectedAccessories.includes(TIRE_COVER_ACCESSORY_ID)) {
              sendCoverMessage(TIRE_COVER_ACCESSORY_ID, brand.name, selectedWheel?.id);
            }
            if (selectedEnclosure) {
              handleRemoveEnclosure();
            }
            setSelectedAccessories([]);
          }}
        />
      </div>

      {/* Visualizer Source Settings Modal */}
      <IframeSettingsModal
        isOpen={isIframeModalOpen}
        onClose={() => setIsIframeModalOpen(false)}
        useIframe={useIframe}
        setUseIframe={setUseIframe}
        iframeUrl={iframeUrl}
        setIframeUrl={setIframeUrl}
      />

      {/* Cart Side Drawer */}
      <CartDrawer
        isOpen={isCartDrawerOpen}
        onClose={() => setIsCartDrawerOpen(false)}
        brand={brand}
        totalPrice={totalPrice}
        selectedEnclosure={selectedEnclosure}
        enclosureImage={enclosureImg}
        enclosureTitle={
          !selectedEnclosure ? undefined : `${brand.name} - ${selectedEnclosure.name}`
        }
        onRemoveEnclosure={selectedEnclosure ? handleRemoveEnclosure : undefined}
        configurationItems={configurationItems}
        onSaveBuild={onSaveBuild}
        {...addToCartProps}
        onClearCart={() => {
          if (selectedAccessories.includes(CART_COVER_ACCESSORY_ID)) {
            sendCoverMessage(CART_COVER_ACCESSORY_ID, brand.name, selectedWheel?.id);
          }
          if (selectedAccessories.includes(TIRE_COVER_ACCESSORY_ID)) {
            sendCoverMessage(TIRE_COVER_ACCESSORY_ID, brand.name, selectedWheel?.id);
          }
          if (selectedEnclosure) {
            handleRemoveEnclosure();
          }
          setSelectedAccessories([]);
        }}
        onSelectTab={(tabId) => {
          handleSelectTab(tabId);
          setIsDetailDrawerOpen(true);
        }}
      />

      {/* Experience Loading Screen (holds at 92% until Unreal sends stream-state: loadingComplete) */}
      {showExperienceLoading && (
        <ExperienceLoadingScreen
          duration={13}
          allowSkip={true}
          waitForStreamReady={useIframe}
          isStreamReady={isStreamReady}
          onComplete={() => setShowExperienceLoading(false)}
        />
      )}
    </div>
  );
};

export default CustomizerPage;
