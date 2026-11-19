import React from 'react';

export interface MobileGolfTrackSvgProps {
  activeIsMobile: boolean;
  isReady: boolean;
  currentPercentage: number;
  mobileCenterlineD: string;
  mobileCenterlineRef: React.RefObject<SVGPathElement | null>;
  mobileStrokePathRef: React.RefObject<SVGPathElement | null>;
  mobileCartGroupRef: React.RefObject<SVGGElement | null>;
  mobilePercentageTextRef: React.RefObject<SVGTextElement | null>;
}

export const MobileGolfTrackSvg: React.FC<MobileGolfTrackSvgProps> = ({
  activeIsMobile,
  isReady,
  currentPercentage,
  mobileCenterlineD,
  mobileCenterlineRef,
  mobileStrokePathRef,
  mobileCartGroupRef,
  mobilePercentageTextRef,
}) => {
  return (
    <div
      className={
        activeIsMobile
          ? 'block w-full max-w-[340px] xs:max-w-[360px] mx-auto'
          : 'block md:hidden w-full max-w-[340px] xs:max-w-[360px] mx-auto'
      }
    >
      <svg
        viewBox="-15 55 405 435"
        className="w-full h-auto overflow-visible select-none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Water Hazard Pond Gradients (Mobile) */}
          <linearGradient id="golf-pond-gradient-mobile" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E6F2F9" />
            <stop offset="50%" stopColor="#D5E8F5" />
            <stop offset="100%" stopColor="#C4DEF0" />
          </linearGradient>
          <linearGradient id="golf-pond-deep-mobile" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#BEDDF0" />
            <stop offset="100%" stopColor="#A8CEE6" />
          </linearGradient>

          {/* Reusable Top-Down Scalloped Tree Symbol (Mobile) */}
          <g id="golf-tree-mobile">
            <path
              d="M 0 -13 C 2 -13, 3.5 -12, 4.2 -10.5 C 5.8 -11.6, 8 -11.2, 9.4 -9.8 C 10.8 -8.4, 11.2 -6.2, 10 -4.8 C 11.8 -4, 13 -2.2, 13 0 C 13 2.2, 11.8 4, 10 4.8 C 11.2 6.2, 10.8 8.4, 9.4 9.8 C 8 11.2, 5.8 11.6, 4.2 10.5 C 3.5 12, 2 13, 0 13 C -2 13, -3.5 12, -4.2 10.5 C -5.8 11.6, -8 11.2, -9.4 9.8 C -10.8 8.4, -11.2 6.2, -10 4.8 C -11.8 4, -13 2.2, -13 0 C -13 -2.2, -11.8 -4, -10 -4.8 C -11.2 -6.2, -10.8 -8.4, -9.4 -9.8 C -8 -11.2, -5.8 -11.6, -4.2 -10.5 C -3.5 -12, -2 -13, 0 -13 Z"
              fill="#FFFFFF"
              stroke="#8C9097"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="0" r="1" fill="#8C9097" />
          </g>

          {/* Reusable Grass Tuft Symbol (Mobile) */}
          <g id="golf-grass-mobile" stroke="#8C9097" strokeWidth="1.2" strokeLinecap="round">
            <line x1="0" y1="1" x2="0" y2="-9" />
            <line x1="-4.5" y1="0.5" x2="-7.5" y2="-5.5" />
            <line x1="4.5" y1="0.5" x2="7.5" y2="-5.5" />
          </g>

          {/* Golf Cart Vector Symbol for Mobile */}
          <g id="customizer-golf-cart-mobile">
            <rect
              x="-42"
              y="-25"
              width="84"
              height="50"
              rx="12"
              fill="#000000"
              opacity="0.2"
              filter="blur(4px)"
            />
            {/* Black Front & Rear Bumpers (Black & White Cart) */}
            <rect
              x="22"
              y="-20"
              width="24"
              height="40"
              rx="8"
              fill="#111418"
              stroke="#111418"
              strokeWidth="2.6"
            />
            <rect
              x="-46"
              y="-20"
              width="24"
              height="40"
              rx="8"
              fill="#111418"
              stroke="#111418"
              strokeWidth="2.6"
            />
            {/* 4 Corner Black Tires */}
            <rect x="-32" y="-31" width="20" height="9" rx="4" fill="#111418" />
            <rect x="12" y="-31" width="20" height="9" rx="4" fill="#111418" />
            <rect x="-32" y="22" width="20" height="9" rx="4" fill="#111418" />
            <rect x="12" y="22" width="20" height="9" rx="4" fill="#111418" />

            {/* White Center Cart Body / Roof */}
            <rect
              x="-34"
              y="-24"
              width="68"
              height="48"
              rx="8"
              fill="#FFFFFF"
              stroke="#111418"
              strokeWidth="3"
            />
            <rect
              x="-26"
              y="-17"
              width="52"
              height="34"
              rx="4"
              fill="#FFFFFF"
              stroke="#D4D4D8"
              strokeWidth="1.5"
            />
          </g>
        </defs>

        {/* ==================== GOLF COURSE FAIRWAY ENVIRONMENT (MOBILE) ==================== */}
        <g id="mobile-golf-environment" pointerEvents="none">
          {/* Outer S-Shaped Fairway Boundary */}
          <path
            d="M -6 445 C -10 412, 16 392, 14 362 C 12 325, 16 286, 58 275 C 94 266, 118 292, 128 282 C 138 272, 108 242, 116 205 C 124 168, 175 162, 204 140 C 228 122, 224 85, 268 68 C 312 52, 372 72, 382 128 C 392 184, 342 222, 316 262 C 292 298, 294 345, 252 372 C 210 398, 152 388, 126 420 C 102 450, 92 478, 42 480 C -2 482, -2 478, -6 445 Z"
            fill="#FCFCFD"
            stroke="#C6C8CC"
            strokeWidth="1.5"
          />
          {/* Inner Parallel Fairway Contour Line */}
          <path
            d="M 1 444 C -2 414, 23 394, 21 362 C 19 328, 24 293, 60 282 C 94 272, 120 300, 134 287 C 146 275, 116 242, 123 206 C 130 174, 180 168, 209 145 C 234 126, 230 91, 270 75 C 310 60, 365 78, 374 128 C 383 178, 335 216, 310 256 C 286 292, 287 338, 248 364 C 208 390, 148 380, 120 414 C 96 444, 86 470, 42 472 C 4 474, 4 470, 1 444 Z"
            fill="none"
            stroke="#E4E6E9"
            strokeWidth="1.1"
          />

          <use href="#golf-tree-mobile" transform="translate(166, 340) scale(0.95)" />
          <use href="#golf-tree-mobile" transform="translate(144, 315) scale(1.05)" />

          {/* Mobile Water Hazard Pond */}
          <g id="mobile-golf-pond">
            <path
              d="M 218 262 C 226 246, 248 250, 256 268 C 264 285, 276 296, 268 312 C 260 328, 240 324, 232 306 C 224 288, 210 278, 218 262 Z"
              fill="url(#golf-pond-gradient-mobile)"
              stroke="#8DB6CF"
              strokeWidth="1.4"
            />
            <path
              d="M 226 272 C 232 258, 246 262, 252 274 C 258 288, 266 296, 260 306 C 254 316, 242 312, 236 300 C 230 286, 222 280, 226 272 Z"
              fill="url(#golf-pond-deep-mobile)"
              stroke="#A4CCE2"
              strokeWidth="0.9"
            />
            <path
              d="M 235 284 C 242 287, 250 287, 256 283"
              stroke="#FFFFFF"
              strokeWidth="1.3"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>

          <use href="#golf-tree-mobile" transform="translate(256, 115) scale(0.95)" />
          <use href="#golf-tree-mobile" transform="translate(244, 135) scale(1.05)" />

          <use href="#golf-tree-mobile" transform="translate(258, 232) scale(0.95)" />
          <use href="#golf-tree-mobile" transform="translate(274, 242) scale(0.95)" />

          <use href="#golf-tree-mobile" transform="translate(50, 304) scale(0.9)" />
          <use href="#golf-tree-mobile" transform="translate(36, 322) scale(1.0)" />
          <use href="#golf-tree-mobile" transform="translate(34, 342) scale(0.82)" />

          <use href="#golf-tree-mobile" transform="translate(95, 438) scale(0.9)" />
          <use href="#golf-tree-mobile" transform="translate(82, 452) scale(0.98)" />

          {/* Scattered Grass Tufts */}
          <use href="#golf-grass-mobile" transform="translate(332, 84)" />
          <use href="#golf-grass-mobile" transform="translate(356, 108)" />
          <use href="#golf-grass-mobile" transform="translate(238, 165)" />
          <use href="#golf-grass-mobile" transform="translate(342, 186)" />
          <use href="#golf-grass-mobile" transform="translate(132, 254)" />
          <use href="#golf-grass-mobile" transform="translate(268, 272)" />
          <use href="#golf-grass-mobile" transform="translate(258, 336)" />
          <use href="#golf-grass-mobile" transform="translate(82, 310)" />
          <use href="#golf-grass-mobile" transform="translate(116, 392)" />
          <use href="#golf-grass-mobile" transform="translate(28, 415)" />
        </g>

        {/* Hidden centerline path for mobile length and tangent calculations */}
        <path
          ref={mobileCenterlineRef}
          d={mobileCenterlineD}
          fill="none"
          stroke="none"
          opacity="0"
          pointerEvents="none"
        />

        {/* Mobile Animated Light Green Stroke matching the reference curve */}
        <path
          ref={mobileStrokePathRef}
          d={mobileCenterlineD}
          fill="none"
          stroke="#94D43D"
          strokeWidth="8.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            opacity: isReady ? 1 : 0,
            transition: 'opacity 0.15s ease-out',
          }}
        />

        {/* Mobile Start Marker at bottom-left (30.5, 443.5) */}
        <g transform="translate(30.5, 443.5)">
          <circle
            cx="0"
            cy="0"
            r="12.5"
            fill="#FFFFFF"
            stroke="#374151"
            strokeWidth="1.6"
          />
          <circle cx="0" cy="0" r="4.5" fill="#94D43D" />
        </g>

        {/* Mobile Finish Badge at top-right (313, 144) */}
        <g transform="translate(313, 144)">
          <circle
            cx="0"
            cy="0"
            r="28"
            fill="#94D43D"
            stroke="#94D43D"
            strokeWidth="1"
          />
          <circle cx="0" cy="0" r="21" fill="#111418" />
          <text
            ref={mobilePercentageTextRef}
            x="0"
            y="1"
            fill="#FFFFFF"
            fontFamily="'Poppins', sans-serif"
            fontSize="13"
            fontWeight="700"
            textAnchor="middle"
            dominantBaseline="central"
          >
            {currentPercentage}%
          </text>
        </g>

        {/* Mobile Golf Cart driving along curve */}
        <g ref={mobileCartGroupRef} transform="translate(30.5, 443.5) scale(0.38)">
          <use href="#customizer-golf-cart-mobile" x="0" y="0" />
        </g>
      </svg>
    </div>
  );
};

export default MobileGolfTrackSvg;
