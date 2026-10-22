// import React, { useState, useRef, useEffect } from 'react';
// import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
// import type { BrandOption } from './BrandSelector';
// import { getBrandByParam } from './BrandSelector';
// import IframeSettingsModal from './IframeSettingsModal';
// import CartDrawer, { type ConfigurationSummaryItem } from './CartDrawer';
// import {
//   getModelConfig,
//   type CartColorConfig,
//   type CartEnclosureConfig,
//   type CartSeatConfig,
//   type CartWheelConfig,
// } from '../data';

// import cart01 from '../assets/cart01.png';
// import iframeDummyImg from '../assets/iframeDummyImg.png';
// import cartEnclosureImg from '../assets/cart-enclosure.jpg';
// import golfCourseBg from '../assets/golf-course-bg.jpg';

// // Tab icon assets matching reference design
// import tab01Img from '../assets/tab01.png';
// import tab02Img from '../assets/tab02.png';
// import tab03Img from '../assets/tab03.png';
// import tab04Img from '../assets/tab04.png';
// import tab05Img from '../assets/tab05.png';
// import CartIcon from '../assets/cartIcon.png';
// import EnvWhite from '../assets/EnvWhite.png';
// import StudioWhite from '../assets/StudioWhite.png';

// import {
//   ArrowLeft,
//   ArrowRight,
//   ChevronLeft,
//   ChevronRight,
//   Check,
//   Volume2,
//   Sparkles,
//   Shield,
//   Layers,
// } from 'lucide-react';

// import {
//   sendStartupSequence,
//   sendColorMessage,
//   sendRimMessage,
//   sendInteriorMessage,
//   sendEnclosureMessage,
//   sendMapMessage,
//   sendTabCineMessage,
// } from '../utils/pixelStreaming';

// declare global {
//   interface Window {
//     unrealClient?: {
//       emitUIInteraction?: (data: Record<string, unknown>) => void;
//     };
//   }
// }

// interface CustomizerPageProps {
//   brand?: BrandOption;
//   onBack?: () => void;
//   onSaveBuild?: () => void;
//   onContactUs?: () => void;
// }

// export type TabType = 'enclosure' | 'color' | 'seats' | 'wheels' | 'accessories';

// export type ColorOption = CartColorConfig;
// export type EnclosureOption = CartEnclosureConfig;
// export type SeatOption = CartSeatConfig;
// export type WheelOption = CartWheelConfig;

// interface AccessoryOption {
//   id: string;
//   name: string;
//   price: number;
//   icon: React.ComponentType<{ className?: string }>;
// }

// const ACCESSORY_OPTIONS: AccessoryOption[] = [
//   { id: 'rear-seat', name: 'Rear Seat + Grab Rails', price: 450, icon: Layers },
//   { id: 'soundbar', name: 'Bluetooth Marine Soundbar', price: 350, icon: Volume2 },
//   { id: 'underglow', name: 'RGB Multi-Color Underglow LED', price: 180, icon: Sparkles },
//   { id: 'windshield', name: 'Tinted Foldable Split Windshield', price: 150, icon: Shield },
//   { id: 'mirrors', name: 'Side Mirrors with LED Indicators', price: 120, icon: Layers },
// ];

// // Cine mapping for cinematic camera shots per tab
// const CATEGORY_CINE_MAP: Record<TabType, string> = {
//   enclosure: 'Cine_1',
//   color: 'Cine_1',
//   seats: 'Cine_3',
//   wheels: 'Cine_2',
//   accessories: 'Cine_5',
// };

// export const CustomizerPage: React.FC<CustomizerPageProps> = ({
//   brand: propBrand,
//   onBack: propOnBack,
//   onSaveBuild: propOnSaveBuild,
//   onContactUs: _onContactUs,
// }) => {
//   const { model, name } = useParams<{ model?: string; name?: string }>();
//   const [searchParams] = useSearchParams();
//   const navigate = useNavigate();

//   // Resolve cart brand/model from props or URL route/search parameters
//   const paramValue =
//     model ||
//     name ||
//     searchParams.get('model') ||
//     searchParams.get('name') ||
//     searchParams.get('brand');

//   const brand = propBrand || getBrandByParam(paramValue);
//   const modelConfig = getModelConfig(brand.id);
//   const colorOptions = modelConfig.colors;
//   const enclosureOptions = modelConfig.enclosures;
//   const seatOptions = modelConfig.seats;
//   const wheelOptions = modelConfig.wheels;
//   const basePrice = modelConfig.pricing.basePrice;

//   const onBack = propOnBack || (() => navigate('/'));
//   const onSaveBuild = propOnSaveBuild || (() => {
//     showToast(`Build configuration saved for ${brand.name}!`);
//   });

//   // Dynamic Page Title
//   useEffect(() => {
//     document.title = `${brand.name} Customizer | Golf Carts Modified`;
//   }, [brand.name]);

//   const [activeTab, setActiveTab] = useState<TabType>('enclosure');
//   const [enclosureSubTab, setEnclosureSubTab] = useState<'style' | 'color'>('style');
//   const [selectedColor, setSelectedColor] = useState<ColorOption>(() => {
//     return colorOptions.find((c) => c.id === modelConfig.defaults.colorId) || colorOptions[0];
//   });
//   const [selectedEnclosure, setSelectedEnclosure] = useState<EnclosureOption>(() => {
//     return enclosureOptions.find((e) => e.id === modelConfig.defaults.enclosureId) || enclosureOptions[0];
//   });
//   const [selectedSeats, setSelectedSeats] = useState<SeatOption>(() => {
//     return seatOptions.find((s) => s.id === modelConfig.defaults.seatId) || seatOptions[0];
//   });
//   const [selectedWheel, setSelectedWheel] = useState<WheelOption>(() => {
//     return wheelOptions.find((w) => w.id === modelConfig.defaults.wheelId) || wheelOptions[0];
//   });
//   const [selectedAccessories, setSelectedAccessories] = useState<string[]>(modelConfig.defaults.accessoryIds);
//   const [focusedAccessoryId, setFocusedAccessoryId] = useState<string>(modelConfig.defaults.accessoryIds[0] || 'rear-seat');

//   // Synchronize when brand changes
//   const activeTargetIdsRef = useRef({
//     enclosure: modelConfig.defaults.enclosureId,
//     color: modelConfig.defaults.colorId,
//     seats: modelConfig.defaults.seatId,
//     wheels: modelConfig.defaults.wheelId,
//     accessories: modelConfig.defaults.accessoryIds[0] || 'rear-seat',
//   });

//   useEffect(() => {
//     const config = getModelConfig(brand.id);
//     const defColor = config.colors.find((c) => c.id === config.defaults.colorId) || config.colors[0];
//     const defEnclosure = config.enclosures.find((e) => e.id === config.defaults.enclosureId) || config.enclosures[0];
//     const defSeats = config.seats.find((s) => s.id === config.defaults.seatId) || config.seats[0];
//     const defWheel = config.wheels.find((w) => w.id === config.defaults.wheelId) || config.wheels[0];

//     activeTargetIdsRef.current = {
//       enclosure: defEnclosure.id,
//       color: defColor.id,
//       seats: defSeats.id,
//       wheels: defWheel.id,
//       accessories: config.defaults.accessoryIds[0] || 'rear-seat',
//     };

//     setSelectedColor(defColor);
//     setSelectedEnclosure(defEnclosure);
//     setSelectedSeats(defSeats);
//     setSelectedWheel(defWheel);
//     setSelectedAccessories(config.defaults.accessoryIds);
//   }, [brand.id]);

//   // Stream Settings (Matching user's VolvoConfigurator configs)
//   const iframeRef = useRef<HTMLIFrameElement>(null);
//   const [useIframe, setUseIframe] = useState<boolean>(() => {
//     const stored = localStorage.getItem('customizer_use_iframe');
//     return stored !== null ? stored === 'true' : true;
//   });
//   const [iframeUrl, setIframeUrl] = useState<string>(() => {
//     return (
//       localStorage.getItem('customizer_iframe_url') ||
//       'https://share.streampixel.io/6ac7661e2b047825b6d0526e'
//     );
//   });
//   const [isIframeModalOpen, setIsIframeModalOpen] = useState(false);

//   // Environment state (studio vs environment)
//   const [selectedOption, setSelectedOption] = useState<'studio' | 'environment'>(() => {
//     try {
//       const stored = sessionStorage.getItem('bean_env');
//       if (stored === 'environment' || stored === 'studio') return stored;
//     } catch { }
//     return 'studio';
//   });
//   const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
//   const [toastMessage, setToastMessage] = useState<string | null>(null);

//   // Carousel ref
//   const colorSliderRef = useRef<HTMLDivElement>(null);
//   const scrollAnimRef = useRef<number | null>(null);
//   const targetScrollLeftRef = useRef<number | null>(null);

//   // Tabs sliding indicator ref & state
//   const tabsRef = useRef<HTMLDivElement>(null);
//   const [tabIndicatorStyle, setTabIndicatorStyle] = useState({ left: 0, width: 0, opacity: 0 });

//   const tabsList: { id: TabType; label: string; iconSrc: string }[] = [
//     { id: 'enclosure', label: 'Enclosure', iconSrc: tab01Img },
//     { id: 'color', label: 'Color', iconSrc: tab02Img },
//     { id: 'seats', label: 'Seats', iconSrc: tab03Img },
//     { id: 'wheels', label: 'Wheels', iconSrc: tab04Img },
//     { id: 'accessories', label: 'Accessories', iconSrc: tab05Img },
//   ];
//   // -------------------------------------------------------------------------
//   useEffect(() => {
//     sendStartupSequence(brand.name, selectedColor.id, undefined, 15000);
//   }, [brand.name]);

//   // Update sliding red parallelogram indicator position whenever activeTab changes
//   useEffect(() => {
//     const updateIndicator = () => {
//       if (!tabsRef.current) return;
//       const activeBtn = tabsRef.current.querySelector<HTMLElement>(`[data-tab-id="${activeTab}"]`);
//       if (activeBtn) {
//         const extraPad = 8;
//         setTabIndicatorStyle({
//           left: activeBtn.offsetLeft - extraPad,
//           width: activeBtn.offsetWidth + extraPad * 2,
//           opacity: 1,
//         });
//       }
//     };

//     updateIndicator();
//     const rafId = requestAnimationFrame(updateIndicator);
//     const t1 = setTimeout(updateIndicator, 40);
//     const t2 = setTimeout(updateIndicator, 150);
//     const t3 = setTimeout(updateIndicator, 400);

//     if (document.fonts) {
//       document.fonts.ready.then(updateIndicator);
//     }

//     window.addEventListener('resize', updateIndicator);
//     return () => {
//       cancelAnimationFrame(rafId);
//       clearTimeout(t1);
//       clearTimeout(t2);
//       clearTimeout(t3);
//       window.removeEventListener('resize', updateIndicator);
//     };
//   }, [activeTab]);

//   // Auto-center selected option when tab changes, option changes, or page loads
//   useEffect(() => {
//     centerSelectedOption();
//   }, [
//     activeTab,
//     selectedColor.id,
//     selectedEnclosure.id,
//     selectedSeats.id,
//     selectedWheel.id,
//     focusedAccessoryId,
//     brand.id,
//   ]);

//   useEffect(() => {
//     const handleResize = () => centerSelectedOption(undefined, true);
//     window.addEventListener('resize', handleResize);
//     return () => window.removeEventListener('resize', handleResize);
//   }, []);

