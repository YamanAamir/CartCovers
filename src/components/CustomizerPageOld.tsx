import React, { useState, useRef, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import type { BrandOption } from './BrandSelector';
import { getBrandByParam } from './BrandSelector';
import IframeSettingsModal from './IframeSettingsModal';

import iframeDummyImg from '../assets/iframeDummyImg.png';
import cartEnclosureImg from '../assets/cart-enclosure.jpg';
import golfCourseBg from '../assets/golf-course-bg.jpg';

// Tab icon assets matching reference design
import tab01Img from '../assets/tab01.png';
import tab02Img from '../assets/tab02.png';
import tab03Img from '../assets/tab03.png';
import tab04Img from '../assets/tab04.png';
import tab05Img from '../assets/tab05.png';
import CartIcon from '../assets/cartIcon.png';
import EnvBlack from '../assets/EnvBlack.png';
import EnvWhite from '../assets/EnvWhite.png';
import StudioBlack from '../assets/StudioBlack.png';
import StudioWhite from '../assets/StudioWhite.png';

import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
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
  sendMapMessage,
  sendTabCineMessage,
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

export type TabType = 'enclosure' | 'color' | 'seats' | 'wheels' | 'accessories';

interface ColorOption {
  id: string;
  name: string;
  hex: string;
  cartTintFilter?: string;
}

const COLOR_OPTIONS: ColorOption[] = [
  { id: 'navy', name: 'Navy Blue', hex: '#1d2833', cartTintFilter: 'hue-rotate(205deg) saturate(1.15) brightness(0.95)' },
  { id: 'bronze', name: 'Bronze', hex: '#3f3c36', cartTintFilter: 'sepia(0.5) hue-rotate(20deg) brightness(0.95)' },
  { id: 'green', name: 'Forest Green', hex: '#1e2d27', cartTintFilter: 'hue-rotate(115deg) saturate(1.1) brightness(0.9)' },
  { id: 'burgundy', name: 'Burgundy', hex: '#581f21', cartTintFilter: 'hue-rotate(335deg) saturate(1.3) brightness(0.92)' },
  { id: 'black', name: 'Black', hex: '#0a0a0c', cartTintFilter: 'none' },
  { id: 'silver', name: 'Silver', hex: '#8a8f96', cartTintFilter: 'brightness(1.2) contrast(0.95)' },
  { id: 'slate', name: 'Slate Blue', hex: '#232d3a', cartTintFilter: 'hue-rotate(190deg) saturate(0.95)' },
  { id: 'gunmetal', name: 'Gunmetal', hex: '#373a40', cartTintFilter: 'brightness(1.05) contrast(1.1)' },
  { id: 'phantom', name: 'Phantom', hex: '#17191d', cartTintFilter: 'brightness(0.92) contrast(1.1)' },
];

interface EnclosureOption {
  id: string;
  name: string;
  price: number;
  description: string;
}

const ENCLOSURE_OPTIONS: EnclosureOption[] = [
  { id: 'standard', name: '4-Passenger Touring Enclosure', price: 899, description: 'Durable weather-resistant vinyl with roll-up sides' },
  { id: 'all-weather', name: 'All-Weather Track Zippered Enclosure', price: 1299, description: 'Heavy-duty 600D marine polyester with optical clear windows' },
  { id: 'sunbrella', name: 'Sunbrella Marine Canvas Enclosure', price: 1599, description: 'Fade-resistant UV protected fabric with custom tight fit' },
  { id: 'panoramic', name: 'Panoramic Clear Vision Roll-Up', price: 1099, description: 'Crystal-clear 360-degree all around enclosure system' },
];

interface SeatOption {
  id: string;
  name: string;
  colorName: string;
  swatchHex: string;
  price: number;
}

const SEAT_OPTIONS: SeatOption[] = [
  { id: 'camel-tan', name: 'Quilted Camel Tan', colorName: 'Camel Tan', swatchHex: '#c29363', price: 0 },
  { id: 'onyx-black', name: 'Jet Black Perforated', colorName: 'Jet Black', swatchHex: '#1c1c1e', price: 150 },
  { id: 'diamond-charcoal', name: 'Diamond Stitch Charcoal', colorName: 'Charcoal', swatchHex: '#3a3d42', price: 220 },
  { id: 'crimson-black', name: 'Two-Tone Crimson & Black', colorName: 'Crimson / Black', swatchHex: '#731f24', price: 280 },
];

interface WheelOption {
  id: string;
  name: string;
  size: string;
  price: number;
  swatchHex: string;
}

const WHEEL_OPTIONS: WheelOption[] = [
  { id: 'machined-black', name: 'Gloss Black Machined Alloy', size: '14"', price: 0, swatchHex: '#1a1a1a' },
  { id: 'all-terrain', name: 'Gunmetal All-Terrain Off-Road', size: '12"', price: 180, swatchHex: '#4a4d52' },
  { id: 'bronze-beadlock', name: 'Matte Bronze Trail Beadlock', size: '14"', price: 290, swatchHex: '#826543' },
  { id: 'chrome-custom', name: 'Polished Mirror Chrome', size: '12"', price: 220, swatchHex: '#d8dce2' },
];

interface AccessoryOption {
  id: string;
  name: string;
  price: number;
  icon: React.ComponentType<{ className?: string }>;
}

const ACCESSORY_OPTIONS: AccessoryOption[] = [
  { id: 'soundbar', name: 'Bluetooth Marine Soundbar', price: 350, icon: Volume2 },
  { id: 'underglow', name: 'RGB Multi-Color Underglow LED', price: 180, icon: Sparkles },
  { id: 'windshield', name: 'Tinted Foldable Split Windshield', price: 150, icon: Shield },
  { id: 'mirrors', name: 'Side Mirrors with LED Indicators', price: 120, icon: Layers },
];

// Cine mapping for cinematic camera shots per tab
const CATEGORY_CINE_MAP: Record<TabType, string> = {
  enclosure: 'Cine_1',
  color: 'Cine_1',
  seats: 'Cine_3',
  wheels: 'Cine_2',
  accessories: 'Cine_5',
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

  // Resolve cart brand/model from props or URL route/search parameters
  const paramValue =
    model ||
    name ||
    searchParams.get('model') ||
    searchParams.get('name') ||
    searchParams.get('brand');

  const brand = propBrand || getBrandByParam(paramValue);

  const onBack = propOnBack || (() => navigate('/'));
  const onSaveBuild = propOnSaveBuild || (() => {
    showToast(`Build configuration saved for ${brand.name}!`);
  });

  // Dynamic Page Title
  useEffect(() => {
    document.title = `${brand.name} Customizer | Golf Carts Modified`;
  }, [brand.name]);

  const [activeTab, setActiveTab] = useState<TabType>('enclosure');
  const [selectedColor, setSelectedColor] = useState<ColorOption>(COLOR_OPTIONS[4]); // default Black
  const [selectedEnclosure, setSelectedEnclosure] = useState<EnclosureOption>(ENCLOSURE_OPTIONS[0]); // Standard
  const [selectedSeats, setSelectedSeats] = useState<SeatOption>(SEAT_OPTIONS[0]); // Camel tan
  const [selectedWheel, setSelectedWheel] = useState<WheelOption>(WHEEL_OPTIONS[0]); // 14" black machined
  const [selectedAccessories, setSelectedAccessories] = useState<string[]>(['soundbar', 'windshield']);
  const [focusedAccessoryId, setFocusedAccessoryId] = useState<string>('soundbar');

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
  const [isAddedToCartModalOpen, setIsAddedToCartModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Carousel ref
  const colorSliderRef = useRef<HTMLDivElement>(null);

  // Tabs sliding indicator ref & state
  const tabsRef = useRef<HTMLDivElement>(null);
  const [tabIndicatorStyle, setTabIndicatorStyle] = useState({ left: 0, width: 0, opacity: 0 });

  const tabsList: { id: TabType; label: string; iconSrc: string }[] = [
    { id: 'enclosure', label: 'Enclosure', iconSrc: tab01Img },
    { id: 'color', label: 'Color', iconSrc: tab02Img },
    { id: 'seats', label: 'Seats', iconSrc: tab03Img },
    { id: 'wheels', label: 'Wheels', iconSrc: tab04Img },
    { id: 'accessories', label: 'Accessories', iconSrc: tab05Img },
  ];

  // -------------------------------------------------------------------------
  // Page Load Startup Sequence (ONLY 3 messages sent once on page load):
  // 1. [StreamPixel] → {map: 'Startup'}
  // 2. [StreamPixel] → {device: 'Desktop' | 'Mobile'}
  // 3. [StreamPixel] → {map: brand.name}
  // -------------------------------------------------------------------------
  const lastStartupBrandRef = useRef<string | null>(null);

  useEffect(() => {
    if (lastStartupBrandRef.current === brand.name) return;
    lastStartupBrandRef.current = brand.name;

    sendStartupSequence(brand.name);
  }, [brand.name]);

  // Update sliding red parallelogram indicator position whenever activeTab changes
  useEffect(() => {
    const updateIndicator = () => {
      if (!tabsRef.current) return;
      const activeBtn = tabsRef.current.querySelector<HTMLElement>(`[data-tab-id="${activeTab}"]`);
      if (activeBtn) {
        const extraPad = 8;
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

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handleSelectTab = (tabId: TabType) => {
    setActiveTab(tabId);
    const cineId = CATEGORY_CINE_MAP[tabId];
    if (cineId) {
      sendTabCineMessage(cineId);
    }
  };

  const handleEnvToggle = (isEnvironment: boolean) => {
    if (isEnvironment) {
      setSelectedOption('environment');
      try { sessionStorage.setItem('bean_env', 'environment'); } catch { }
      sendMapMessage('Map1');
      window.unrealClient?.emitUIInteraction?.({ map: 'Desert' });
      showToast('Switched to Golf Course view');
    } else {
      setSelectedOption('studio');
      try { sessionStorage.setItem('bean_env', 'studio'); } catch { }
      sendMapMessage('Map2');
      window.unrealClient?.emitUIInteraction?.({ map: 'Studio' });
      showToast('Switched to Studio view');
    }
  };

  const handleNextTab = () => {
    const currentIndex = tabsList.findIndex((t) => t.id === activeTab);
    if (currentIndex < tabsList.length - 1) {
      handleSelectTab(tabsList[currentIndex + 1].id);
    } else {
      setIsAddedToCartModalOpen(true);
    }
  };

  const toggleAccessory = (id: string) => {
    setFocusedAccessoryId(id);
    setSelectedAccessories((prev) => {
      return prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const centerSelectedOption = (targetId?: string) => {
    requestAnimationFrame(() => {
      if (!colorSliderRef.current) return;
      const selector = targetId ? `[data-item-id="${targetId}"]` : '[data-selected="true"]';
      const activeEl = colorSliderRef.current.querySelector<HTMLElement>(selector);
      if (activeEl) {
        const container = colorSliderRef.current;
        const containerRect = container.getBoundingClientRect();
        const elRect = activeEl.getBoundingClientRect();
        const offset = elRect.left + elRect.width / 2 - (containerRect.left + containerRect.width / 2);
        container.scrollBy({
          left: offset,
          behavior: 'smooth',
        });
      }
    });
  };

  const handlePrevOption = () => {
    if (activeTab === 'enclosure') {
      const idx = ENCLOSURE_OPTIONS.findIndex((e) => e.id === selectedEnclosure.id);
      const prev = ENCLOSURE_OPTIONS[(idx - 1 + ENCLOSURE_OPTIONS.length) % ENCLOSURE_OPTIONS.length];
      setSelectedEnclosure(prev);
      sendEnclosureMessage(prev.id, prev.name);
      centerSelectedOption(prev.id);
    } else if (activeTab === 'color') {
      const idx = COLOR_OPTIONS.findIndex((c) => c.id === selectedColor.id);
      const prev = COLOR_OPTIONS[(idx - 1 + COLOR_OPTIONS.length) % COLOR_OPTIONS.length];
      setSelectedColor(prev);
      sendColorMessage(prev.id, 'metallic', prev.name);
      centerSelectedOption(prev.id);
    } else if (activeTab === 'seats') {
      const idx = SEAT_OPTIONS.findIndex((s) => s.id === selectedSeats.id);
      const prev = SEAT_OPTIONS[(idx - 1 + SEAT_OPTIONS.length) % SEAT_OPTIONS.length];
      setSelectedSeats(prev);
      sendInteriorMessage(prev.id, prev.name);
      centerSelectedOption(prev.id);
    } else if (activeTab === 'wheels') {
      const idx = WHEEL_OPTIONS.findIndex((w) => w.id === selectedWheel.id);
      const prev = WHEEL_OPTIONS[(idx - 1 + WHEEL_OPTIONS.length) % WHEEL_OPTIONS.length];
      setSelectedWheel(prev);
      sendRimMessage(prev.id, prev.name);
      centerSelectedOption(prev.id);
    } else if (activeTab === 'accessories') {
      const idx = ACCESSORY_OPTIONS.findIndex((a) => a.id === focusedAccessoryId);
      const prev = ACCESSORY_OPTIONS[(idx - 1 + ACCESSORY_OPTIONS.length) % ACCESSORY_OPTIONS.length];
      setFocusedAccessoryId(prev.id);
      centerSelectedOption(prev.id);
    }
  };

  const handleNextOption = () => {
    if (activeTab === 'enclosure') {
      const idx = ENCLOSURE_OPTIONS.findIndex((e) => e.id === selectedEnclosure.id);
      const next = ENCLOSURE_OPTIONS[(idx + 1) % ENCLOSURE_OPTIONS.length];
      setSelectedEnclosure(next);
      sendEnclosureMessage(next.id, next.name);
      centerSelectedOption(next.id);
    } else if (activeTab === 'color') {
      const idx = COLOR_OPTIONS.findIndex((c) => c.id === selectedColor.id);
      const next = COLOR_OPTIONS[(idx + 1) % COLOR_OPTIONS.length];
      setSelectedColor(next);
      sendColorMessage(next.id, 'metallic', next.name);
      centerSelectedOption(next.id);
    } else if (activeTab === 'seats') {
      const idx = SEAT_OPTIONS.findIndex((s) => s.id === selectedSeats.id);
      const next = SEAT_OPTIONS[(idx + 1) % SEAT_OPTIONS.length];
      setSelectedSeats(next);
      sendInteriorMessage(next.id, next.name);
      centerSelectedOption(next.id);
    } else if (activeTab === 'wheels') {
      const idx = WHEEL_OPTIONS.findIndex((w) => w.id === selectedWheel.id);
      const next = WHEEL_OPTIONS[(idx + 1) % WHEEL_OPTIONS.length];
      setSelectedWheel(next);
      sendRimMessage(next.id, next.name);
      centerSelectedOption(next.id);
    } else if (activeTab === 'accessories') {
      const idx = ACCESSORY_OPTIONS.findIndex((a) => a.id === focusedAccessoryId);
      const next = ACCESSORY_OPTIONS[(idx + 1) % ACCESSORY_OPTIONS.length];
      setFocusedAccessoryId(next.id);
      centerSelectedOption(next.id);
    }
  };

  const basePrice = 11499;
  const totalPrice =
    basePrice +
    selectedEnclosure.price +
    selectedSeats.price +
    selectedWheel.price +
    selectedAccessories.reduce((acc, curr) => {
      const found = ACCESSORY_OPTIONS.find((a) => a.id === curr);
      return acc + (found?.price || 0);
    }, 0);

  return (
    <div className="relative flex-1 h-[calc(100vh-56px)] max-h-[calc(100vh-56px)] w-full overflow-hidden select-none bg-[#111215]">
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
                  filter: selectedColor.cartTintFilter || 'none',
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
                <div className="relative z-10 w-full max-w-[820px] px-4 flex flex-col items-center justify-center">
                  <div className="relative w-full flex items-center justify-center">
                    <div className="absolute bottom-6 w-[70%] h-8 rounded-[50%] blur-xl bg-black/60 pointer-events-none" />
                    <img
                      src={cartEnclosureImg}
                      alt={`${brand.name} Enclosure`}
                      className="relative w-full max-h-[min(50vh,450px)] object-contain drop-shadow-2xl transition-all duration-300"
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
      <div className="absolute top-3 w-full h-[52px] flex items-center justify-between px-4 sm:px-6 z-30 pointer-events-auto">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="group inline-flex items-center gap-2 text-sm  text-[#111418] hover:text-[#D1453E] transition-colors cursor-pointer"
            id="btn-back-to-carts"
          >
            <ArrowLeft className="w-4 h-4 text-[#D1453E] transition-transform duration-200 group-hover:-translate-x-1" strokeWidth={2.5} />
            <span className="tracking-tight text-[15px]">Back to Carts</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsAddedToCartModalOpen(true)}
          className="inline-flex items-center gap-2 bg-[#D1453E] hover:bg-[#b73028] text-white px-5 py-2 text-sm tracking-wide transition-all duration-200 hover:shadow-md active:scale-98 cursor-pointer"
          id="btn-add-to-cart"
        >
          <img className='h-[20px]' src={CartIcon} alt="" />
          <span>Add to Cart</span>
        </button>
      </div>

      {/* Floating Bottom Section (Environment Toggle directly on top of Customization Card) */}
      <div className="absolute bottom-4 sm:bottom-6 left-0 right-0 w-full px-4 sm:px-6 z-30 pointer-events-none flex flex-col items-start gap-2.5">
        {/* Environment Toggle (Studio / Golf Course) - Animated Segmented Slider */}
        <div
          id="tour-env-toggle"
          className="pointer-events-auto select-none"
        >
          <div
            className="relative flex items-center bg-[#ECEEF0] shadow-[0_8px_30px_rgba(0,0,0,0.25)] h-[29px] sm:h-[38px] min-w-[280px] sm:min-w-[310px] overflow-hidden"
            role="group"
            aria-label="Toggle Environment"
          >
            {/* Sliding Solid Red Active Background Indicator */}
            <div
              className={`absolute top-0 bottom-0 left-0 w-1/2 bg-[#C34639] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none ${
                selectedOption === 'environment' ? 'translate-x-full' : 'translate-x-0'
              }`}
            />

            {/* Studio Option Button */}
            <button
              type="button"
              onClick={() => handleEnvToggle(false)}
              aria-pressed={selectedOption === 'studio'}
              className={`group relative z-10 w-1/2 h-full flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 cursor-pointer select-none transition-colors duration-200 active:scale-[0.98] ${
                selectedOption === 'studio' ? 'text-white' : 'text-[#111418] hover:text-black'
              }`}
            >
              <img
                src={selectedOption === 'studio' ? StudioWhite : StudioBlack}
                alt="Studio"
                className="w-4 h-4 sm:w-[18px] sm:h-[18px] object-contain shrink-0 transition-opacity duration-200"
              />
              <span className="text-xs sm:text-sm md:text-[12px] tracking-wide whitespace-nowrap">
                Studio
              </span>
            </button>

            {/* Golf Course / Environment Option Button */}
            <button
              type="button"
              onClick={() => handleEnvToggle(true)}
              aria-pressed={selectedOption === 'environment'}
              className={`group relative z-10 w-1/2 h-full flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 cursor-pointer select-none transition-colors duration-200 active:scale-[0.98] ${
                selectedOption === 'environment' ? 'text-white' : 'text-[#111418] hover:text-black'
              }`}
            >
              <img
                src={selectedOption === 'environment' ? EnvWhite : EnvBlack}
                alt="Golf Course"
                className="w-4 h-4 sm:w-[18px] sm:h-[18px] object-contain shrink-0 transition-opacity duration-200"
              />
              <span className="text-xs sm:text-sm md:text-[12px] tracking-wide whitespace-nowrap">
                Golf Course
              </span>
            </button>
          </div>
        </div>

        {/* Floating Customizer Bar */}
        <div className="w-full px-4 sm:px-6  pointer-events-auto bg-[#1B1D20]/95 backdrop-blur-md border border-[#262832] shadow-[0_16px_50px_rgba(0,0,0,0.65)] flex flex-col overflow-hidden">
          {/* Top Tabs Bar */}
          <div className="shrink-0 border-b border-[#424348] px-2 flex items-center relative overflow-hidden h-[38px]">
            <div ref={tabsRef} className="relative flex items-center gap-1 sm:gap-2">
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
                    onClick={() => handleSelectTab(tab.id)}
                    className={`relative z-10 inline-flex items-center gap-2 px-6 sm:px-8 py-3 text-xs sm:text-[13px] tracking-wider uppercase transition-colors duration-200 cursor-pointer ${isActive
                      ? 'text-white'
                      : 'text-[#8b919d] hover:text-white'
                      }`}
                  >
                    <img
                      src={tab.iconSrc}
                      alt={tab.label}
                      className={`h-4 sm:h-[18px] w-auto max-w-[22px] object-contain transition-all duration-200 ${isActive
                        ? 'brightness-100 opacity-100 filter drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]'
                        : 'opacity-65 hover:opacity-100 brightness-90'
                        }`}
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Options & Slider Drawer */}
          <div className="flex-1 min-h-[124px] sm:min-h-[132px] flex items-center justify-between py-2 gap-4">
            {/* Active Tab Content Area with Carousel Navigation */}
            <div className="flex-1 min-h-0 pb-7 flex items-center gap-2 sm:gap-3 overflow-hidden w-full">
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
                className="flex-1 w-full flex items-center overflow-x-auto no-scrollbar scroll-smooth px-2 sm:px-6 pt-3 pb-8"
              >
                <div className="flex items-center justify-evenly w-full min-w-max gap-3 sm:gap-6 md:gap-7 mx-auto px-4">
                  {/* 1. ENCLOSURE TAB */}
                  {activeTab === 'enclosure' &&
                    ENCLOSURE_OPTIONS.map((enc, index) => {
                      const selectedIndex = ENCLOSURE_OPTIONS.findIndex((e) => e.id === selectedEnclosure.id);
                      const distance = Math.abs(index - selectedIndex);
                      const isSelected = selectedEnclosure.id === enc.id;
                      return (
                        <div
                          key={enc.id}
                          data-item-id={enc.id}
                          data-selected={isSelected ? 'true' : 'false'}
                          className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                          style={{
                            transform: isSelected ? 'scale(1.05)' : `scale(${Math.max(0.52, 1 - distance * 0.12).toFixed(3)})`,
                            opacity: isSelected ? 1 : Math.max(0.35, 1 - distance * 0.16),
                            zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedEnclosure(enc);
                              sendEnclosureMessage(enc.id, enc.name);
                              centerSelectedOption(enc.id);
                            }}
                            aria-label={`Select ${enc.name}`}
                            className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-all duration-300 relative bg-[#1c1e24] flex items-center justify-center overflow-hidden ${isSelected
                              ? 'border-[1px] border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
                              : 'border-[1px] border-[#fff]/40 hover:border-white/80'
                              }`}
                          >
                            <img
                              src={tab01Img}
                              alt={enc.name}
                              className={`w-7 h-7 sm:w-10 sm:h-10 object-contain transition-all duration-200 ${isSelected
                                ? 'brightness-110 drop-shadow-[0_2px_8px_rgba(209,69,62,0.5)]'
                                : 'brightness-90 opacity-80'
                                }`}
                            />
                            <span className="absolute bottom-1 right-1 text-[8px] sm:text-[9px] font-bold px-1 rounded-xs bg-black/85 text-[#D1453E] leading-tight">
                              +${enc.price}
                            </span>
                          </button>
                          <div
                            className={`absolute -bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${
                              isSelected ? 'opacity-100' : 'opacity-0 select-none'
                            }`}
                          >
                            <span className="text-white text-xs sm:text-[13px] font-semibold tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                              {enc.name} (+${enc.price})
                            </span>
                          </div>
                        </div>
                      );
                    })}

                  {/* 2. COLOR TAB */}
                  {activeTab === 'color' &&
                    COLOR_OPTIONS.map((color, index) => {
                      const selectedIndex = COLOR_OPTIONS.findIndex((c) => c.id === selectedColor.id);
                      const distance = Math.abs(index - selectedIndex);
                      const isSelected = selectedColor.id === color.id;
                      return (
                        <div
                          key={color.id}
                          data-item-id={color.id}
                          data-selected={isSelected ? 'true' : 'false'}
                          className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                          style={{
                            transform: isSelected ? 'scale(1.05)' : `scale(${Math.max(0.52, 1 - distance * 0.12).toFixed(3)})`,
                            opacity: isSelected ? 1 : Math.max(0.35, 1 - distance * 0.16),
                            zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedColor(color);
                              sendColorMessage(color.id, 'metallic', color.name);
                              centerSelectedOption(color.id);
                            }}
                            aria-label={`Select ${color.name}`}
                            className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-all duration-300 relative ${isSelected
                              ? 'border-[1px] border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
                              : 'border-[1px] border-[#fff]/50 hover:border-white/80'
                              }`}
                            style={{ backgroundColor: color.hex }}
                          />
                          <div
                            className={`absolute -bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${
                              isSelected ? 'opacity-100' : 'opacity-0 select-none'
                            }`}
                          >
                            <span className="text-white text-xs sm:text-[13px] font-semibold tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                              {color.name}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                  {/* 3. SEATS TAB */}
                  {activeTab === 'seats' &&
                    SEAT_OPTIONS.map((seat, index) => {
                      const selectedIndex = SEAT_OPTIONS.findIndex((s) => s.id === selectedSeats.id);
                      const distance = Math.abs(index - selectedIndex);
                      const isSelected = selectedSeats.id === seat.id;
                      return (
                        <div
                          key={seat.id}
                          data-item-id={seat.id}
                          data-selected={isSelected ? 'true' : 'false'}
                          className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                          style={{
                            transform: isSelected ? 'scale(1.05)' : `scale(${Math.max(0.52, 1 - distance * 0.12).toFixed(3)})`,
                            opacity: isSelected ? 1 : Math.max(0.35, 1 - distance * 0.16),
                            zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedSeats(seat);
                              sendInteriorMessage(seat.id, seat.name);
                              centerSelectedOption(seat.id);
                            }}
                            aria-label={`Select ${seat.name}`}
                            className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-all duration-300 relative flex items-center justify-center overflow-hidden ${isSelected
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
                            className={`absolute -bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${
                              isSelected ? 'opacity-100' : 'opacity-0 select-none'
                            }`}
                          >
                            <span className="text-white text-xs sm:text-[13px] font-semibold tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                              {seat.name} {seat.price > 0 ? `(+$${seat.price})` : '(Included)'}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                  {/* 4. WHEELS TAB */}
                  {activeTab === 'wheels' &&
                    WHEEL_OPTIONS.map((wh, index) => {
                      const selectedIndex = WHEEL_OPTIONS.findIndex((w) => w.id === selectedWheel.id);
                      const distance = Math.abs(index - selectedIndex);
                      const isSelected = selectedWheel.id === wh.id;
                      return (
                        <div
                          key={wh.id}
                          data-item-id={wh.id}
                          data-selected={isSelected ? 'true' : 'false'}
                          className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                          style={{
                            transform: isSelected ? 'scale(1.05)' : `scale(${Math.max(0.52, 1 - distance * 0.12).toFixed(3)})`,
                            opacity: isSelected ? 1 : Math.max(0.35, 1 - distance * 0.16),
                            zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedWheel(wh);
                              sendRimMessage(wh.id, wh.name);
                              centerSelectedOption(wh.id);
                            }}
                            aria-label={`Select ${wh.name}`}
                            className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-all duration-300 relative bg-[#181a1f] flex items-center justify-center overflow-hidden ${isSelected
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
                            className={`absolute -bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${
                              isSelected ? 'opacity-100' : 'opacity-0 select-none'
                            }`}
                          >
                            <span className="text-white text-xs sm:text-[13px] font-semibold tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                              {wh.name} {wh.price > 0 ? `(+$${wh.price})` : '(Standard)'}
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
                          className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                          style={{
                            transform: isSelected ? 'scale(1.05)' : `scale(${Math.max(0.52, 1 - distance * 0.12).toFixed(3)})`,
                            opacity: isSelected ? 1 : Math.max(0.35, 1 - distance * 0.16),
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
                            className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-all duration-300 relative bg-[#1c1e24] flex items-center justify-center overflow-hidden ${isSelected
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
                            className={`absolute -bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${
                              isSelected ? 'opacity-100' : 'opacity-0 select-none'
                            }`}
                          >
                            <span className="text-white text-xs sm:text-[13px] font-semibold tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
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
            </div>


            {/* Right Action Column: Body color + Next Button */}
            <div className="shrink-0 flex flex-col items-start justify-center pl-4 sm:pl-6 border-l border-[#242730] min-w-[130px] sm:min-w-[150px]">
              <span className="text-white text-[15px] sm:text-base font-bold tracking-tight mb-1.5">
                {activeTab === 'color'
                  ? 'Body color'
                  : activeTab === 'enclosure'
                    ? 'Enclosure'
                    : activeTab === 'seats'
                      ? 'Seat Style'
                      : activeTab === 'wheels'
                        ? 'Wheel Package'
                        : 'Accessories'}
              </span>
              <button
                type="button"
                onClick={handleNextTab}
                className="inline-flex items-center justify-center gap-2 bg-[#D1453E] hover:bg-[#b8312a] text-white px-7 sm:px-9 py-2.5 text-sm  tracking-wide shadow-[0_2px_10px_rgba(209,69,62,0.35)] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer group"
              >
                <span>{activeTab === 'accessories' ? 'Review Build' : 'Next'}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2.5} />
              </button>
            </div>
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

      {/* Add To Cart / Build Summary Modal */}
      {isAddedToCartModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg bg-[#181a1e] border border-[#2e323b] shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => setIsAddedToCartModalOpen(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-[#D1453E]/20 flex items-center justify-center text-[#D1453E]">
                <Check className="w-5 h-5" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Your Custom Cart Build</h3>
                <p className="text-xs text-gray-400">{brand.name} Special Edition Enclosure Package</p>
              </div>
            </div>

            <div className="space-y-3 border-y border-[#2b2f38] py-4 my-4 text-sm">
              <div className="flex justify-between text-gray-300">
                <span>Base Cart Model</span>
                <span className=" text-white">${basePrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>{selectedEnclosure.name}</span>
                <span className=" text-white">+${selectedEnclosure.price}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Body Color: {selectedColor.name}</span>
                <span className=" text-emerald-400">Included</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Seats: {selectedSeats.name}</span>
                <span className=" text-white">
                  {selectedSeats.price > 0 ? `+$${selectedSeats.price}` : 'Included'}
                </span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Wheels: {selectedWheel.name}</span>
                <span className=" text-white">
                  {selectedWheel.price > 0 ? `+$${selectedWheel.price}` : 'Included'}
                </span>
              </div>
              {selectedAccessories.length > 0 && (
                <div className="flex justify-between text-gray-300">
                  <span>Accessories ({selectedAccessories.length} items)</span>
                  <span className=" text-white">
                    +$
                    {selectedAccessories
                      .reduce((sum, curr) => {
                        const acc = ACCESSORY_OPTIONS.find((a) => a.id === curr);
                        return sum + (acc?.price || 0);
                      }, 0)}
                  </span>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center mb-6 pt-2">
              <span className="text-sm font-medium text-gray-400">Total Build Price</span>
              <span className="text-2xl font-black text-[#D1453E]">${totalPrice.toLocaleString()}</span>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  onSaveBuild();
                  setIsAddedToCartModalOpen(false);
                }}
                className="flex-1 bg-[#252830] hover:bg-[#2d313c] text-white py-3 text-sm  tracking-wide border border-white/10 transition-colors cursor-pointer"
              >
                Save Build
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast('Cart saved and added to cart! Proceeding to checkout...');
                  setIsAddedToCartModalOpen(false);
                }}
                className="flex-1 bg-[#D1453E] hover:bg-[#b73028] text-white py-3 text-sm  tracking-wide shadow-lg transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Status Toast */}
      {toastMessage && (
        <div
          className="fixed bottom-28 right-6 bg-[#181a1e] text-white py-2.5 px-4 rounded-sm text-xs sm:text-sm font-medium flex items-center gap-2.5 shadow-2xl z-50 border-l-4 border-[#D1453E]"
          role="status"
          aria-live="polite"
        >
          <Check className="w-4 h-4 text-[#D1453E] shrink-0" strokeWidth={2.5} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default CustomizerPage;
