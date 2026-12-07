import React, { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import mainPageBgImg from '../assets/mainPageBgImg.webp';
import mainPageBgImgMob from '../assets/mainPageBgImgMob.webp';

export interface LandingPageProps {
  onStartBuild: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStartBuild }) => {
  useEffect(() => {
    document.title = 'Customize Your Golf Cart | CartCovers';
  }, []);

  return (
    <main className="relative flex-1 min-h-0 h-full w-full overflow-hidden select-none bg-[#1c261d]">
      {/* =========================================================================
          Mobile View (< md)
          ========================================================================= */}
      <div
        className="flex md:hidden relative w-full h-full flex-col justify-between items-center bg-cover bg-center bg-no-repeat pt-7 pb-8 sm:pt-10 sm:pb-10 px-5 z-10"
        style={{ backgroundImage: `url(${mainPageBgImgMob})` }}
      >
        {/* Mobile Readability Scrim (keeps top text crisp while leaving cart bright) */}
        <div
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            background:
              'linear-gradient(180deg, rgba(14, 24, 17, 0.76) 0%, rgba(18, 30, 21, 0.44) 34%, rgba(18, 30, 21, 0.08) 66%, rgba(14, 24, 17, 0.5) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Top Hero Typography Section (scales smoothly from compact phones to phablets) */}
        <section className="relative z-20 flex flex-col items-center text-center w-full max-w-[360px] sm:max-w-[460px] pt-1">
          <div className="flex items-center justify-center gap-2.5 sm:gap-3 mb-2">
            <span className="font-['Poppins',sans-serif] text-[10px] sm:text-xs font-medium uppercase tracking-[0.26em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
              3D CONFIGURATOR
            </span>
            <span
              className="w-8 sm:w-12 h-[1.5px] bg-white/90 inline-block shadow-[0_1px_4px_rgba(0,0,0,0.45)]"
              aria-hidden="true"
            />
          </div>

          <h1 className="font-['Poppins',sans-serif] text-[clamp(2rem,9.5vw,3.25rem)] font-light leading-[1.08] tracking-tight mb-2.5 drop-shadow-[0_3px_14px_rgba(0,0,0,0.55)]">
            <span className="block text-white">Customize Your</span>
            <span className="block text-[#B0E31E]">Golf Cart</span>
          </h1>

          <p className="font-['Poppins',sans-serif] text-[clamp(0.75rem,3.4vw,0.95rem)] text-white leading-relaxed max-w-[310px] sm:max-w-[400px] mx-auto font-normal drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
            Design, customize, and visualize your golf cart in 3D with real options, colors, and
            accessories.
          </p>
        </section>

        {/* Bottom CTA Button */}
        <div className="relative z-20 w-full flex justify-center">
          <button
            type="button"
            onClick={onStartBuild}
            id="btn-start-build-mob"
            className="relative inline-flex items-center justify-center gap-3.5 rounded-[6px] bg-[#B0E31E] hover:bg-[#9ed018] active:bg-[#8cb814] text-[#111418] px-7 sm:px-9 py-3.5 text-sm sm:text-base font-['Poppins',sans-serif] font-medium transition-all duration-200 cursor-pointer shadow-[0_6px_20px_rgba(0,0,0,0.32)] active:scale-[0.98] select-none"
          >
            <span>Start Building</span>
            <ArrowRight className="w-4 h-4 sm:w-[18px] sm:h-[18px] stroke-[2.2]" />
          </button>
        </div>
      </div>

      {/* =========================================================================
          Desktop View (>= md)
          ========================================================================= */}
      <div className="hidden md:flex relative w-full h-full flex-col justify-center overflow-hidden">
        {/* Full-bleed Golf Course Background Image (right-anchored zoom brings cart closer & fills frame) */}
        <div
          className="absolute inset-0 w-full h-full bg-cover bg-[position:86%_center] lg:bg-[position:84%_center] xl:bg-[position:82%_center] bg-no-repeat pointer-events-none origin-[100%_55%] md:scale-[1.02] lg:scale-[1.06] xl:scale-[1.1] 2xl:scale-[1.13] transition-transform duration-500"
          style={{ backgroundImage: `url(${mainPageBgImg})` }}
          aria-hidden="true"
        />

        {/* Left-Side Atmospheric Dark Scrim for High Text Readability (keeps right-side cart bright) */}
        <div
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            background:
              'linear-gradient(90deg, rgba(14, 24, 17, 0.78) 0%, rgba(18, 30, 21, 0.6) 38%, rgba(18, 30, 21, 0.24) 58%, rgba(18, 30, 21, 0) 74%)',
          }}
          aria-hidden="true"
        />

        {/* Hero Typography & CTA Section (Balanced inward alignment & fluid screen-aware typography) */}
        <div className="relative z-20 w-full flex items-center pl-8 md:pl-[5.5vw] lg:pl-[6.5vw] xl:pl-[7.5vw] 2xl:pl-[5vw] pr-6 py-8">
          <div className="flex flex-col justify-center w-full max-w-[56%] lg:max-w-[54%] xl:max-w-[53%]">
            {/* 3D Configurator Tagline + Thin White Horizontal Line */}
            <div className="flex items-center gap-3.5 lg:gap-4 xl:gap-5 mb-3 lg:mb-4 xl:mb-5">
              <span className="font-['Poppins',sans-serif] text-[clamp(0.75rem,1.05vw,1rem)] font-medium uppercase tracking-[0.26em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)] whitespace-nowrap">
                3D CONFIGURATOR
              </span>
              <span
                className="w-14 md:w-16 lg:w-24 xl:w-32 2xl:w-40 h-[1.5px] bg-white/90 inline-block shadow-[0_1px_4px_rgba(0,0,0,0.45)] shrink-0"
                aria-hidden="true"
              />
            </div>

            {/* Main Headline (Fluidly scales with both viewport width and height) */}
            <h1 className="font-['Poppins',sans-serif] text-[clamp(2.75rem,min(5.2vw,10vh),6.85rem)] font-light leading-[1.05] tracking-tight mb-4 lg:mb-5 xl:mb-6 drop-shadow-[0_4px_18px_rgba(0,0,0,0.52)]">
              <span className="block text-white whitespace-nowrap">Customize Your</span>
              <span className="block text-[#B0E31E] whitespace-nowrap">Golf Cart</span>
            </h1>

            {/* Subtitle Description */}
            <p className="font-['Poppins',sans-serif] text-[clamp(0.9rem,min(1.28vw,2.4vh),1.45rem)] text-white leading-relaxed max-w-[380px] md:max-w-[420px] lg:max-w-[500px] xl:max-w-[580px] 2xl:max-w-[660px] mb-6 lg:mb-8 xl:mb-10 font-normal drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
              Design, customize, and visualize your golf cart in 3D with real options, colors, and
              accessories.
            </p>

            {/* Start Building Button */}
            <button
              type="button"
              onClick={onStartBuild}
              id="btn-start-build"
              className="relative inline-flex items-center justify-center gap-3.5 lg:gap-4 rounded-[6px] bg-[#B0E31E] hover:bg-[#9ed018] active:bg-[#8cb814] text-[#111418] px-6 py-3 lg:px-8 lg:py-3.5 xl:px-9 xl:py-4 2xl:px-11 2xl:py-4.5 text-sm lg:text-base xl:text-lg 2xl:text-[19px] font-['Poppins',sans-serif] font-medium transition-all duration-200 cursor-pointer shadow-[0_8px_24px_rgba(0,0,0,0.35)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] group select-none w-fit"
            >
              <span>Start Building</span>
              <ArrowRight className="w-4 h-4 lg:w-[18px] lg:h-[18px] xl:w-5 xl:h-5 stroke-[2.2] transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export default LandingPage;