//   const getCarouselScale = (distance: number, isSelected: boolean) => {
//     if (isSelected) return '1.14';
//     if (distance === 1) return '0.92';
//     if (distance === 2) return '0.78';
//     if (distance === 3) return '0.66';
//     return '0.55';
//   };

//   const getCarouselOpacity = (distance: number, isSelected: boolean) => {
//     if (isSelected) return 1;
//     if (distance === 1) return 0.82;
//     if (distance === 2) return 0.48;
//     if (distance === 3) return 0.25;
//     return 0.12;
//   };

//   const showToast = (msg: string) => {
//     setToastMessage(msg);
//     setTimeout(() => {
//       setToastMessage((prev) => (prev === msg ? null : prev));
//     }, 3200);
//   };

//   const handleSelectTab = (tabId: TabType) => {
//     setActiveTab(tabId);
//     const cineId = CATEGORY_CINE_MAP[tabId];
//     if (cineId) {
//       sendTabCineMessage(cineId);
//     }
//   };

//   const handleEnvToggle = (isEnvironment: boolean) => {
//     if (isEnvironment) {
//       setSelectedOption('environment');
//       try { sessionStorage.setItem('bean_env', 'environment'); } catch { }
//       sendMapMessage('GolfCourse');
//       showToast('Switched to Golf Course view');
//     } else {
//       setSelectedOption('studio');
//       try { sessionStorage.setItem('bean_env', 'studio'); } catch { }
//       sendMapMessage('Studio');
//       showToast('Switched to Studio view');
//     }
//   };

//   const handleNextTab = () => {
//     const currentIndex = tabsList.findIndex((t) => t.id === activeTab);
//     if (currentIndex < tabsList.length - 1) {
//       handleSelectTab(tabsList[currentIndex + 1].id);
//     } else {
//       setIsCartDrawerOpen(true);
//     }
//   };

//   const smoothScrollTo = (targetLeft: number, customDuration?: number) => {
//     if (!colorSliderRef.current) return;
//     const container = colorSliderRef.current;

//     // Prevent redundant animation restart if already gliding towards this target
//     if (targetScrollLeftRef.current === targetLeft && scrollAnimRef.current !== null) {
//       return;
//     }

//     if (scrollAnimRef.current) {
//       cancelAnimationFrame(scrollAnimRef.current);
//       scrollAnimRef.current = null;
//     }

//     const startLeft = container.scrollLeft;
//     const distance = targetLeft - startLeft;

//     if (Math.abs(distance) < 1) {
//       container.scrollLeft = targetLeft;
//       targetScrollLeftRef.current = null;
//       return;
//     }

//     targetScrollLeftRef.current = targetLeft;

//     // Dynamic duration: snappy for 1-step, graceful for wide jumps / wrap-around
//     const absDist = Math.abs(distance);
//     const duration = customDuration ?? (
//       absDist > 500
//         ? 420 // graceful sweep for full wrap-around rotation
//         : Math.min(300, Math.max(190, Math.round(190 + absDist * 0.16)))
//     );
//     const startTime = performance.now();

//     const step = (currentTime: number) => {
//       const elapsed = currentTime - startTime;
//       const progress = Math.min(elapsed / duration, 1);
      
//       // Silky smooth S-curve (easeInOutCubic): zero initial shock, gentle landing
//       const ease = progress < 0.5
//         ? 4 * progress * progress * progress
//         : 1 - Math.pow(-2 * progress + 2, 3) / 2;

//       container.scrollLeft = startLeft + distance * ease;

//       if (progress < 1) {
//         scrollAnimRef.current = requestAnimationFrame(step);
//       } else {
//         container.scrollLeft = targetLeft;
//         scrollAnimRef.current = null;
//         targetScrollLeftRef.current = null;
//       }
//     };

//     scrollAnimRef.current = requestAnimationFrame(step);
//   };

//   const centerSelectedOption = (targetId?: string, immediate = false) => {
//     if (!colorSliderRef.current) return;
//     const container = colorSliderRef.current;
//     const selector = targetId ? `[data-item-id="${targetId}"]` : '[data-selected="true"]';
//     const activeEl = container.querySelector<HTMLElement>(selector);
//     if (activeEl) {
//       const elCenter = activeEl.offsetLeft + activeEl.offsetWidth / 2;
//       const containerCenter = container.clientWidth / 2;
//       const rawTargetLeft = elCenter - containerCenter;
//       const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
//       const targetLeft = Math.max(0, Math.min(maxScroll, Math.round(rawTargetLeft)));

//       if (immediate) {
//         if (scrollAnimRef.current) {
//           cancelAnimationFrame(scrollAnimRef.current);
//           scrollAnimRef.current = null;
//         }
//         targetScrollLeftRef.current = null;
//         container.scrollLeft = targetLeft;
//       } else {
//         smoothScrollTo(targetLeft);
//       }
//     }
//   };

//   const toggleAccessory = (id: string) => {
//     activeTargetIdsRef.current.accessories = id;
//     setFocusedAccessoryId(id);
//     setSelectedAccessories((prev) => {
//       return prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
//     });
//   };

//   const handlePrevOption = () => {
//     if (activeTab === 'enclosure') {
//       const currentId = activeTargetIdsRef.current.enclosure;
//       const idx = enclosureOptions.findIndex((e) => e.id === currentId);
//       const prevIdx = (idx - 1 + enclosureOptions.length) % enclosureOptions.length;
//       const prev = enclosureOptions[prevIdx];
//       activeTargetIdsRef.current.enclosure = prev.id;
//       setSelectedEnclosure(prev);
//       sendEnclosureMessage(prev.id, prev.name);
//       centerSelectedOption(prev.id);
//     } else if (activeTab === 'color') {
//       const currentId = activeTargetIdsRef.current.color;
//       const idx = colorOptions.findIndex((c) => c.id === currentId);
//       const prevIdx = (idx - 1 + colorOptions.length) % colorOptions.length;
//       const prev = colorOptions[prevIdx];
//       activeTargetIdsRef.current.color = prev.id;
//       setSelectedColor(prev);
//       sendColorMessage(prev.id, 'metallic', prev.name);
//       centerSelectedOption(prev.id);
//     } else if (activeTab === 'seats') {
//       const currentId = activeTargetIdsRef.current.seats;
//       const idx = seatOptions.findIndex((s) => s.id === currentId);
//       const prevIdx = (idx - 1 + seatOptions.length) % seatOptions.length;
//       const prev = seatOptions[prevIdx];
//       activeTargetIdsRef.current.seats = prev.id;
//       setSelectedSeats(prev);
//       sendInteriorMessage(prev.id, prev.name);
//       centerSelectedOption(prev.id);
//     } else if (activeTab === 'wheels') {
//       const currentId = activeTargetIdsRef.current.wheels;
//       const idx = wheelOptions.findIndex((w) => w.id === currentId);
//       const prevIdx = (idx - 1 + wheelOptions.length) % wheelOptions.length;
//       const prev = wheelOptions[prevIdx];
//       activeTargetIdsRef.current.wheels = prev.id;
//       setSelectedWheel(prev);
//       sendRimMessage(prev.id, prev.name);
//       centerSelectedOption(prev.id);
//     } else if (activeTab === 'accessories') {
//       const currentId = activeTargetIdsRef.current.accessories;
//       const idx = ACCESSORY_OPTIONS.findIndex((a) => a.id === currentId);
//       const prevIdx = (idx - 1 + ACCESSORY_OPTIONS.length) % ACCESSORY_OPTIONS.length;
//       const prev = ACCESSORY_OPTIONS[prevIdx];
//       activeTargetIdsRef.current.accessories = prev.id;
//       setFocusedAccessoryId(prev.id);
//       centerSelectedOption(prev.id);
//     }
//   };

//   const handleNextOption = () => {
//     if (activeTab === 'enclosure') {
//       const currentId = activeTargetIdsRef.current.enclosure;
//       const idx = enclosureOptions.findIndex((e) => e.id === currentId);
//       const nextIdx = (idx + 1) % enclosureOptions.length;
//       const next = enclosureOptions[nextIdx];
//       activeTargetIdsRef.current.enclosure = next.id;
//       setSelectedEnclosure(next);
//       sendEnclosureMessage(next.id, next.name);
//       centerSelectedOption(next.id);
//     } else if (activeTab === 'color') {
//       const currentId = activeTargetIdsRef.current.color;
//       const idx = colorOptions.findIndex((c) => c.id === currentId);
//       const nextIdx = (idx + 1) % colorOptions.length;
//       const next = colorOptions[nextIdx];
//       activeTargetIdsRef.current.color = next.id;
//       setSelectedColor(next);
//       sendColorMessage(next.id, 'metallic', next.name);
//       centerSelectedOption(next.id);
//     } else if (activeTab === 'seats') {
//       const currentId = activeTargetIdsRef.current.seats;
//       const idx = seatOptions.findIndex((s) => s.id === currentId);
//       const nextIdx = (idx + 1) % seatOptions.length;
//       const next = seatOptions[nextIdx];
//       activeTargetIdsRef.current.seats = next.id;
//       setSelectedSeats(next);
//       sendInteriorMessage(next.id, next.name);
//       centerSelectedOption(next.id);
//     } else if (activeTab === 'wheels') {
//       const currentId = activeTargetIdsRef.current.wheels;
//       const idx = wheelOptions.findIndex((w) => w.id === currentId);
//       const nextIdx = (idx + 1) % wheelOptions.length;
//       const next = wheelOptions[nextIdx];
//       activeTargetIdsRef.current.wheels = next.id;
//       setSelectedWheel(next);
//       sendRimMessage(next.id, next.name);
//       centerSelectedOption(next.id);
//     } else if (activeTab === 'accessories') {
//       const currentId = activeTargetIdsRef.current.accessories;
//       const idx = ACCESSORY_OPTIONS.findIndex((a) => a.id === currentId);
//       const nextIdx = (idx + 1) % ACCESSORY_OPTIONS.length;
//       const next = ACCESSORY_OPTIONS[nextIdx];
//       activeTargetIdsRef.current.accessories = next.id;
//       setFocusedAccessoryId(next.id);
//       centerSelectedOption(next.id);
//     }
//   };

//   const totalPrice =
//     basePrice +
//     selectedEnclosure.price +
//     selectedSeats.price +
//     selectedWheel.price +
//     selectedAccessories.reduce((acc, curr) => {
//       const found = ACCESSORY_OPTIONS.find((a) => a.id === curr);
//       return acc + (found?.price || 0);
//     }, 0);

