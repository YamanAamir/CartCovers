import React, { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import mainPageBgImg from '../assets/mainPageBgImg.png';
import mainPageBgImgMob from '../assets/mainPageBgImgMob.png';
import bottomLeftEffect from '../assets/bottomLeftEffect.svg';

export interface LandingPageProps {
  onStartBuild: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStartBuild }) => {
  useEffect(() => {
    document.title = 'Customize your Golf Cart | Golf Carts Modified';
  }, []);

  return (
    <main className="relative flex-1 min-h-0 h-full w-full overflow-hidden select-none bg-[#eae8e5]">
      {/* =========================================================================
          Mobile / Tablet View (< lg) matching mobile screenshot
          ========================================================================= */}
      <div
        className="flex md:hidden relative w-full h-full flex-col justify-between items-center bg-cover bg-center bg-no-repeat py-14 px-4 z-10"
        style={{ backgroundImage: `url(${mainPageBgImgMob})` }}
      >
        {/* Top Hero Typography Section (Centered) */}
        <section className="relative z-20 flex flex-col items-center text-center w-full max-w-[340px] pt-1">
          {/* Tagline + Red Horizontal Indicator Line */}
          <span className="font-['Kdam_Thmor_Pro',sans-serif] text-[12px] sm:text-base font-normal uppercase tracking-[2.5px] text-[#111418]">
            3D CONFIGURATOR
          </span>
          <div
            className="w-10 sm:w-12 h-1 bg-[#CB3F41] rounded-full mt-2 mb-2"
            aria-hidden="true"
          />

          {/* Main Headline */}
          <h1 className="font-['Kdam_Thmor_Pro',sans-serif] text-[35px]  leading-[1.2] tracking-tight text-[#111418] mb-2 sm:mb-2.5">
            <span className="block">Customize your</span>
            <span className="block text-[#CB3F41]">Golf Cart</span>
          </h1>

          {/* Subtitle Description */}
          <p className="font-['Kdam_Thmor_Pro',sans-serif] text-[12px] text-[#2c2f35] leading-snug max-w-[270px] sm:max-w-[300px] mx-auto font-normal">
            Design, customize, and visualize your golf cart in 3D with real options, colors, and accessories.
          </p>
        </section>


        {/* Bottom CTA Button Section (Centered right over the floor reflection) */}
        <div className="relative z-20 w-full flex justify-center">
          <button
            type="button"
            onClick={onStartBuild}
            id="btn-start-build-mob"
            style={{
              clipPath:
                'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)',
            }}
            className="relative inline-flex items-center justify-between gap-5 bg-[#CB3F41] hover:bg-[#b83335] active:bg-[#a22b2d] text-white px-7 sm:px-8 py-3 text-base sm:text-lg font-['Kdam_Thmor_Pro',sans-serif] font-normal transition-all duration-200 cursor-pointer shadow-[0_4px_16px_rgba(203,63,65,0.35)] active:scale-[0.98] select-none"
          >
            <span>Start Build</span>
            <ArrowRight className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Bottom-Left Corner Graphic Effect */}
        <img
          src={bottomLeftEffect}
          alt=""
          aria-hidden="true"
          className="absolute bottom-0 left-0 w-[46%] sm:w-[35%] max-w-[200px] object-contain pointer-events-none select-none z-10"
        />
      </div>

      {/* =========================================================================
          Desktop View (>= lg)
          ========================================================================= */}
      <div className="hidden md:flex relative w-full h-full flex-col justify-between overflow-hidden">
        {/* Studio Background Image with Golf Cart */}
        <div
          className="absolute inset-0 w-full h-full bg-cover bg-no-repeat bg-[center_right_35%] pointer-events-none"
          style={{ backgroundImage: `url(${mainPageBgImg})` }}
          aria-hidden="true"
        />

        {/* Hero Typography & CTA Section (Left-aligned) */}
        <div className="relative z-20 flex-1 flex flex-col justify-center px-8 xl:px-12 2xl:px-28 max-w-[820px]">
          {/* 3D Configurator Tagline + Red Horizontal Indicator */}
          <div className="flex items-center gap-4 mb-3.5">
            <span className="font-['Kdam_Thmor_Pro',sans-serif] text-sm lg:text-[15px] 2xl:text-[18px] font-normal uppercase tracking-[2.5px] text-[#111418]">
              3D CONFIGURATOR
            </span>
            <span
              className="w-12 h-1.5 bg-[#CB3F41] rounded-full inline-block"
              aria-hidden="true"
            />
          </div>

          {/* Main Headline */}
          <h1 className="font-['Kdam_Thmor_Pro',sans-serif] text-5xl md:text-[45px] xl:text-[60px] 2xl:text-[78px] leading-[1.04] tracking-tight text-[#111418] mb-5">
            <span className="block">Customize your</span>
            <span className="block text-[#CB3F41]">Golf Cart</span>
          </h1>

          {/* Subtitle Description */}
          <p className="font-['Kdam_Thmor_Pro',sans-serif] text-sm md:text-base lg:text-[14px] 2xl:text-[17px] text-[#2c2f35] leading-relaxed max-w-[380px] lg:max-w-[400px] mb-8 md:mb-9 font-normal">
            Design, customize, and visualize your golf cart in 3D with real options, colors, and
            accessories.
          </p>

          {/* Start Build Button with Chamfered Corners */}
          <button
            type="button"
            onClick={onStartBuild}
            id="btn-start-build"
            style={{
              clipPath:
                'polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px)',
            }}
            className="relative inline-flex items-center justify-between gap-6 bg-[#CB3F41] hover:bg-[#b83335] active:bg-[#a22b2d] text-white px-9 py-3.5 text-lg lg:text-xl font-['Kdam_Thmor_Pro',sans-serif] font-normal transition-all duration-200 cursor-pointer shadow-[0_4px_16px_rgba(203,63,65,0.35)] hover:shadow-[0_6px_22px_rgba(203,63,65,0.45)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] group select-none w-fit"
          >
            <span>Start Build</span>
            <ArrowRight className="w-6 h-6 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>

        {/* Bottom Left Corner Graphic Effect */}
        <img
          src={bottomLeftEffect}
          alt=""
          aria-hidden="true"
          className="absolute bottom-0 left-0 w-[20%] object-contain pointer-events-none select-none z-10"
        />
      </div>
    </main>
  );
};

export default LandingPage;
