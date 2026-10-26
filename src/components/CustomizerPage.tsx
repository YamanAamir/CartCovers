import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import type { BrandOption } from './BrandSelector';
import { getBrandByParam } from './BrandSelector';
import IframeSettingsModal from './IframeSettingsModal';
import CartDrawer, { type ConfigurationSummaryItem } from './CartDrawer';
import ExperienceLoadingScreen from './ExperienceLoadingScreen';
import {
  getModelConfig,
  type CartColorConfig,
  type EnclosureColorConfig,
  DEFAULT_ENCLOSURE_COLORS,
  type CartEnclosureConfig,
  type CartSeatConfig,
  type CartWheelConfig,
} from '../data';

import cart01 from '../assets/cart01.png';
import iframeDummyImg from '../assets/iframeDummyImg.png';
import cartEnclosureImg from '../assets/cart-enclosure.jpg';
import clubCarEnclosureImg from '../assets/ClubCar-enclosure.png';
import ezgoEnclosureImg from '../assets/ezgo-enclosure.png';
import yamahaEnclosureImg from '../assets/yamaha-enclosure.png';
import enclosuresData from '../data/enclosures.json';
import golfCourseBg from '../assets/golf-course-bg.jpg';

// Tab icon assets matching reference design
import tab01Img from '../assets/tab01.png';
import tab02Img from '../assets/tab02.png';
import tab03Img from '../assets/tab03.png';
import tab04Img from '../assets/tab04.png';
import tab05Img from '../assets/tab05.png';
import tabEncloColorImg from '../assets/tab_enclo_color.svg';
import tabLithiumImg from '../assets/tab_lithium.svg';
import tabLiftKitImg from '../assets/tab_lift_kit.svg';
import tabAcKitImg from '../assets/tab_ac_kit.svg';
import tabBodyKitImg from '../assets/tab_body_kit.svg';
import CartIcon from '../assets/cartIcon.png';
import EnvWhite from '../assets/EnvWhite.png';
import StudioWhite from '../assets/StudioWhite.png';

import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Check,
  Plus,
  Lock,
  Volume2,
  Sparkles,
  Shield,
  Layers,
} from 'lucide-react';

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