//   const configurationItems: ConfigurationSummaryItem[] = [
//     {
//       id: 'sides',
//       label: 'Sides',
//       value: selectedEnclosure.sides || (selectedEnclosure.id === 'standard' ? '3 Sided' : selectedEnclosure.name),
//       onRemove: () => {
//         setSelectedEnclosure(enclosureOptions[0]);
//         sendEnclosureMessage(enclosureOptions[0].id, enclosureOptions[0].name);
//         showToast('Enclosure reset to standard');
//       },
//     },
//     {
//       id: 'roof',
//       label: 'Roof / Top',
//       value: selectedOption === 'studio' ? 'Studio' : 'Golf Course',
//       onRemove: () => {
//         handleEnvToggle(false);
//       },
//     },
//     {
//       id: 'color',
//       label: 'Color',
//       value: selectedColor.name,
//       onRemove: () => {
//         const def = colorOptions[0];
//         setSelectedColor(def);
//         sendColorMessage(def.id, 'metallic', def.name);
//         showToast(`Color reset to ${def.name}`);
//       },
//     },
//     {
//       id: 'seats',
//       label: 'Seats',
//       value: selectedSeats.displayName || (selectedSeats.colorName ? `${selectedSeats.colorName.replace('Camel ', '')} Seats` : selectedSeats.name),
//       onRemove: () => {
//         setSelectedSeats(seatOptions[0]);
//         sendInteriorMessage(seatOptions[0].id, seatOptions[0].name);
//         showToast('Seats reset to default Tan');
//       },
//     },
//     {
//       id: 'wheels',
//       label: 'Wheels',
//       value: selectedWheel.displayName || (selectedWheel.name.includes('Alloy') ? 'Alloy Wheels' : selectedWheel.name),
//       onRemove: () => {
//         setSelectedWheel(wheelOptions[0]);
//         sendRimMessage(wheelOptions[0].id, wheelOptions[0].name);
//         showToast('Wheels reset to Alloy');
//       },
//     },
//     {
//       id: 'accs',
//       label: 'Accs',
//       value:
//         selectedAccessories.length > 0
//           ? selectedAccessories
//             .map((id) => ACCESSORY_OPTIONS.find((a) => a.id === id)?.name)
//             .filter(Boolean)
//             .join(' + ')
//           : 'None',
//       onRemove: () => {
//         setSelectedAccessories([]);
//         showToast('Accessories cleared');
//       },
//     },
//   ];

//   return (
//     <div className="relative flex-1 h-[calc(100vh-56px)] max-h-[calc(100vh-56px)] w-full overflow-hidden select-none bg-[#111215]">
//       {/* 3D Viewport with StreamPixel Iframe OR High-Res Fallback Asset */}
//       <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#111215]">
//         {useIframe && iframeUrl ? (
//           <iframe
//             ref={iframeRef}
//             src={iframeUrl}
//             title={`${brand.name} 3D StreamPixel Configurator`}
//             className="w-full h-full border-0 select-none"
//             allow="autoplay; fullscreen; microphone; camera; xr-spatial-tracking"
//             allowFullScreen
//           />
//         ) : (
//           /* High-res asset fallback (Image Mode) */
//           <div className="relative w-full h-full flex items-center justify-center bg-[#eae8e4] overflow-hidden">
//             {selectedOption === 'studio' ? (
//               <img
//                 src={iframeDummyImg}
//                 alt={`${brand.name} Studio View`}
//                 className="w-full h-full object-contain md:object-cover select-none pointer-events-none transition-all duration-300"
//                 style={{
//                   filter: selectedColor.cartTintFilter || 'none',
//                 }}
//               />
//             ) : (
//               <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
//                 <img
//                   src={golfCourseBg}
//                   alt="Golf Course Fairway Background"
//                   className="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.98]"
//                 />
//                 <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20 pointer-events-none" />
//                 <div className="relative z-10 w-full max-w-[820px] px-4 flex flex-col items-center justify-center">
//                   <div className="relative w-full flex items-center justify-center">
//                     <div className="absolute bottom-7 w-[70%] h-8 rounded-[50%] blur-xl bg-black/60 pointer-events-none" />
//                     <img
//                       src={cartEnclosureImg}
//                       alt={`${brand.name} Enclosure`}
//                       className="relative w-full max-h-[min(50vh,450px)] object-contain drop-shadow-2xl transition-all duration-300"
//                       style={{
//                         filter: selectedColor.cartTintFilter || 'none',
//                       }}
//                     />
//                   </div>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}
//       </div>

//       {/* Sub-Header: Back to Carts + Add to Cart */}
//       <div className="absolute top-3 w-full h-[52px] flex items-center justify-between px-3 sm:px-6 z-30 pointer-events-auto">
//         <div className="flex items-center gap-3">
//           <button
//             type="button"
//             onClick={onBack}
//             className="group inline-flex items-center gap-2 text-sm text-white transition-colors cursor-pointer"
//             id="btn-back-to-carts"
//           >
//             <ArrowLeft className="w-5 h-5 sm:w-4 sm:h-4 text-white transition-transform duration-200 group-hover:-translate-x-1" strokeWidth={2.5} />
//             <span className="hidden sm:inline tracking-tight text-[15px]">Back to Carts</span>
//           </button>
//         </div>

//         <button
//           type="button"
//           onClick={() => setIsCartDrawerOpen(true)}
//           className="inline-flex items-center gap-1.5 sm:gap-2 bg-[#D1453E] hover:bg-[#b73028] text-white px-3 sm:px-5 py-1.5 sm:py-2 text-xs sm:text-sm tracking-wide transition-all duration-200 hover:shadow-md active:scale-98 cursor-pointer"
//           id="btn-add-to-cart"
//         >
//           <img className='h-4 sm:h-[20px]' src={CartIcon} alt="" />
//           <span>Add to Cart</span>
//         </button>
//       </div>

//       {/* Floating Bottom Section (Environment Toggle directly on top of Customization Card) */}
//       <div className="absolute bottom-0 md:bottom-7 left-0 right-0 w-full px-0 md:px-6 z-30 pointer-events-none flex flex-col items-center md:items-start gap-1.5 md:gap-2.5">
//         {/* Environment Toggle (Studio / Golf Course) - Animated Segmented Slider */}
//         <div
//           id="tour-env-toggle"
//           className="pointer-events-auto select-none self-center md:self-start mb-1 md:mb-0"
//         >
//           <div
//             className="relative flex items-center bg-[#1B1D20] shadow-[0_8px_30px_rgba(0,0,0,0.25)] h-[29px] sm:h-[38px] min-w-[280px] sm:min-w-[310px] overflow-hidden"
//             role="group"
//             aria-label="Toggle Environment"
//           >
//             {/* Sliding Solid Red Active Background Indicator */}
//             <div
//               className={`absolute top-0 bottom-0 left-0 w-1/2 bg-[#D2453E] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none ${selectedOption === 'environment' ? 'translate-x-full' : 'translate-x-0'
//                 }`}
//             />

//             {/* Studio Option Button */}
//             <button
//               type="button"
//               onClick={() => handleEnvToggle(false)}
//               aria-pressed={selectedOption === 'studio'}
//               className={`group relative z-10 w-1/2 h-full flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 cursor-pointer select-none transition-colors duration-200 active:scale-[0.98] ${selectedOption === 'studio' ? 'text-white' : 'text-[#8b919d]'}`}
//             >
//               <img
//                 src={StudioWhite}
//                 alt="Studio"
//                 className="w-4 h-4 sm:w-[18px] sm:h-[18px] object-contain shrink-0 transition-opacity duration-200"
//               />
//               <span className="text-xs uppercase sm:text-sm md:text-[12px] tracking-wide whitespace-nowrap">
//                 Studio
//               </span>
//             </button>

//             {/* Golf Course / Environment Option Button */}
//             <button
//               type="button"
//               onClick={() => handleEnvToggle(true)}
//               aria-pressed={selectedOption === 'environment'}
//               className={`group relative z-10 w-1/2 h-full flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 cursor-pointer select-none transition-colors duration-200 active:scale-[0.98] ${selectedOption === 'environment' ? 'text-white' : 'text-[#8b919d]'}`}
//             >
//               <img
//                 src={EnvWhite}
//                 alt="Golf Course"
//                 className="w-4 h-4 sm:w-[18px] sm:h-[18px] object-contain shrink-0 transition-opacity duration-200"
//               />
//               <span className="text-xs uppercase sm:text-sm md:text-[12px] tracking-wide whitespace-nowrap">
//                 Golf Course
//               </span>
//             </button>
//           </div>
//         </div>

//         {/* Desktop Floating Customizer Bar (hidden on mobile, visible on md+) */}
//         <div className="hidden md:flex w-full px-4 sm:px-6 pointer-events-auto bg-[#1B1D20] backdrop-blur-md border border-[#262832] shadow-[0_16px_50px_rgba(0,0,0,0.65)] flex-col overflow-hidden">
//           {/* Top Tabs Bar */}
//           <div className="shrink-0 border-b border-[#424348] px-2 flex items-center relative overflow-hidden h-[38px]">
//             <div ref={tabsRef} className="relative flex items-center gap-1 sm:gap-2">
//               {/* Animated Sliding Red Parallelogram Indicator */}
//               <div
//                 className="absolute top-0 bottom-0 bg-[#D1453E] shadow-[0_4px_20px_rgba(209,69,62,0.65)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none"
//                 style={{
//                   left: `${tabIndicatorStyle.left}px`,
//                   width: `${tabIndicatorStyle.width}px`,
//                   opacity: tabIndicatorStyle.opacity,
//                   clipPath: 'polygon(12px 0%, 100% 0%, calc(100% - 12px) 100%, 0% 100%)',
//                 }}
//               />

//               {tabsList.map((tab) => {
//                 const isActive = activeTab === tab.id;
//                 return (
//                   <button
//                     key={tab.id}
//                     data-tab-id={tab.id}
//                     type="button"
//                     onClick={() => handleSelectTab(tab.id)}
//                     className={`relative z-10 inline-flex items-center justify-center gap-2 w-[118px] sm:w-[150px] h-[38px] text-xs sm:text-[13px] tracking-wider uppercase transition-colors duration-200 cursor-pointer ${isActive
//                       ? 'text-white'
//                       : 'text-[#8b919d] hover:text-white'
//                       }`}
//                   >
//                     <img
//                       src={tab.iconSrc}
//                       alt={tab.label}
//                       className={`h-4 sm:h-[18px] w-auto max-w-[22px] object-contain transition-all duration-200 ${isActive
//                         ? 'brightness-100 opacity-100 filter drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]'
//                         : 'opacity-65 hover:opacity-100 brightness-90'
//                         }`}
//                     />
//                     <span>{tab.label}</span>
//                   </button>
//                 );
//               })}
//             </div>
//           </div>

//           {/* Bottom Options & Slider Drawer */}
//           <div className="flex-1 h-[132px] sm:h-[142px] flex items-center justify-between py-2 gap-4">
//             {/* Active Tab Content Area with Carousel Navigation */}
//             <div className="flex-1 min-h-0 flex items-center gap-2 sm:gap-3 overflow-hidden w-full">
//               {/* Left Arrow Button */}
//               <button
//                 type="button"
//                 onClick={handlePrevOption}
//                 aria-label="Previous option"
//                 className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#C6C6C7] hover:bg-white text-[#1B1D20] flex items-center justify-center shrink-0 shadow-md cursor-pointer transition-transform active:scale-90"
//               >
//                 <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
//               </button>

