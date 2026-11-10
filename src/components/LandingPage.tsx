import React, { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import mainPageBgImg from '../assets/mainPageBgImg.png';
import bottomLeftEffect from '../assets/bottomLeftEffect.svg';

export interface LandingPageProps {
  onStartBuild: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStartBuild }) => {
  useEffect(() => {
    document.title = 'Customize your Golf Cart | Golf Carts Modified';
  }, []);

  return (
    <main className="relative flex-1 min-h-0 h-full w-full flex flex-col justify-between overflow-hidden select-none bg-[#eae8e5]">
      {/* Studio Background Image with Golf Cart */}
      <div
        className="absolute inset-0 w-full h-full bg-cover bg-no-repeat bg-[center_right_35%] pointer-events-none"
        style={{ backgroundImage: `url(${mainPageBgImg})` }}
        aria-hidden="true"
      />

      {/* Subtle Mobile Contrast Scrim (ensures text readability across smaller mobile viewports) */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#eae8e5]/90 via-[#eae8e5]/60 to-transparent md:hidden pointer-events-none"
        aria-hidden="true"
      />

      {/* Hero Typography & CTA Section (Left-aligned) */}
      <div className="relative z-20 flex-1 flex flex-col justify-center px-6 sm:px-12 md:px-16 lg:px-20 xl:px-24 2xl:px-28 max-w-[820px]">
        {/* 3D Configurator Tagline + Red Horizontal Indicator */}
        <div className="flex items-center gap-3 sm:gap-4 mb-2.5 sm:mb-3.5">
          <span className="font-['Kdam_Thmor_Pro',sans-serif] text-xs sm:text-sm lg:text-[15px] font-normal uppercase tracking-[2.5px] text-[#111418]">
            3D CONFIGURATOR
          </span>
          <span
            className="w-9 sm:w-12 h-1.5 sm:h-1.5 bg-[#CB3F41] rounded-full inline-block"
            aria-hidden="true"
          />
        </div>

        {/* Main Headline */}
        <h1 className="font-['Kdam_Thmor_Pro',sans-serif] text-3xl sm:text-5xl md:text-6xl lg:text-[70px] xl:text-[76px] leading-[1.04] tracking-tight text-[#111418] mb-3.5 sm:mb-5">
          <span className="block">Customize your</span>
          <span className="block text-[#CB3F41]">Golf Cart</span>
        </h1>

        {/* Subtitle Description */}
        <p className="font-['Kdam_Thmor_Pro',sans-serif] text-xs sm:text-sm md:text-base lg:text-[17px] text-[#2c2f35] leading-relaxed max-w-[420px] sm:max-w-[480px] lg:max-w-[500px] mb-6 sm:mb-8 md:mb-9 font-normal">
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
          className="relative inline-flex items-center justify-between gap-4 sm:gap-6 bg-[#CB3F41] hover:bg-[#b83335] active:bg-[#a22b2d] text-white px-7 sm:px-9 py-3 sm:py-3.5 text-base sm:text-lg lg:text-xl font-['Kdam_Thmor_Pro',sans-serif] font-normal transition-all duration-200 cursor-pointer shadow-[0_4px_16px_rgba(203,63,65,0.35)] hover:shadow-[0_6px_22px_rgba(203,63,65,0.45)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] group select-none w-fit"
        >
          <span>Start Build</span>
          <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
        </button>
      </div>

      {/* Bottom Left Corner Graphic Effect */}
      <img
        src={bottomLeftEffect}
        alt=""
        aria-hidden="true"
        className="absolute bottom-0 left-0 w-[20%] object-contain pointer-events-none select-none z-10"
      />
    </main>
  );
};

export default LandingPage;
