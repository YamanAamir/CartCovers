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
  ENCLOSURE_IMAGE_MAP,
  SEAT_TAB_ICON_SRC,
  TABS_LIST,
  UPGRADE_CATEGORIES,
  WHEEL_TAB_ICON_SRC,
  type TabType,
  type UpgradeTabType,
} from '../data/customizerConfig';

import cart01 from '../assets/cart01.png';
import EnvWhite from '../assets/EnvWhite.png';
import StudioWhite from '../assets/StudioWhite.png';

import {
  sendStartupSequence,
  sendColorMessage,
  sendRimMessage,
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

  const onBack = propOnBack || (() => navigate('/'));
  const onSaveBuild = propOnSaveBuild || (() => {});

  useEffect(() => {
    document.title = `${brand.name} Customizer | Golf Carts Modified`;
  }, [brand.name]);

  const [activeTab, setActiveTab] = useState<TabType>('cartColor');
  const [selectedColor, setSelectedColor] = useState<ColorOption>(() => {
    return colorOptions.find((c) => c.id === modelConfig.defaults.colorId) || colorOptions[0];
  });
  const [selectedEnclosureColor, setSelectedEnclosureColor] = useState<EnclosureColorOption>(
    () => enclosureColorOptions[0]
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

  // Looped items for infinite continuous color carousels (5 clone sets, Set 2 is central)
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

  const [colorTrackIndex, setColorTrackIndex] = useState<number>(() => {
    const defIdx = colorOptions.findIndex((c) => c.id === modelConfig.defaults.colorId);
    const validIdx = defIdx >= 0 ? defIdx : 0;
    return 2 * colorOptions.length + validIdx;
  });
  const activeColorTrackIndexRef = useRef<number>(colorTrackIndex);

  const [enclosureColorTrackIndex, setEnclosureColorTrackIndex] = useState<number>(() =>
    enclosureColorOptions.length <= 2 ? 0 : 2 * enclosureColorOptions.length
  );
  const activeEnclosureColorTrackIndexRef = useRef<number>(enclosureColorTrackIndex);

  const activeTargetIdsRef = useRef({
    enclosure: '',
    color: modelConfig.defaults.colorId,
    enclosureColor: DEFAULT_ENCLOSURE_COLORS[0].id,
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
    const defEncColor = encColors[0];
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
    const initialTrackIdx = 2 * config.colors.length + validIdx;
    activeColorTrackIndexRef.current = initialTrackIdx;
    setColorTrackIndex(initialTrackIdx);

    const initialEncTrackIdx = encColors.length <= 2 ? 0 : 2 * encColors.length;
    activeEnclosureColorTrackIndexRef.current = initialEncTrackIdx;
    setEnclosureColorTrackIndex(initialEncTrackIdx);

    setSelectedColor(defColor);
    setSelectedEnclosureColor(defEncColor);
    setSelectedEnclosure(defEnclosure);
    setSelectedSeats(defSeats);
    setSelectedWheel(defWheel);
    setSelectedAccessories(config.defaults.accessoryIds);
  }, [brand.id]);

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
  const [selectedOption, setSelectedOption] = useState<'studio' | 'environment'>(() => {
    try {
      const stored = sessionStorage.getItem('bean_env');
      if (stored === 'environment' || stored === 'studio') return stored;
    } catch {}
    return 'studio';
  });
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
      customDuration ?? Math.min(300, Math.max(190, Math.round(190 + absDist * 0.16)));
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
      const elCenter = activeEl.offsetLeft + activeEl.offsetWidth / 2;
      const containerCenter = container.clientWidth / 2;
      const rawTargetLeft = elCenter - containerCenter;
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
      if (container.scrollWidth <= container.clientWidth + 10) {
        container.scrollLeft = 0;
        return;
      }
    }
    const selector = targetId ? `[data-item-id="${targetId}"]` : '[data-selected="true"]';
    const activeEl = container.querySelector<HTMLElement>(selector);
    if (activeEl) {
      const elCenter = activeEl.offsetLeft + activeEl.offsetWidth / 2;
      const containerCenter = container.clientWidth / 2;
      const rawTargetLeft = elCenter - containerCenter;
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

  // Auto-center selected option when tab changes, option changes, or page loads
  useEffect(() => {
    if (activeTab === 'cartColor' || activeTab === 'color') {
      if (scrollAnimRef.current === null) {
        centerColorTrackIndex(activeColorTrackIndexRef.current, true);
      }
    } else if (activeTab === 'enclosureColors') {
      if (scrollAnimRef.current === null) {
        centerColorTrackIndex(activeEnclosureColorTrackIndexRef.current, true);
      }
    } else if (activeTab === 'enclosure') {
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
      if (mobileSliderRef.current) {
        if (selectedEnclosure) {
          const activeEl = mobileSliderRef.current.querySelector<HTMLElement>('[data-active="true"]');
          if (activeEl) {
            activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
          }
        } else {
          mobileSliderRef.current.scrollLeft = 0;
        }
      }
    } else {
      centerSelectedOption();
    }

    if (mobileSliderRef.current && activeTab !== 'enclosure') {
      const activeEl = mobileSliderRef.current.querySelector<HTMLElement>('[data-active="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, [
    activeTab,
    isDetailDrawerOpen,
    showDetailDrawer,
    selectedColor.id,
    selectedEnclosureColor.id,
    selectedEnclosure?.id,
    selectedSeats.id,
    selectedWheel.id,
    focusedAccessoryId,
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
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(t1);
        clearTimeout(t2);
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
  }, [activeTab, isDetailDrawerOpen]);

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
    }
  };

  const handleEnvToggle = (isEnvironment: boolean) => {
    const newEnv = isEnvironment ? 'environment' : 'studio';
    setSelectedOption(newEnv);
    try {
      sessionStorage.setItem('bean_env', newEnv);
    } catch {}
    sendMapMessage(isEnvironment ? 'GolfCourse' : 'Studio');
  };

  const handlePrevTab = () => {
    const enabledTabs = TABS_LIST.filter(
      (t) =>
        !t.disabled &&
        (t.id === 'cartColor' || t.id === 'enclosure' || t.id === 'enclosureColors')
    );
    const normalizedActive = activeTab === 'color' ? 'cartColor' : activeTab;
    const currentIndex = enabledTabs.findIndex((t) => t.id === normalizedActive);
    if (currentIndex > 0) {
      handleSelectTab(enabledTabs[currentIndex - 1].id);
    }
  };

  const handleNextTab = () => {
    const enabledTabs = TABS_LIST.filter(
      (t) =>
        !t.disabled &&
        (t.id === 'cartColor' || t.id === 'enclosure' || t.id === 'enclosureColors')
    );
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
      } catch {}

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
      activeTargetIdsRef.current.enclosure = prev.id;
      setSelectedEnclosure(prev);
      sendEnclosureMessage(prev.id, prev.name);
      centerSelectedOption(prev.id);
    } else if (activeTab === 'cartColor' || activeTab === 'color') {
      const prevTrackIdx = activeColorTrackIndexRef.current - 1;
      activeColorTrackIndexRef.current = prevTrackIdx;
      setColorTrackIndex(prevTrackIdx);

      const N = colorOptions.length;
      const colorIdx = ((prevTrackIdx % N) + N) % N;
      const prev = colorOptions[colorIdx];
      activeTargetIdsRef.current.color = prev.id;
      setSelectedColor(prev);
      sendColorMessage(prev.id, 'metallic', prev.name);
      centerColorTrackIndex(prevTrackIdx, false, normalizeColorLoop);
    } else if (activeTab === 'enclosureColors') {
      if (!selectedEnclosure) return;
      const N = enclosureColorOptions.length;
      const prevTrackIdx =
        N <= 2
          ? (activeEnclosureColorTrackIndexRef.current - 1 + N) % N
          : activeEnclosureColorTrackIndexRef.current - 1;
      activeEnclosureColorTrackIndexRef.current = prevTrackIdx;
      setEnclosureColorTrackIndex(prevTrackIdx);

      const colorIdx = ((prevTrackIdx % N) + N) % N;
      const prev = enclosureColorOptions[colorIdx];
      activeTargetIdsRef.current.enclosureColor = prev.id;
      setSelectedEnclosureColor(prev);
      sendEnclosureColorMessage(prev.id, 'metallic', prev.name, brand.name);
      centerColorTrackIndex(prevTrackIdx, false, normalizeEnclosureColorLoop);
    } else if (activeTab === 'seats') {
      const currentId = activeTargetIdsRef.current.seats;
      const idx = seatOptions.findIndex((s) => s.id === currentId);
      const prevIdx = (idx - 1 + seatOptions.length) % seatOptions.length;
      const prev = seatOptions[prevIdx];
      activeTargetIdsRef.current.seats = prev.id;
      setSelectedSeats(prev);
      sendInteriorMessage(prev.id, prev.name);
      centerSelectedOption(prev.id);
    } else if (activeTab === 'wheels') {
      const currentId = activeTargetIdsRef.current.wheels;
      const idx = wheelOptions.findIndex((w) => w.id === currentId);
      const prevIdx = (idx - 1 + wheelOptions.length) % wheelOptions.length;
      const prev = wheelOptions[prevIdx];
      activeTargetIdsRef.current.wheels = prev.id;
      setSelectedWheel(prev);
      sendRimMessage(prev.id, prev.name);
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
      activeTargetIdsRef.current.enclosure = next.id;
      setSelectedEnclosure(next);
      sendEnclosureMessage(next.id, next.name);
      centerSelectedOption(next.id);
    } else if (activeTab === 'cartColor' || activeTab === 'color') {
      const nextTrackIdx = activeColorTrackIndexRef.current + 1;
      activeColorTrackIndexRef.current = nextTrackIdx;
      setColorTrackIndex(nextTrackIdx);

      const N = colorOptions.length;
      const colorIdx = ((nextTrackIdx % N) + N) % N;
      const next = colorOptions[colorIdx];
      activeTargetIdsRef.current.color = next.id;
      setSelectedColor(next);
      sendColorMessage(next.id, 'metallic', next.name);
      centerColorTrackIndex(nextTrackIdx, false, normalizeColorLoop);
    } else if (activeTab === 'enclosureColors') {
      if (!selectedEnclosure) return;
      const N = enclosureColorOptions.length;
      const nextTrackIdx =
        N <= 2
          ? (activeEnclosureColorTrackIndexRef.current + 1) % N
          : activeEnclosureColorTrackIndexRef.current + 1;
      activeEnclosureColorTrackIndexRef.current = nextTrackIdx;
      setEnclosureColorTrackIndex(nextTrackIdx);

      const colorIdx = ((nextTrackIdx % N) + N) % N;
      const next = enclosureColorOptions[colorIdx];
      activeTargetIdsRef.current.enclosureColor = next.id;
      setSelectedEnclosureColor(next);
      sendEnclosureColorMessage(next.id, 'metallic', next.name, brand.name);
      centerColorTrackIndex(nextTrackIdx, false, normalizeEnclosureColorLoop);
    } else if (activeTab === 'seats') {
      const currentId = activeTargetIdsRef.current.seats;
      const idx = seatOptions.findIndex((s) => s.id === currentId);
      const nextIdx = (idx + 1) % seatOptions.length;
      const next = seatOptions[nextIdx];
      activeTargetIdsRef.current.seats = next.id;
      setSelectedSeats(next);
      sendInteriorMessage(next.id, next.name);
      centerSelectedOption(next.id);
    } else if (activeTab === 'wheels') {
      const currentId = activeTargetIdsRef.current.wheels;
      const idx = wheelOptions.findIndex((w) => w.id === currentId);
      const nextIdx = (idx + 1) % wheelOptions.length;
      const next = wheelOptions[nextIdx];
      activeTargetIdsRef.current.wheels = next.id;
      setSelectedWheel(next);
      sendRimMessage(next.id, next.name);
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
    sendColorMessage(color.id, 'metallic', color.name);
    centerColorTrackIndex(trackIndex, false, normalizeColorLoop);
  };

  const handleEnclosureColorSwatchClick = (trackIndex: number, color: EnclosureColorOption) => {
    if (!selectedEnclosure) return;
    activeEnclosureColorTrackIndexRef.current = trackIndex;
    setEnclosureColorTrackIndex(trackIndex);
    activeTargetIdsRef.current.enclosureColor = color.id;
    setSelectedEnclosureColor(color);
    sendEnclosureColorMessage(color.id, 'metallic', color.name, brand.name);
    centerColorTrackIndex(trackIndex, false, normalizeEnclosureColorLoop);
  };

  const totalPrice =
    basePrice +
    (selectedEnclosure ? selectedEnclosure.price : 0) +
    (selectedEnclosure && selectedEnclosureColor ? selectedEnclosureColor.price || 0 : 0) +
    selectedSeats.price +
    selectedWheel.price +
    selectedAccessories.reduce((acc, curr) => {
      const found = ACCESSORY_OPTIONS.find((a) => a.id === curr);
      return acc + (found?.price || 0);
    }, 0);

  const configurationItems: ConfigurationSummaryItem[] = [
    {
      id: 'sides',
      label: 'Sides',
      value: selectedEnclosure ? selectedEnclosure.sides || selectedEnclosure.name : 'None',
      onRemove: () => {
        sendEnclosureMessage('None');
        setSelectedEnclosure(null);
        activeTargetIdsRef.current.enclosure = '';
      },
    },
    {
      id: 'enclosureColor',
      label: 'Enclosure Color',
      value: selectedEnclosure ? selectedEnclosureColor.name : 'N/A',
      onRemove: () => {
        const def = enclosureColorOptions[0];
        setSelectedEnclosureColor(def);
        activeTargetIdsRef.current.enclosureColor = def.id;
        const newTrack =
          enclosureColorOptions.length <= 2 ? 0 : 2 * enclosureColorOptions.length;
        activeEnclosureColorTrackIndexRef.current = newTrack;
        setEnclosureColorTrackIndex(newTrack);
        centerColorTrackIndex(newTrack, true);
        sendEnclosureColorMessage(def.id, 'metallic', def.name, brand.name);
      },
    },
    {
      id: 'roof',
      label: 'Roof / Top',
      value: selectedOption === 'studio' ? 'Studio' : 'Golf Course',
      onRemove: () => handleEnvToggle(false),
    },
    {
      id: 'color',
      label: 'Color',
      value: selectedColor.name,
      onRemove: () => {
        const def = colorOptions[0];
        setSelectedColor(def);
        activeTargetIdsRef.current.color = def.id;
        const newTrack = 2 * colorOptions.length;
        activeColorTrackIndexRef.current = newTrack;
        setColorTrackIndex(newTrack);
        centerColorTrackIndex(newTrack, true);
        sendColorMessage(def.id, 'metallic', def.name);
      },
    },
    {
      id: 'seats',
      label: 'Seats',
      value:
        selectedSeats.displayName ||
        (selectedSeats.colorName
          ? `${selectedSeats.colorName.replace('Camel ', '')} Seats`
          : selectedSeats.name),
      onRemove: () => {
        setSelectedSeats(seatOptions[0]);
        sendInteriorMessage(seatOptions[0].id, seatOptions[0].name);
      },
    },
    {
      id: 'wheels',
      label: 'Wheels',
      value:
        selectedWheel.displayName ||
        (selectedWheel.name.includes('Alloy') ? 'Alloy Wheels' : selectedWheel.name),
      onRemove: () => {
        setSelectedWheel(wheelOptions[0]);
        sendRimMessage(wheelOptions[0].id, wheelOptions[0].name);
      },
    },
    {
      id: 'accs',
      label: 'Accs',
      value:
        selectedAccessories.length > 0
          ? selectedAccessories
              .map((id) => ACCESSORY_OPTIONS.find((a) => a.id === id)?.name)
              .filter(Boolean)
              .join(' + ')
          : 'None',
      onRemove: () => setSelectedAccessories([]),
    },
  ];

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
              sendEnclosureMessage('None');
              setSelectedEnclosure(null);
              activeTargetIdsRef.current.enclosure = '';
            } else {
              activeTargetIdsRef.current.enclosure = enc.id;
              setSelectedEnclosure(enc);
              sendEnclosureMessage(enc.id, enc.name);
              centerSelectedOption(enc.id);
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
            sendInteriorMessage(seat.id, seat.name);
            centerSelectedOption(seat.id);
          }}
          wheelOptions={wheelOptions}
          selectedWheel={selectedWheel}
          onSelectWheel={(wh) => {
            activeTargetIdsRef.current.wheels = wh.id;
            setSelectedWheel(wh);
            sendRimMessage(wh.id, wh.name);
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
              sendEnclosureMessage('None');
              setSelectedEnclosure(null);
              activeTargetIdsRef.current.enclosure = '';
            } else {
              activeTargetIdsRef.current.enclosure = enc.id;
              setSelectedEnclosure(enc);
              sendEnclosureMessage(enc.id, enc.name);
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
            sendInteriorMessage(seat.id, seat.name);
          }}
          seatTabIconSrc={SEAT_TAB_ICON_SRC}
          wheelOptions={wheelOptions}
          selectedWheel={selectedWheel}
          onSelectMobileWheel={(wh) => {
            activeTargetIdsRef.current.wheels = wh.id;
            setSelectedWheel(wh);
            sendRimMessage(wh.id, wh.name);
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
        cartImage={cart01}
        cartTitle={
          !selectedEnclosure
            ? `${brand.name} Custom Golf Cart`
            : selectedEnclosure.id === 'standard'
              ? 'Golf Cart - 3 Sided'
              : `${brand.name} - ${selectedEnclosure.name}`
        }
        configurationItems={configurationItems}
        onSaveBuild={onSaveBuild}
        onProceedToCheckout={() => setIsCartDrawerOpen(false)}
        onClearCart={() => setSelectedAccessories([])}
      />

      {/* 6. Experience Loading Screen */}
      {showExperienceLoading && (
        <ExperienceLoadingScreen
          duration={10.5}
          allowSkip={true}
          onComplete={() => setShowExperienceLoading(false)}
        />
      )}
    </div>
  );
};

export default CustomizerPage;
