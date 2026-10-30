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

const CHAMFER_CLIP_PATH =
  'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)';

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
      (t.id === 'cartColor' || t.id === 'enclosure' || t.id === 'enclosureColors')
  );
  const currentTabIndex = enabledTabs.findIndex(
    (t) => t.id === (activeTab === 'color' ? 'cartColor' : activeTab)
  );
  const isFirstTab = currentTabIndex <= 0;

  return (
    <div
      className={`relative hidden md:flex w-full px-4 sm:px-6 border border-[#646464] bg-[#2D2C2C] backdrop-blur-md flex-col overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isDetailDrawerVisible
          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
          : 'opacity-0 translate-y-6 scale-[0.98] pointer-events-none'
      }`}
    >
      {/* Bottom Row: Fixed-Height Options Track + Category Title & Prev/Next Buttons */}
      <div className="shrink-0 h-[112px] sm:h-[134px] flex items-center justify-between py-2 gap-4">
        <div className="relative flex-1 min-h-0 h-full flex items-center gap-2 sm:gap-3 overflow-hidden w-full">
          {/* <button
            type="button"
            onClick={onPrevOption}
            aria-label="Previous option"
            className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#C6C6C7] hover:bg-white text-[#1B1D20] flex items-center justify-center shrink-0 shadow-md cursor-pointer transition-transform active:scale-90"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
          </button> */}

          <div
            ref={colorSliderRef}
            className={`flex-1 w-full h-[96px] sm:h-[118px] flex items-center overflow-x-auto no-scrollbar overflow-y-hidden ${
              isSwatchOrIconTab ? 'pt-3 pb-8' : 'py-2'
            }`}
          >
            <div
              className={`relative flex items-center min-w-max gap-4 sm:gap-6 ${
                (activeTab === 'enclosure' && enclosureOptions.length <= 1) ||
                (activeTab === 'enclosureColors' && loopedEnclosureColorItems.length <= 2)
                  ? 'w-full justify-center'
                  : 'justify-start'
              }`}
              style={
                activeTab === 'enclosure' ||
                (activeTab === 'enclosureColors' && loopedEnclosureColorItems.length <= 2)
                  ? {
                      paddingLeft: '32px',
                      paddingRight: '32px',
                    }
                  : {
                      paddingLeft: 'max(32px, calc(50% - 37px))',
                      paddingRight: 'max(32px, calc(50% - 37px))',
                    }
              }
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

          {/* <button
            type="button"
            onClick={onNextOption}
            aria-label="Next option"
            className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#C6C6C7] hover:bg-white text-[#1B1D20] flex items-center justify-center shrink-0 shadow-md cursor-pointer transition-transform active:scale-90"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
          </button> */}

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
              <button
                type="button"
                onClick={() => onSelectTab('enclosure')}
                style={{ clipPath: CHAMFER_CLIP_PATH }}
                className="ml-2 shrink-0 bg-[#D2453E] hover:bg-[#ad2b24] text-white text-xs font-['Kdam_Thmor_Pro'] uppercase tracking-wider px-4 py-2 transition-all duration-200 active:scale-95 cursor-pointer flex items-center gap-1.5 group"
              >
                <span>Select Enclosure</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Active Tab Title + Prev / Next Buttons (Only Next on Tab Index 0) */}
        <div className="shrink-0 flex flex-col items-start justify-center pl-4 sm:pl-6 border-l border-[#424348] min-w-[190px] sm:min-w-[250px]">
          <span className="text-white text-[15px] sm:text-2xl tracking-tight mb-1.5">
            {panelTitle}
          </span>
          <div className="w-full flex items-center justify-center gap-2">
            {!isFirstTab && (
              <button
                type="button"
                onClick={onPrevTab}
                style={{ clipPath: CHAMFER_CLIP_PATH }}
                className="relative inline-flex w-full items-center justify-between uppercase gap-2 bg-[#D2453E] hover:bg-[#ad2b24] text-white px-4 py-2.5 text-sm tracking-wide transition-all duration-200 active:translate-y-0 cursor-pointer group"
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
              style={{ clipPath: CHAMFER_CLIP_PATH }}
              className={`relative inline-flex w-full items-center uppercase gap-2 bg-[#D2453E] hover:bg-[#ad2b24] text-white px-4 py-2.5 text-sm tracking-wide transition-all duration-200 active:translate-y-0 cursor-pointer group ${
                isFirstTab ? 'justify-center' : 'justify-between'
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
        className="absolute right-3.5 top-2.5 z-20 flex items-center justify-center text-[#8b919d] hover:text-white transition-all duration-200 cursor-pointer active:scale-95 group rounded-[2px]"
      >
        <X className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-200 text-white group-hover:text-[#D2453E]" />
      </button>
    </div>
  );
};

export default DesktopOptionsDrawer;