//               {/* Square Box Options Track covering full width */}
//               <div
//                 ref={colorSliderRef}
//                 className="flex-1 w-full flex items-center overflow-x-auto no-scrollbar pt-3 pb-8"
//               >
//                 <div
//                   className="relative flex items-center min-w-max gap-3 sm:gap-4"
//                   style={{
//                     paddingLeft: 'max(32px, calc(50% - 37px))',
//                     paddingRight: 'max(32px, calc(50% - 37px))',
//                   }}
//                 >
//                   {/* 1. ENCLOSURE TAB */}
//                   {activeTab === 'enclosure' &&
//                     enclosureOptions.map((enc, index) => {
//                       const selectedIndex = enclosureOptions.findIndex((e) => e.id === selectedEnclosure.id);
//                       const distance = Math.abs(index - selectedIndex);
//                       const isSelected = selectedEnclosure.id === enc.id;
//                       return (
//                         <div
//                           key={enc.id}
//                           data-item-id={enc.id}
//                           data-selected={isSelected ? 'true' : 'false'}
//                           className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-[transform,opacity] duration-200 ease-out will-change-transform"
//                           style={{
//                             transform: `scale(${getCarouselScale(distance, isSelected)})`,
//                             opacity: getCarouselOpacity(distance, isSelected),
//                             zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
//                           }}
//                         >
//                           <button
//                             type="button"
//                             onClick={() => {
//                               activeTargetIdsRef.current.enclosure = enc.id;
//                               setSelectedEnclosure(enc);
//                               sendEnclosureMessage(enc.id, enc.name);
//                               centerSelectedOption(enc.id);
//                             }}
//                             aria-label={`Select ${enc.name}`}
//                             className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative bg-[#1c1e24] flex items-center justify-center overflow-hidden ${isSelected
//                               ? 'border-[1px] border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
//                               : 'border-[1px] border-[#fff]/40 hover:border-white/80'
//                               }`}
//                           >
//                             <img
//                               src={tab01Img}
//                               alt={enc.name}
//                               className={`w-7 h-7 sm:w-10 sm:h-10 object-contain transition-all duration-200 ${isSelected
//                                 ? 'brightness-110 drop-shadow-[0_2px_8px_rgba(209,69,62,0.5)]'
//                                 : 'brightness-90 opacity-80'
//                                 }`}
//                             />
//                             <span className="absolute bottom-1 right-1 text-[8px] sm:text-[9px] font-bold px-1 rounded-xs bg-black/85 text-[#D1453E] leading-tight">
//                               +${enc.price}
//                             </span>
//                           </button>
//                           <div
//                             className={`absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${isSelected ? 'opacity-100' : 'opacity-0 select-none'
//                               }`}
//                           >
//                             <span className="text-white text-xs sm:text-[11px] tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
//                               {enc.name} (+${enc.price})
//                             </span>
//                           </div>
//                         </div>
//                       );
//                     })}

//                   {/* 2. COLOR TAB */}
//                   {activeTab === 'color' &&
//                     colorOptions.map((color, index) => {
//                       const selectedIndex = colorOptions.findIndex((c) => c.id === selectedColor.id);
//                       const distance = Math.abs(index - selectedIndex);
//                       const isSelected = selectedColor.id === color.id;
//                       return (
//                         <div
//                           key={color.id}
//                           data-item-id={color.id}
//                           data-selected={isSelected ? 'true' : 'false'}
//                           className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-[transform,opacity] duration-200 ease-out will-change-transform"
//                           style={{
//                             transform: `scale(${getCarouselScale(distance, isSelected)})`,
//                             opacity: getCarouselOpacity(distance, isSelected),
//                             zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
//                           }}
//                         >
//                           <button
//                             type="button"
//                             onClick={() => {
//                               activeTargetIdsRef.current.color = color.id;
//                               setSelectedColor(color);
//                               sendColorMessage(color.id, 'metallic', color.name);
//                               centerSelectedOption(color.id);
//                             }}
//                             aria-label={`Select ${color.name}`}
//                             className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative ${isSelected
//                               ? 'border-[1px] border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
//                               : 'border-[1px] border-[#fff]/50 hover:border-white/80'
//                               }`}
//                             style={{ backgroundColor: color.hex }}
//                           />
//                           <div
//                             className={`absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${isSelected ? 'opacity-100' : 'opacity-0 select-none'
//                               }`}
//                           >
//                             <span className="text-white text-xs sm:text-[11px] font-semibold tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
//                               {color.name}
//                             </span>
//                           </div>
//                         </div>
//                       );
//                     })}

//                   {/* 3. SEATS TAB */}
//                   {activeTab === 'seats' &&
//                     seatOptions.map((seat, index) => {
//                       const selectedIndex = seatOptions.findIndex((s) => s.id === selectedSeats.id);
//                       const distance = Math.abs(index - selectedIndex);
//                       const isSelected = selectedSeats.id === seat.id;
//                       return (
//                         <div
//                           key={seat.id}
//                           data-item-id={seat.id}
//                           data-selected={isSelected ? 'true' : 'false'}
//                           className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-[transform,opacity] duration-200 ease-out will-change-transform"
//                           style={{
//                             transform: `scale(${getCarouselScale(distance, isSelected)})`,
//                             opacity: getCarouselOpacity(distance, isSelected),
//                             zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
//                           }}
//                         >
//                           <button
//                             type="button"
//                             onClick={() => {
//                               activeTargetIdsRef.current.seats = seat.id;
//                               setSelectedSeats(seat);
//                               sendInteriorMessage(seat.id, seat.name);
//                               centerSelectedOption(seat.id);
//                             }}
//                             aria-label={`Select ${seat.name}`}
//                             className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative flex items-center justify-center overflow-hidden ${isSelected
//                               ? 'border-[1px] border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
//                               : 'border-[1px] border-[#fff]/40 hover:border-white/80'
//                               }`}
//                             style={{
//                               background:
//                                 seat.id === 'crimson-black'
//                                   ? 'linear-gradient(135deg, #731f24 50%, #1c1c1e 50%)'
//                                   : seat.swatchHex,
//                             }}
//                           >
//                             <img
//                               src={tab03Img}
//                               alt=""
//                               className="w-5 h-5 sm:w-7 sm:h-7 object-contain opacity-40 filter brightness-150 drop-shadow pointer-events-none"
//                             />
//                             {seat.price > 0 && (
//                               <span className="absolute bottom-1 right-1 text-[8px] sm:text-[9px] font-bold px-1 rounded-xs bg-black/85 text-[#D1453E] leading-tight">
//                                 +${seat.price}
//                               </span>
//                             )}
//                           </button>
//                           <div
//                             className={`absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${isSelected ? 'opacity-100' : 'opacity-0 select-none'
//                               }`}
//                           >
//                             <span className="text-white text-xs sm:text-[11px] tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
//                               {seat.name} {seat.price > 0 ? `(+${seat.price})` : '(Included)'}
//                             </span>
//                           </div>
//                         </div>
//                       );
//                     })}

//                   {/* 4. WHEELS TAB */}
//                   {activeTab === 'wheels' &&
//                     wheelOptions.map((wh, index) => {
//                       const selectedIndex = wheelOptions.findIndex((w) => w.id === selectedWheel.id);
//                       const distance = Math.abs(index - selectedIndex);
//                       const isSelected = selectedWheel.id === wh.id;
//                       return (
//                         <div
//                           key={wh.id}
//                           data-item-id={wh.id}
//                           data-selected={isSelected ? 'true' : 'false'}
//                           className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-[transform,opacity] duration-200 ease-out will-change-transform"
//                           style={{
//                             transform: `scale(${getCarouselScale(distance, isSelected)})`,
//                             opacity: getCarouselOpacity(distance, isSelected),
//                             zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
//                           }}
//                         >
//                           <button
//                             type="button"
//                             onClick={() => {
//                               activeTargetIdsRef.current.wheels = wh.id;
//                               setSelectedWheel(wh);
//                               sendRimMessage(wh.id, wh.name);
//                               centerSelectedOption(wh.id);
//                             }}
//                             aria-label={`Select ${wh.name}`}
//                             className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative bg-[#181a1f] flex items-center justify-center overflow-hidden ${isSelected
//                               ? 'border-[1px] border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
//                               : 'border-[1px] border-[#fff]/40 hover:border-white/80'
//                               }`}
//                           >
//                             <div
//                               className="w-7 h-7 sm:w-10 sm:h-10 rounded-full border border-white/30 flex items-center justify-center shadow-inner"
//                               style={{ backgroundColor: wh.swatchHex }}
//                             >
//                               <img
//                                 src={tab04Img}
//                                 alt=""
//                                 className="w-4 h-4 sm:w-6 sm:h-6 object-contain filter invert opacity-90"
//                               />
//                             </div>
//                             <span className="absolute top-1 left-1 text-[8px] sm:text-[9px] font-bold px-1 rounded-xs bg-black/85 text-white/90 leading-tight">
//                               {wh.size}
//                             </span>
//                             {wh.price > 0 && (
//                               <span className="absolute bottom-1 right-1 text-[8px] sm:text-[9px] font-bold px-1 rounded-xs bg-black/85 text-[#D1453E] leading-tight">
//                                 +${wh.price}
//                               </span>
//                             )}
//                           </button>
//                           <div
//                             className={`absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${isSelected ? 'opacity-100' : 'opacity-0 select-none'
//                               }`}
//                           >
//                             <span className="text-white text-xs sm:text-[11px] tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
//                               {wh.name} {wh.price > 0 ? `(+${wh.price})` : '(Included)'}
//                             </span>
//                           </div>
//                         </div>
//                       );
//                     })}

//                   {/* 5. ACCESSORIES TAB */}
//                   {activeTab === 'accessories' &&
//                     ACCESSORY_OPTIONS.map((acc, index) => {
//                       const selectedIndex = ACCESSORY_OPTIONS.findIndex((a) => a.id === focusedAccessoryId);
//                       const distance = Math.abs(index - selectedIndex);
//                       const isSelected = focusedAccessoryId === acc.id;
//                       const isChecked = selectedAccessories.includes(acc.id);
//                       const AccIcon = acc.icon;
//                       return (
//                         <div
//                           key={acc.id}
//                           data-item-id={acc.id}
//                           data-selected={isSelected ? 'true' : 'false'}
//                           className="relative z-10 flex flex-col items-center shrink-0 origin-center transition-[transform,opacity] duration-200 ease-out will-change-transform"
//                           style={{
//                             transform: `scale(${getCarouselScale(distance, isSelected)})`,
//                             opacity: getCarouselOpacity(distance, isSelected),
//                             zIndex: isSelected ? 30 : Math.max(1, 20 - distance),
//                           }}
//                         >
//                           <button
//                             type="button"
//                             onClick={() => {
//                               toggleAccessory(acc.id);
//                               centerSelectedOption(acc.id);
//                             }}
//                             aria-label={`Toggle ${acc.name}`}
//                             className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative bg-[#1c1e24] flex items-center justify-center overflow-hidden ${isSelected
//                               ? 'border-[1px] border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
//                               : 'border-[1px] border-[#fff]/40 hover:border-white/80'
//                               }`}
//                           >
//                             <AccIcon
//                               className={`w-6 h-6 sm:w-8 sm:h-8 transition-colors duration-200 ${isChecked ? 'text-white' : 'text-gray-300'
//                                 }`}
//                             />
//                             {isChecked && (
//                               <span className="absolute top-1 left-1 w-3.5 h-3.5 bg-[#D1453E] text-white flex items-center justify-center text-[9px] shadow-sm">
//                                 <Check className="w-2.5 h-2.5 stroke-[3]" />
//                               </span>
//                             )}
//                             <span className="absolute bottom-1 right-1 text-[8px] sm:text-[9px] font-bold px-1 rounded-xs bg-black/85 text-[#D1453E] leading-tight">
//                               +${acc.price}
//                             </span>
//                           </button>
//                           <div
//                             className={`absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${isSelected ? 'opacity-100' : 'opacity-0 select-none'
//                               }`}
//                           >
//                             <span className="text-white text-xs sm:text-[11px] tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
//                               {acc.name} (+${acc.price})
//                             </span>
//                           </div>
//                         </div>
//                       );
//                     })}
//                 </div>
//               </div>

