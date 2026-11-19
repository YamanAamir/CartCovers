import React from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import {
  TAB_PANEL_TITLES,
  type TabConfigItem,
  type TabType,
} from '../data/customizerConfig';
import TabOptionsRenderer, { type TabOptionsRendererProps } from './TabOptionsRenderer';

export interface DesktopOptionsDrawerProps extends TabOptionsRendererProps {
  showDetailDrawer: boolean;
  isDetailDrawerVisible: boolean;
  tabsList: TabConfigItem[];
  tabsRef: React.RefObject<HTMLDivElement | null>;
  colorSliderRef: React.RefObject<HTMLDivElement | null>;
  tabIndicatorStyle: { left: number; width: number; opacity: number };
  selectedOption?: 'studio' | 'environment';
  onSelectTab: (tabId: TabType) => void;
  onEnvToggle?: (isEnvironment: boolean) => void;
  onPrevOption: () => void;
  onNextOption: () => void;
  onPrevTab: () => void;
  onNextTab: () => void;
  onCloseDrawer: () => void;
}

export const DesktopOptionsDrawer: React.FC<DesktopOptionsDrawerProps> = ({
  showDetailDrawer,
  isDetailDrawerVisible,
  tabsList,
  tabsRef: _tabsRef,
  colorSliderRef,
  tabIndicatorStyle: _tabIndicatorStyle,
  selectedOption: _selectedOption,
  onSelectTab,
  onEnvToggle: _onEnvToggle,
  onPrevTab,
  onNextTab,
  onCloseDrawer,
  activeTab,
  brandName,
  loopedColorItems,
  colorTrackIndex,
  onSelectColorSwatch,
  enclosureOptions,
  selectedEnclosure,
  onToggleEnclosure,
  loopedEnclosureColorItems,
  enclosureColorTrackIndex,
  onSelectEnclosureColorSwatch,
  seatOptions,
  selectedSeats,
  onSelectSeat,
  wheelOptions,
  selectedWheel,
  onSelectWheel,
  selectedAccessories,
  focusedAccessoryId,
  onToggleAccessory,
  selectedUpgrades,
  onSelectUpgrade,
}) => {
  if (!showDetailDrawer) return null;

  const isSwatchOrIconTab =
    activeTab === 'cartColor' ||
    activeTab === 'color' ||
    activeTab === 'enclosureColors' ||
    activeTab === 'seats' ||
    activeTab === 'wheels' ||
    activeTab === 'accessories';

  const panelTitle =
    TAB_PANEL_TITLES[activeTab] ||
    (activeTab === 'color' ? 'Body color' : 'Customize');

  const enabledTabs = tabsList.filter(
    (t) =>
      !t.disabled &&
      (t.id === 'cartColor' ||
        t.id === 'enclosure' ||
        t.id === 'enclosureColors' ||
        t.id === 'wheels')
  );
  const currentTabIndex = enabledTabs.findIndex(
    (t) => t.id === (activeTab === 'color' ? 'cartColor' : activeTab)
  );
  const isFirstTab = currentTabIndex <= 0;

  return (
    <div
      className={`relative hidden md:flex w-full px-4 sm:px-6 border border-[#e2e5ea] bg-white backdrop-blur-md flex-col overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${isDetailDrawerVisible
          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
          : 'opacity-0 translate-y-6 scale-[0.98] pointer-events-none'
        }`}
    >
      {/* Bottom Row: Fixed-Height Options Track + Category Title & Prev/Next Buttons */}
      <div className="shrink-0 h-[112px] sm:h-[134px] flex items-center justify-between py-2 gap-4">
        <div className="relative flex-1 min-h-0 h-full flex items-center gap-2 sm:gap-3 overflow-hidden w-full">
          <div
            ref={colorSliderRef}
            className={`flex-1 w-full h-[96px] sm:h-[118px] flex items-center overflow-x-auto no-scrollbar overflow-y-hidden ${isSwatchOrIconTab ? 'pt-3 pb-8' : 'py-2'
              }`}
          >
            <div
              className={`relative flex items-center min-w-max gap-4 sm:gap-6 px-3 sm:px-5 ${activeTab === 'enclosure' && enclosureOptions.length <= 1
                  ? 'w-full justify-center'
                  : 'justify-start'
                }`}
            >
              <TabOptionsRenderer
                activeTab={activeTab}
                brandName={brandName}
                loopedColorItems={loopedColorItems}
                colorTrackIndex={colorTrackIndex}
                onSelectColorSwatch={onSelectColorSwatch}
                enclosureOptions={enclosureOptions}
                selectedEnclosure={selectedEnclosure}
                onToggleEnclosure={onToggleEnclosure}
                loopedEnclosureColorItems={loopedEnclosureColorItems}
                enclosureColorTrackIndex={enclosureColorTrackIndex}
                onSelectEnclosureColorSwatch={onSelectEnclosureColorSwatch}
                seatOptions={seatOptions}
                selectedSeats={selectedSeats}
                onSelectSeat={onSelectSeat}
                wheelOptions={wheelOptions}
                selectedWheel={selectedWheel}
                onSelectWheel={onSelectWheel}
                selectedAccessories={selectedAccessories}
                focusedAccessoryId={focusedAccessoryId}
                onToggleAccessory={onToggleAccessory}
                selectedUpgrades={selectedUpgrades}
                onSelectUpgrade={onSelectUpgrade}
              />
            </div>
          </div>

          {activeTab === 'enclosureColors' && !selectedEnclosure && (
            <div className="absolute w-full inset-y-0 flex items-center justify-center right-10 z-40 backdrop-blur-xl bg-white/85">
              <div className="flex flex-col text-left pr-2">
                <div className="flex items-center gap-2">
                  <span className="text-[#111418] text-sm font-['Poppins',sans-serif] tracking-wider uppercase">
                    Enclosure Required
                  </span>
                </div>
                <span className="text-[#4b525d] text-xs mt-0.5 max-w-[340px] leading-snug">
                  Please select an enclosure first to customize its matching canvas &amp; rail colors.
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectTab('enclosure')}
                className="ml-2 shrink-0 rounded-[6px] bg-[#70AC1F] hover:bg-[#5e9418] text-white text-xs font-['Poppins',sans-serif] uppercase tracking-wider px-4 py-2 transition-all duration-200 active:scale-95 cursor-pointer flex items-center gap-1.5 group"
              >
                <span>Select Enclosure</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Active Tab Title + Prev / Next Buttons */}
        <div className="shrink-0 flex flex-col items-start justify-center pl-4 sm:pl-6 border-l border-[#e5e7eb] min-w-[190px] sm:min-w-[250px]">
          <span className="text-[#111418] text-[15px] sm:text-2xl tracking-tight mb-1.5">
            {panelTitle}
          </span>
          <div className="w-full flex items-center justify-center gap-2">
            {!isFirstTab && (
              <button
                type="button"
                onClick={onPrevTab}
                className="relative inline-flex w-full items-center justify-between uppercase gap-2 rounded-[6px] bg-white hover:bg-[#f3f4f6] border border-[#d1d5db] text-[#111418] px-4 py-2.5 text-sm tracking-wide transition-all duration-200 active:translate-y-0 cursor-pointer group"
              >
                <ArrowLeft
                  className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1"
                  strokeWidth={2.5}
                />
                <span>prev</span>
              </button>
            )}
            <button
              type="button"
              onClick={onNextTab}
              className={`relative inline-flex w-full items-center uppercase gap-2 rounded-[6px] bg-[#70AC1F] hover:bg-[#5e9418] text-white px-4 py-2.5 text-sm tracking-wide transition-all duration-200 active:translate-y-0 cursor-pointer group ${isFirstTab ? 'justify-center' : 'justify-between'
                }`}
            >
              <span>Next</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                strokeWidth={2.5}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Close (X) Button */}
      <button
        type="button"
        onClick={onCloseDrawer}
        title="Close customizer and return to categories"
        aria-label="Close customizer"
        className="absolute right-3.5 top-2.5 z-20 flex items-center justify-center text-[#6b7280] hover:text-[#111418] transition-all duration-200 cursor-pointer active:scale-95 group rounded-[2px]"
      >
        <X className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-200 text-[#6b7280] group-hover:text-[#70AC1F]" />
      </button>
    </div>
  );
};

export default DesktopOptionsDrawer;
