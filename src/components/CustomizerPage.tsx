import React, { useState, useRef, useEffect } from 'react';
import type { BrandOption } from './BrandSelector';

import iframeDummyImg from '../assets/iframeDummyImg.png';
import cartEnclosureImg from '../assets/cart-enclosure.jpg';
import golfCourseBg from '../assets/golf-course-bg.jpg';

import {
  ArrowLeft,
  ArrowRight,
  ShoppingCart,
  Box,
  Mountain,
  Palette,
  Armchair,
  Disc3,
  Wrench,
  Shield,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Volume2,
  Sparkles,
  Layers,
} from 'lucide-react';

declare global {
  interface Window {
    unrealClient?: {
      emitUIInteraction?: (data: Record<string, unknown>) => void;
    };
  }
}

interface CustomizerPageProps {
  brand: BrandOption;
  onBack: () => void;
  onSaveBuild: () => void;
  onContactUs: () => void;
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

export const CustomizerPage: React.FC<CustomizerPageProps> = ({
  brand,
  onBack,
  onSaveBuild,
  onContactUs: _onContactUs,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('color');
  const [selectedColor, setSelectedColor] = useState<ColorOption>(COLOR_OPTIONS[4]); // default Black
  const [selectedEnclosure, setSelectedEnclosure] = useState<EnclosureOption>(ENCLOSURE_OPTIONS[1]); // All-weather
  const [selectedSeats, setSelectedSeats] = useState<SeatOption>(SEAT_OPTIONS[0]); // Camel tan
  const [selectedWheel, setSelectedWheel] = useState<WheelOption>(WHEEL_OPTIONS[0]); // 14" black machined
  const [selectedAccessories, setSelectedAccessories] = useState<string[]>(['soundbar', 'windshield']);
  
  // Environment state (studio vs environment)
  const [selectedOption, setSelectedOption] = useState<'studio' | 'environment'>('studio');
  const [isAddedToCartModalOpen, setIsAddedToCartModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Carousel ref
  const colorSliderRef = useRef<HTMLDivElement>(null);
  const generalSliderRef = useRef<HTMLDivElement>(null);

  // Tabs sliding indicator ref & state
  const tabsRef = useRef<HTMLDivElement>(null);
  const [tabIndicatorStyle, setTabIndicatorStyle] = useState({ left: 0, width: 0, opacity: 0 });

  const tabsList: { id: TabType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'enclosure', label: 'Enclosure', icon: Shield },
    { id: 'color', label: 'Color', icon: Palette },
    { id: 'seats', label: 'Seats', icon: Armchair },
    { id: 'wheels', label: 'Wheels', icon: Disc3 },
    { id: 'accessories', label: 'Accessories', icon: Wrench },
  ];

  // Update sliding red trapezoid indicator position whenever activeTab changes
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
    window.addEventListener('resize', updateIndicator);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateIndicator);
    };
  }, [activeTab]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handleEnvToggle = (isEnvironment: boolean) => {
    if (isEnvironment) {
      setSelectedOption('environment');
      try {
        sessionStorage.setItem('bean_env', 'environment');
      } catch {
        // ignore
      }
      window.unrealClient?.emitUIInteraction?.({
        map: 'Desert',
      });
      showToast('Switched to Golf Course panoramic view');
    } else {
      setSelectedOption('studio');
      try {
        sessionStorage.setItem('bean_env', 'studio');
      } catch {
        // ignore
      }
      window.unrealClient?.emitUIInteraction?.({
        map: 'Studio',
      });
      showToast('Switched to Studio showroom view');
    }
  };

  const handleNextTab = () => {
    const currentIndex = tabsList.findIndex((t) => t.id === activeTab);
    if (currentIndex < tabsList.length - 1) {
      setActiveTab(tabsList[currentIndex + 1].id);
    } else {
      setIsAddedToCartModalOpen(true);
    }
  };

  const toggleAccessory = (id: string) => {
    setSelectedAccessories((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const scrollColorLeft = () => {
    if (colorSliderRef.current) {
      colorSliderRef.current.scrollBy({ left: -200, behavior: 'smooth' });
    }
  };

  const scrollColorRight = () => {
    if (colorSliderRef.current) {
      colorSliderRef.current.scrollBy({ left: 200, behavior: 'smooth' });
    }
  };

  const scrollGeneralLeft = () => {
    if (generalSliderRef.current) {
      generalSliderRef.current.scrollBy({ left: -220, behavior: 'smooth' });
    }
  };

  const scrollGeneralRight = () => {
    if (generalSliderRef.current) {
      generalSliderRef.current.scrollBy({ left: 220, behavior: 'smooth' });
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
    <div className="relative flex flex-col flex-1 h-[calc(100vh-56px)] max-h-[calc(100vh-56px)] w-full overflow-hidden select-none bg-[#16171b]">
      {/* Sub-Header: Back to Carts + Add to Cart */}
      <div className="w-full h-[46px] shrink-0 flex items-center justify-between px-4 sm:px-8 z-30 bg-white border-b border-[#e5e5ea] text-[#111418]">
        <button
          type="button"
          onClick={onBack}
          className="group inline-flex items-center gap-2 text-sm font-semibold text-[#111418] hover:text-[#cb3a32] transition-colors py-1 px-1.5 rounded cursor-pointer"
          id="btn-back-to-carts"
        >
          <ArrowLeft className="w-4 h-4 text-[#cb3a32] transition-transform duration-200 group-hover:-translate-x-1" strokeWidth={2.5} />
          <span className="tracking-tight text-[15px]">Back to Carts</span>
        </button>

        <button
          type="button"
          onClick={() => setIsAddedToCartModalOpen(true)}
          className="inline-flex items-center gap-2 bg-[#cb3a32] hover:bg-[#b73028] text-white px-5 py-2 rounded-[3px] text-sm font-semibold tracking-wide shadow-sm transition-all duration-200 hover:shadow-md active:scale-98 cursor-pointer"
          id="btn-add-to-cart"
        >
          <ShoppingCart className="w-4 h-4" strokeWidth={2.2} />
          <span>Add to Cart</span>
        </button>
      </div>

      {/* Main 3D Viewport Container */}
      <div className="relative flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden">
        {/* Environment Views */}
        {selectedOption === 'studio' ? (
          <div className="relative w-full h-full flex items-center justify-center bg-[#eae8e4] overflow-hidden">
            <img
              src={iframeDummyImg}
              alt={`${brand.name} Studio View`}
              className="w-full h-full object-contain md:object-cover select-none pointer-events-none transition-all duration-300"
              style={{
                filter: selectedColor.cartTintFilter || 'none',
              }}
            />
          </div>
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

        {/* Floating Environment Toggle (Studio / Golf Course) positioned at BOTTOM-LEFT */}
        <div
          id="tour-env-toggle"
          className="absolute bottom-3 left-4 sm:left-6 z-20 select-none"
        >
          <div
            className="inline-flex items-center rounded-[2px] bg-[#1a1c22]/90 backdrop-blur-md border border-white/15 shadow-xl p-0.5"
            role="group"
            aria-label="Toggle Environment"
          >
            <button
              type="button"
              onClick={() => handleEnvToggle(false)}
              className={`inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-[2px] text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer ${
                selectedOption === 'studio'
                  ? 'bg-[#121316] text-white shadow-sm ring-1 ring-white/10'
                  : 'bg-white text-[#111418] shadow-xs hover:bg-gray-100'
              }`}
            >
              <Box className="w-3.5 h-3.5 shrink-0" />
              <span>Studio</span>
            </button>

            <button
              type="button"
              onClick={() => handleEnvToggle(true)}
              className={`inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-[2px] text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer ${
                selectedOption === 'environment'
                  ? 'bg-[#121316] text-white shadow-sm ring-1 ring-white/10'
                  : 'bg-white text-[#111418] shadow-xs hover:bg-gray-100'
              }`}
            >
              <Mountain className="w-3.5 h-3.5 shrink-0" />
              <span>Golf Course</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Customization Drawer / Control Panel */}
      <div className="relative z-30 w-full h-[148px] shrink-0 bg-[#16171b] border-t border-[#23262e] flex flex-col justify-between shadow-[0_-8px_30px_rgba(0,0,0,0.5)]">
        {/* Top Tabs Bar */}
        <div className="h-[42px] shrink-0 border-b border-[#23262e] px-4 sm:px-8 flex items-center relative overflow-hidden">
          <div ref={tabsRef} className="relative flex items-center gap-1 sm:gap-2">
            {/* Animated Sliding Red Trapezoid Indicator */}
            <div
              className="absolute top-0 bottom-0 bg-[#cb3a32] shadow-[0_4px_20px_rgba(203,58,50,0.65)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none"
              style={{
                left: `${tabIndicatorStyle.left}px`,
                width: `${tabIndicatorStyle.width}px`,
                opacity: tabIndicatorStyle.opacity,
                clipPath: 'polygon(12px 0%, 100% 0%, calc(100% - 12px) 100%, 0% 100%)',
              }}
            />

            {tabsList.map((tab) => {
              const isActive = activeTab === tab.id;
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  data-tab-id={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative z-10 inline-flex items-center gap-2 px-4 sm:px-6 py-2 text-xs sm:text-[13px] font-bold tracking-wider uppercase transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-[#8b919d] hover:text-white'
                  }`}
                >
                  <TabIcon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Options & Slider Drawer */}
        <div className="flex-1 min-h-0 flex items-center justify-between px-4 sm:px-8 py-2 gap-4">
          {/* Active Tab Content Area with Carousel Navigation */}
          {activeTab === 'color' ? (
            <div className="flex-1 min-h-0 flex items-center gap-2 sm:gap-3 overflow-hidden">
              {/* Left Arrow Button */}
              <button
                type="button"
                onClick={scrollColorLeft}
                aria-label="Previous colors"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#d6dbe4] hover:bg-white text-[#16171b] flex items-center justify-center shrink-0 shadow-md cursor-pointer transition-transform hover:scale-105 active:scale-95"
              >
                <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
              </button>

              {/* Color Swatches Track */}
              <div
                ref={colorSliderRef}
                className="flex items-center gap-3 sm:gap-4 overflow-x-auto no-scrollbar scroll-smooth px-1 py-1"
              >
                {COLOR_OPTIONS.map((color) => {
                  const isSelected = selectedColor.id === color.id;
                  return (
                    <div key={color.id} className="flex flex-col items-center shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedColor(color);
                          window.unrealClient?.emitUIInteraction?.({ color: color.name });
                        }}
                        aria-label={`Select ${color.name}`}
                        className={`w-[48px] h-[48px] sm:w-[54px] sm:h-[54px] rounded-[3px] cursor-pointer transition-all duration-200 relative ${
                          isSelected
                            ? 'ring-2 ring-[#cb3a32] ring-offset-2 ring-offset-[#16171b] scale-105 shadow-[0_0_12px_rgba(203,58,50,0.5)]'
                            : 'border border-[#2f323a] hover:border-white/40 opacity-75 hover:opacity-100 hover:scale-105'
                        }`}
                        style={{ backgroundColor: color.hex }}
                      />
                      <div className="h-4 flex items-center justify-center mt-1">
                        {isSelected ? (
                          <span className="text-white text-xs font-bold tracking-wide">
                            {color.name}
                          </span>
                        ) : (
                          <span className="text-transparent text-xs select-none pointer-events-none">
                            &nbsp;
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Arrow Button */}
              <button
                type="button"
                onClick={scrollColorRight}
                aria-label="Next colors"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#d6dbe4] hover:bg-white text-[#16171b] flex items-center justify-center shrink-0 shadow-md cursor-pointer transition-transform hover:scale-105 active:scale-95"
              >
                <ChevronRight className="w-5 h-5 stroke-[2.5]" />
              </button>
            </div>
          ) : (
            /* Other Tabs Content with Slider */
            <div className="flex-1 min-h-0 flex items-center gap-2 sm:gap-3 overflow-hidden">
              <button
                type="button"
                onClick={scrollGeneralLeft}
                aria-label="Previous options"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#d6dbe4] hover:bg-white text-[#16171b] flex items-center justify-center shrink-0 shadow-md cursor-pointer transition-transform hover:scale-105 active:scale-95"
              >
                <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
              </button>

              <div
                ref={generalSliderRef}
                className="flex items-center gap-3 sm:gap-4 overflow-x-auto no-scrollbar scroll-smooth px-1 py-1 flex-1 min-h-0"
              >
                {/* ENCLOSURE TAB */}
                {activeTab === 'enclosure' &&
                  ENCLOSURE_OPTIONS.map((enc) => {
                    const isSelected = selectedEnclosure.id === enc.id;
                    return (
                      <button
                        key={enc.id}
                        type="button"
                        onClick={() => setSelectedEnclosure(enc)}
                        className={`flex flex-col text-left px-3.5 py-2 rounded-[3px] shrink-0 border transition-all duration-200 cursor-pointer min-w-[220px] max-w-[280px] ${
                          isSelected
                            ? 'bg-white/10 border-[#cb3a32] shadow-[0_0_12px_rgba(203,58,50,0.4)]'
                            : 'bg-[#21242b] border-[#2f333c] text-gray-300 hover:border-gray-500'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-[13px] font-semibold text-white truncate">{enc.name}</span>
                          <span className="text-xs font-bold text-[#cb3a32] shrink-0">+${enc.price}</span>
                        </div>
                        <span className="text-[11px] text-gray-400 truncate mt-0.5">{enc.description}</span>
                      </button>
                    );
                  })}

                {/* SEATS TAB */}
                {activeTab === 'seats' &&
                  SEAT_OPTIONS.map((seat) => {
                    const isSelected = selectedSeats.id === seat.id;
                    return (
                      <button
                        key={seat.id}
                        type="button"
                        onClick={() => setSelectedSeats(seat)}
                        className={`flex items-center gap-3 px-3.5 py-2 rounded-[3px] shrink-0 border transition-all duration-200 cursor-pointer min-w-[190px] ${
                          isSelected
                            ? 'bg-white/10 border-[#cb3a32] shadow-[0_0_12px_rgba(203,58,50,0.4)]'
                            : 'bg-[#21242b] border-[#2f333c] text-gray-300 hover:border-gray-500'
                        }`}
                      >
                        <span
                          className="w-6 h-6 rounded-full shrink-0 border border-white/20"
                          style={{ backgroundColor: seat.swatchHex }}
                        />
                        <div className="flex flex-col text-left">
                          <span className="text-xs sm:text-[13px] font-semibold text-white">{seat.name}</span>
                          <span className="text-[11px] text-gray-400">
                            {seat.price > 0 ? `+$${seat.price}` : 'Included'}
                          </span>
                        </div>
                      </button>
                    );
                  })}

                {/* WHEELS TAB */}
                {activeTab === 'wheels' &&
                  WHEEL_OPTIONS.map((wh) => {
                    const isSelected = selectedWheel.id === wh.id;
                    return (
                      <button
                        key={wh.id}
                        type="button"
                        onClick={() => setSelectedWheel(wh)}
                        className={`flex items-center gap-3 px-3.5 py-2 rounded-[3px] shrink-0 border transition-all duration-200 cursor-pointer min-w-[210px] ${
                          isSelected
                            ? 'bg-white/10 border-[#cb3a32] shadow-[0_0_12px_rgba(203,58,50,0.4)]'
                            : 'bg-[#21242b] border-[#2f333c] text-gray-300 hover:border-gray-500'
                        }`}
                      >
                        <div className="w-7 h-7 rounded-full flex items-center justify-center bg-black/70 border border-white/20 text-xs font-bold text-white shrink-0">
                          {wh.size}
                        </div>
                        <div className="flex flex-col text-left">
                          <span className="text-xs sm:text-[13px] font-semibold text-white">{wh.name}</span>
                          <span className="text-[11px] text-gray-400">
                            {wh.price > 0 ? `+$${wh.price}` : 'Standard'}
                          </span>
                        </div>
                      </button>
                    );
                  })}

                {/* ACCESSORIES TAB */}
                {activeTab === 'accessories' &&
                  ACCESSORY_OPTIONS.map((acc) => {
                    const isChecked = selectedAccessories.includes(acc.id);
                    const AccIcon = acc.icon;
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => toggleAccessory(acc.id)}
                        className={`flex items-center gap-3 px-3.5 py-2 rounded-[3px] shrink-0 border transition-all duration-200 cursor-pointer min-w-[210px] ${
                          isChecked
                            ? 'bg-[#cb3a32]/15 border-[#cb3a32] text-white shadow-[0_0_12px_rgba(203,58,50,0.3)]'
                            : 'bg-[#21242b] border-[#2f333c] text-gray-300 hover:border-gray-500'
                        }`}
                      >
                        <AccIcon className="w-5 h-5 text-gray-300 shrink-0" />
                        <div className="flex flex-col text-left">
                          <span className="text-xs sm:text-[13px] font-semibold text-white">{acc.name}</span>
                          <span className="text-[11px] text-[#cb3a32] font-bold">+${acc.price}</span>
                        </div>
                        <span
                          className={`w-4 h-4 ml-auto rounded-[2px] flex items-center justify-center text-[10px] ${
                            isChecked ? 'bg-[#cb3a32] text-white' : 'border border-gray-500'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
              </div>

              <button
                type="button"
                onClick={scrollGeneralRight}
                aria-label="Next options"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#d6dbe4] hover:bg-white text-[#16171b] flex items-center justify-center shrink-0 shadow-md cursor-pointer transition-transform hover:scale-105 active:scale-95"
              >
                <ChevronRight className="w-5 h-5 stroke-[2.5]" />
              </button>
            </div>
          )}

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
              className="inline-flex items-center justify-center gap-2 bg-[#cb3a32] hover:bg-[#b8312a] text-white px-7 sm:px-9 py-2.5 rounded-[3px] text-sm font-semibold tracking-wide shadow-[0_2px_10px_rgba(203,58,50,0.35)] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer group"
            >
              <span>{activeTab === 'accessories' ? 'Review Build' : 'Next'}</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>

      {/* Add To Cart / Build Summary Modal */}
      {isAddedToCartModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg bg-[#181a1e] border border-[#2e323b] rounded-md shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => setIsAddedToCartModalOpen(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white p-1 rounded-sm cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-[#cb3a32]/20 flex items-center justify-center text-[#cb3a32]">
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
                <span className="font-semibold text-white">${basePrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>{selectedEnclosure.name}</span>
                <span className="font-semibold text-white">+${selectedEnclosure.price}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Body Color: {selectedColor.name}</span>
                <span className="font-semibold text-emerald-400">Included</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Seats: {selectedSeats.name}</span>
                <span className="font-semibold text-white">
                  {selectedSeats.price > 0 ? `+$${selectedSeats.price}` : 'Included'}
                </span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Wheels: {selectedWheel.name}</span>
                <span className="font-semibold text-white">
                  {selectedWheel.price > 0 ? `+$${selectedWheel.price}` : 'Included'}
                </span>
              </div>
              {selectedAccessories.length > 0 && (
                <div className="flex justify-between text-gray-300">
                  <span>Accessories ({selectedAccessories.length} items)</span>
                  <span className="font-semibold text-white">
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
              <span className="text-2xl font-black text-[#cb3a32]">${totalPrice.toLocaleString()}</span>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  onSaveBuild();
                  setIsAddedToCartModalOpen(false);
                }}
                className="flex-1 bg-[#252830] hover:bg-[#2d313c] text-white py-3 rounded-xs text-sm font-semibold tracking-wide border border-white/10 transition-colors cursor-pointer"
              >
                Save Build
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast('Cart saved and added to cart! Proceeding to checkout...');
                  setIsAddedToCartModalOpen(false);
                }}
                className="flex-1 bg-[#cb3a32] hover:bg-[#b73028] text-white py-3 rounded-xs text-sm font-semibold tracking-wide shadow-lg transition-colors cursor-pointer"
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
          className="fixed bottom-28 right-6 bg-[#181a1e] text-white py-2.5 px-4 rounded-sm text-xs sm:text-sm font-medium flex items-center gap-2.5 shadow-2xl z-50 border-l-4 border-[#cb3a32]"
          role="status"
          aria-live="polite"
        >
          <Check className="w-4 h-4 text-[#cb3a32] shrink-0" strokeWidth={2.5} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default CustomizerPage;
