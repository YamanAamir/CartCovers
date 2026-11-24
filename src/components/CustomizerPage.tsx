import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import type { BrandOption, CartModelItem } from './BrandSelector';
import { getBrandByParam, getBrandGroupByModelId } from './BrandSelector';
import Header from './Header';
import IframeSettingsModal from './IframeSettingsModal';
import CartDrawer, { type ConfigurationSummaryItem } from './CartDrawer';
import ExperienceLoadingScreen from './ExperienceLoadingScreen';
import CustomizerViewport from './CustomizerViewport';
import CustomizerSidebar from './CustomizerSidebar';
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
  PREVIEW_IMAGE_MAP,
  TABS_LIST,
  UPGRADE_CATEGORIES,
  WHEEL_IMAGE_MAP,
  type TabType,
  type UpgradeTabType,
} from '../data/customizerConfig';

import {
  addStreamMessageListener,
  cancelStartupSequence,
  dispatchStartupSequenceNow,
  isStreamReadyMessage,
  sendColorMessage,
  sendRimMessage,
  resetRimGroupState,
  sendInteriorMessage,
  sendEnclosureMessage,
  sendEnclosureColorMessage,
  sendMapMessage,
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

const BRAND_DISPLAY_TITLES: Record<string, string> = {
  'club-car': 'Club Car Precedent',
  clubcar: 'Club Car Precedent',
  carryall: 'Club Car Carryall',
  ezgo: 'EZGO Express / RXV',
  yamaha: 'Yamaha Drive2',
  umax: 'Yamaha Umax',
};

export const CustomizerPage: React.FC<CustomizerPageProps> = ({
  brand: propBrand,
  onBack: propOnBack,
  onSaveBuild: propOnSaveBuild,
  onContactUs: _onContactUs,
}) => {
  const { model, name } = useParams<{ model?: string; name?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [showExperienceLoading, setShowExperienceLoading] = useState<boolean>(() => {
    return searchParams.get('loading') !== 'false';
  });

  // Resolve cart brand/model from props or URL route/search parameters
  const paramValue =
    model ||
    name ||
    searchParams.get('model') ||
    searchParams.get('name') ||
    searchParams.get('brand');

  const brand = propBrand || getBrandByParam(paramValue);
  const activeBrandGroup = useMemo(() => getBrandGroupByModelId(brand.id), [brand.id]);
  const modelConfig = getModelConfig(brand.id);
  const colorOptions = modelConfig.colors;
  const isEzgoBrand =
    brand.id.toLowerCase().includes('ezgo') || brand.name.toLowerCase().includes('ezgo');
  const enclosureColorOptions: EnclosureColorOption[] = isEzgoBrand
    ? EZGO_ENCLOSURE_COLORS
    : modelConfig.enclosureColors || DEFAULT_ENCLOSURE_COLORS;
  const enclosureOptions: EnclosureOption[] =
    modelConfig.enclosures && modelConfig.enclosures.length > 0
      ? (modelConfig.enclosures as EnclosureOption[])
      : (enclosuresData as unknown as EnclosureOption[]);
  const seatOptions = modelConfig.seats;
  const wheelOptions = modelConfig.wheels;

  const brandDisplayTitle =
    BRAND_DISPLAY_TITLES[brand.id.toLowerCase()] ||
    modelConfig.brand.modelName ||
    brand.name;

  const onBack = propOnBack || (() => navigate('/brands'));
  const onSaveBuild = propOnSaveBuild || (() => {});

  useEffect(() => {
    document.title = `${brand.name} Customizer | CartCovers`;
  }, [brand.name]);

  const [activeTab, setActiveTab] = useState<TabType>('cartColor');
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
  const [selectedSeats, setSelectedSeats] = useState<SeatOption>(() => {
    return seatOptions.find((s) => s.id === modelConfig.defaults.seatId) || seatOptions[0];
  });
  const [selectedWheel, setSelectedWheel] = useState<WheelOption>(() => {
    return wheelOptions.find((w) => w.id === modelConfig.defaults.wheelId) || wheelOptions[0];
  });
  const [selectedAccessories, setSelectedAccessories] = useState<string[]>(
    modelConfig.defaults.accessoryIds
  );
  const [focusedAccessoryId, setFocusedAccessoryId] = useState<string>(
    modelConfig.defaults.accessoryIds[0] || 'rear-seat'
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
    setEnclosureColorTrackIndex(validEncIdx);

    setSelectedColor(defColor);
    setSelectedEnclosureColor(defEncColor);
    setSelectedEnclosure(defEnclosure);
    setSelectedSeats(defSeats);
    setSelectedWheel(defWheel);
    resetRimGroupState(brand.name);
    setSelectedAccessories(config.defaults.accessoryIds);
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

  // Viewport-only switching state (reloads StreamPixel iframe without full-page reload/loading screen)
  const [isSwitchingCart, setIsSwitchingCart] = useState<boolean>(false);
  const [switchingTargetTitle, setSwitchingTargetTitle] = useState<string>('');
  const isSwitchingCartRef = useRef<boolean>(false);

  // Environment state (studio vs environment)
  const [selectedOption, setSelectedOption] = useState<'studio' | 'environment'>('studio');
  const isStudioLightingOn = true;
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  // Sidebar view state (Category list vs Detail options)
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  const [selectedOverlayCategory, setSelectedOverlayCategory] = useState<TabType | null>('cartColor');

  // Switch between cart models within the active brand (e.g. Yamaha <-> Umax, ClubCar <-> Carryall)
  const handleSwitchCartModel = (nextModel: CartModelItem) => {
    if (nextModel.id.toLowerCase() === brand.id.toLowerCase()) return;

    cancelStartupSequence();
    resetRimGroupState(nextModel.name);

    // Clear cart & previous selections so user re-configures from scratch for the new cart
    setSelectedEnclosure(null);
    hasSelectedEnclosureColorRef.current = false;
    setIsCartDrawerOpen(false);
    setIsDetailDrawerOpen(false);
    setActiveTab('cartColor');
    setSelectedOverlayCategory('cartColor');
    setSelectedOption('studio');
    setShowExperienceLoading(false);

    try {
      localStorage.removeItem('cart_build');
      localStorage.removeItem('customizer_cart');
    } catch {
      // ignore storage errors
    }

    // Activate viewport-only loading overlay and force Streampixel iframe reload
    isSwitchingCartRef.current = true;
    setSwitchingTargetTitle(nextModel.modelTitle);
    setIsSwitchingCart(true);

    const nextUrl = nextModel.shareId?.trim()
      ? nextModel.shareId.startsWith('http')
        ? nextModel.shareId
        : `https://share.streampixel.io/${nextModel.shareId.trim()}`
      : localStorage.getItem('customizer_iframe_url') || DEFAULT_STREAM_URL;
    setIframeUrl(nextUrl);
    setIframeReloadKey((prev) => prev + 1);

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('model');
    nextParams.delete('name');
    nextParams.delete('brand');
    const queryString = nextParams.toString();
    navigate(`/product/${nextModel.id}${queryString ? `?${queryString}` : ''}`, { replace: true });
  };

  // Listen for StreamPixel / Unreal Engine "stream is ready" postMessage, with safe fallback timer
  useEffect(() => {
    const activeConfig = getModelConfig(brand.id);
    const initialColorId = activeConfig.defaults.colorId;
    let hasDispatched = false;

    const completeStreamSession = (trigger: 'stream_ready' | 'fallback') => {
      if (hasDispatched) return;
      hasDispatched = true;
      console.log(
        `[StreamPixel] Session initialized (${trigger}) for ${brand.name} (${initialColorId})`
      );
      isSwitchingCartRef.current = false;
      setIsSwitchingCart(false);
      setSwitchingTargetTitle('');
      dispatchStartupSequenceNow(brand.name, initialColorId);
    };

    const fallbackDelayMs = !useIframe && isSwitchingCartRef.current ? 1200 : 15000;
    const fallbackTimer = setTimeout(() => {
      completeStreamSession('fallback');
    }, fallbackDelayMs);

    const removeListener = addStreamMessageListener((data) => {
      console.log('[StreamPixel] ←', data);
      if (isStreamReadyMessage(data)) {
        clearTimeout(fallbackTimer);
        completeStreamSession('stream_ready');
      }
    });

    return () => {
      clearTimeout(fallbackTimer);
      removeListener();
    };
  }, [brand.id, brand.name, iframeReloadKey, useIframe]);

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

  const handleSelectTab = (tabId: TabType) => {
    setActiveTab(tabId);
    setSelectedOverlayCategory(tabId);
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

  const handleEnvToggle = (isEnvironment: boolean) => {
    const newEnv = isEnvironment ? 'environment' : 'studio';
    setSelectedOption(newEnv);
    sendMapMessage(isEnvironment ? 'GolfCourse' : 'Studio');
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
        roof: selectedOption === 'studio' ? 'Studio' : 'Golf Course',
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
    activeTargetIdsRef.current.accessories = id;
    setFocusedAccessoryId(id);
    setSelectedAccessories((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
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
    (ENABLED_TAB_IDS.has('enclosureColors') && selectedEnclosure && selectedEnclosureColor
      ? selectedEnclosureColor.price || 0
      : 0) +
    (ENABLED_TAB_IDS.has('seats') ? selectedSeats.price : 0) +
    (ENABLED_TAB_IDS.has('wheels') ? selectedWheel.price : 0) +
    (ENABLED_TAB_IDS.has('accessories')
      ? selectedAccessories.reduce((acc, curr) => {
          const found = ACCESSORY_OPTIONS.find((a) => a.id === curr);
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

    emitEnclosureWithActiveColor(enclosureToRemove);
    setSelectedEnclosure(null);
    activeTargetIdsRef.current.enclosure = '';

    const remainingTotal =
      (ENABLED_TAB_IDS.has('seats') ? selectedSeats.price : 0) +
      (ENABLED_TAB_IDS.has('wheels') ? selectedWheel.price : 0) +
      (ENABLED_TAB_IDS.has('accessories')
        ? selectedAccessories.reduce((acc, curr) => {
            const found = ACCESSORY_OPTIONS.find((a) => a.id === curr);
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
        roof: selectedOption === 'studio' ? 'Studio' : 'Golf Course',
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
      priceLabel:
        selectedEnclosureColor.price && selectedEnclosureColor.price > 0
          ? `+$${selectedEnclosureColor.price.toFixed(2)}`
          : 'Included',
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
      const accItem = ACCESSORY_OPTIONS.find((a) => a.id === accId);
      if (accItem) {
        configurationItems.push({
          id: `acc-${accId}`,
          label: 'Accessory',
          value: accItem.name,
          image: PREVIEW_IMAGE_MAP.audio,
          priceLabel: accItem.price > 0 ? `+$${accItem.price.toFixed(2)}` : undefined,
          onRemove: () => toggleAccessory(accId),
        });
      }
    });
  }

  return (
    <div
      className="flex flex-col flex-1 min-h-0 h-full w-full overflow-hidden select-none bg-[#f6f5f3]"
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

      {/* Split Layout: Left 3D Viewport + Right White Customizer Panel */}
      <div className="relative flex-1 min-h-0 flex flex-col md:flex-row w-full overflow-hidden">
        <CustomizerViewport
          iframeRef={iframeRef}
          useIframe={useIframe}
          iframeUrl={iframeUrl}
          iframeReloadKey={iframeReloadKey}
          cartImage={brand.cartImage}
          brandName={brand.name}
          selectedOption={selectedOption}
          onEnvToggle={handleEnvToggle}
          selectedColor={selectedColor}
          selectedEnclosure={selectedEnclosure}
          isStudioLightingOn={isStudioLightingOn}
          isDetailDrawerOpen={isDetailDrawerOpen}
          isSwitchingCart={isSwitchingCart}
          switchingToTitle={switchingTargetTitle || brandDisplayTitle}
          onBackToCategories={() => setIsDetailDrawerOpen(false)}
          onBackToBrands={onBack}
        />

        <CustomizerSidebar
          brandDisplayTitle={brandDisplayTitle}
          currentModelId={brand.id}
          brandModels={activeBrandGroup.models}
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
              if (selectedEnclosure && selectedEnclosure.id !== enc.id) {
                emitEnclosureWithActiveColor(selectedEnclosure);
              }
              activeTargetIdsRef.current.enclosure = enc.id;
              setSelectedEnclosure(enc);
              emitEnclosureWithActiveColor(enc);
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
          selectedAccessories={selectedAccessories}
          focusedAccessoryId={focusedAccessoryId}
          onToggleAccessory={toggleAccessory}
          selectedUpgrades={selectedUpgrades}
          onSelectUpgrade={handleSelectUpgrade}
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
        onProceedToCheckout={() => setIsCartDrawerOpen(false)}
        onClearCart={() => {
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

      {/* Experience Loading Screen */}
      {showExperienceLoading && (
        <ExperienceLoadingScreen
          duration={13}
          allowSkip={true}
          onComplete={() => setShowExperienceLoading(false)}
        />
      )}
    </div>
  );
};

export default CustomizerPage;