// Mapping of enclosure image keys to local image assets matching reference design
const ENCLOSURE_IMAGE_MAP: Record<string, string> = {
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

interface CustomizerPageProps {
  brand?: BrandOption;
  onBack?: () => void;
  onSaveBuild?: () => void;
  onContactUs?: () => void;
}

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
  | 'color';

export type ColorOption = CartColorConfig;
export type EnclosureColorOption = EnclosureColorConfig;
export type EnclosureOption = CartEnclosureConfig;
export type SeatOption = CartSeatConfig;
export type WheelOption = CartWheelConfig;

interface AccessoryOption {
  id: string;
  name: string;
  price: number;
  icon: React.ComponentType<{ className?: string }>;
}

const ACCESSORY_OPTIONS: AccessoryOption[] = [
  { id: 'rear-seat', name: 'Rear Seat + Grab Rails', price: 450, icon: Layers },
  { id: 'soundbar', name: 'Bluetooth Marine Soundbar', price: 350, icon: Volume2 },
  { id: 'underglow', name: 'RGB Multi-Color Underglow LED', price: 180, icon: Sparkles },
  { id: 'windshield', name: 'Tinted Foldable Split Windshield', price: 150, icon: Shield },
  { id: 'mirrors', name: 'Side Mirrors with LED Indicators', price: 120, icon: Layers },
];

export const CustomizerPage: React.FC<CustomizerPageProps> = ({
  brand: propBrand,
  onBack: propOnBack,
  onSaveBuild: propOnSaveBuild,
  onContactUs: _onContactUs,
}) => {
  const { model, name } = useParams<{ model?: string; name?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Show 16-17s loading overlay when redirected from brand selector or if ?loading=true
  const [showExperienceLoading, setShowExperienceLoading] = useState<boolean>(() => {
    const state = location.state as { showExperienceLoading?: boolean } | null;
    return state?.showExperienceLoading === true || searchParams.get('loading') === 'true';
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
  const enclosureColorOptions: EnclosureColorOption[] = modelConfig.enclosureColors || DEFAULT_ENCLOSURE_COLORS;
  const enclosureOptions: EnclosureOption[] =
    modelConfig.enclosures && modelConfig.enclosures.length > 0
      ? (modelConfig.enclosures as EnclosureOption[])
      : (enclosuresData as unknown as EnclosureOption[]);
  const seatOptions = modelConfig.seats;
  const wheelOptions = modelConfig.wheels;
  const basePrice = modelConfig.pricing.basePrice;

  const onBack = propOnBack || (() => navigate('/'));
  const onSaveBuild = propOnSaveBuild || (() => {
    // build configuration saved
  });

  // Dynamic Page Title
  useEffect(() => {
    document.title = `${brand.name} Customizer | Golf Carts Modified`;
  }, [brand.name]);

  const [activeTab, setActiveTab] = useState<TabType>('cartColor');
  const [selectedColor, setSelectedColor] = useState<ColorOption>(() => {
    return colorOptions.find((c) => c.id === modelConfig.defaults.colorId) || colorOptions[0];
  });
  const [selectedEnclosureColor, setSelectedEnclosureColor] = useState<EnclosureColorOption>(() => {
    return enclosureColorOptions[0];
  });
  const [selectedEnclosure, setSelectedEnclosure] = useState<EnclosureOption | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<SeatOption>(() => {
    return seatOptions.find((s) => s.id === modelConfig.defaults.seatId) || seatOptions[0];
  });
  const [selectedWheel, setSelectedWheel] = useState<WheelOption>(() => {
    return wheelOptions.find((w) => w.id === modelConfig.defaults.wheelId) || wheelOptions[0];
  });
  const [selectedAccessories, setSelectedAccessories] = useState<string[]>(modelConfig.defaults.accessoryIds);
  const [focusedAccessoryId, setFocusedAccessoryId] = useState<string>(modelConfig.defaults.accessoryIds[0] || 'rear-seat');

  // Looped items for infinite, zero-jerk continuous carousel (5 clone sets, Set 2 is central)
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

  // Looped items for infinite enclosure color continuous carousel (5 clone sets, Set 2 is central)
  const loopedEnclosureColorItems = useMemo(() => {
    const REPEATS = 5;
    const items: {
      uniqueKey: string;
      trackIndex: number;
      colorIndex: number;
      color: EnclosureColorOption;
    }[] = [];
    const N = enclosureColorOptions.length;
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

  const [enclosureColorTrackIndex, setEnclosureColorTrackIndex] = useState<number>(() => {
    return 2 * enclosureColorOptions.length;
  });

  const activeEnclosureColorTrackIndexRef = useRef<number>(enclosureColorTrackIndex);

  // Synchronize when brand changes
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
    const defColor = config.colors.find((c) => c.id === config.defaults.colorId) || config.colors[0];
    const brandEnclosures =
      config.enclosures && config.enclosures.length > 0
        ? (config.enclosures as EnclosureOption[])
        : (enclosuresData as unknown as EnclosureOption[]);
    const defEnclosure: EnclosureOption | null = null;
    const encColors = config.enclosureColors || DEFAULT_ENCLOSURE_COLORS;
    const defEncColor = encColors[0];
    const defSeats = config.seats.find((s) => s.id === config.defaults.seatId) || config.seats[0];
    const defWheel = config.wheels.find((w) => w.id === config.defaults.wheelId) || config.wheels[0];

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

    const initialEncTrackIdx = 2 * encColors.length;
    activeEnclosureColorTrackIndexRef.current = initialEncTrackIdx;
    setEnclosureColorTrackIndex(initialEncTrackIdx);

    setSelectedColor(defColor);
    setSelectedEnclosureColor(defEncColor);
    setSelectedEnclosure(defEnclosure);
    setSelectedSeats(defSeats);
    setSelectedWheel(defWheel);
    setSelectedAccessories(config.defaults.accessoryIds);
  }, [brand.id]);

  // Stream Settings (Matching user's VolvoConfigurator configs)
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
    } catch { }
    return 'studio';
  });
  const isStudioLightingOn = true;
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  // Carousel ref
  const colorSliderRef = useRef<HTMLDivElement>(null);
  const mobileSliderRef = useRef<HTMLDivElement>(null);
  const scrollAnimRef = useRef<number | null>(null);
  const targetScrollLeftRef = useRef<number | null>(null);

  // Touch swipe ref for mobile sliders
  const touchStartXRef = useRef<number | null>(null);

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

  // Tabs sliding indicator ref & state
  const tabsRef = useRef<HTMLDivElement>(null);
  const [tabIndicatorStyle, setTabIndicatorStyle] = useState({ left: 0, width: 0, opacity: 0 });

  const tabsList: { id: TabType; label: string; iconSrc: string; disabled: boolean }[] = [
    { id: 'cartColor', label: 'Cart Colors', iconSrc: tab02Img, disabled: false },
    { id: 'enclosure', label: 'Enclosures', iconSrc: tab01Img, disabled: false },
    { id: 'enclosureColors', label: 'Enclosure Colors', iconSrc: tabEncloColorImg, disabled: false },
    { id: 'wheels', label: 'Wheels', iconSrc: tab04Img, disabled: true },
    { id: 'seats', label: 'Seats', iconSrc: tab03Img, disabled: true },
    { id: 'accessories', label: 'Accessories', iconSrc: tab05Img, disabled: true },
    { id: 'lithiumBatteries', label: 'Lithium Batteries', iconSrc: tabLithiumImg, disabled: true },
    { id: 'liftKits', label: 'Lift Kits', iconSrc: tabLiftKitImg, disabled: true },
    { id: 'acKits', label: 'AC Kits', iconSrc: tabAcKitImg, disabled: true },
    { id: 'bodyKits', label: 'Body Kits', iconSrc: tabBodyKitImg, disabled: true },
  ];
  // -------------------------------------------------------------------------
  useEffect(() => {
    sendStartupSequence(brand.name, selectedColor.id, undefined, 15000);
  }, [brand.name]);

  // Update sliding red parallelogram indicator position whenever activeTab changes
  useEffect(() => {
    const updateIndicator = () => {
      if (!tabsRef.current) return;
      const activeBtn = tabsRef.current.querySelector<HTMLElement>(`[data-tab-id="${activeTab}"]`);
      if (activeBtn) {
        const extraPad = 0;
        setTabIndicatorStyle({
          left: activeBtn.offsetLeft - extraPad,
          width: activeBtn.offsetWidth + extraPad * 2,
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
  }, [activeTab]);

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
    } else {
      centerSelectedOption();
    }

    if (mobileSliderRef.current) {
      const activeEl = mobileSliderRef.current.querySelector<HTMLElement>('[data-active="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, [
    activeTab,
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
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'cartColor' || activeTab === 'color') {
      const raf = requestAnimationFrame(() => {
        centerColorTrackIndex(activeColorTrackIndexRef.current, true);
      });
      const t = setTimeout(() => {
        centerColorTrackIndex(activeColorTrackIndexRef.current, true);
      }, 50);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(t);
      };
    } else if (activeTab === 'enclosureColors') {
      const raf = requestAnimationFrame(() => {
        centerColorTrackIndex(activeEnclosureColorTrackIndexRef.current, true);
      });
      const t = setTimeout(() => {
        centerColorTrackIndex(activeEnclosureColorTrackIndexRef.current, true);
      }, 50);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(t);
      };
    }
  }, [activeTab]);

  const getCarouselScale = (distance: number, isSelected: boolean) => {
    if (isSelected) return '1.14';
    if (distance === 1) return '0.92';
    if (distance === 2) return '0.92';
    if (distance === 3) return '0.92';
    return '0.92';
  };

  const getCarouselOpacity = (distance: number, isSelected: boolean) => {
    if (isSelected) return 1;
    if (distance === 1) return 0.82;
    if (distance === 2) return 0.48;
    if (distance === 3) return 0.25;
    return 0.12;
  };

  const showToast = (_msg?: string) => {
    // Disabled per user request
  };

  const handleSelectTab = (tabId: TabType) => {
    setActiveTab(tabId);
  };

  const handleEnvToggle = (isEnvironment: boolean) => {
    const newEnv = isEnvironment ? 'environment' : 'studio';
    setSelectedOption(newEnv);
    try { sessionStorage.setItem('bean_env', newEnv); } catch { }
    sendMapMessage(isEnvironment ? 'GolfCourse' : 'Studio');

    sendColorMessage(selectedColor.id, 'metallic', selectedColor.name);
    if (selectedEnclosure) {
      sendEnclosureMessage(selectedEnclosure.id, selectedEnclosure.name);
      sendEnclosureColorMessage(selectedEnclosureColor.id, 'metallic', selectedEnclosureColor.name, brand.name);
    }
  };

  const handleNextTab = () => {
    // 1. Save all selected items to localStorage
    const savedBuild = {
      brand: brand.name,
      sides: selectedEnclosure ? (selectedEnclosure.sides || selectedEnclosure.name) : 'None',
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

    // 2. Open checkout / cart drawer directly
    setIsCartDrawerOpen(true);
  };

  const smoothScrollTo = (
    targetLeft: number,
    customDuration?: number,
    onComplete?: () => void
  ) => {
    if (!colorSliderRef.current) return;
    const container = colorSliderRef.current;

    // Prevent redundant animation restart if already gliding towards this target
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

    // Dynamic duration: snappy for 1-step, graceful for wide jumps / wrap-around
    const absDist = Math.abs(distance);
    const duration =
      customDuration ??
      Math.min(300, Math.max(190, Math.round(190 + absDist * 0.16)));
    const startTime = performance.now();

    const step = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Silky smooth S-curve (easeInOutCubic): zero initial shock, gentle landing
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

    // If within center Set 2, no normalization needed
    if (currentTrackIdx >= minCenter && currentTrackIdx <= maxCenter) {
      return;
    }

    const colorIdx = ((currentTrackIdx % N) + N) % N;
    const normalizedTrackIdx = 2 * N + colorIdx;

    const currentEl = container.querySelector<HTMLElement>(`[data-track-index="${currentTrackIdx}"]`);
    const normalizedEl = container.querySelector<HTMLElement>(`[data-track-index="${normalizedTrackIdx}"]`);

    if (currentEl && normalizedEl) {
      const offsetDiff = currentEl.offsetLeft - normalizedEl.offsetLeft;

      // Instantaneous silent teleportation without any transition flash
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
    if (N === 0) return;

    const currentTrackIdx = activeEnclosureColorTrackIndexRef.current;
    const minCenter = 2 * N;
    const maxCenter = 3 * N - 1;

    if (currentTrackIdx >= minCenter && currentTrackIdx <= maxCenter) {
      return;
    }

    const colorIdx = ((currentTrackIdx % N) + N) % N;
    const normalizedTrackIdx = 2 * N + colorIdx;

    const currentEl = container.querySelector<HTMLElement>(`[data-track-index="${currentTrackIdx}"]`);
    const normalizedEl = container.querySelector<HTMLElement>(`[data-track-index="${normalizedTrackIdx}"]`);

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
    if (activeTab === 'enclosure' && container.scrollWidth <= container.clientWidth + 10) {
      container.scrollLeft = 0;
      return;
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
    }
  };

  const toggleAccessory = (id: string) => {
    activeTargetIdsRef.current.accessories = id;
    setFocusedAccessoryId(id);
    setSelectedAccessories((prev) => {
      return prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const handlePrevOption = () => {
    if (activeTab === 'enclosure') {
      if (!selectedEnclosure || enclosureOptions.length <= 1) return;
      const currentId = activeTargetIdsRef.current.enclosure;
      const idx = enclosureOptions.findIndex((e) => e.id === currentId);
      const prevIdx = idx >= 0 ? (idx - 1 + enclosureOptions.length) % enclosureOptions.length : 0;
      const prev = enclosureOptions[prevIdx];
      activeTargetIdsRef.current.enclosure = prev.id;
      setSelectedEnclosure(prev);
      sendEnclosureMessage(prev.id, prev.name);
      centerSelectedOption(prev.id);
    } else if (activeTab === 'cartColor' || activeTab === 'color') {
      const currentTrackIdx = activeColorTrackIndexRef.current;
      const prevTrackIdx = currentTrackIdx - 1;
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
      const currentTrackIdx = activeEnclosureColorTrackIndexRef.current;
      const prevTrackIdx = currentTrackIdx - 1;
      activeEnclosureColorTrackIndexRef.current = prevTrackIdx;
      setEnclosureColorTrackIndex(prevTrackIdx);

      const N = enclosureColorOptions.length;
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
    }
  };

  const handleNextOption = () => {
    if (activeTab === 'enclosure') {
      if (!selectedEnclosure || enclosureOptions.length <= 1) return;
      const currentId = activeTargetIdsRef.current.enclosure;
      const idx = enclosureOptions.findIndex((e) => e.id === currentId);
      const nextIdx = idx >= 0 ? (idx + 1) % enclosureOptions.length : 0;
      const next = enclosureOptions[nextIdx];
      activeTargetIdsRef.current.enclosure = next.id;
      setSelectedEnclosure(next);
      sendEnclosureMessage(next.id, next.name);
      centerSelectedOption(next.id);
    } else if (activeTab === 'cartColor' || activeTab === 'color') {
      const currentTrackIdx = activeColorTrackIndexRef.current;
      const nextTrackIdx = currentTrackIdx + 1;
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
      const currentTrackIdx = activeEnclosureColorTrackIndexRef.current;
      const nextTrackIdx = currentTrackIdx + 1;
      activeEnclosureColorTrackIndexRef.current = nextTrackIdx;
      setEnclosureColorTrackIndex(nextTrackIdx);

      const N = enclosureColorOptions.length;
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
    if (!selectedEnclosure) {
      showToast('Please select an enclosure first');
      return;
    }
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
    (selectedEnclosure && selectedEnclosureColor ? (selectedEnclosureColor.price || 0) : 0) +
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
      value: selectedEnclosure ? (selectedEnclosure.sides || selectedEnclosure.name) : 'None',
      onRemove: () => {
        if (selectedEnclosure) {
          sendEnclosureMessage(selectedEnclosure.id, selectedEnclosure.name);
        }
        setSelectedEnclosure(null);
        activeTargetIdsRef.current.enclosure = '';
        showToast('Enclosure removed');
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
        const newTrack = 2 * enclosureColorOptions.length;
        activeEnclosureColorTrackIndexRef.current = newTrack;
        setEnclosureColorTrackIndex(newTrack);
        centerColorTrackIndex(newTrack, true);
        sendEnclosureColorMessage(def.id, 'metallic', def.name, brand.name);
        showToast(`Enclosure color reset to ${def.name}`);
      },
    },
    {
      id: 'roof',
      label: 'Roof / Top',
      value: selectedOption === 'studio' ? 'Studio' : 'Golf Course',
      onRemove: () => {
        handleEnvToggle(false);
      },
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
        showToast(`Color reset to ${def.name}`);
      },
    },
    {
      id: 'seats',
      label: 'Seats',
      value: selectedSeats.displayName || (selectedSeats.colorName ? `${selectedSeats.colorName.replace('Camel ', '')} Seats` : selectedSeats.name),
      onRemove: () => {
        setSelectedSeats(seatOptions[0]);
        sendInteriorMessage(seatOptions[0].id, seatOptions[0].name);
        showToast('Seats reset to default Tan');
      },
    },
    {
      id: 'wheels',
      label: 'Wheels',
      value: selectedWheel.displayName || (selectedWheel.name.includes('Alloy') ? 'Alloy Wheels' : selectedWheel.name),
      onRemove: () => {
        setSelectedWheel(wheelOptions[0]);
        sendRimMessage(wheelOptions[0].id, wheelOptions[0].name);
        showToast('Wheels reset to Alloy');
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
      onRemove: () => {
        setSelectedAccessories([]);
        showToast('Accessories cleared');
      },
    },
  ];

  return (
    <div className="relative flex-1 min-h-0 h-full w-full overflow-hidden select-none bg-[#111215]">
      {/* 3D Viewport with StreamPixel Iframe OR High-Res Fallback Asset */}
      <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#111215]">
        {useIframe && iframeUrl ? (
          <iframe
            ref={iframeRef}
            src={iframeUrl}
            title={`${brand.name} 3D StreamPixel Configurator`}
            className="w-full h-full border-0 select-none"
            allow="autoplay; fullscreen; microphone; camera; xr-spatial-tracking"
            allowFullScreen
          />
        ) : (
          /* High-res asset fallback (Image Mode) */
          <div className="relative w-full h-full flex items-center justify-center bg-[#eae8e4] overflow-hidden">
            {selectedOption === 'studio' ? (
              <img
                src={iframeDummyImg}
                alt={`${brand.name} Studio View`}
                className="w-full h-full object-contain md:object-cover select-none pointer-events-none transition-all duration-300"
                style={{
                  filter: `${selectedColor.cartTintFilter || 'none'} ${isStudioLightingOn ? 'brightness(1)' : 'brightness(0.7)'}`,
                }}
              />
            ) : (
              <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                <img
                  src={golfCourseBg}
                  alt="Golf Course Fairway Background"
                  className="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.98]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20 pointer-events-none" />
                <div className="relative z-10 w-full max-w-[820px] px-4 pb-14 sm:pb-24 md:pb-28 flex flex-col items-center justify-center">
                  <div className="relative w-full flex items-center justify-center">
                    <div className="absolute bottom-7 w-[70%] h-8 rounded-[50%] blur-xl bg-black/60 pointer-events-none" />
                    <img
                      src={selectedEnclosure ? (ENCLOSURE_IMAGE_MAP[selectedEnclosure.imageKey || ''] || ENCLOSURE_IMAGE_MAP[selectedEnclosure.id] || cartEnclosureImg) : cart01}
                      alt={`${brand.name} ${selectedEnclosure ? selectedEnclosure.name : 'Cart'}`}
                      className="relative w-full max-h-[450px] object-contain drop-shadow-2xl transition-all duration-300"
                      style={{
                        filter: selectedColor.cartTintFilter || 'none',
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sub-Header: Back to Carts + Add to Cart */}
      <div className="absolute top-3 w-full h-[52px] flex items-center justify-between px-3 sm:px-6 z-30 pointer-events-auto">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="group inline-flex items-center gap-2 text-sm text-white transition-colors cursor-pointer"
            id="btn-back-to-carts"
          >
            <ArrowLeft className="w-5 h-5 sm:w-4 sm:h-4 text-white transition-transform duration-200 group-hover:-translate-x-1" strokeWidth={2.5} />
            <span className="hidden sm:inline tracking-tight text-[15px]">Back to Carts</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsCartDrawerOpen(true)}
          className="inline-flex items-center gap-1.5 sm:gap-2 bg-[#D1453E] hover:bg-[#b73028] text-white px-3 sm:px-5 py-1.5 sm:py-2 text-xs sm:text-sm tracking-wide transition-all duration-200 hover:shadow-md active:scale-98 cursor-pointer"
          id="btn-add-to-cart"
        >
          <img className='h-4 sm:h-[20px]' src={CartIcon} alt="" />
          <span>Add to Cart</span>
        </button>
      </div>

      {/* Sun / Studio Lighting Toggle Button (Visible only when Studio is selected) */}
      {/* {selectedOption === 'studio' && (
        <div className="absolute top-[64px] left-3 sm:left-6 z-30 pointer-events-auto transition-opacity duration-300">
          <button
            type="button"
            id="btn-studio-lighting"
            onClick={handleToggleLighting}
            title={isStudioLightingOn ? 'Studio Lighting Enabled' : 'Studio Lighting Disabled'}
            aria-label="Toggle Studio Lighting"
            className={`w-[34px] h-[34px] sm:w-[38px] sm:h-[38px] flex items-center justify-center bg-[#1E2024] border transition-all duration-200 cursor-pointer shadow-lg active:scale-95 ${
              isStudioLightingOn
                ? 'border-[#383b45] text-white hover:border-[#D1453E]'
                : 'border-[#2d3038] text-[#7a8190] hover:text-white'
            }`}
          >
            <Sun
              className={`w-4 h-4 sm:w-[18px] sm:h-[18px] transition-all duration-200 ${
                isStudioLightingOn
                  ? 'text-white drop-shadow-[0_0_6px_rgba(255,255,255,0.6)]'
                  : 'text-gray-400'
              }`}
            />
          </button>
        </div>
      )} */}

      {/* Floating Bottom Section (Environment Toggle directly on top of Customization Card) */}
      <div className="absolute bottom-0 md:bottom-7 left-0 right-0 w-full px-0 md:px-6 z-30 pointer-events-none flex flex-col items-center md:items-start gap-1.5 md:gap-2.5">
        {/* Environment Toggle (Studio / Golf Course) - Animated Segmented Slider */}


        {/* Desktop Floating Customizer Bar (hidden on mobile, visible on md+) */}
        <div className="hidden md:flex w-full px-4 sm:px-6 pointer-events-auto bg-[#2D2C2C] backdrop-blur-md border border-[#777777]/50 flex-col overflow-hidden">
          {/* Top Tabs Bar - with overflow-x-auto */}
          <div className="shrink-0 border-b border-[#777777]/50 flex items-center justify-between relative overflow-hidden h-[38px] gap-2">
            <div
              ref={tabsRef}
              className="relative flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar flex-1 min-w-0 py-0.5 max-w-[75%] mask-[linear-gradient(to_left,transparent,#fff_50px,#fff_calc(100%-0px),transparent)]"
            >
              {/* Animated Sliding Red Parallelogram Indicator */}
              <div
                className="absolute top-0 bottom-0 bg-[#D1453E] shadow-[0_4px_20px_rgba(209,69,62,0.65)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none"
                style={{
                  left: `${tabIndicatorStyle.left}px`,
                  width: `${tabIndicatorStyle.width}px`,
                  opacity: tabIndicatorStyle.opacity,
                  clipPath: 'polygon(12px 0%, 100% 0%, calc(100% - 12px) 100%, 0% 100%)',
                }}
              />

              {tabsList.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    data-tab-id={tab.id}
                    type="button"
                    disabled={tab.disabled}
                    onClick={() => {
                      if (tab.disabled) return;
                      handleSelectTab(tab.id);
                    }}
                    className={`relative z-10 shrink-0 inline-flex items-center justify-center gap-2 px-3 sm:px-4 h-[38px] text-xs sm:text-[13px] tracking-wider uppercase transition-colors duration-200 whitespace-nowrap ${tab.disabled
                      ? 'opacity-40 cursor-not-allowed text-[#777777]'
                      : isActive
                        ? 'text-white cursor-pointer'
                        : 'text-[#8b919d] hover:text-white cursor-pointer'
                      }`}
                  >
                    <img
                      src={tab.iconSrc}
                      alt={tab.label}
                      className={`h-4 sm:h-[18px] w-auto max-w-[22px] object-contain transition-all duration-200 ${tab.disabled
                        ? 'opacity-40 grayscale'
                        : isActive
                          ? 'brightness-100 opacity-100 filter drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]'
                          : 'opacity-65 hover:opacity-100 brightness-90'
                        }`}
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
            <div
              id="tour-env-toggle"
              className="pointer-events-auto select-none self-center md:self-end mb-1 md:mb-0 shrink-0"
            >
              <div
                className="relative flex items-center h-[29px] sm:h-[38px] min-w-[280px] sm:min-w-[310px] overflow-hidden"
                role="group"
                aria-label="Toggle Environment"
              >
                <div
                  className={`absolute top-0 bottom-0 left-0 w-1/2 bg-[#D1453E] shadow-[0_4px_20px_rgba(209,69,62,0.65)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none ${selectedOption === 'environment' ? 'translate-x-full' : 'translate-x-0'
                    }`}
                  style={{
                    clipPath: 'polygon(12px 0%, 100% 0%, calc(100% - 12px) 100%, 0% 100%)',
                  }}
                />

                <button
                  type="button"
                  onClick={() => handleEnvToggle(false)}
                  aria-pressed={selectedOption === 'studio'}
                  className={`group relative z-10 w-1/2 h-full flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 cursor-pointer select-none transition-colors duration-200 active:scale-[0.98] ${selectedOption === 'studio' ? 'text-white' : 'text-[#8b919d] hover:text-white'
                    }`}
                >
                  <img
                    src={StudioWhite}
                    alt="Studio"
                    className={`w-4 h-4 sm:w-[18px] sm:h-[18px] object-contain shrink-0 transition-all duration-200 ${selectedOption === 'studio'
                      ? 'brightness-100 opacity-100 filter drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]'
                      : 'opacity-65 hover:opacity-100 brightness-90'
                      }`}
                  />
                  <span className="text-xs uppercase sm:text-sm md:text-[12px] tracking-wide whitespace-nowrap">
                    Studio
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleEnvToggle(true)}
                  aria-pressed={selectedOption === 'environment'}
                  className={`group relative z-10 w-1/2 h-full flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 cursor-pointer select-none transition-colors duration-200 active:scale-[0.98] ${selectedOption === 'environment' ? 'text-white' : 'text-[#8b919d] hover:text-white'
                    }`}
                >
                  <img
                    src={EnvWhite}
                    alt="Golf Course"
                    className={`w-4 h-4 sm:w-[18px] sm:h-[18px] object-contain shrink-0 transition-all duration-200 ${selectedOption === 'environment'
                      ? 'brightness-100 opacity-100 filter drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]'
                      : 'opacity-65 hover:opacity-100 brightness-90'
                      }`}
                  />
                  <span className="text-xs uppercase sm:text-sm md:text-[12px] tracking-wide whitespace-nowrap">
                    Golf Course
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Options & Slider Drawer */}
          <div className="flex-1 h-[132px] sm:h-[142px] flex items-center justify-between py-2 gap-4">
            {/* Active Tab Content Area with Carousel Navigation */}
            <div className="relative flex-1 min-h-0 flex items-center gap-2 sm:gap-3 overflow-hidden w-full">
              {/* Left Arrow Button */}
              <button
                type="button"
                onClick={handlePrevOption}
                aria-label="Previous option"
                className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#C6C6C7] hover:bg-white text-[#1B1D20] flex items-center justify-center shrink-0 shadow-md cursor-pointer transition-transform active:scale-90"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
              </button>

              {/* Square Box Options Track covering full width */}
              <div
                ref={colorSliderRef}
                className="flex-1 w-full flex items-center overflow-x-auto no-scrollbar overflow-y-hidden pt-3 pb-8"
              >
                <div
                  className={`relative flex items-center min-w-max gap-4 sm:gap-6 ${activeTab === 'enclosure' ? 'w-full justify-center' : ''
                    }`}
                  style={
                    activeTab === 'enclosure'
                      ? {
                        paddingLeft: '24px',
                        paddingRight: '24px',
                      }
                      : {
                        paddingLeft: 'max(32px, calc(50% - 37px))',
                        paddingRight: 'max(32px, calc(50% - 37px))',
                        // transform: 'skewX(-25deg)'
                      }
                  }
                >
                  {/* 1. CART COLOR TAB (First Tab) */}
                  {(activeTab === 'cartColor' || activeTab === 'color') &&
                    loopedColorItems.map((item) => {
                      const distance = Math.abs(item.trackIndex - colorTrackIndex);
                      const isSelected = item.trackIndex === colorTrackIndex;
                      return (
                        <div
                          key={item.uniqueKey}
                          data-track-index={item.trackIndex}
                          data-item-id={item.color.id}
                          data-selected={isSelected ? 'true' : 'false'}
                          className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-[transform,opacity] duration-200 ease-out will-change-transform"
                          style={{
                            transform: `scale(${getCarouselScale(distance, isSelected)})`,
                            opacity: getCarouselOpacity(distance, isSelected),
                            zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => handleColorSwatchClick(item.trackIndex, item.color)}
                            aria-label={`Select ${item.color.name}`}
                            className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative ${isSelected
                              ? 'border-[1px] border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
                              : 'border-[1px] border-[#fff]/50 hover:border-white/80'
                              }`}
                            style={{ backgroundColor: item.color.hex }}
                          />
                          <div
                            className={`absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${isSelected ? 'opacity-100' : 'opacity-0 select-none'
                              }`}
                          >
                            <span className="text-white text-xs sm:text-[11px] tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                              {item.color.name}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                  {/* 2. ENCLOSURE TAB (Second Tab) - Skewed Parallelogram Cards Matching Reference Design */}
                  {activeTab === 'enclosure' &&
                    enclosureOptions.map((enc) => {
                      const isSelected = selectedEnclosure !== null && selectedEnclosure.id === enc.id;
                      return (
                        <div
                          key={enc.id}
                          data-item-id={enc.id}
                          data-selected={isSelected ? 'true' : 'false'}
                          onClick={() => {
                            if (isSelected) {
                              sendEnclosureMessage(enc.id, enc.name);
                              setSelectedEnclosure(null);
                              activeTargetIdsRef.current.enclosure = '';
                            } else {
                              activeTargetIdsRef.current.enclosure = enc.id;
                              setSelectedEnclosure(enc);
                              sendEnclosureMessage(enc.id, enc.name);
                              centerSelectedOption(enc.id);
                            }
                          }}
                          className={`group relative top-4 shrink-0 cursor-pointer select-none transition-all duration-300 ${isSelected
                            ? 'z-20 '
                            : 'z-10 '
                            }`}
                        >
                          {/* Skewed Parallelogram Container */}
                          <div
                            className={`relative h-[88px] sm:h-[84px] w-[275px] sm:w-[280px] flex overflow-visible rounded-[2px] transition-all duration-300 ${isSelected
                              ? 'border border-[#D1453E] bg-gradient-to-r from-[#D1453E] via-[#D84B44] to-[#B8312A]'
                              : 'border border-[#444754] bg-gradient-to-r from-[#202227] via-[#272930] to-[#1E2024]'
                              }`}
                            style={{ transform: 'skewX(-20deg)' }}
                          >
                            {/* Left Image Section (~44% width) with overflow-hidden to clip unskewed image background cleanly */}
                            <div
                              className={`w-[44%] relative -top-3 sm:-top-2 -left-2 h-[calc(100%+12px)] sm:h-[calc(85%+14px)] z-20 flex items-center justify-center border-r overflow-hidden transition-all duration-300 ${isSelected
                                ? 'bg-[#E2E4E9] border-r-[#26282E]'
                                : 'bg-[#D5D7DC] border-r-[#383A43]'
                                }`}
                            >
                              <div className="w-full h-full flex items-center justify-center p-1 overflow-hidden">
                                <img
                                  src={ENCLOSURE_IMAGE_MAP[enc.imageKey || ''] || ENCLOSURE_IMAGE_MAP[enc.id] || cartEnclosureImg}
                                  alt={enc.name}
                                  className="w-full h-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-100"
                                  style={{ transform: 'skewX(20deg) scale(0.92)' }}
                                />
                              </div>
                            </div>

                            {/* Right Text Section (~56% width) */}
                            <div
                              className={`w-[55%] h-full flex flex-col justify-between py-2 sm:py-2.5 px-3 sm:px-1.5 transition-colors duration-200 ${isSelected ? 'bg[#D1453E] border-b-[#D1453E]' : 'bg[#2E3036]'
                                }`}
                              style={{ transform: 'skewX(-1deg)' }}
                            >
                              <div
                                className="flex flex-col justify-between h-full w-full"
                              >
                                {/* Subtitle / Brand Tag */}
                                <div className="flex items-center justify-between" style={{ transform: 'skewX(11deg)' }}>
                                  <span
                                    className={`text-[10px] sm:text-[9px] mb-1 uppercase font-['Kdam_Thmor_Pro'] tracking-widest leading-none text-white/90`}
                                  >
                                    {enc.brandTag || brand.name.toUpperCase()}
                                  </span>
                                </div>

                                {/* Title */}
                                <span
                                  style={{ transform: 'skewX(11deg)' }}
                                  className="text-[13px] sm:text-[11px] font-['Kdam_Thmor_Pro'] text-white leading-tight line-clamp-2">
                                  {enc.name}
                                </span>

                                {/* Price & Selection Badge */}
                                <div className="flex items-center justify-between mt-auto pt-1" style={{ transform: 'skewX(11deg)' }}>
                                  <span
                                    className="text-[12px] sm:text-[11px] font-['Kdam_Thmor_Pro'] text-white leading-none">
                                    ${enc.price.toFixed(2)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                  {/* 3. ENCLOSURE COLORS TAB (Third Tab) */}
                  {activeTab === 'enclosureColors' &&
                    loopedEnclosureColorItems.map((item) => {
                      const distance = Math.abs(item.trackIndex - enclosureColorTrackIndex);
                      const isSelected = item.trackIndex === enclosureColorTrackIndex;
                      return (
                        <div
                          key={`enclosure-col-${item.uniqueKey}`}
                          data-track-index={item.trackIndex}
                          data-item-id={item.color.id}
                          data-selected={isSelected ? 'true' : 'false'}
                          className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-[transform,opacity] duration-200 ease-out will-change-transform"
                          style={{
                            transform: `scale(${getCarouselScale(distance, isSelected)})`,
                            opacity: getCarouselOpacity(distance, isSelected),
                            zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => handleEnclosureColorSwatchClick(item.trackIndex, item.color)}
                            aria-label={`Select ${item.color.name}`}
                            className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative ${isSelected
                              ? 'border-[1px] border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
                              : 'border-[1px] border-[#fff]/50 hover:border-white/80'
                              }`}
                            style={{
                              background: item.color.patternCss || item.color.hex,
                              backgroundColor: item.color.hex,
                            }}
                          />
                          <div
                            className={`absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${isSelected ? 'opacity-100' : 'opacity-0 select-none'
                              }`}
                          >
                            <span className="text-white text-xs sm:text-[11px] font-semibold tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                              {item.color.name}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                  {/* 3. SEATS TAB */}
                  {activeTab === 'seats' &&
                    seatOptions.map((seat, index) => {
                      const selectedIndex = seatOptions.findIndex((s) => s.id === selectedSeats.id);
                      const distance = Math.abs(index - selectedIndex);
                      const isSelected = selectedSeats.id === seat.id;
                      return (
                        <div
                          key={seat.id}
                          data-item-id={seat.id}
                          data-selected={isSelected ? 'true' : 'false'}
                          className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-[transform,opacity] duration-200 ease-out will-change-transform"
                          style={{
                            transform: `scale(${getCarouselScale(distance, isSelected)})`,
                            opacity: getCarouselOpacity(distance, isSelected),
                            zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              activeTargetIdsRef.current.seats = seat.id;
                              setSelectedSeats(seat);
                              sendInteriorMessage(seat.id, seat.name);
                              centerSelectedOption(seat.id);
                            }}
                            aria-label={`Select ${seat.name}`}
                            className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative flex items-center justify-center overflow-hidden ${isSelected
                              ? 'border-[1px] border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
                              : 'border-[1px] border-[#fff]/40 hover:border-white/80'
                              }`}
                            style={{
                              background:
                                seat.id === 'crimson-black'
                                  ? 'linear-gradient(135deg, #731f24 50%, #1c1c1e 50%)'
                                  : seat.swatchHex,
                            }}
                          >
                            <img
                              src={tab03Img}
                              alt=""
                              className="w-5 h-5 sm:w-7 sm:h-7 object-contain opacity-40 filter brightness-150 drop-shadow pointer-events-none"
                            />
                            {seat.price > 0 && (
                              <span className="absolute bottom-1 right-1 text-[8px] sm:text-[9px] font-bold px-1 rounded-xs bg-black/85 text-[#D1453E] leading-tight">
                                +${seat.price}
                              </span>
                            )}
                          </button>
                          <div
                            className={`absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${isSelected ? 'opacity-100' : 'opacity-0 select-none'
                              }`}
                          >
                            <span className="text-white text-xs sm:text-[11px] tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                              {seat.name} {seat.price > 0 ? `(+${seat.price})` : '(Included)'}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                  {/* 4. WHEELS TAB */}
                  {activeTab === 'wheels' &&
                    wheelOptions.map((wh, index) => {
                      const selectedIndex = wheelOptions.findIndex((w) => w.id === selectedWheel.id);
                      const distance = Math.abs(index - selectedIndex);
                      const isSelected = selectedWheel.id === wh.id;
                      return (
                        <div
                          key={wh.id}
                          data-item-id={wh.id}
                          data-selected={isSelected ? 'true' : 'false'}
                          className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-[transform,opacity] duration-200 ease-out will-change-transform"
                          style={{
                            transform: `scale(${getCarouselScale(distance, isSelected)})`,
                            opacity: getCarouselOpacity(distance, isSelected),
                            zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              activeTargetIdsRef.current.wheels = wh.id;
                              setSelectedWheel(wh);
                              sendRimMessage(wh.id, wh.name);
                              centerSelectedOption(wh.id);
                            }}
                            aria-label={`Select ${wh.name}`}
                            className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative bg-[#181a1f] flex items-center justify-center overflow-hidden ${isSelected
                              ? 'border-[1px] border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
                              : 'border-[1px] border-[#fff]/40 hover:border-white/80'
                              }`}
                          >
                            <div
                              className="w-7 h-7 sm:w-10 sm:h-10 rounded-full border border-white/30 flex items-center justify-center shadow-inner"
                              style={{ backgroundColor: wh.swatchHex }}
                            >
                              <img
                                src={tab04Img}
                                alt=""
                                className="w-4 h-4 sm:w-6 sm:h-6 object-contain filter invert opacity-90"
                              />
                            </div>
                            <span className="absolute top-1 left-1 text-[8px] sm:text-[9px] font-bold px-1 rounded-xs bg-black/85 text-white/90 leading-tight">
                              {wh.size}
                            </span>
                            {wh.price > 0 && (
                              <span className="absolute bottom-1 right-1 text-[8px] sm:text-[9px] font-bold px-1 rounded-xs bg-black/85 text-[#D1453E] leading-tight">
                                +${wh.price}
                              </span>
                            )}
                          </button>
                          <div
                            className={`absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${isSelected ? 'opacity-100' : 'opacity-0 select-none'
                              }`}
                          >
                            <span className="text-white text-xs sm:text-[11px] tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                              {wh.name} {wh.price > 0 ? `(+${wh.price})` : '(Included)'}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                  {/* 5. ACCESSORIES TAB */}
                  {activeTab === 'accessories' &&
                    ACCESSORY_OPTIONS.map((acc, index) => {
                      const selectedIndex = ACCESSORY_OPTIONS.findIndex((a) => a.id === focusedAccessoryId);
                      const distance = Math.abs(index - selectedIndex);
                      const isSelected = focusedAccessoryId === acc.id;
                      const isChecked = selectedAccessories.includes(acc.id);
                      const AccIcon = acc.icon;
                      return (
                        <div
                          key={acc.id}
                          data-item-id={acc.id}
                          data-selected={isSelected ? 'true' : 'false'}
                          className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-[transform,opacity] duration-200 ease-out will-change-transform"
                          style={{
                            transform: `scale(${getCarouselScale(distance, isSelected)})`,
                            opacity: getCarouselOpacity(distance, isSelected),
                            zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              toggleAccessory(acc.id);
                              centerSelectedOption(acc.id);
                            }}
                            aria-label={`Toggle ${acc.name}`}
                            className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative bg-[#1c1e24] flex items-center justify-center overflow-hidden ${isSelected
                              ? 'border-[1px] border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
                              : 'border-[1px] border-[#fff]/40 hover:border-white/80'
                              }`}
                          >
                            <AccIcon
                              className={`w-6 h-6 sm:w-8 sm:h-8 transition-colors duration-200 ${isChecked ? 'text-white' : 'text-gray-300'
                                }`}
                            />
                            {isChecked && (
                              <span className="absolute top-1 left-1 w-3.5 h-3.5 bg-[#D1453E] text-white flex items-center justify-center text-[9px] shadow-sm">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            )}
                            <span className="absolute bottom-1 right-1 text-[8px] sm:text-[9px] font-bold px-1 rounded-xs bg-black/85 text-[#D1453E] leading-tight">
                              +${acc.price}
                            </span>
                          </button>
                          <div
                            className={`absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${isSelected ? 'opacity-100' : 'opacity-0 select-none'
                              }`}
                          >
                            <span className="text-white text-xs sm:text-[11px] tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                              {acc.name} (+${acc.price})
                            </span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Right Arrow Button */}
              <button
                type="button"
                onClick={handleNextOption}
                aria-label="Next option"
                className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#C6C6C7] hover:bg-white text-[#1B1D20] flex items-center justify-center shrink-0 shadow-md cursor-pointer transition-transform active:scale-90"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
              </button>

              {/* Desktop Enclosure Colors Tab Overlay when no enclosure selected */}
              {activeTab === 'enclosureColors' && !selectedEnclosure && (
                <div className="absolute inset-y-0 left-10 flex items-center justify-center right-10 z-40 backdrop-blur-xl bg-[#2D2C2C]/50">
                  <div className="flex flex-col text-left pr-2">
                    <div className="flex items-center gap-2">
                      <span className="text-white text-sm font-['Kdam_Thmor_Pro'] tracking-wider uppercase">
                        Enclosure Required
                      </span>
                    </div>
                    <span className="text-[#A1A5B0] text-xs mt-0.5 max-w-[340px] leading-snug">
                      Please select an enclosure first to customize its matching canvas & rail colors.
                    </span>
                  </div>

                  {/* Action Button */}
                  <button
                    type="button"
                    onClick={() => handleSelectTab('enclosure')}
                    className="ml-2 shrink-0 bg-[#D1453E] text-white text-xs font-['Kdam_Thmor_Pro'] uppercase tracking-wider px-4 py-2 rounded-[2px] transition-all active:scale-95 cursor-pointer shadow-[0_0_15px_rgba(209,69,62,0.5)] border-t border-white/25 flex items-center gap-1.5 group"
                  >
                    <span>Select Enclosure</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Right Action Column: Body color + Next Button */}
            <div className="shrink-0 flex flex-col items-start justify-center pl-4 sm:pl-6 border-l border-[#424348] min-w-[190px] sm:min-w-[220px]">
              <span className="text-white text-[15px] sm:text-2xl tracking-tight mb-1.5">
                {activeTab === 'cartColor' || activeTab === 'color'
                  ? 'Body color'
                  : activeTab === 'enclosure'
                    ? 'Enclosure'
                    : activeTab === 'enclosureColors'
                      ? 'Enclosure Color'
                      : activeTab === 'seats'
                        ? 'Seat Style'
                        : activeTab === 'wheels'
                          ? 'Wheel Package'
                          : 'Accessories'}
              </span>
              <button
                type="button"
                onClick={handleNextTab}
                className="inline-flex w-full items-center justify-center gap-2 bg-[#D1453E] hover:bg-[#b8312a] text-white px-7 sm:px-9 py-2.5 text-md font-semibold tracking-wide transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer group"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Environment Toggle (Studio / Golf Course) - Exact design as desktop, positioned centered above mobile bar */}
        <div className="flex md:hidden pointer-events-auto mb-1.5 z-30 select-none shadow-xl">
          <div
            className="relative flex items-center h-[34px] w-[110px] overflow-hidden bg-[#222428] shadow-lg"
            role="group"
            aria-label="Toggle Environment Mobile"
            style={{
              clipPath: 'polygon(12px 0%, 100% 0%, calc(100% - 12px) 100%, 0% 100%)',
            }}
          >
            {/* Sliding Solid Red Parallelogram Active Background Indicator */}
            <div
              className={`absolute top-0 bottom-0 left-0 w-1/2 bg-[#D1453E] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none ${selectedOption === 'environment' ? 'translate-x-full' : 'translate-x-0'
                }`}
              style={{
                clipPath: 'polygon(12px 0%, 100% 0%, calc(100% - 12px) 100%, 0% 100%)',
              }}
            />

            {/* Studio Option Button */}
            <button
              type="button"
              onClick={() => handleEnvToggle(false)}
              aria-pressed={selectedOption === 'studio'}
              className={`group relative z-10 w-1/2 h-full flex items-center justify-center gap-1.5 px-3 cursor-pointer select-none transition-colors duration-200 active:scale-[0.98] ${selectedOption === 'studio' ? 'text-white' : 'text-[#8b919d] hover:text-white'
                }`}
            >
              <img
                src={StudioWhite}
                alt="Studio"
                className={`w-4 h-4 object-contain shrink-0 transition-all duration-200 ${selectedOption === 'studio'
                  ? 'brightness-100 opacity-100 filter drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]'
                  : 'opacity-65 brightness-90'
                  }`}
              />
            </button>

            {/* Golf Course Option Button */}
            <button
              type="button"
              onClick={() => handleEnvToggle(true)}
              aria-pressed={selectedOption === 'environment'}
              className={`group relative z-10 w-1/2 h-full flex items-center justify-center gap-1.5 px-3  cursor-pointer select-none transition-colors duration-200 active:scale-[0.98] ${selectedOption === 'environment' ? 'text-white' : 'text-[#8b919d] hover:text-white'
                }`}
            >
              <img
                src={EnvWhite}
                alt="Golf Course"
                className={`w-4 h-4 object-contain shrink-0 transition-all duration-200 ${selectedOption === 'environment'
                  ? 'brightness-100 opacity-100 filter drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]'
                  : 'opacity-65 brightness-90'
                  }`}
              />
            </button>
          </div>
        </div>

        {/* Mobile Dedicated Customizer Bar (visible on mobile, hidden on md+) - Exact match to reference screenshot */}
        <div className="flex md:hidden flex-col w-full bg-[#1B1D20] border-t border-[#262832] shadow-[0_-8px_30px_rgba(0,0,0,0.6)] pointer-events-auto overflow-hidden">
          {/* 1. Mobile Tab Bar - overflow-x-auto */}
          <div className="flex items-center overflow-x-auto no-scrollbar w-full bg-[#16171b] border-b border-[#2e313b] px-1 py-0.5">
            {tabsList.map((tab) => {
              const isActive = activeTab === tab.id;
              const tabLabel =
                tab.id === 'cartColor'
                  ? 'Color'
                  : tab.id === 'enclosure'
                    ? 'Enclosure'
                    : tab.id === 'enclosureColors'
                      ? 'Enclo Color'
                      : tab.id === 'accessories'
                        ? 'Accs'
                        : tab.label;
              return (
                <button
                  key={tab.id}
                  type="button"
                  disabled={tab.disabled}
                  onClick={() => {
                    if (tab.disabled) return;
                    handleSelectTab(tab.id);
                  }}
                  className={`relative shrink-0 flex flex-col items-center justify-center py-1 px-2 min-w-[60px] sm:min-w-[68px] text-[10px] font-semibold transition-all whitespace-nowrap ${tab.disabled
                    ? 'opacity-35 cursor-not-allowed text-[#6c727f] bg-transparent'
                    : isActive
                      ? 'bg-[#D1453E] text-white shadow-md cursor-pointer'
                      : 'bg-transparent text-[#8b919d] hover:text-white cursor-pointer'
                    }`}
                  style={
                    isActive
                      ? {
                        clipPath: 'polygon(6px 0%, 100% 0%, calc(100% - 6px) 100%, 0% 100%)',
                      }
                      : undefined
                  }
                >
                  <img
                    src={tab.iconSrc}
                    alt={tabLabel}
                    className={`w-5 h-5 sm:w-6 sm:h-6 object-contain mb-0.5 transition-all ${tab.disabled
                      ? 'opacity-35 grayscale'
                      : isActive
                        ? 'brightness-100 opacity-100'
                        : 'opacity-65 brightness-90'
                      }`}
                  />
                  {/* <span className="tracking-wide leading-none">{tabLabel}</span> */}
                </button>
              );
            })}
          </div>

          {/* 2. Middle Options Slider with Left & Right Transparent Arrows */}
          <div className="w-full px-1.5 sm:px-3 py-1.5 flex flex-col">
            <div className="flex items-center justify-between w-full gap-1 sm:gap-2">
              {/* Left Arrow Button (Transparent background) */}
              <button
                type="button"
                onClick={handlePrevOption}
                aria-label="Previous option"
                className="w-7 h-9 sm:w-8 sm:h-10 shrink-0 bg-transparent flex items-center justify-center cursor-pointer active:scale-90 transition-all text-white/75 hover:text-white z-20"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
              </button>

              {/* A. CART COLOR TAB: Swatches Row */}
              {(activeTab === 'cartColor' || activeTab === 'color') && (
                <div className="flex flex-col flex-1 min-w-0">
                  <div
                    ref={mobileSliderRef}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                    className="flex items-center gap-2 sm:gap-2.5 flex-1 overflow-x-auto no-scrollbar py-1 px-1 justify-start sm:justify-center"
                  >
                    {colorOptions.map((color) => {
                      const isSelected = selectedColor.id === color.id;
                      return (
                        <button
                          key={color.id}
                          data-active={isSelected ? 'true' : 'false'}
                          type="button"
                          onClick={() => {
                            const idx = colorOptions.findIndex((c) => c.id === color.id);
                            if (idx >= 0) {
                              const newTrack = 2 * colorOptions.length + idx;
                              handleColorSwatchClick(newTrack, color);
                            }
                          }}
                          aria-label={`Select ${color.name}`}
                          className={`shrink-0 cursor-pointer transition-all duration-200 ${isSelected
                            ? 'w-12 h-12 sm:w-14 sm:h-14 border-2 border-[#D1453E] ring-2 ring-[#D1453E]/50 ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_12px_rgba(209,69,62,0.5)] z-10 scale-105'
                            : 'w-11 h-11 sm:w-12 sm:h-12 border border-[#444751] hover:border-white/70 opacity-80'
                            }`}
                          style={{ backgroundColor: color.hex }}
                        />
                      );
                    })}
                  </div>
                  <div className="w-full text-center mt-1">
                    <span className="text-white text-xs sm:text-sm  tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                      {selectedColor.name}
                    </span>
                  </div>
                </div>
              )}

              {/* B. ENCLOSURE TAB: Toggleable Card (Not selected/red by default) */}
              {activeTab === 'enclosure' && (
                <div
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                  className="flex items-center justify-center flex-1 overflow-hidden py-1 px-1 cursor-pointer"
                  onClick={() => {
                    const enc = enclosureOptions[0];
                    if (selectedEnclosure) {
                      sendEnclosureMessage(enc.id, enc.name);
                      setSelectedEnclosure(null);
                      activeTargetIdsRef.current.enclosure = '';
                    } else {
                      setSelectedEnclosure(enc);
                      activeTargetIdsRef.current.enclosure = enc.id;
                      sendEnclosureMessage(enc.id, enc.name);
                    }
                  }}
                >
                  {(() => {
                    const enc = enclosureOptions[0];
                    const isSelected = selectedEnclosure !== null;
                    return (
                      <div
                        key={enc.id}
                        className={`relative h-[82px] w-[245px] sm:w-[265px] max-w-full flex overflow-visible rounded-[2px] transition-all duration-300 ${isSelected
                          ? 'border border-[#B8312A] bg-gradient-to-r from-[#D1453E] via-[#D84B44] to-[#B8312A] '
                          : 'border border-[#444754] bg-gradient-to-r from-[#202227] via-[#272930] to-[#1E2024] '
                          }`}
                        style={{ transform: 'skewX(-20deg)' }}
                      >
                        {/* Left Image Section (~44% width) */}
                        <div
                          className={`w-[44%] relative -top-2 -left-2 h-[calc(85%+14px)] z-20 flex items-center justify-center border-r transition-all duration-300 overflow-hidden ${isSelected ? 'bg-[#E2E4E9] border-r-[#26282E]' : 'bg-[#D5D7DC] border-r-[#383A43]'
                            }`}
                        >
                          <div className="w-full h-full flex items-center justify-center p-1 overflow-hidden">
                            <img
                              src={ENCLOSURE_IMAGE_MAP[enc.imageKey || ''] || ENCLOSURE_IMAGE_MAP[enc.id] || cartEnclosureImg}
                              alt={enc.name}
                              className="w-full h-full object-contain mix-blend-multiply transition-transform duration-300"
                              style={{ transform: 'skewX(20deg) scale(0.92)' }}
                            />
                          </div>
                        </div>

                        <div
                          className="w-[56%] h-full flex flex-col justify-between py-2 px-2 transition-colors duration-300 bg-transparent"
                          style={{ transform: 'skewX(-1deg)' }}
                        >
                          <div className="flex flex-col justify-between gap-1 h-full w-full">
                            <div className="flex items-center justify-between" style={{ transform: 'skewX(11deg)' }}>
                              <span
                                className={`text-[9px] uppercase font-['Kdam_Thmor_Pro'] tracking-widest leading-none text-white`}
                              >
                                {enc.brandTag || brand.name.toUpperCase()}
                              </span>
                            </div>
                            <span
                              style={{ transform: 'skewX(11deg)' }}
                              className="text-[11px] sm:text-[12px] font-['Kdam_Thmor_Pro'] text-white leading-tight line-clamp-2"
                            >
                              {enc.name}
                            </span>
                            <div className="flex items-center justify-between mt-auto pt-1" style={{ transform: 'skewX(11deg)' }}>
                              <span
                                className="text-[13px] sm:text-[14px] font-['Kdam_Thmor_Pro'] text-white leading-none"
                              >
                                ${enc.price.toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* C. ENCLOSURE COLORS TAB: Swatches Row OR Overlay when no enclosure selected */}
              {activeTab === 'enclosureColors' && (
                <div className="relative flex flex-col flex-1 min-w-0">
                  {!selectedEnclosure ? (
                    <div className="relative flex items-center justify-between py-2 px-3 text-left bg-gradient-to-r from-[#1A1C22]/95 via-[#232630]/95 to-[#1A1C22]/95 border border-[#D1453E]/40 rounded mx-1 select-none shadow-[0_0_20px_rgba(209,69,62,0.2)]">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#D1453E] to-[#8E1F1A] border border-white/20 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(209,69,62,0.5)]">
                          <Lock className="w-3.5 h-3.5 text-white" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-white text-xs font-['Kdam_Thmor_Pro'] font-bold tracking-wider uppercase truncate">
                              Enclosure Required
                            </span>
                          </div>
                          <p className="text-[#A1A5B0] text-[10px] leading-tight truncate">
                            Select an enclosure first to customize its colors.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSelectTab('enclosure')}
                        className="ml-2 shrink-0 bg-gradient-to-r from-[#D1453E] to-[#B8312A] hover:from-[#E0534C] hover:to-[#D1453E] text-white text-[10px] font-['Kdam_Thmor_Pro'] font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-[2px] transition-all active:scale-95 cursor-pointer shadow-[0_0_10px_rgba(209,69,62,0.45)] border-t border-white/20 flex items-center gap-1"
                      >
                        <span>Select</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div
                        ref={mobileSliderRef}
                        onTouchStart={handleTouchStart}
                        onTouchEnd={handleTouchEnd}
                        className="flex items-center gap-2 sm:gap-2.5 flex-1 overflow-x-auto no-scrollbar py-1 px-1 justify-start sm:justify-center"
                      >
                        {enclosureColorOptions.map((color) => {
                          const isSelected = selectedEnclosureColor.id === color.id;
                          return (
                            <button
                              key={color.id}
                              data-active={isSelected ? 'true' : 'false'}
                              type="button"
                              onClick={() => {
                                const idx = enclosureColorOptions.findIndex((c) => c.id === color.id);
                                if (idx >= 0) {
                                  const newTrack = 2 * enclosureColorOptions.length + idx;
                                  handleEnclosureColorSwatchClick(newTrack, color);
                                }
                              }}
                              aria-label={`Select ${color.name}`}
                              className={`shrink-0 cursor-pointer transition-all duration-200 ${isSelected
                                ? 'w-12 h-12 sm:w-14 sm:h-14 border-2 border-[#D1453E] ring-2 ring-[#D1453E]/50 ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_12px_rgba(209,69,62,0.5)] z-10 scale-105'
                                : 'w-11 h-11 sm:w-12 sm:h-12 border border-[#444751] hover:border-white/70 opacity-80'
                                }`}
                              style={{
                                background: color.patternCss || color.hex,
                                backgroundColor: color.hex,
                              }}
                            />
                          );
                        })}
                      </div>
                      <div className="w-full text-center mt-1">
                        <span className="text-white text-xs sm:text-sm font-semibold tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                          {selectedEnclosureColor.name}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* D. SEATS TAB */}
              {activeTab === 'seats' && (
                <div className="flex flex-col flex-1 min-w-0">
                  <div
                    ref={mobileSliderRef}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                    className="flex items-center gap-2 sm:gap-2.5 flex-1 overflow-x-auto no-scrollbar py-1 px-1 justify-start sm:justify-center"
                  >
                    {seatOptions.map((seat) => {
                      const isSelected = selectedSeats.id === seat.id;
                      return (
                        <button
                          key={seat.id}
                          data-active={isSelected ? 'true' : 'false'}
                          type="button"
                          onClick={() => {
                            activeTargetIdsRef.current.seats = seat.id;
                            setSelectedSeats(seat);
                            sendInteriorMessage(seat.id, seat.name);
                          }}
                          className={`relative shrink-0 cursor-pointer flex items-center justify-center transition-all duration-200 ${isSelected
                            ? 'w-12 h-12 sm:w-14 sm:h-14 border-2 border-[#D1453E] ring-2 ring-[#D1453E]/50 ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_12px_rgba(209,69,62,0.5)] z-10 scale-105'
                            : 'w-11 h-11 sm:w-12 sm:h-12 border border-[#444751] hover:border-white/70 opacity-80'
                            }`}
                          style={{
                            background:
                              seat.id === 'crimson-black'
                                ? 'linear-gradient(135deg, #731f24 50%, #1c1c1e 50%)'
                                : seat.swatchHex,
                          }}
                        >
                          <img src={tab03Img} alt="" className="w-5 h-5 opacity-40 filter brightness-150 drop-shadow" />
                        </button>
                      );
                    })}
                  </div>
                  <div className="w-full text-center mt-1">
                    <span className="text-white text-xs sm:text-sm font-semibold tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                      {selectedSeats.displayName || selectedSeats.colorName} {selectedSeats.price > 0 ? `(+$${selectedSeats.price})` : ''}
                    </span>
                  </div>
                </div>
              )}

              {/* E. WHEELS TAB */}
              {activeTab === 'wheels' && (
                <div className="flex flex-col flex-1 min-w-0">
                  <div
                    ref={mobileSliderRef}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                    className="flex items-center gap-2 sm:gap-2.5 flex-1 overflow-x-auto no-scrollbar py-1 px-1 justify-start sm:justify-center"
                  >
                    {wheelOptions.map((wh) => {
                      const isSelected = selectedWheel.id === wh.id;
                      return (
                        <button
                          key={wh.id}
                          data-active={isSelected ? 'true' : 'false'}
                          type="button"
                          onClick={() => {
                            activeTargetIdsRef.current.wheels = wh.id;
                            setSelectedWheel(wh);
                            sendRimMessage(wh.id, wh.name);
                          }}
                          className={`relative shrink-0 cursor-pointer flex items-center justify-center transition-all duration-200 ${isSelected
                            ? 'w-12 h-12 sm:w-14 sm:h-14 border-2 border-[#D1453E] ring-2 ring-[#D1453E]/50 ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_12px_rgba(209,69,62,0.5)] z-10 scale-105'
                            : 'w-11 h-11 sm:w-12 sm:h-12 border border-[#444751] hover:border-white/70 opacity-80'
                            }`}
                          style={{ backgroundColor: wh.swatchHex }}
                        >
                          <img src={tab04Img} alt="" className="w-5 h-5 object-contain filter invert opacity-90" />
                        </button>
                      );
                    })}
                  </div>
                  <div className="w-full text-center mt-1">
                    <span className="text-white text-xs sm:text-sm font-semibold tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                      {selectedWheel.displayName || selectedWheel.name} {selectedWheel.price > 0 ? `(+$${selectedWheel.price})` : ''}
                    </span>
                  </div>
                </div>
              )}

              {/* F. ACCESSORIES TAB */}
              {activeTab === 'accessories' && (
                <div className="flex flex-col flex-1 min-w-0">
                  <div
                    ref={mobileSliderRef}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                    className="flex items-center gap-2 sm:gap-2.5 flex-1 overflow-x-auto no-scrollbar py-1 px-1 justify-start sm:justify-center"
                  >
                    {ACCESSORY_OPTIONS.map((acc) => {
                      const isChecked = selectedAccessories.includes(acc.id);
                      const AccIcon = acc.icon;
                      return (
                        <button
                          key={acc.id}
                          data-active={isChecked ? 'true' : 'false'}
                          type="button"
                          onClick={() => toggleAccessory(acc.id)}
                          className={`relative shrink-0 cursor-pointer flex items-center justify-center bg-[#1c1e24] transition-all duration-200 ${isChecked
                            ? 'w-12 h-12 sm:w-14 sm:h-14 border-2 border-[#D1453E] ring-2 ring-[#D1453E]/50 ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_12px_rgba(209,69,62,0.5)] z-10 scale-105'
                            : 'w-11 h-11 sm:w-12 sm:h-12 border border-[#444751] hover:border-white/70 opacity-80'
                            }`}
                        >
                          <AccIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                          {isChecked && (
                            <span className="absolute top-1 left-1 w-3.5 h-3.5 bg-[#D1453E] text-white flex items-center justify-center text-[9px] shadow-sm">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="w-full text-center mt-1">
                    {(() => {
                      const focusedAcc = ACCESSORY_OPTIONS.find((a) => a.id === focusedAccessoryId) || ACCESSORY_OPTIONS[0];
                      return (
                        <span className="text-white text-xs sm:text-sm font-semibold tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                          {focusedAcc.name} (+${focusedAcc.price})
                        </span>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* Right Arrow Button (Transparent background) */}
              <button
                type="button"
                onClick={handleNextOption}
                aria-label="Next option"
                className="w-7 h-9 sm:w-8 sm:h-10 shrink-0 bg-transparent flex items-center justify-center cursor-pointer active:scale-90 transition-all text-white/75 hover:text-white z-20"
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
              </button>
            </div>
          </div>

          {/* 3. Full-Width Next Button */}
          <div className="px-3 pb-3 pt-1">
            <button
              type="button"
              onClick={handleNextTab}
              className="w-full bg-[#D1453E] hover:bg-[#b8312a] text-white py-2.5 px-4 font-bold text-sm tracking-wide flex items-center justify-center gap-2 rounded-none transition-all active:scale-[0.99] cursor-pointer shadow-md group"
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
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
        onProceedToCheckout={() => {
          setIsCartDrawerOpen(false);
          showToast(`Proceeding to checkout for ${brand.name} ($${totalPrice.toLocaleString()})!`);
        }}
        onClearCart={() => {
          setSelectedAccessories([]);
          showToast('Cart cleared!');
        }}
      />

      {/* 16-17s Experience Loading Screen Overlay when redirected from / */}
      {showExperienceLoading && (
        <ExperienceLoadingScreen
          duration={16.5}
          allowSkip={true}
          onComplete={() => setShowExperienceLoading(false)}
        />
      )}
    </div>
  );
};

export default CustomizerPage;
