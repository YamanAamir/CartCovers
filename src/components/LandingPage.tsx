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
        className="flex md:hidden relative w-full h-full flex-col justify-between items-center bg-cover bg-center bg-no-repeat py-12 px-5 z-10"
        style={{ backgroundImage: `url(${mainPageBgImgMob})` }}
      >
        {/* Mobile Readability Scrim (keeps top text crisp while leaving cart bright) */}
        <div
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            background:
              'linear-gradient(180deg, rgba(14, 24, 17, 0.74) 0%, rgba(18, 30, 21, 0.42) 38%, rgba(18, 30, 21, 0.1) 68%, rgba(14, 24, 17, 0.48) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Top Hero Typography Section */}
        <section className="relative z-20 flex flex-col items-center text-center w-full max-w-[340px] pt-1">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="font-['Poppins',sans-serif] text-[11px] font-medium uppercase tracking-[0.28em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
              3D CONFIGURATOR
            </span>
            <span
              className="w-8 h-[1.5px] bg-white/90 inline-block shadow-[0_1px_4px_rgba(0,0,0,0.45)]"
              aria-hidden="true"
            />
          </div>

          <h1 className="font-['Poppins',sans-serif] text-[36px] font-light leading-[1.12] tracking-tight mb-2.5 drop-shadow-[0_3px_14px_rgba(0,0,0,0.55)]">
            <span className="block text-white">Customize Your</span>
            <span className="block text-[#B0E31E]">Golf Cart</span>
          </h1>

          <p className="font-['Poppins',sans-serif] text-xs text-white leading-relaxed max-w-[300px] mx-auto font-normal drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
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
            className="relative inline-flex items-center justify-center gap-4 rounded-[6px] bg-[#B0E31E] hover:bg-[#9ed018] active:bg-[#8cb814] text-[#111418] px-7 py-3.5 text-[15px] font-['Poppins',sans-serif] font-medium transition-all duration-200 cursor-pointer shadow-[0_6px_20px_rgba(0,0,0,0.32)] active:scale-[0.98] select-none"
          >
            <span>Start Building</span>
            <ArrowRight className="w-4 h-4 stroke-[2.2]" />
          </button>
        </div>
      </div>

      {/* =========================================================================
          Desktop View (>= md)
          ========================================================================= */}
      <div className="hidden md:flex relative w-full h-full flex-col justify-center overflow-hidden">
        {/* Full-bleed Golf Course Background Image */}
        <div
          className="absolute inset-0 w-full h-full bg-cover bg-right  bg-no-repeat pointer-events-none"
          style={{ backgroundImage: `url(${mainPageBgImg})` }}
          aria-hidden="true"
        />

        {/* Left-Side Atmospheric Dark Scrim for High Text Readability (keeps right-side cart bright) */}
        <div
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            background:
              'linear-gradient(90deg, rgba(14, 24, 17, 0.78) 0%, rgba(18, 30, 21, 0.58) 36%, rgba(18, 30, 21, 0.22) 60%, rgba(18, 30, 21, 0) 80%)',
          }}
          aria-hidden="true"
        />

        {/* Hero Typography & CTA Section (Vertically Centered Left Aligned matching reference) */}
        <div className="relative z-20 flex flex-col justify-center px-6 md:px-10 lg:px-14 py-8 max-w-[920px]">
          {/* 3D Configurator Tagline + Thin White Horizontal Line */}
          <div className="flex items-center gap-4 mb-4">
            <span className="font-['Poppins',sans-serif] text-xs md:text-[13px] lg:text-[15px] xl:text-[16px] 2xl:text-[17px] font-medium uppercase tracking-[0.26em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)]">
              3D CONFIGURATOR
            </span>
            <span
              className="w-16 lg:w-24 xl:w-28 h-[1.5px] bg-white/90 inline-block shadow-[0_1px_4px_rgba(0,0,0,0.45)]"
              aria-hidden="true"
            />
          </div>

          {/* Main Headline */}
          <h1 className="font-['Poppins',sans-serif] text-5xl md:text-[58px] lg:text-[68px] xl:text-[78px] 2xl:text-[88px] font-light leading-[1.06] tracking-tight mb-5 drop-shadow-[0_4px_18px_rgba(0,0,0,0.5)]">
            <span className="block text-white">Customize Your</span>
            <span className="block text-[#B0E31E]">Golf Cart</span>
          </h1>

          {/* Subtitle Description */}
          <p className="font-['Poppins',sans-serif] text-sm md:text-[15px] lg:text-[17px] xl:text-[18px] 2xl:text-[20px] text-white leading-relaxed max-w-[430px] lg:max-w-[470px] xl:max-w-[500px] mb-8 lg:mb-9 font-normal drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
            Design, customize, and visualize your golf cart in 3D with real options, colors, and
            accessories.
          </p>

          {/* Start Building Button */}
          <button
            type="button"
            onClick={onStartBuild}
            id="btn-start-build"
            className="relative inline-flex items-center justify-center gap-4 rounded-[6px] bg-[#B0E31E] hover:bg-[#9ed018] active:bg-[#8cb814] text-[#111418] px-7 py-3.5 lg:px-8 lg:py-4 text-[15px] lg:text-base font-['Poppins',sans-serif] font-medium transition-all duration-200 cursor-pointer shadow-[0_8px_24px_rgba(0,0,0,0.35)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] group select-none w-fit"
          >
            <span>Start Building</span>
            <ArrowRight className="w-[18px] h-[18px] stroke-[2.2] transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </main>
  );
};

export default LandingPage;
