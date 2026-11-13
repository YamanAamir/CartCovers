import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import type { BrandOption } from './BrandSelector';
import { getBrandByParam } from './BrandSelector';
import IframeSettingsModal from './IframeSettingsModal';
import CartDrawer, { type ConfigurationSummaryItem } from './CartDrawer';
import ExperienceLoadingScreen from './ExperienceLoadingScreen';
import CategorySelectionOverlay from './CategorySelectionOverlay';
import MobileCustomizerBar from './MobileCustomizerBar';
import CustomizerViewport from './CustomizerViewport';
import DesktopOptionsDrawer from './DesktopOptionsDrawer';
import { useDraggableScroll } from '../utils/useDraggableScroll';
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
  SEAT_TAB_ICON_SRC,
  TABS_LIST,
  UPGRADE_CATEGORIES,
  WHEEL_IMAGE_MAP,
  WHEEL_TAB_ICON_SRC,
  type TabType,
  type UpgradeTabType,
} from '../data/customizerConfig';

import EnvWhite from '../assets/EnvWhite.webp';
import StudioWhite from '../assets/StudioWhite.webp';

import {
  sendStartupSequence,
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
  const basePrice = modelConfig.pricing.basePrice;

  const onBack = propOnBack || (() => navigate('/brands'));
  const onSaveBuild = propOnSaveBuild || (() => { });

  useEffect(() => {
    document.title = `${brand.name} Customizer | Golf Carts Modified`;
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

  // Array loop logic commented out as requested. Replaced with single non-duplicated items.
  /*
  const loopedColorItems = useMemo(() => {
    const REPEATS = 5;
    const items: {
      uniqueKey: string;
      trackIndex: number;
      colorIndex: number;
      color: ColorOption;
    }[] = [];
    const N = colorOptions.length;
    for (let r = 0; r < REPEATS; r++) {
      colorOptions.forEach((col, idx) => {
        items.push({
          uniqueKey: `${col.id}-set-${r}-${idx}`,
          trackIndex: r * N + idx,
          colorIndex: idx,
          color: col,
        });
      });
    }
    return items;
  }, [colorOptions]);

  const loopedEnclosureColorItems = useMemo(() => {
    const N = enclosureColorOptions.length;
    const REPEATS = N <= 2 ? 1 : 5;
    const items: {
      uniqueKey: string;
      trackIndex: number;
      colorIndex: number;
      color: EnclosureColorOption;
    }[] = [];
    for (let r = 0; r < REPEATS; r++) {
      enclosureColorOptions.forEach((col, idx) => {
        items.push({
          uniqueKey: `enc-${col.id}-set-${r}-${idx}`,
          trackIndex: r * N + idx,
          colorIndex: idx,
          color: col,
        });
      });
    }
    return items;
  }, [enclosureColorOptions]);
  */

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
  }, [brand.id]);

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
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [useIframe, setUseIframe] = useState<boolean>(() => {
    const stored = localStorage.getItem('customizer_use_iframe');
    return stored !== null ? stored === 'true' : true;
  });
  const [iframeUrl, setIframeUrl] = useState<string>(() => {
    return (
      localStorage.getItem('customizer_iframe_url') ||
      'https://share.streampixel.io/6ac7661e2b047825b6d0526e'
    );
  });
  const [isIframeModalOpen, setIsIframeModalOpen] = useState(false);

  // Environment state (studio vs environment)
  const [selectedOption, setSelectedOption] = useState<'studio' | 'environment'>('studio');
  const isStudioLightingOn = true;
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  // Slider refs
  const colorSliderRef = useRef<HTMLDivElement>(null);
  const mobileSliderRef = useRef<HTMLDivElement>(null);
  const categorySliderRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const scrollAnimRef = useRef<number | null>(null);
  const targetScrollLeftRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  // Desktop Category drawer & Panel 1 state
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  const [showCategoryOverlay, setShowCategoryOverlay] = useState(true);
  const [isCategoryOverlayVisible, setIsCategoryOverlayVisible] = useState(true);
  const [showDetailDrawer, setShowDetailDrawer] = useState(false);
  const [isDetailDrawerVisible, setIsDetailDrawerVisible] = useState(false);
  const [selectedOverlayCategory, setSelectedOverlayCategory] = useState<TabType | null>(null);
  const [tabIndicatorStyle, setTabIndicatorStyle] = useState({ left: 0, width: 0, opacity: 0 });

  // Smooth mount & unmount transition between Category Cards Slider (Panel 1) and Detailed Options Drawer (Panel 2)
  useEffect(() => {
    let mountTimer: number | undefined;
    let unmountTimer: number | undefined;
    let raf1: number | undefined;
    let raf2: number | undefined;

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

  // Enable smooth 60fps mouse grab-to-scroll & mousewheel horizontal scrolling on Panel 2 tabs & options tracks
  useDraggableScroll(tabsRef, showDetailDrawer);
  useDraggableScroll(colorSliderRef, `${activeTab}-${showDetailDrawer}`, () => {
    if (scrollAnimRef.current) {
      cancelAnimationFrame(scrollAnimRef.current);
      scrollAnimRef.current = null;
    }
    targetScrollLeftRef.current = null;
  });

  useEffect(() => {
    sendStartupSequence(brand.name, selectedColor.id, undefined, 15000);
  }, [brand.name]);

  // Update sliding red parallelogram indicator position whenever activeTab or drawer visibility changes
  useEffect(() => {
    const updateIndicator = () => {
      if (!tabsRef.current) return;
      const activeBtn = tabsRef.current.querySelector<HTMLElement>(`[data-tab-id="${activeTab}"]`);
      if (activeBtn) {
        setTabIndicatorStyle({
          left: activeBtn.offsetLeft,
          width: activeBtn.offsetWidth,
          opacity: 1,
        });
      }
    };

    updateIndicator();
    const rafId = requestAnimationFrame(updateIndicator);
    const t1 = setTimeout(updateIndicator, 40);
    const t2 = setTimeout(updateIndicator, 150);
    const t3 = setTimeout(updateIndicator, 400);

    if (document.fonts) {
      document.fonts.ready.then(updateIndicator);
    }

    window.addEventListener('resize', updateIndicator);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      window.removeEventListener('resize', updateIndicator);
    };
  }, [activeTab, isDetailDrawerOpen, showDetailDrawer]);

  const smoothScrollTo = (
    targetLeft: number,
    customDuration?: number,
    onComplete?: () => void
  ) => {
    if (!colorSliderRef.current) return;
    const container = colorSliderRef.current;

    if (targetScrollLeftRef.current === targetLeft && scrollAnimRef.current !== null) {
      return;
    }

    if (scrollAnimRef.current) {
      cancelAnimationFrame(scrollAnimRef.current);
      scrollAnimRef.current = null;
    }

    const startLeft = container.scrollLeft;
    const distance = targetLeft - startLeft;

    if (Math.abs(distance) < 1) {
      container.scrollLeft = targetLeft;
      targetScrollLeftRef.current = null;
      onComplete?.();
      return;
    }

    targetScrollLeftRef.current = targetLeft;
    const absDist = Math.abs(distance);
    const duration =
      customDuration ?? Math.min(460, Math.max(300, Math.round(260 + absDist * 0.22)));
    const startTime = performance.now();

    const step = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const ease =
        progress < 0.5
          ? 4 * progress * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      container.scrollLeft = startLeft + distance * ease;

      if (progress < 1) {
        scrollAnimRef.current = requestAnimationFrame(step);
      } else {
        container.scrollLeft = targetLeft;
        scrollAnimRef.current = null;
        targetScrollLeftRef.current = null;
        onComplete?.();
      }
    };

    scrollAnimRef.current = requestAnimationFrame(step);
  };

  const centerColorTrackIndex = (
    trackIdx: number,
    immediate = false,
    onComplete?: () => void
  ) => {
    if (!colorSliderRef.current) return;
    const container = colorSliderRef.current;
    const activeEl = container.querySelector<HTMLElement>(`[data-track-index="${trackIdx}"]`);
    if (activeEl) {
      const margin = 16;
      const elLeft = activeEl.offsetLeft;
      const elRight = elLeft + activeEl.offsetWidth;
      const viewLeft = container.scrollLeft + margin;
      const viewRight = container.scrollLeft + container.clientWidth - margin;

      let rawTargetLeft = container.scrollLeft;
      if (elLeft < viewLeft) {
        rawTargetLeft = elLeft - margin;
      } else if (elRight > viewRight) {
        rawTargetLeft = elRight - container.clientWidth + margin;
      } else {
        onComplete?.();
        return;
      }

      const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
      const targetLeft = Math.max(0, Math.min(maxScroll, Math.round(rawTargetLeft)));

      if (immediate) {
        if (scrollAnimRef.current) {
          cancelAnimationFrame(scrollAnimRef.current);
          scrollAnimRef.current = null;
        }
        targetScrollLeftRef.current = null;
        container.scrollLeft = targetLeft;
        onComplete?.();
      } else {
        smoothScrollTo(targetLeft, undefined, onComplete);
      }
    }
  };

  // normalizeColorLoop and normalizeEnclosureColorLoop commented out as array looping has been disabled
  /*
  const normalizeColorLoop = () => {
    if (!colorSliderRef.current || (activeTab !== 'color' && activeTab !== 'cartColor')) return;
    const container = colorSliderRef.current;
    const N = colorOptions.length;
    if (N === 0) return;

    const currentTrackIdx = activeColorTrackIndexRef.current;
    const minCenter = 2 * N;
    const maxCenter = 3 * N - 1;
    if (currentTrackIdx >= minCenter && currentTrackIdx <= maxCenter) return;

    const colorIdx = ((currentTrackIdx % N) + N) % N;
    const normalizedTrackIdx = 2 * N + colorIdx;

    const currentEl = container.querySelector<HTMLElement>(`[data-track-index="${currentTrackIdx}"]`);
    const normalizedEl = container.querySelector<HTMLElement>(
      `[data-track-index="${normalizedTrackIdx}"]`
    );

    if (currentEl && normalizedEl) {
      const offsetDiff = currentEl.offsetLeft - normalizedEl.offsetLeft;
      container.setAttribute('data-no-transition', 'true');
      container.scrollLeft -= offsetDiff;
      activeColorTrackIndexRef.current = normalizedTrackIdx;
      setColorTrackIndex(normalizedTrackIdx);

      requestAnimationFrame(() => {
        container.removeAttribute('data-no-transition');
      });
    }
  };

  const normalizeEnclosureColorLoop = () => {
    if (!colorSliderRef.current || activeTab !== 'enclosureColors') return;
    const container = colorSliderRef.current;
    const N = enclosureColorOptions.length;
    if (N <= 2) return;

    const currentTrackIdx = activeEnclosureColorTrackIndexRef.current;
    const minCenter = 2 * N;
    const maxCenter = 3 * N - 1;
    if (currentTrackIdx >= minCenter && currentTrackIdx <= maxCenter) return;

    const colorIdx = ((currentTrackIdx % N) + N) % N;
    const normalizedTrackIdx = 2 * N + colorIdx;

    const currentEl = container.querySelector<HTMLElement>(`[data-track-index="${currentTrackIdx}"]`);
    const normalizedEl = container.querySelector<HTMLElement>(
      `[data-track-index="${normalizedTrackIdx}"]`
    );

    if (currentEl && normalizedEl) {
      const offsetDiff = currentEl.offsetLeft - normalizedEl.offsetLeft;
      container.setAttribute('data-no-transition', 'true');
      container.scrollLeft -= offsetDiff;
      activeEnclosureColorTrackIndexRef.current = normalizedTrackIdx;
      setEnclosureColorTrackIndex(normalizedTrackIdx);

      requestAnimationFrame(() => {
        container.removeAttribute('data-no-transition');
      });
    }
  };
  */

  const centerSelectedOption = (targetId?: string, immediate = false) => {
    if (!colorSliderRef.current) return;
    const container = colorSliderRef.current;
    if (activeTab === 'enclosure') {
      if (!selectedEnclosure && !targetId) {
        if (scrollAnimRef.current) {
          cancelAnimationFrame(scrollAnimRef.current);
          scrollAnimRef.current = null;
        }
        targetScrollLeftRef.current = null;
        container.scrollLeft = 0;
        return;
      }
    }
    const selector = targetId ? `[data-item-id="${targetId}"]` : '[data-selected="true"]';
    const activeEl = container.querySelector<HTMLElement>(selector);
    if (activeEl) {
      const margin = 16;
      const elLeft = activeEl.offsetLeft;
      const elRight = elLeft + activeEl.offsetWidth;
      const viewLeft = container.scrollLeft + margin;
      const viewRight = container.scrollLeft + container.clientWidth - margin;

      let rawTargetLeft = container.scrollLeft;
      if (elLeft < viewLeft) {
        rawTargetLeft = elLeft - margin;
      } else if (elRight > viewRight) {
        rawTargetLeft = elRight - container.clientWidth + margin;
      } else {
        return;
      }

      const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
      const targetLeft = Math.max(0, Math.min(maxScroll, Math.round(rawTargetLeft)));

      if (immediate) {
        if (scrollAnimRef.current) {
          cancelAnimationFrame(scrollAnimRef.current);
          scrollAnimRef.current = null;
        }
        targetScrollLeftRef.current = null;
        container.scrollLeft = targetLeft;
      } else {
        smoothScrollTo(targetLeft);
      }
    } else if (activeTab === 'enclosure') {
      if (scrollAnimRef.current) {
        cancelAnimationFrame(scrollAnimRef.current);
        scrollAnimRef.current = null;
      }
      targetScrollLeftRef.current = null;
      container.scrollLeft = 0;
    }
  };

  // Ensure selected option is visible when tab changes or drawer opens
  useEffect(() => {
    if (activeTab === 'cartColor' || activeTab === 'color') {
      centerColorTrackIndex(activeColorTrackIndexRef.current, true);
    } else if (activeTab === 'enclosureColors') {
      centerColorTrackIndex(activeEnclosureColorTrackIndexRef.current, true);
    } else if (activeTab === 'enclosure') {
      if (colorSliderRef.current) {
        if (scrollAnimRef.current === null) {
          if (selectedEnclosure) {
            centerSelectedOption(selectedEnclosure.id, true);
          } else {
            colorSliderRef.current.scrollLeft = 0;
          }
        }
      }
      if (mobileSliderRef.current && !selectedEnclosure) {
        mobileSliderRef.current.scrollLeft = 0;
      }
    } else {
      centerSelectedOption();
    }

    if (mobileSliderRef.current) {
      const activeEl = mobileSliderRef.current.querySelector<HTMLElement>('[data-active="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      }
    }
  }, [
    activeTab,
    isDetailDrawerOpen,
    showDetailDrawer,
    brand.id,
  ]);

  useEffect(() => {
    const handleResize = () => {
      if (activeTab === 'cartColor' || activeTab === 'color') {
        centerColorTrackIndex(activeColorTrackIndexRef.current, true);
      } else if (activeTab === 'enclosureColors') {
        centerColorTrackIndex(activeEnclosureColorTrackIndexRef.current, true);
      } else {
        centerSelectedOption(undefined, true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeTab, isDetailDrawerOpen]);

  useEffect(() => {
    if (!isDetailDrawerOpen) return;
    if (activeTab === 'cartColor' || activeTab === 'color') {
      centerColorTrackIndex(activeColorTrackIndexRef.current, true);
      const raf = requestAnimationFrame(() =>
        centerColorTrackIndex(activeColorTrackIndexRef.current, true)
      );
      const t1 = setTimeout(
        () => centerColorTrackIndex(activeColorTrackIndexRef.current, true),
        40
      );
      const t2 = setTimeout(
        () => centerColorTrackIndex(activeColorTrackIndexRef.current, true),
        120
      );
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(t1);
        clearTimeout(t2);
      };
    } else if (activeTab === 'enclosureColors') {
      centerColorTrackIndex(activeEnclosureColorTrackIndexRef.current, true);
      const raf = requestAnimationFrame(() =>
        centerColorTrackIndex(activeEnclosureColorTrackIndexRef.current, true)
      );
      const t1 = setTimeout(
        () => centerColorTrackIndex(activeEnclosureColorTrackIndexRef.current, true),
        40
      );
      const t2 = setTimeout(
        () => centerColorTrackIndex(activeEnclosureColorTrackIndexRef.current, true),
        120
      );
      const t3 = setTimeout(
        () => centerColorTrackIndex(activeEnclosureColorTrackIndexRef.current, true),
        250
      );
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    } else if (activeTab === 'enclosure') {
      const resetScroll = () => {
        if (colorSliderRef.current) {
          if (scrollAnimRef.current) {
            cancelAnimationFrame(scrollAnimRef.current);
            scrollAnimRef.current = null;
          }
          targetScrollLeftRef.current = null;
          if (selectedEnclosure) {
            centerSelectedOption(selectedEnclosure.id, true);
          } else {
            colorSliderRef.current.scrollLeft = 0;
          }
        }
        if (mobileSliderRef.current && !selectedEnclosure) {
          mobileSliderRef.current.scrollLeft = 0;
        }
      };
      resetScroll();
      const raf = requestAnimationFrame(resetScroll);
      const t = setTimeout(resetScroll, 50);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(t);
      };
    } else {
      centerSelectedOption(undefined, true);
      const raf = requestAnimationFrame(() => centerSelectedOption(undefined, true));
      const t = setTimeout(() => centerSelectedOption(undefined, true), 50);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(t);
      };
    }
  }, [activeTab, isDetailDrawerOpen, showDetailDrawer]);

  // Ensure active enclosure color is centered when navigating to enclosureColors tab.
  // If user has not explicitly selected an enclosure color yet, default to Beige visually.
  useEffect(() => {
    if (activeTab === 'enclosureColors') {
      if (!hasSelectedEnclosureColorRef.current) {
        const isEzgo =
          brand.id.toLowerCase().includes('ezgo') || brand.name.toLowerCase().includes('ezgo');
        const encColors = isEzgo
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
    }
  }, [activeTab, brand.id]);

  const emitEnclosureWithActiveColor = (enc: EnclosureOption) => {
    // 1. Always send the base ("sada wala") enclosure message so Unreal Engine unhides/toggles the mesh
    sendEnclosureMessage(enc.id, enc.name, brand.name);

    // 2. If an enclosure color/pattern has been selected, also send the colored ("color wala") variant message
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
    if (tabId === 'enclosure') {
      if (colorSliderRef.current) {
        if (scrollAnimRef.current) {
          cancelAnimationFrame(scrollAnimRef.current);
          scrollAnimRef.current = null;
        }
        targetScrollLeftRef.current = null;
        if (!selectedEnclosure) {
          colorSliderRef.current.scrollLeft = 0;
        }
      }
      if (mobileSliderRef.current && !selectedEnclosure) {
        mobileSliderRef.current.scrollLeft = 0;
      }
    } else if (tabId === 'enclosureColors') {
      let targetIdx = activeEnclosureColorTrackIndexRef.current;

      if (!hasSelectedEnclosureColorRef.current) {
        const isEzgo =
          brand.id.toLowerCase().includes('ezgo') || brand.name.toLowerCase().includes('ezgo');
        const encColors = isEzgo
          ? EZGO_ENCLOSURE_COLORS
          : modelConfig.enclosureColors || DEFAULT_ENCLOSURE_COLORS;
        const beigeIdx = encColors.findIndex(
          (c) => c.name.toLowerCase() === 'beige' || c.id === '_Beige'
        );
        targetIdx = beigeIdx >= 0 ? beigeIdx : 0;
        const defBeige = encColors[targetIdx];

        setSelectedEnclosureColor(defBeige);
        setEnclosureColorTrackIndex(targetIdx);
        activeEnclosureColorTrackIndexRef.current = targetIdx;
        activeTargetIdsRef.current.enclosureColor = defBeige.id;
      }

      if (scrollAnimRef.current) {
        cancelAnimationFrame(scrollAnimRef.current);
        scrollAnimRef.current = null;
      }
      targetScrollLeftRef.current = null;

      requestAnimationFrame(() => {
        centerColorTrackIndex(targetIdx, false);
      });
      setTimeout(() => {
        centerColorTrackIndex(targetIdx, false);
      }, 50);
      setTimeout(() => {
        centerColorTrackIndex(targetIdx, true);
      }, 150);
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
      } catch { }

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

  const handlePrevOption = () => {
    if (activeTab === 'enclosure') {
      if (enclosureOptions.length <= 1 && selectedEnclosure) return;
      const currentId = activeTargetIdsRef.current.enclosure;
      const idx = enclosureOptions.findIndex((e) => e.id === currentId);
      const prevIdx = idx > 0 ? idx - 1 : enclosureOptions.length - 1;
      const prev = enclosureOptions[prevIdx];
      if (selectedEnclosure && selectedEnclosure.id !== prev.id) {
        emitEnclosureWithActiveColor(selectedEnclosure);
      }
      activeTargetIdsRef.current.enclosure = prev.id;
      setSelectedEnclosure(prev);
      emitEnclosureWithActiveColor(prev);
      requestAnimationFrame(() => {
        centerSelectedOption(prev.id);
      });
    } else if (activeTab === 'cartColor' || activeTab === 'color') {
      const N = colorOptions.length;
      if (N === 0) return;
      const prevTrackIdx = (activeColorTrackIndexRef.current - 1 + N) % N;
      activeColorTrackIndexRef.current = prevTrackIdx;
      setColorTrackIndex(prevTrackIdx);

      const prev = colorOptions[prevTrackIdx];
      activeTargetIdsRef.current.color = prev.id;
      setSelectedColor(prev);
      sendColorMessage(prev.id, 'metallic', prev.name, brand.name);
      centerColorTrackIndex(prevTrackIdx, false);
    } else if (activeTab === 'enclosureColors') {
      const N = enclosureColorOptions.length;
      if (N === 0) return;
      const prevTrackIdx = (activeEnclosureColorTrackIndexRef.current - 1 + N) % N;
      activeEnclosureColorTrackIndexRef.current = prevTrackIdx;
      setEnclosureColorTrackIndex(prevTrackIdx);

      const prev = enclosureColorOptions[prevTrackIdx];
      hasSelectedEnclosureColorRef.current = true;
      activeTargetIdsRef.current.enclosureColor = prev.id;
      setSelectedEnclosureColor(prev);
      if (selectedEnclosure) {
        sendEnclosureColorMessage(prev.id, 'metallic', prev.name, selectedEnclosure.id, brand.name);
      }
      centerColorTrackIndex(prevTrackIdx, false);
    } else if (activeTab === 'seats') {
      const currentId = activeTargetIdsRef.current.seats;
      const idx = seatOptions.findIndex((s) => s.id === currentId);
      const prevIdx = (idx - 1 + seatOptions.length) % seatOptions.length;
      const prev = seatOptions[prevIdx];
      activeTargetIdsRef.current.seats = prev.id;
      setSelectedSeats(prev);
      sendInteriorMessage(prev.id, prev.name, brand.name);
      centerSelectedOption(prev.id);
    } else if (activeTab === 'wheels') {
      const currentId = activeTargetIdsRef.current.wheels;
      const idx = wheelOptions.findIndex((w) => w.id === currentId);
      const prevIdx = (idx - 1 + wheelOptions.length) % wheelOptions.length;
      const prev = wheelOptions[prevIdx];
      activeTargetIdsRef.current.wheels = prev.id;
      setSelectedWheel(prev);
      sendRimMessage(prev.id, prev.name, brand.name);
      centerSelectedOption(prev.id);
    } else if (activeTab === 'accessories') {
      const currentId = activeTargetIdsRef.current.accessories;
      const idx = ACCESSORY_OPTIONS.findIndex((a) => a.id === currentId);
      const prevIdx = (idx - 1 + ACCESSORY_OPTIONS.length) % ACCESSORY_OPTIONS.length;
      const prev = ACCESSORY_OPTIONS[prevIdx];
      activeTargetIdsRef.current.accessories = prev.id;
      setFocusedAccessoryId(prev.id);
      centerSelectedOption(prev.id);
    } else if (colorSliderRef.current) {
      colorSliderRef.current.scrollBy({ left: -260, behavior: 'smooth' });
    }
  };

  const handleNextOption = () => {
    if (activeTab === 'enclosure') {
      if (enclosureOptions.length <= 1 && selectedEnclosure) return;
      const currentId = activeTargetIdsRef.current.enclosure;
      const idx = enclosureOptions.findIndex((e) => e.id === currentId);
      const nextIdx = idx >= 0 ? (idx + 1) % enclosureOptions.length : 0;
      const next = enclosureOptions[nextIdx];
      if (selectedEnclosure && selectedEnclosure.id !== next.id) {
        emitEnclosureWithActiveColor(selectedEnclosure);
      }
      activeTargetIdsRef.current.enclosure = next.id;
      setSelectedEnclosure(next);
      emitEnclosureWithActiveColor(next);
      requestAnimationFrame(() => {
        centerSelectedOption(next.id);
      });
    } else if (activeTab === 'cartColor' || activeTab === 'color') {
      const N = colorOptions.length;
      if (N === 0) return;
      const nextTrackIdx = (activeColorTrackIndexRef.current + 1) % N;
      activeColorTrackIndexRef.current = nextTrackIdx;
      setColorTrackIndex(nextTrackIdx);

      const next = colorOptions[nextTrackIdx];
      activeTargetIdsRef.current.color = next.id;
      setSelectedColor(next);
      sendColorMessage(next.id, 'metallic', next.name, brand.name);
      centerColorTrackIndex(nextTrackIdx, false);
    } else if (activeTab === 'enclosureColors') {
      const N = enclosureColorOptions.length;
      if (N === 0) return;
      const nextTrackIdx = (activeEnclosureColorTrackIndexRef.current + 1) % N;
      activeEnclosureColorTrackIndexRef.current = nextTrackIdx;
      setEnclosureColorTrackIndex(nextTrackIdx);

      const next = enclosureColorOptions[nextTrackIdx];
      hasSelectedEnclosureColorRef.current = true;
      activeTargetIdsRef.current.enclosureColor = next.id;
      setSelectedEnclosureColor(next);
      if (selectedEnclosure) {
        sendEnclosureColorMessage(next.id, 'metallic', next.name, selectedEnclosure.id, brand.name);
      }
      centerColorTrackIndex(nextTrackIdx, false);
    } else if (activeTab === 'seats') {
      const currentId = activeTargetIdsRef.current.seats;
      const idx = seatOptions.findIndex((s) => s.id === currentId);
      const nextIdx = (idx + 1) % seatOptions.length;
      const next = seatOptions[nextIdx];
      activeTargetIdsRef.current.seats = next.id;
      setSelectedSeats(next);
      sendInteriorMessage(next.id, next.name, brand.name);
      centerSelectedOption(next.id);
    } else if (activeTab === 'wheels') {
      const currentId = activeTargetIdsRef.current.wheels;
      const idx = wheelOptions.findIndex((w) => w.id === currentId);
      const nextIdx = (idx + 1) % wheelOptions.length;
      const next = wheelOptions[nextIdx];
      activeTargetIdsRef.current.wheels = next.id;
      setSelectedWheel(next);
      sendRimMessage(next.id, next.name, brand.name);
      centerSelectedOption(next.id);
    } else if (activeTab === 'accessories') {
      const currentId = activeTargetIdsRef.current.accessories;
      const idx = ACCESSORY_OPTIONS.findIndex((a) => a.id === currentId);
      const nextIdx = (idx + 1) % ACCESSORY_OPTIONS.length;
      const next = ACCESSORY_OPTIONS[nextIdx];
      activeTargetIdsRef.current.accessories = next.id;
      setFocusedAccessoryId(next.id);
      centerSelectedOption(next.id);
    } else if (colorSliderRef.current) {
      colorSliderRef.current.scrollBy({ left: 260, behavior: 'smooth' });
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (deltaX > 40) {
      handlePrevOption();
    } else if (deltaX < -40) {
      handleNextOption();
    }
  };

  const handleColorSwatchClick = (trackIndex: number, color: ColorOption) => {
    activeColorTrackIndexRef.current = trackIndex;
    setColorTrackIndex(trackIndex);
    activeTargetIdsRef.current.color = color.id;
    setSelectedColor(color);
    sendColorMessage(color.id, 'metallic', color.name, brand.name);
    centerColorTrackIndex(trackIndex, false);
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
    centerColorTrackIndex(trackIndex, false);
  };

  const totalPrice =
    basePrice +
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

    // 1. Send postMessage for the active enclosure to turn it OFF in Unreal Engine 3D
    emitEnclosureWithActiveColor(enclosureToRemove);

    // 2. Clear selected enclosure from state and active target ref
    setSelectedEnclosure(null);
    activeTargetIdsRef.current.enclosure = '';

    // 3. Reset scroll position on enclosure options track if active
    if (colorSliderRef.current && activeTab === 'enclosure') {
      if (scrollAnimRef.current) {
        cancelAnimationFrame(scrollAnimRef.current);
        scrollAnimRef.current = null;
      }
      targetScrollLeftRef.current = null;
      colorSliderRef.current.scrollLeft = 0;
    }
    if (mobileSliderRef.current && activeTab === 'enclosure') {
      mobileSliderRef.current.scrollLeft = 0;
    }

    // 4. Update saved build in localStorage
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
        totalPrice: basePrice,
        quantity: 1,
        timestamp: Date.now(),
      };
      localStorage.setItem('cart_build', JSON.stringify(savedBuild));
    } catch { }
  };

  const configurationItems: ConfigurationSummaryItem[] = [];

  // 1. Enclosure (only if enabled AND actually selected)
  if (ENABLED_TAB_IDS.has('enclosure') && selectedEnclosure) {
    configurationItems.push({
      id: 'enclosure',
      label: 'Enclosure',
      value: selectedEnclosure.name,
      image: enclosureImg,
      priceLabel:
        selectedEnclosure.price > 0 ? `+$${selectedEnclosure.price.toFixed(2)}` : undefined,
      onRemove: handleRemoveEnclosure,
    });
  }

  // 2. Enclosure Color (only if enabled AND an enclosure is selected)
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
          : undefined,
    });
  }

  // 3. Cart Color (only if enabled and selected)
  if (
    (ENABLED_TAB_IDS.has('cartColor') || ENABLED_TAB_IDS.has('color')) &&
    selectedColor
  ) {
    configurationItems.push({
      id: 'color',
      label: 'Cart Color',
      value: selectedColor.name,
      colorHex: selectedColor.hex,
    });
  }

  // 4. Seats (only if enabled and selected)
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
      priceLabel: selectedSeats.price > 0 ? `+$${selectedSeats.price.toFixed(2)}` : undefined,
      onRemove: () => {
        setSelectedSeats(seatOptions[0]);
        activeTargetIdsRef.current.seats = seatOptions[0].id;
        sendInteriorMessage(seatOptions[0].id, seatOptions[0].name, brand.name);
      },
    });
  }

  // 5. Wheels (only if enabled and selected)
  if (ENABLED_TAB_IDS.has('wheels') && selectedWheel) {
    configurationItems.push({
      id: 'wheels',
      label: 'Wheels',
      value:
        selectedWheel.displayName ||
        (selectedWheel.name.includes('Alloy') ? 'Alloy Wheels' : selectedWheel.name),
      image: WHEEL_IMAGE_MAP[selectedWheel.id] || PREVIEW_IMAGE_MAP.wheelAndTires,
      priceLabel: selectedWheel.price > 0 ? `+$${selectedWheel.price.toFixed(2)}` : undefined,
      onRemove: () => {
        setSelectedWheel(wheelOptions[0]);
        activeTargetIdsRef.current.wheels = wheelOptions[0].id;
        sendRimMessage(wheelOptions[0].id, wheelOptions[0].name, brand.name);
      },
    });
  }

  // 6. Accessories (only if enabled and selected)
  if (ENABLED_TAB_IDS.has('accessories') && selectedAccessories.length > 0) {
    selectedAccessories.forEach((accId) => {
      const accItem = ACCESSORY_OPTIONS.find((a) => a.id === accId);
      if (accItem) {
        configurationItems.push({
          id: `acc-${accId}`,
          label: 'Accessory',
          value: accItem.name,
          image: PREVIEW_IMAGE_MAP.audio,
          priceLabel:
            accItem.price > 0 ? `+$${accItem.price.toFixed(2)}` : undefined,
          onRemove: () => toggleAccessory(accId),
        });
      }
    });
  }

  return (
    <div className="relative flex-1 min-h-0 h-full w-full overflow-hidden select-none bg-[#111215]">
      {/* 1. 3D StreamPixel Viewport + Top Sub-Header */}
      <CustomizerViewport
        iframeRef={iframeRef}
        useIframe={useIframe}
        iframeUrl={iframeUrl}
        brandName={brand.name}
        selectedOption={selectedOption}
        onEnvToggle={handleEnvToggle}
        selectedColor={selectedColor}
        selectedEnclosure={selectedEnclosure}
        isStudioLightingOn={isStudioLightingOn}
        totalPrice={totalPrice}
        isCartDrawerOpen={isCartDrawerOpen}
        isDetailDrawerOpen={isDetailDrawerOpen}
        onBackToCategories={() => setIsDetailDrawerOpen(false)}
        onBackToBrands={onBack}
        onToggleCartDrawer={() => setIsCartDrawerOpen((prev) => !prev)}
      />

      {/* 2. Category Selection Overlay (Panel 1 - Floating Swiper Slider over 3D Iframe: 2 visible on Mobile, 6 on Desktop) */}
      <CategorySelectionOverlay
        showCategoryOverlay={showCategoryOverlay}
        isCategoryOverlayVisible={isCategoryOverlayVisible}
        tabsList={TABS_LIST}
        selectedOverlayCategory={selectedOverlayCategory}
        categorySliderRef={categorySliderRef}
        onBack={onBack}
        onSelectCategory={(tabId) => {
          setSelectedOverlayCategory(tabId);
          handleSelectTab(tabId);
          setIsDetailDrawerOpen(true);
        }}
      />

      {/* 3. Bottom Customizer Area: Desktop Detailed Options Drawer (Panel 2) + Mobile Customizer Bar */}
      <div className="absolute bottom-0 md:bottom-7 left-0 right-0 w-full px-0 md:px-6 z-30 pointer-events-none flex flex-col items-center md:items-start gap-1.5 md:gap-2.5">
        <DesktopOptionsDrawer
          showDetailDrawer={showDetailDrawer}
          isDetailDrawerVisible={isDetailDrawerVisible}
          tabsList={TABS_LIST}
          tabsRef={tabsRef}
          colorSliderRef={colorSliderRef}
          tabIndicatorStyle={tabIndicatorStyle}
          selectedOption={selectedOption}
          onSelectTab={handleSelectTab}
          onEnvToggle={handleEnvToggle}
          onPrevOption={handlePrevOption}
          onNextOption={handleNextOption}
          onPrevTab={handlePrevTab}
          onNextTab={handleNextTab}
          onCloseDrawer={() => setIsDetailDrawerOpen(false)}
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
              requestAnimationFrame(() => {
                centerSelectedOption(enc.id, false);
              });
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
            centerSelectedOption(seat.id);
          }}
          wheelOptions={wheelOptions}
          selectedWheel={selectedWheel}
          onSelectWheel={(wh) => {
            activeTargetIdsRef.current.wheels = wh.id;
            setSelectedWheel(wh);
            sendRimMessage(wh.id, wh.name, brand.name);
            centerSelectedOption(wh.id);
          }}
          selectedAccessories={selectedAccessories}
          focusedAccessoryId={focusedAccessoryId}
          onToggleAccessory={(accId) => {
            toggleAccessory(accId);
            centerSelectedOption(accId);
          }}
          selectedUpgrades={selectedUpgrades}
          onSelectUpgrade={handleSelectUpgrade}
        />

        <MobileCustomizerBar
          showDetailDrawer={showDetailDrawer}
          isDetailDrawerVisible={isDetailDrawerVisible}
          onCloseDrawer={() => setIsDetailDrawerOpen(false)}
          selectedOption={selectedOption}
          handleEnvToggle={handleEnvToggle}
          studioIconSrc={StudioWhite}
          envIconSrc={EnvWhite}
          tabsList={TABS_LIST}
          activeTab={activeTab}
          handleSelectTab={handleSelectTab}
          handlePrevOption={handlePrevOption}
          handleNextOption={handleNextOption}
          handlePrevTab={handlePrevTab}
          handleNextTab={handleNextTab}
          mobileSliderRef={mobileSliderRef}
          handleTouchStart={handleTouchStart}
          handleTouchEnd={handleTouchEnd}
          colorOptions={colorOptions}
          selectedColor={selectedColor}
          handleColorSwatchClick={handleColorSwatchClick}
          enclosureOptions={enclosureOptions}
          selectedEnclosure={selectedEnclosure}
          onSelectMobileEnclosure={(enc, isSelected) => {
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
          enclosureImageMap={ENCLOSURE_IMAGE_MAP}
          defaultEnclosureImg={DEFAULT_ENCLOSURE_IMG}
          brandName={brand.name}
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
          accessoryOptions={ACCESSORY_OPTIONS}
          selectedAccessories={selectedAccessories}
          focusedAccessoryId={focusedAccessoryId}
          toggleAccessory={toggleAccessory}
          selectedUpgrades={selectedUpgrades}
          onSelectUpgrade={handleSelectUpgrade}
        />
      </div>

      {/* 4. Visualizer Source Settings Modal */}
      <IframeSettingsModal
        isOpen={isIframeModalOpen}
        onClose={() => setIsIframeModalOpen(false)}
        useIframe={useIframe}
        setUseIframe={setUseIframe}
        iframeUrl={iframeUrl}
        setIframeUrl={setIframeUrl}
      />

      {/* 5. Cart Side Drawer */}
      <CartDrawer
        isOpen={isCartDrawerOpen}
        onClose={() => setIsCartDrawerOpen(false)}
        brand={brand}
        totalPrice={totalPrice}
        selectedEnclosure={selectedEnclosure}
        enclosureImage={enclosureImg}
        enclosureTitle={
          !selectedEnclosure
            ? undefined
            : `${brand.name} - ${selectedEnclosure.name}`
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

      {/* 6. Experience Loading Screen */}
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