//               {/* Right Arrow Button */}
//               <button
//                 type="button"
//                 onClick={handleNextOption}
//                 aria-label="Next option"
//                 className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#C6C6C7] hover:bg-white text-[#1B1D20] flex items-center justify-center shrink-0 shadow-md cursor-pointer transition-transform active:scale-90"
//               >
//                 <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
//               </button>
//             </div>

//             {/* Right Action Column: Body color + Next Button */}
//             <div className="shrink-0 flex flex-col items-start justify-center pl-4 sm:pl-6 border-l border-[#424348] min-w-[190px] sm:min-w-[220px]">
//               <span className="text-white text-[15px] sm:text-lg tracking-tight mb-1.5">
//                 {activeTab === 'color'
//                   ? 'Body color'
//                   : activeTab === 'enclosure'
//                     ? 'Enclosure'
//                     : activeTab === 'seats'
//                       ? 'Seat Style'
//                       : activeTab === 'wheels'
//                         ? 'Wheel Package'
//                         : 'Accessories'}
//               </span>
//               <button
//                 type="button"
//                 onClick={handleNextTab}
//                 className="inline-flex w-full items-center justify-center gap-2 bg-[#D1453E] hover:bg-[#b8312a] text-white px-7 sm:px-9 py-2.5 text-sm  tracking-wide transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer group"
//               >
//                 <span>{activeTab === 'accessories' ? 'Review Build' : 'Next'}</span>
//                 <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2.5} />
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* Mobile Dedicated Customizer Bar (visible on mobile, hidden on md+) - Exact match to reference screenshot */}
//         <div className="flex md:hidden flex-col w-full bg-[#1B1D20] border-t border-[#262832] shadow-[0_-8px_30px_rgba(0,0,0,0.6)] pointer-events-auto overflow-hidden">
//           {/* 1. Mobile 5-Tab Bar */}
//           <div className="grid grid-cols-5 w-full bg-[#16171b] border-b border-[#2e313b]">
//             {tabsList.map((tab) => {
//               const isActive = activeTab === tab.id;
//               const tabLabel = tab.id === 'accessories' ? 'Accs' : tab.label;
//               return (
//                 <button
//                   key={tab.id}
//                   type="button"
//                   onClick={() => handleSelectTab(tab.id)}
//                   className={`relative flex flex-col items-center justify-center py-2 px-1 text-[10px] font-semibold transition-all cursor-pointer ${
//                     isActive
//                       ? 'bg-[#D1453E] text-white shadow-md'
//                       : 'bg-transparent text-[#8b919d] hover:text-white'
//                   }`}
//                   style={
//                     isActive
//                       ? {
//                           clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
//                         }
//                       : undefined
//                   }
//                 >
//                   <img
//                     src={tab.iconSrc}
//                     alt={tabLabel}
//                     className={`w-4 h-4 object-contain mb-1 transition-all ${
//                       isActive ? 'brightness-100 opacity-100' : 'opacity-65 brightness-90'
//                     }`}
//                   />
//                   <span className="tracking-wide leading-none">{tabLabel}</span>
//                 </button>
//               );
//             })}
//           </div>

//           {/* 2. Sub-Category / Style Filter Toggle (Active on Enclosure tab) */}
//           {activeTab === 'enclosure' && (
//             <div className="flex items-center justify-center pt-2 pb-1">
//               <div className="inline-flex bg-[#14161a] border border-[#353842] p-0.5 rounded-none">
//                 <button
//                   type="button"
//                   onClick={() => setEnclosureSubTab('style')}
//                   className={`px-4 py-1 text-[11px] uppercase font-bold tracking-wider transition-all cursor-pointer ${
//                     enclosureSubTab === 'style'
//                       ? 'bg-[#D1453E] text-white shadow-sm'
//                       : 'bg-transparent text-gray-400 hover:text-white'
//                   }`}
//                 >
//                   Style
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => handleSelectTab('color')}
//                   className={`px-4 py-1 text-[11px] uppercase font-bold tracking-wider transition-all cursor-pointer ${
//                     enclosureSubTab === 'color'
//                       ? 'bg-[#D1453E] text-white'
//                       : 'bg-white text-[#1B1D20] hover:bg-gray-100'
//                   }`}
//                 >
//                   Color
//                 </button>
//               </div>
//             </div>
//           )}

//           {/* 3. Option Selection Cards */}
//           <div className="px-3 py-2 w-full">
//             {/* ENCLOSURE TAB: 3 Cards matching screenshot */}
//             {activeTab === 'enclosure' && (
//               <div className="grid grid-cols-3 gap-2 w-full">
//                 {enclosureOptions.slice(0, 3).map((enc) => {
//                   const isSelected = selectedEnclosure.id === enc.id;
//                   const shortName =
//                     enc.id === 'standard'
//                       ? '3 Sided'
//                       : enc.id === 'all-weather'
//                       ? 'Over the Top'
//                       : 'Cab System';
//                   return (
//                     <button
//                       key={enc.id}
//                       type="button"
//                       onClick={() => {
//                         setSelectedEnclosure(enc);
//                         sendEnclosureMessage(enc.id, enc.name);
//                       }}
//                       className={`relative flex flex-col items-center justify-between p-2 min-h-[96px] bg-[#212328] transition-all cursor-pointer ${
//                         isSelected
//                           ? 'border border-[#D1453E] shadow-[0_0_12px_rgba(209,69,62,0.45)]'
//                           : 'border border-[#383b45] hover:border-gray-500'
//                       }`}
//                     >
//                       {/* Checkbox indicator in top-right */}
//                       <div
//                         className={`absolute top-1.5 right-1.5 w-3.5 h-3.5 flex items-center justify-center transition-colors ${
//                           isSelected
//                             ? 'bg-[#D1453E] border border-[#D1453E] text-white'
//                             : 'border border-gray-500/70 bg-transparent'
//                         }`}
//                       >
//                         {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
//                       </div>

//                       {/* Enclosure Cart Thumbnail */}
//                       <div className="w-full h-11 flex items-center justify-center my-1 overflow-hidden">
//                         <img
//                           src={cartEnclosureImg}
//                           alt={enc.name}
//                           className="h-full w-auto object-contain drop-shadow"
//                         />
//                       </div>

//                       {/* Label at bottom */}
//                       <span className="text-[11px] text-white font-medium text-center truncate w-full tracking-tight">
//                         {shortName}
//                       </span>
//                     </button>
//                   );
//                 })}
//               </div>
//             )}

//             {/* COLOR TAB: Horizontal Scroll Swatches */}
//             {activeTab === 'color' && (
//               <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-1">
//                 {colorOptions.map((color) => {
//                   const isSelected = selectedColor.id === color.id;
//                   return (
//                     <button
//                       key={color.id}
//                       type="button"
//                       onClick={() => {
//                         setSelectedColor(color);
//                         sendColorMessage(color.id, 'metallic', color.name);
//                       }}
//                       className={`relative flex flex-col items-center justify-between p-1.5 min-w-[70px] max-w-[75px] shrink-0 min-h-[85px] bg-[#212328] transition-all cursor-pointer ${
//                         isSelected
//                           ? 'border border-[#D1453E] shadow-[0_0_12px_rgba(209,69,62,0.45)]'
//                           : 'border border-[#383b45] hover:border-gray-500'
//                       }`}
//                     >
//                       {/* Checkbox indicator */}
//                       <div
//                         className={`absolute top-1 right-1 w-3 h-3 flex items-center justify-center ${
//                           isSelected
//                             ? 'bg-[#D1453E] border border-[#D1453E] text-white'
//                             : 'border border-gray-500/70 bg-transparent'
//                         }`}
//                       >
//                         {isSelected && <Check className="w-2 h-2 stroke-[3]" />}
//                       </div>

//                       {/* Color Swatch */}
//                       <div
//                         className="w-8 h-8 rounded-xs my-1 shadow-inner border border-white/25"
//                         style={{ backgroundColor: color.hex }}
//                       />

//                       {/* Label */}
//                       <span className="text-[10px] text-white font-medium text-center truncate w-full">
//                         {color.name}
//                       </span>
//                     </button>
//                   );
//                 })}
//               </div>
//             )}

//             {/* SEATS TAB: 4 Seat Cards */}
//             {activeTab === 'seats' && (
//               <div className="grid grid-cols-4 gap-1.5 w-full">
//                 {seatOptions.map((seat) => {
//                   const isSelected = selectedSeats.id === seat.id;
//                   return (
//                     <button
//                       key={seat.id}
//                       type="button"
//                       onClick={() => {
//                         setSelectedSeats(seat);
//                         sendInteriorMessage(seat.id, seat.name);
//                       }}
//                       className={`relative flex flex-col items-center justify-between p-1.5 min-h-[92px] bg-[#212328] transition-all cursor-pointer ${
//                         isSelected
//                           ? 'border border-[#D1453E] shadow-[0_0_12px_rgba(209,69,62,0.45)]'
//                           : 'border border-[#383b45] hover:border-gray-500'
//                       }`}
//                     >
//                       {/* Checkbox indicator */}
//                       <div
//                         className={`absolute top-1 right-1 w-3 h-3 flex items-center justify-center ${
//                           isSelected
//                             ? 'bg-[#D1453E] border border-[#D1453E] text-white'
//                             : 'border border-gray-500/70 bg-transparent'
//                         }`}
//                       >
//                         {isSelected && <Check className="w-2 h-2 stroke-[3]" />}
//                       </div>

//                       {/* Seat Swatch */}
//                       <div
//                         className="w-8 h-8 rounded-xs my-1 shadow-inner border border-white/25 flex items-center justify-center"
//                         style={{
//                           background:
//                             seat.id === 'crimson-black'
//                               ? 'linear-gradient(135deg, #731f24 50%, #1c1c1e 50%)'
//                               : seat.swatchHex,
//                         }}
//                       >
//                         <img
//                           src={tab03Img}
//                           alt=""
//                           className="w-4 h-4 opacity-40 filter brightness-150 drop-shadow"
//                         />
//                       </div>

//                       {/* Label & Price */}
//                       <div className="w-full text-center">
//                         <span className="text-[9.5px] text-white font-medium block truncate leading-tight">
//                           {seat.displayName || seat.colorName}
//                         </span>
//                         <span className="text-[9px] text-[#D1453E] font-bold block">
//                           {seat.price > 0 ? `+$${seat.price}` : 'Free'}
//                         </span>
//                       </div>
//                     </button>
//                   );
//                 })}
//               </div>
//             )}

//             {/* WHEELS TAB: 4 Wheel Cards */}
//             {activeTab === 'wheels' && (
//               <div className="grid grid-cols-4 gap-1.5 w-full">
//                 {wheelOptions.map((wh) => {
//                   const isSelected = selectedWheel.id === wh.id;
//                   return (
//                     <button
//                       key={wh.id}
//                       type="button"
//                       onClick={() => {
//                         setSelectedWheel(wh);
//                         sendRimMessage(wh.id, wh.name);
//                       }}
//                       className={`relative flex flex-col items-center justify-between p-1.5 min-h-[92px] bg-[#212328] transition-all cursor-pointer ${
//                         isSelected
//                           ? 'border border-[#D1453E] shadow-[0_0_12px_rgba(209,69,62,0.45)]'
//                           : 'border border-[#383b45] hover:border-gray-500'
//                       }`}
//                     >
//                       {/* Size Badge */}
//                       <span className="absolute top-1 left-1 text-[8px] font-bold px-1 rounded-xs bg-black/85 text-white/90 leading-tight">
//                         {wh.size}
//                       </span>

//                       {/* Checkbox indicator */}
//                       <div
//                         className={`absolute top-1 right-1 w-3 h-3 flex items-center justify-center ${
//                           isSelected
//                             ? 'bg-[#D1453E] border border-[#D1453E] text-white'
//                             : 'border border-gray-500/70 bg-transparent'
//                         }`}
//                       >
//                         {isSelected && <Check className="w-2 h-2 stroke-[3]" />}
//                       </div>

//                       {/* Wheel Circle */}
//                       <div
//                         className="w-8 h-8 rounded-full my-1 shadow-inner border border-white/30 flex items-center justify-center"
//                         style={{ backgroundColor: wh.swatchHex }}
//                       >
//                         <img
//                           src={tab04Img}
//                           alt=""
//                           className="w-4 h-4 object-contain filter invert opacity-90"
//                         />
//                       </div>

//                       {/* Label & Price */}
//                       <div className="w-full text-center">
//                         <span className="text-[9.5px] text-white font-medium block truncate leading-tight">
//                           {wh.displayName || wh.name}
//                         </span>
//                         <span className="text-[9px] text-[#D1453E] font-bold block">
//                           {wh.price > 0 ? `+$${wh.price}` : 'Free'}
//                         </span>
//                       </div>
//                     </button>
//                   );
//                 })}
//               </div>
//             )}

//             {/* ACCESSORIES TAB: Horizontal Scroll Cards */}
//             {activeTab === 'accessories' && (
//               <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-1">
//                 {ACCESSORY_OPTIONS.map((acc) => {
//                   const isChecked = selectedAccessories.includes(acc.id);
//                   const AccIcon = acc.icon;
//                   return (
//                     <button
//                       key={acc.id}
//                       type="button"
//                       onClick={() => toggleAccessory(acc.id)}
//                       className={`relative flex flex-col items-center justify-between p-1.5 min-w-[76px] max-w-[80px] shrink-0 min-h-[92px] bg-[#212328] transition-all cursor-pointer ${
//                         isChecked
//                           ? 'border border-[#D1453E] shadow-[0_0_12px_rgba(209,69,62,0.45)]'
//                           : 'border border-[#383b45] hover:border-gray-500'
//                       }`}
//                     >
//                       {/* Checkbox indicator */}
//                       <div
//                         className={`absolute top-1 right-1 w-3 h-3 flex items-center justify-center ${
//                           isChecked
//                             ? 'bg-[#D1453E] border border-[#D1453E] text-white'
//                             : 'border border-gray-500/70 bg-transparent'
//                         }`}
//                       >
//                         {isChecked && <Check className="w-2 h-2 stroke-[3]" />}
//                       </div>

//                       {/* Acc Icon */}
//                       <AccIcon className="w-6 h-6 text-white my-1" />

//                       {/* Label & Price */}
//                       <div className="w-full text-center">
//                         <span className="text-[9.5px] text-white font-medium block truncate">
//                           {acc.name}
//                         </span>
//                         <span className="text-[9px] text-[#D1453E] font-bold block">
//                           +${acc.price}
//                         </span>
//                       </div>
//                     </button>
//                   );
//                 })}
//               </div>
//             )}
//           </div>

//           {/* 4. Full-Width Next Button */}
//           <div className="px-3 pb-2.5 pt-1">
//             <button
//               type="button"
//               onClick={handleNextTab}
//               className="w-full bg-[#D1453E] hover:bg-[#b8312a] text-white py-2.5 px-4 font-bold text-sm tracking-wide flex items-center justify-center gap-2 rounded-none transition-all active:scale-[0.99] cursor-pointer shadow-md group"
//             >
//               <span>{activeTab === 'accessories' ? 'Review Build' : 'Next'}</span>
//               <ArrowRight className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Visualizer Source Settings Modal */}
//       <IframeSettingsModal
//         isOpen={isIframeModalOpen}
//         onClose={() => setIsIframeModalOpen(false)}
//         useIframe={useIframe}
//         setUseIframe={setUseIframe}
//         iframeUrl={iframeUrl}
//         setIframeUrl={setIframeUrl}
//       />

//       {/* Cart Side Drawer */}
//       <CartDrawer
//         isOpen={isCartDrawerOpen}
//         onClose={() => setIsCartDrawerOpen(false)}
//         brand={brand}
//         totalPrice={totalPrice}
//         cartImage={cart01}
//         cartTitle={selectedEnclosure.id === 'standard' ? 'Golf Cart - 3 Sided' : `${brand.name} - ${selectedEnclosure.name}`}
//         configurationItems={configurationItems}
//         onSaveBuild={onSaveBuild}
//         onProceedToCheckout={() => {
//           setIsCartDrawerOpen(false);
//           showToast(`Proceeding to checkout for ${brand.name} ($${totalPrice.toLocaleString()})!`);
//         }}
//         onClearCart={() => {
//           setSelectedAccessories([]);
//           showToast('Cart cleared!');
//         }}
//       />

//       {/* Floating Status Toast */}
//       {toastMessage && (
//         <div
//           className="fixed bottom-28 right-6 bg-[#181a1e] text-white py-2.5 px-4 rounded-sm text-xs sm:text-sm font-medium flex items-center gap-2.5 shadow-2xl z-50 border-l-4 border-[#D1453E]"
//           role="status"
//           aria-live="polite"
//         >
//           <Check className="w-4 h-4 text-[#D1453E] shrink-0" strokeWidth={2.5} />
//           <span>{toastMessage}</span>
//         </div>
//       )}
//     </div>
//   );
// };

// export default CustomizerPage;
import React, { useState, useRef, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import type { BrandOption } from './BrandSelector';
import { getBrandByParam } from './BrandSelector';
import IframeSettingsModal from './IframeSettingsModal';
import CartDrawer, { type ConfigurationSummaryItem } from './CartDrawer';
import {
  getModelConfig,
  type CartColorConfig,
  type CartEnclosureConfig,
  type CartSeatConfig,
  type CartWheelConfig,
} from '../data';

import cart01 from '../assets/cart01.png';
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
import EnvWhite from '../assets/EnvWhite.png';
import StudioWhite from '../assets/StudioWhite.png';

import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Check,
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

export type ColorOption = CartColorConfig;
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
  const modelConfig = getModelConfig(brand.id);
  const colorOptions = modelConfig.colors;
  const enclosureOptions = modelConfig.enclosures;
  const seatOptions = modelConfig.seats;
  const wheelOptions = modelConfig.wheels;
  const basePrice = modelConfig.pricing.basePrice;

  const onBack = propOnBack || (() => navigate('/'));
  const onSaveBuild = propOnSaveBuild || (() => {
    showToast(`Build configuration saved for ${brand.name}!`);
  });

  // Dynamic Page Title
  useEffect(() => {
    document.title = `${brand.name} Customizer | Golf Carts Modified`;
  }, [brand.name]);

  const [activeTab, setActiveTab] = useState<TabType>('enclosure');
  const [enclosureSubTab, setEnclosureSubTab] = useState<'style' | 'color'>('style');
  const [selectedColor, setSelectedColor] = useState<ColorOption>(() => {
    return colorOptions.find((c) => c.id === modelConfig.defaults.colorId) || colorOptions[0];
  });
  const [selectedEnclosure, setSelectedEnclosure] = useState<EnclosureOption>(() => {
    return enclosureOptions.find((e) => e.id === modelConfig.defaults.enclosureId) || enclosureOptions[0];
  });
  const [selectedSeats, setSelectedSeats] = useState<SeatOption>(() => {
    return seatOptions.find((s) => s.id === modelConfig.defaults.seatId) || seatOptions[0];
  });
  const [selectedWheel, setSelectedWheel] = useState<WheelOption>(() => {
    return wheelOptions.find((w) => w.id === modelConfig.defaults.wheelId) || wheelOptions[0];
  });
  const [selectedAccessories, setSelectedAccessories] = useState<string[]>(modelConfig.defaults.accessoryIds);
  const [focusedAccessoryId, setFocusedAccessoryId] = useState<string>(modelConfig.defaults.accessoryIds[0] || 'rear-seat');

  // Synchronize when brand changes
  const activeTargetIdsRef = useRef({
    enclosure: modelConfig.defaults.enclosureId,
    color: modelConfig.defaults.colorId,
    seats: modelConfig.defaults.seatId,
    wheels: modelConfig.defaults.wheelId,
    accessories: modelConfig.defaults.accessoryIds[0] || 'rear-seat',
  });

  useEffect(() => {
    const config = getModelConfig(brand.id);
    const defColor = config.colors.find((c) => c.id === config.defaults.colorId) || config.colors[0];
    const defEnclosure = config.enclosures.find((e) => e.id === config.defaults.enclosureId) || config.enclosures[0];
    const defSeats = config.seats.find((s) => s.id === config.defaults.seatId) || config.seats[0];
    const defWheel = config.wheels.find((w) => w.id === config.defaults.wheelId) || config.wheels[0];

    activeTargetIdsRef.current = {
      enclosure: defEnclosure.id,
      color: defColor.id,
      seats: defSeats.id,
      wheels: defWheel.id,
      accessories: config.defaults.accessoryIds[0] || 'rear-seat',
    };

    setSelectedColor(defColor);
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
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Carousel ref
  const colorSliderRef = useRef<HTMLDivElement>(null);
  const scrollAnimRef = useRef<number | null>(null);
  const targetScrollLeftRef = useRef<number | null>(null);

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
  useEffect(() => {
    sendStartupSequence(brand.name, selectedColor.id, undefined, 15000);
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

  // Auto-center selected option when tab changes, option changes, or page loads
  useEffect(() => {
    centerSelectedOption();
  }, [
    activeTab,
    selectedColor.id,
    selectedEnclosure.id,
    selectedSeats.id,
    selectedWheel.id,
    focusedAccessoryId,
    brand.id,
  ]);

  useEffect(() => {
    const handleResize = () => centerSelectedOption(undefined, true);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getCarouselScale = (distance: number, isSelected: boolean) => {
    if (isSelected) return '1.14';
    if (distance === 1) return '0.92';
    if (distance === 2) return '0.78';
    if (distance === 3) return '0.66';
    return '0.55';
  };

  const getCarouselOpacity = (distance: number, isSelected: boolean) => {
    if (isSelected) return 1;
    if (distance === 1) return 0.82;
    if (distance === 2) return 0.48;
    if (distance === 3) return 0.25;
    return 0.12;
  };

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
      sendMapMessage('GolfCourse');
      showToast('Switched to Golf Course view');
    } else {
      setSelectedOption('studio');
      try { sessionStorage.setItem('bean_env', 'studio'); } catch { }
      sendMapMessage('Studio');
      showToast('Switched to Studio view');
    }
  };

  const handleNextTab = () => {
    const currentIndex = tabsList.findIndex((t) => t.id === activeTab);
    if (currentIndex < tabsList.length - 1) {
      handleSelectTab(tabsList[currentIndex + 1].id);
    } else {
      setIsCartDrawerOpen(true);
    }
  };

  const smoothScrollTo = (targetLeft: number, customDuration?: number) => {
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
      return;
    }

    targetScrollLeftRef.current = targetLeft;

    // Dynamic duration: snappy for 1-step, graceful for wide jumps / wrap-around
    const absDist = Math.abs(distance);
    const duration = customDuration ?? (
      absDist > 500
        ? 420 // graceful sweep for full wrap-around rotation
        : Math.min(300, Math.max(190, Math.round(190 + absDist * 0.16)))
    );
    const startTime = performance.now();

    const step = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Silky smooth S-curve (easeInOutCubic): zero initial shock, gentle landing
      const ease = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      container.scrollLeft = startLeft + distance * ease;

      if (progress < 1) {
        scrollAnimRef.current = requestAnimationFrame(step);
      } else {
        container.scrollLeft = targetLeft;
        scrollAnimRef.current = null;
        targetScrollLeftRef.current = null;
      }
    };

    scrollAnimRef.current = requestAnimationFrame(step);
  };

  const centerSelectedOption = (targetId?: string, immediate = false) => {
    if (!colorSliderRef.current) return;
    const container = colorSliderRef.current;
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
      const currentId = activeTargetIdsRef.current.enclosure;
      const idx = enclosureOptions.findIndex((e) => e.id === currentId);
      const prevIdx = (idx - 1 + enclosureOptions.length) % enclosureOptions.length;
      const prev = enclosureOptions[prevIdx];
      activeTargetIdsRef.current.enclosure = prev.id;
      setSelectedEnclosure(prev);
      sendEnclosureMessage(prev.id, prev.name);
      centerSelectedOption(prev.id);
    } else if (activeTab === 'color') {
      const currentId = activeTargetIdsRef.current.color;
      const idx = colorOptions.findIndex((c) => c.id === currentId);
      const prevIdx = (idx - 1 + colorOptions.length) % colorOptions.length;
      const prev = colorOptions[prevIdx];
      activeTargetIdsRef.current.color = prev.id;
      setSelectedColor(prev);
      sendColorMessage(prev.id, 'metallic', prev.name);
      centerSelectedOption(prev.id);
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
      const currentId = activeTargetIdsRef.current.enclosure;
      const idx = enclosureOptions.findIndex((e) => e.id === currentId);
      const nextIdx = (idx + 1) % enclosureOptions.length;
      const next = enclosureOptions[nextIdx];
      activeTargetIdsRef.current.enclosure = next.id;
      setSelectedEnclosure(next);
      sendEnclosureMessage(next.id, next.name);
      centerSelectedOption(next.id);
    } else if (activeTab === 'color') {
      const currentId = activeTargetIdsRef.current.color;
      const idx = colorOptions.findIndex((c) => c.id === currentId);
      const nextIdx = (idx + 1) % colorOptions.length;
      const next = colorOptions[nextIdx];
      activeTargetIdsRef.current.color = next.id;
      setSelectedColor(next);
      sendColorMessage(next.id, 'metallic', next.name);
      centerSelectedOption(next.id);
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

  const totalPrice =
    basePrice +
    selectedEnclosure.price +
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
      value: selectedEnclosure.sides || (selectedEnclosure.id === 'standard' ? '3 Sided' : selectedEnclosure.name),
      onRemove: () => {
        setSelectedEnclosure(enclosureOptions[0]);
        sendEnclosureMessage(enclosureOptions[0].id, enclosureOptions[0].name);
        showToast('Enclosure reset to standard');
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
                    <div className="absolute bottom-7 w-[70%] h-8 rounded-[50%] blur-xl bg-black/60 pointer-events-none" />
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

      {/* Floating Bottom Section (Environment Toggle directly on top of Customization Card) */}
      <div className="absolute bottom-0 md:bottom-7 left-0 right-0 w-full px-0 md:px-6 z-30 pointer-events-none flex flex-col items-center md:items-start gap-1.5 md:gap-2.5">
        {/* Environment Toggle (Studio / Golf Course) - Animated Segmented Slider */}
        <div
          id="tour-env-toggle"
          className="pointer-events-auto select-none self-center md:self-start mb-1 md:mb-0"
        >
          <div
            className="relative flex items-center bg-[#1B1D20] shadow-[0_8px_30px_rgba(0,0,0,0.25)] h-[29px] sm:h-[38px] min-w-[280px] sm:min-w-[310px] overflow-hidden"
            role="group"
            aria-label="Toggle Environment"
          >
            {/* Sliding Solid Red Active Background Indicator */}
            <div
              className={`absolute top-0 bottom-0 left-0 w-1/2 bg-[#D2453E] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none ${selectedOption === 'environment' ? 'translate-x-full' : 'translate-x-0'
                }`}
            />

            {/* Studio Option Button */}
            <button
              type="button"
              onClick={() => handleEnvToggle(false)}
              aria-pressed={selectedOption === 'studio'}
              className={`group relative z-10 w-1/2 h-full flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 cursor-pointer select-none transition-colors duration-200 active:scale-[0.98] ${selectedOption === 'studio' ? 'text-white' : 'text-[#8b919d]'}`}
            >
              <img
                src={StudioWhite}
                alt="Studio"
                className="w-4 h-4 sm:w-[18px] sm:h-[18px] object-contain shrink-0 transition-opacity duration-200"
              />
              <span className="text-xs uppercase sm:text-sm md:text-[12px] tracking-wide whitespace-nowrap">
                Studio
              </span>
            </button>

            {/* Golf Course / Environment Option Button */}
            <button
              type="button"
              onClick={() => handleEnvToggle(true)}
              aria-pressed={selectedOption === 'environment'}
              className={`group relative z-10 w-1/2 h-full flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 cursor-pointer select-none transition-colors duration-200 active:scale-[0.98] ${selectedOption === 'environment' ? 'text-white' : 'text-[#8b919d]'}`}
            >
              <img
                src={EnvWhite}
                alt="Golf Course"
                className="w-4 h-4 sm:w-[18px] sm:h-[18px] object-contain shrink-0 transition-opacity duration-200"
              />
              <span className="text-xs uppercase sm:text-sm md:text-[12px] tracking-wide whitespace-nowrap">
                Golf Course
              </span>
            </button>
          </div>
        </div>

        {/* Desktop Floating Customizer Bar (hidden on mobile, visible on md+) */}
        <div className="hidden md:flex w-full px-4 sm:px-6 pointer-events-auto bg-[#1B1D20] backdrop-blur-md border border-[#262832] shadow-[0_16px_50px_rgba(0,0,0,0.65)] flex-col overflow-hidden">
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
                    className={`relative z-10 inline-flex items-center justify-center gap-2 w-[118px] sm:w-[150px] h-[38px] text-xs sm:text-[13px] tracking-wider uppercase transition-colors duration-200 cursor-pointer ${isActive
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
          <div className="flex-1 h-[132px] sm:h-[142px] flex items-center justify-between py-2 gap-4">
            {/* Active Tab Content Area with Carousel Navigation */}
            <div className="flex-1 min-h-0 flex items-center gap-2 sm:gap-3 overflow-hidden w-full">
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
                className="flex-1 w-full flex items-center overflow-x-auto no-scrollbar pt-3 pb-8"
              >
                <div
                  className="relative flex items-center min-w-max gap-3 sm:gap-4"
                  style={{
                    paddingLeft: 'max(32px, calc(50% - 37px))',
                    paddingRight: 'max(32px, calc(50% - 37px))',
                  }}
                >
                  {/* 1. ENCLOSURE TAB */}
                  {activeTab === 'enclosure' &&
                    enclosureOptions.map((enc, index) => {
                      const selectedIndex = enclosureOptions.findIndex((e) => e.id === selectedEnclosure.id);
                      const distance = Math.abs(index - selectedIndex);
                      const isSelected = selectedEnclosure.id === enc.id;
                      return (
                        <div
                          key={enc.id}
                          data-item-id={enc.id}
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
                              activeTargetIdsRef.current.enclosure = enc.id;
                              setSelectedEnclosure(enc);
                              sendEnclosureMessage(enc.id, enc.name);
                              centerSelectedOption(enc.id);
                            }}
                            aria-label={`Select ${enc.name}`}
                            className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative bg-[#1c1e24] flex items-center justify-center overflow-hidden ${isSelected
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
                            className={`absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${isSelected ? 'opacity-100' : 'opacity-0 select-none'
                              }`}
                          >
                            <span className="text-white text-xs sm:text-[11px] tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                              {enc.name} (+${enc.price})
                            </span>
                          </div>
                        </div>
                      );
                    })}

                  {/* 2. COLOR TAB */}
                  {activeTab === 'color' &&
                    colorOptions.map((color, index) => {
                      const selectedIndex = colorOptions.findIndex((c) => c.id === selectedColor.id);
                      const distance = Math.abs(index - selectedIndex);
                      const isSelected = selectedColor.id === color.id;
                      return (
                        <div
                          key={color.id}
                          data-item-id={color.id}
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
                              activeTargetIdsRef.current.color = color.id;
                              setSelectedColor(color);
                              sendColorMessage(color.id, 'metallic', color.name);
                              centerSelectedOption(color.id);
                            }}
                            aria-label={`Select ${color.name}`}
                            className={`w-[52px] h-[52px] sm:w-[74px] sm:h-[74px] cursor-pointer transition-[border-color,box-shadow,ring-color] duration-150 relative ${isSelected
                              ? 'border-[1px] border-[#fff] ring-2 ring-[#D1453E] ring-offset-2 ring-offset-[#1B1D20] shadow-[0_0_14px_rgba(209,69,62,0.6)]'
                              : 'border-[1px] border-[#fff]/50 hover:border-white/80'
                              }`}
                            style={{ backgroundColor: color.hex }}
                          />
                          <div
                            className={`absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap text-center transition-opacity duration-200 ${isSelected ? 'opacity-100' : 'opacity-0 select-none'
                              }`}
                          >
                            <span className="text-white text-xs sm:text-[11px] font-semibold tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                              {color.name}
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
            </div>

            {/* Right Action Column: Body color + Next Button */}
            <div className="shrink-0 flex flex-col items-start justify-center pl-4 sm:pl-6 border-l border-[#424348] min-w-[190px] sm:min-w-[220px]">
              <span className="text-white text-[15px] sm:text-lg tracking-tight mb-1.5">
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
                className="inline-flex w-full items-center justify-center gap-2 bg-[#D1453E] hover:bg-[#b8312a] text-white px-7 sm:px-9 py-2.5 text-sm  tracking-wide transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer group"
              >
                <span>{activeTab === 'accessories' ? 'Review Build' : 'Next'}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dedicated Customizer Bar (visible on mobile, hidden on md+) - Exact match to reference screenshot */}
        <div className="flex md:hidden flex-col w-full bg-[#1B1D20] border-t border-[#262832] shadow-[0_-8px_30px_rgba(0,0,0,0.6)] pointer-events-auto overflow-hidden">
          {/* 1. Mobile 5-Tab Bar */}
          <div className="grid grid-cols-5 w-full bg-[#16171b] border-b border-[#2e313b]">
            {tabsList.map((tab) => {
              const isActive = activeTab === tab.id;
              const tabLabel = tab.id === 'accessories' ? 'Accs' : tab.label;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectTab(tab.id)}
                  className={`relative flex flex-col items-center justify-center py-2 px-1 text-[10px] font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#D1453E] text-white shadow-md'
                      : 'bg-transparent text-[#8b919d] hover:text-white'
                  }`}
                  style={
                    isActive
                      ? {
                          clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
                        }
                      : undefined
                  }
                >
                  <img
                    src={tab.iconSrc}
                    alt={tabLabel}
                    className={`w-4 h-4 object-contain mb-1 transition-all ${
                      isActive ? 'brightness-100 opacity-100' : 'opacity-65 brightness-90'
                    }`}
                  />
                  <span className="tracking-wide leading-none">{tabLabel}</span>
                </button>
              );
            })}
          </div>

          {/* 2. Sub-Category / Style Filter Toggle (Active on Enclosure tab) */}
          {activeTab === 'enclosure' && (
            <div className="flex items-center justify-center pt-2 pb-1">
              <div className="inline-flex bg-[#14161a] border border-[#353842] p-0.5 rounded-none">
                <button
                  type="button"
                  onClick={() => setEnclosureSubTab('style')}
                  className={`px-4 py-1 text-[11px] uppercase font-bold tracking-wider transition-all cursor-pointer ${
                    enclosureSubTab === 'style'
                      ? 'bg-[#D1453E] text-white shadow-sm'
                      : 'bg-transparent text-gray-400 hover:text-white'
                  }`}
                >
                  Style
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectTab('color')}
                  className={`px-4 py-1 text-[11px] uppercase font-bold tracking-wider transition-all cursor-pointer ${
                    enclosureSubTab === 'color'
                      ? 'bg-[#D1453E] text-white'
                      : 'bg-white text-[#1B1D20] hover:bg-gray-100'
                  }`}
                >
                  Color
                </button>
              </div>
            </div>
          )}

          {/* 3. Option Selection Cards */}
          <div className="px-3 py-2 w-full">
            {/* ENCLOSURE TAB: 3 Cards matching screenshot */}
            {activeTab === 'enclosure' && (
              <div className="grid grid-cols-3 gap-2 w-full">
                {enclosureOptions.slice(0, 3).map((enc) => {
                  const isSelected = selectedEnclosure.id === enc.id;
                  const shortName =
                    enc.id === 'standard'
                      ? '3 Sided'
                      : enc.id === 'all-weather'
                      ? 'Over the Top'
                      : 'Cab System';
                  return (
                    <button
                      key={enc.id}
                      type="button"
                      onClick={() => {
                        setSelectedEnclosure(enc);
                        sendEnclosureMessage(enc.id, enc.name);
                      }}
                      className={`relative flex flex-col items-center justify-between p-2 min-h-[96px] bg-[#212328] transition-all cursor-pointer ${
                        isSelected
                          ? 'border border-[#D1453E] shadow-[0_0_12px_rgba(209,69,62,0.45)]'
                          : 'border border-[#383b45] hover:border-gray-500'
                      }`}
                    >
                      {/* Checkbox indicator in top-right */}
                      <div
                        className={`absolute top-1.5 right-1.5 w-3.5 h-3.5 flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'bg-[#D1453E] border border-[#D1453E] text-white'
                            : 'border border-gray-500/70 bg-transparent'
                        }`}
                      >
                        {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </div>

                      {/* Enclosure Cart Thumbnail */}
                      <div className="w-full h-11 flex items-center justify-center my-1 overflow-hidden">
                        <img
                          src={cartEnclosureImg}
                          alt={enc.name}
                          className="h-full w-auto object-contain drop-shadow"
                        />
                      </div>

                      {/* Label at bottom */}
                      <span className="text-[11px] text-white font-medium text-center truncate w-full tracking-tight">
                        {shortName}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* COLOR TAB: Horizontal Scroll Swatches */}
            {activeTab === 'color' && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-1">
                {colorOptions.map((color) => {
                  const isSelected = selectedColor.id === color.id;
                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => {
                        setSelectedColor(color);
                        sendColorMessage(color.id, 'metallic', color.name);
                      }}
                      className={`relative flex flex-col items-center justify-between p-1.5 min-w-[70px] max-w-[75px] shrink-0 min-h-[85px] bg-[#212328] transition-all cursor-pointer ${
                        isSelected
                          ? 'border border-[#D1453E] shadow-[0_0_12px_rgba(209,69,62,0.45)]'
                          : 'border border-[#383b45] hover:border-gray-500'
                      }`}
                    >
                      {/* Checkbox indicator */}
                      <div
                        className={`absolute top-1 right-1 w-3 h-3 flex items-center justify-center ${
                          isSelected
                            ? 'bg-[#D1453E] border border-[#D1453E] text-white'
                            : 'border border-gray-500/70 bg-transparent'
                        }`}
                      >
                        {isSelected && <Check className="w-2 h-2 stroke-[3]" />}
                      </div>

                      {/* Color Swatch */}
                      <div
                        className="w-8 h-8 rounded-xs my-1 shadow-inner border border-white/25"
                        style={{ backgroundColor: color.hex }}
                      />

                      {/* Label */}
                      <span className="text-[10px] text-white font-medium text-center truncate w-full">
                        {color.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* SEATS TAB: 4 Seat Cards */}
            {activeTab === 'seats' && (
              <div className="grid grid-cols-4 gap-1.5 w-full">
                {seatOptions.map((seat) => {
                  const isSelected = selectedSeats.id === seat.id;
                  return (
                    <button
                      key={seat.id}
                      type="button"
                      onClick={() => {
                        setSelectedSeats(seat);
                        sendInteriorMessage(seat.id, seat.name);
                      }}
                      className={`relative flex flex-col items-center justify-between p-1.5 min-h-[92px] bg-[#212328] transition-all cursor-pointer ${
                        isSelected
                          ? 'border border-[#D1453E] shadow-[0_0_12px_rgba(209,69,62,0.45)]'
                          : 'border border-[#383b45] hover:border-gray-500'
                      }`}
                    >
                      {/* Checkbox indicator */}
                      <div
                        className={`absolute top-1 right-1 w-3 h-3 flex items-center justify-center ${
                          isSelected
                            ? 'bg-[#D1453E] border border-[#D1453E] text-white'
                            : 'border border-gray-500/70 bg-transparent'
                        }`}
                      >
                        {isSelected && <Check className="w-2 h-2 stroke-[3]" />}
                      </div>

                      {/* Seat Swatch */}
                      <div
                        className="w-8 h-8 rounded-xs my-1 shadow-inner border border-white/25 flex items-center justify-center"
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
                          className="w-4 h-4 opacity-40 filter brightness-150 drop-shadow"
                        />
                      </div>

                      {/* Label & Price */}
                      <div className="w-full text-center">
                        <span className="text-[9.5px] text-white font-medium block truncate leading-tight">
                          {seat.displayName || seat.colorName}
                        </span>
                        <span className="text-[9px] text-[#D1453E] font-bold block">
                          {seat.price > 0 ? `+$${seat.price}` : 'Free'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* WHEELS TAB: 4 Wheel Cards */}
            {activeTab === 'wheels' && (
              <div className="grid grid-cols-4 gap-1.5 w-full">
                {wheelOptions.map((wh) => {
                  const isSelected = selectedWheel.id === wh.id;
                  return (
                    <button
                      key={wh.id}
                      type="button"
                      onClick={() => {
                        setSelectedWheel(wh);
                        sendRimMessage(wh.id, wh.name);
                      }}
                      className={`relative flex flex-col items-center justify-between p-1.5 min-h-[92px] bg-[#212328] transition-all cursor-pointer ${
                        isSelected
                          ? 'border border-[#D1453E] shadow-[0_0_12px_rgba(209,69,62,0.45)]'
                          : 'border border-[#383b45] hover:border-gray-500'
                      }`}
                    >
                      {/* Size Badge */}
                      <span className="absolute top-1 left-1 text-[8px] font-bold px-1 rounded-xs bg-black/85 text-white/90 leading-tight">
                        {wh.size}
                      </span>

                      {/* Checkbox indicator */}
                      <div
                        className={`absolute top-1 right-1 w-3 h-3 flex items-center justify-center ${
                          isSelected
                            ? 'bg-[#D1453E] border border-[#D1453E] text-white'
                            : 'border border-gray-500/70 bg-transparent'
                        }`}
                      >
                        {isSelected && <Check className="w-2 h-2 stroke-[3]" />}
                      </div>

                      {/* Wheel Circle */}
                      <div
                        className="w-8 h-8 rounded-full my-1 shadow-inner border border-white/30 flex items-center justify-center"
                        style={{ backgroundColor: wh.swatchHex }}
                      >
                        <img
                          src={tab04Img}
                          alt=""
                          className="w-4 h-4 object-contain filter invert opacity-90"
                        />
                      </div>

                      {/* Label & Price */}
                      <div className="w-full text-center">
                        <span className="text-[9.5px] text-white font-medium block truncate leading-tight">
                          {wh.displayName || wh.name}
                        </span>
                        <span className="text-[9px] text-[#D1453E] font-bold block">
                          {wh.price > 0 ? `+$${wh.price}` : 'Free'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* ACCESSORIES TAB: Horizontal Scroll Cards */}
            {activeTab === 'accessories' && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-1">
                {ACCESSORY_OPTIONS.map((acc) => {
                  const isChecked = selectedAccessories.includes(acc.id);
                  const AccIcon = acc.icon;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => toggleAccessory(acc.id)}
                      className={`relative flex flex-col items-center justify-between p-1.5 min-w-[76px] max-w-[80px] shrink-0 min-h-[92px] bg-[#212328] transition-all cursor-pointer ${
                        isChecked
                          ? 'border border-[#D1453E] shadow-[0_0_12px_rgba(209,69,62,0.45)]'
                          : 'border border-[#383b45] hover:border-gray-500'
                      }`}
                    >
                      {/* Checkbox indicator */}
                      <div
                        className={`absolute top-1 right-1 w-3 h-3 flex items-center justify-center ${
                          isChecked
                            ? 'bg-[#D1453E] border border-[#D1453E] text-white'
                            : 'border border-gray-500/70 bg-transparent'
                        }`}
                      >
                        {isChecked && <Check className="w-2 h-2 stroke-[3]" />}
                      </div>

                      {/* Acc Icon */}
                      <AccIcon className="w-6 h-6 text-white my-1" />

                      {/* Label & Price */}
                      <div className="w-full text-center">
                        <span className="text-[9.5px] text-white font-medium block truncate">
                          {acc.name}
                        </span>
                        <span className="text-[9px] text-[#D1453E] font-bold block">
                          +${acc.price}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4. Full-Width Next Button */}
          <div className="px-3 pb-2.5 pt-1">
            <button
              type="button"
              onClick={handleNextTab}
              className="w-full bg-[#D1453E] hover:bg-[#b8312a] text-white py-2.5 px-4 font-bold text-sm tracking-wide flex items-center justify-center gap-2 rounded-none transition-all active:scale-[0.99] cursor-pointer shadow-md group"
            >
              <span>{activeTab === 'accessories' ? 'Review Build' : 'Next'}</span>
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
        cartTitle={selectedEnclosure.id === 'standard' ? 'Golf Cart - 3 Sided' : `${brand.name} - ${selectedEnclosure.name}`}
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
