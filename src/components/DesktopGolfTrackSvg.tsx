import React from 'react';

export interface DesktopGolfTrackSvgProps {
  activeIsMobile: boolean;
  isReady: boolean;
  mode: 'docked' | 'travel';
  currentPercentage: number;
  centerlineD: string;
  redStrokeD: string;
  desktopCenterlineRef: React.RefObject<SVGPathElement | null>;
  desktopMaskPathRef: React.RefObject<SVGPathElement | null>;
  desktopCartGroupRef: React.RefObject<SVGGElement | null>;
  desktopMovingHeadRef: React.RefObject<SVGGElement | null>;
  desktopEndBadgeGroupRef: React.RefObject<SVGGElement | null>;
  desktopPercentageTextRef: React.RefObject<SVGTextElement | null>;
}

export const DesktopGolfTrackSvg: React.FC<DesktopGolfTrackSvgProps> = ({
  activeIsMobile,
  isReady,
  mode,
  currentPercentage,
  centerlineD,
  redStrokeD,
  desktopCenterlineRef,
  desktopMaskPathRef,
  desktopCartGroupRef,
  desktopMovingHeadRef,
  desktopEndBadgeGroupRef,
  desktopPercentageTextRef,
}) => {
  return (
    <div className={activeIsMobile ? 'hidden' : 'hidden md:block w-full max-w-5xl lg:max-w-[1080px] mx-auto'}>
      <svg
        viewBox="-320 -355 2695 785"
        className="w-full h-auto overflow-visible select-none drop-shadow-sm"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <mask id="red-stroke-mask-desktop" maskUnits="userSpaceOnUse">
            <path
              ref={desktopMaskPathRef}
              d={centerlineD}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="95"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                strokeDasharray: '4000px',
                strokeDashoffset: '4000px',
              }}
            />
          </mask>

          {/* Masks for Exact User-Provided Fairway Boundary Strokes */}
          <mask id="stroke0_765_3" fill="white">
            <path d="M349.645 130.171C159.564 189.571 19.3805 282.235 36.0125 408.163C36.0125 450.931 45.5165 491.323 78.7805 524.587C159.564 602.995 337.764 574.483 492.204 631.507C644.268 688.531 751.188 721.795 938.892 707.539C1140.85 690.907 1449.73 648.139 1696.84 633.883C1894.04 619.627 1965.32 622.003 2134.02 669.523L2138.89 670.838C2287.26 710.884 2449.4 754.647 2609.22 717.043C2761.28 688.531 2880.08 607.747 2891.96 481.819C2901.47 401.035 2825.44 275.107 2747.03 201.451C2647.24 106.411 2564.08 99.2829 2404.88 54.1389C2205.3 -7.63711 1998.59 58.8909 1810.88 170.563C1701.59 239.467 1604.17 291.739 1406.96 289.363C1219.26 298.867 1098.08 213.331 865.236 132.547C696.54 73.1469 580.116 47.0109 349.645 130.171Z" />
          </mask>
          <mask id="stroke1_765_3" fill="white">
            <path d="M337.765 99.2819C140.557 163.434 -23.3875 256.098 2.74853 408.162C5.12453 462.81 21.7565 515.082 55.0205 545.97C142.933 633.882 328.261 600.618 480.325 657.642C639.517 717.042 741.685 752.682 943.645 736.05C1143.23 717.042 1449.73 674.274 1696.84 660.018C1901.17 645.762 1965.32 652.89 2129.27 700.41C2276.58 738.426 2440.52 785.946 2613.97 747.93C2775.54 717.042 2913.35 636.258 2925.23 484.194C2939.48 386.778 2851.57 246.594 2768.41 177.69C2651.99 73.1459 2575.96 70.7699 2414.39 25.6259C2210.05 -40.9021 1984.33 30.3779 1794.25 144.426L1793.69 144.77C1684.66 211.134 1599.09 263.222 1406.96 260.85C1219.26 270.354 1112.34 184.818 877.117 104.034C706.045 47.0099 580.117 16.1219 337.765 99.2819Z" />
          </mask>

          {/* Water Hazard Pond Gradients (Replaces old stipple dotted bunker) */}
          <linearGradient id="golf-pond-gradient-desktop" x1="0%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#e6f2f924" />
            <stop offset="50%" stopColor="#d5e8f532" />
            <stop offset="100%" stopColor="#c4def038" />
          </linearGradient>
          <linearGradient id="golf-pond-deep-desktop" x1="0%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#beddf039" />
            <stop offset="100%" stopColor="#a8cee628" />
          </linearGradient>

          {/* Reusable Top-Down Scalloped Tree Symbol (Desktop) */}
          <g id="golf-tree-desktop">
            <path
              d="M 0 -38 C 5.5 -38, 9.5 -35, 11.5 -30.5 C 16 -33.5, 22 -32.5, 26.5 -28.5 C 30.5 -24.5, 31.5 -18, 28.5 -13.5 C 33.5 -11.5, 37 -6.5, 37 0 C 37 6.5, 33.5 11.5, 28.5 13.5 C 31.5 18, 30.5 24.5, 26.5 28.5 C 22 32.5, 16 33.5, 11.5 30.5 C 9.5 35, 5.5 38, 0 38 C -5.5 38, -9.5 35, -11.5 30.5 C -16 33.5, -22 32.5, -26.5 28.5 C -30.5 24.5, -31.5 18, -28.5 13.5 C -33.5 11.5, -37 6.5, -37 0 C -37 -6.5, -33.5 -11.5, -28.5 -13.5 C -31.5 -18, -30.5 -24.5, -26.5 -28.5 C -22 -32.5, -16 -33.5, -11.5 -30.5 C -9.5 -35, -5.5 -38, 0 -38 Z"
              fill="#FFFFFF"
              stroke="#90949B"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="0" r="2.6" fill="#90949B" />
          </g>

          {/* Reusable Grass Tuft Symbol (Desktop) */}
          <g id="golf-grass-desktop" stroke="#8C9097" strokeWidth="3.2" strokeLinecap="round">
            <line x1="0" y1="2" x2="0" y2="-25" />
            <line x1="-13" y1="1" x2="-21" y2="-15" />
            <line x1="13" y1="1" x2="21" y2="-15" />
          </g>

          {/* Golf Cart Vector Symbol for Desktop (Matches reference screenshot with red bumpers & white roof) */}
          <g id="customizer-golf-cart-desktop">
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
              x="16"
              y="-20"
              width="24"
              height="40"
              rx="8"
              fill="#111418"
              stroke="#111418"
              strokeWidth="2.6"
            />
            <rect
              x="-50"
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
              x="-39"
              y="-24"
              width="68"
              height="48"
              rx="8"
              fill="#FFFFFF"
              stroke="#111418"
              strokeWidth="3"
            />
            {/* Subtle Inner Roof Frame Line */}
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

        {/* ==================== GOLF COURSE FAIRWAY ENVIRONMENT (DESKTOP) ==================== */}
        <g id="desktop-golf-environment" pointerEvents="none">
          {/* User-Provided Exact Fairway Strokes & Soft Course Base */}
          <g transform="translate(-273.76, -299.37) scale(0.88729)">
            {/* Soft Fairway Base Fill */}
            {/* <path
              d="M337.765 99.2819C140.557 163.434 -23.3875 256.098 2.74853 408.162C5.12453 462.81 21.7565 515.082 55.0205 545.97C142.933 633.882 328.261 600.618 480.325 657.642C639.517 717.042 741.685 752.682 943.645 736.05C1143.23 717.042 1449.73 674.274 1696.84 660.018C1901.17 645.762 1965.32 652.89 2129.27 700.41C2276.58 738.426 2440.52 785.946 2613.97 747.93C2775.54 717.042 2913.35 636.258 2925.23 484.194C2939.48 386.778 2851.57 246.594 2768.41 177.69C2651.99 73.1459 2575.96 70.7699 2414.39 25.6259C2210.05 -40.9021 1984.33 30.3779 1794.25 144.426L1793.69 144.77C1684.66 211.134 1599.09 263.222 1406.96 260.85C1219.26 270.354 1112.34 184.818 877.117 104.034C706.045 47.0099 580.117 16.1219 337.765 99.2819Z"
              fill="#FCFCFD"
            /> */}
            {/* Inner Fairway Contour Stroke */}
            <path
              d="M36.0125 408.163C19.3805 282.235 159.564 189.571 349.645 130.171C580.116 47.0109 696.54 73.1469 865.236 132.547C1098.08 213.331 1219.26 298.867 1406.96 289.363C1604.17 291.739 1701.59 239.467 1810.88 170.563C1998.59 58.8909 2205.3 -7.63711 2404.88 54.1389C2564.08 99.2829 2647.24 106.411 2747.03 201.451C2825.44 275.107 2901.47 401.035 2891.96 481.819C2880.08 607.747 2761.28 688.531 2609.22 717.043C2449.4 754.647 2287.26 710.884 2138.89 670.838L2134.02 669.523C1965.32 622.003 1894.04 619.627 1696.84 633.883C1449.73 648.139 1140.85 690.907 938.892 707.539C751.188 721.795 644.268 688.531 492.204 631.507C337.764 574.483 159.564 602.995 78.7805 524.587C45.5165 491.323 36.0125 450.931 36.0125 408.163Z"
              strokeWidth="4.752"
              stroke="#D6D7D8"
              mask="url(#stroke0_765_3)"
              fill="none"
            />
            {/* Outer Fairway Organic Boundary Stroke */}
            <path
              d="M2.74853 408.162C-23.3875 256.098 140.557 163.434 337.765 99.2819C580.117 16.1219 706.045 47.0099 877.117 104.034C1112.34 184.818 1219.26 270.354 1406.96 260.85C1599.09 263.222 1684.66 211.134 1793.69 144.77L1794.25 144.426C1984.33 30.3779 2210.05 -40.9021 2414.39 25.6259C2575.96 70.7699 2651.99 73.1459 2768.41 177.69C2851.57 246.594 2939.48 386.778 2925.23 484.194C2913.35 636.258 2775.54 717.042 2613.97 747.93C2440.52 785.946 2276.58 738.426 2129.27 700.41C1965.32 652.89 1901.17 645.762 1696.84 660.018C1449.73 648.139 1143.23 717.042 943.645 736.05C741.685 752.682 639.517 717.042 480.325 657.642C328.261 600.618 142.933 633.882 55.0205 545.97C21.7565 515.082 5.12453 462.81 2.74853 408.162Z"
              strokeWidth="5.7024"
              stroke="#A8AAAC"
              mask="url(#stroke1_765_3)"
              fill="none"
            />
          </g>

          {/* Subtle Topographic Fairway Shading Patches */}
          {/* <path
            d="M -50 60 C -20 -45, 145 -110, 360 -95 C 570 -80, 740 45, 960 60 C 1180 75, 1430 -90, 1740 -95 C 2030 -100, 2210 15, 2220 125 C 2230 240, 2010 320, 1770 300 C 1530 280, 1330 240, 1050 260 C 780 280, 630 300, 460 250 C 280 200, -80 180, -50 60 Z"
            fill="#F6F7F9"
          />
          <path
            d="M 390 -25 C 550 -20, 730 85, 940 100 C 1150 115, 1420 -35, 1710 -40 C 1960 -45, 2135 25, 2145 115 C 2155 205, 1975 250, 1780 230 C 1580 210, 1350 185, 1060 220 C 770 255, 590 205, 455 130 C 325 60, 230 -30, 390 -25 Z"
            fill="#F1F3F6"
            opacity="0.7"
          /> */}

          {/* ==================== LEFT WATER HAZARD POND (Teardrop Bay Lake) ==================== */}
          <g id="left-golf-pond">
            {/* Outer Soft Shoreline Border */}
            <path
              d="M 308 225 C 306 182, 356 170, 408 180 C 440 186, 464 202, 488 195 C 525 184, 562 204, 560 234 C 558 258, 516 270, 464 266 C 412 262, 358 270, 328 255 C 310 246, 308 237, 308 225 Z"
              fill="#EBF3F8"
            />
            {/* Main Water Body with Aqua Gradient Fill */}
            <path
              d="M 312 225 C 310 186, 358 174, 408 184 C 440 190, 462 205, 486 198 C 522 188, 558 206, 556 234 C 554 256, 514 266, 464 262 C 414 258, 362 265, 332 252 C 314 244, 312 236, 312 225 Z"
              fill="url(#golf-pond-gradient-desktop)"
              stroke="#8db6cf6f"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* Inner Water Depth Contour Ring */}
            <path
              d="M 334 224 C 332 196, 368 188, 408 196 C 434 200, 456 214, 480 208 C 510 200, 538 214, 536 232 C 534 246, 502 254, 462 250 C 420 246, 376 252, 350 242 C 336 236, 334 230, 334 224 Z"
              fill="url(#golf-pond-deep-desktop)"
              stroke="#a4cce271"
              strokeWidth="1.6"
              strokeDasharray="8 4"
            />
            {/* Water Surface Ripples / Light Reflections */}
            <path
              d="M 360 215 C 385 222, 415 222, 435 216"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.85"
            />
            <path
              d="M 370 236 C 392 242, 418 242, 438 238"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.85"
            />
            <path
              d="M 480 228 C 498 232, 516 232, 530 228"
              stroke="#8cb8d46c"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.65"
            />
            {/* Accent Shoreline Pebbles */}
            <circle cx="304" cy="218" r="3.6" fill="#BAC0C8" stroke="#8E949D" strokeWidth="1.2" />
            <circle cx="312" cy="238" r="2.5" fill="#D2D6DC" stroke="#8E949D" strokeWidth="1" />
            <circle cx="560" cy="246" r="3.2" fill="#BAC0C8" stroke="#8E949D" strokeWidth="1.2" />
          </g>

          {/* ==================== RIGHT WATER HAZARD POND (Twin-Bay Winding Lagoon) ==================== */}
          <g id="right-golf-pond">
            {/* Outer Soft Shoreline Border */}
            <path
              d="M 1510 200 C 1506 168, 1546 156, 1595 162 C 1632 168, 1650 180, 1680 174 C 1722 162, 1768 172, 1770 204 C 1774 234, 1730 248, 1680 240 C 1644 234, 1626 220, 1595 228 C 1552 236, 1514 226, 1510 200 Z"
              fill="#EBF3F8"
            />
            {/* Main Water Body with Aqua Gradient Fill */}
            <path
              d="M 1515 200 C 1512 172, 1550 162, 1595 168 C 1630 173, 1648 185, 1678 178 C 1718 168, 1762 176, 1765 204 C 1768 230, 1726 242, 1680 234 C 1646 228, 1630 216, 1598 222 C 1558 230, 1518 222, 1515 200 Z"
              fill="url(#golf-pond-gradient-desktop)"
              stroke="#8db6cf6a"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* Inner Water Depth Contour Ring */}
            <path
              d="M 1536 200 C 1534 180, 1564 174, 1598 178 C 1626 182, 1644 194, 1674 188 C 1708 180, 1742 186, 1744 204 C 1746 220, 1712 228, 1678 222 C 1646 216, 1630 204, 1600 210 C 1568 216, 1538 214, 1536 200 Z"
              fill="url(#golf-pond-deep-desktop)"
              stroke="#a4cce269"
              strokeWidth="1.6"
              strokeDasharray="8 4"
            />
            {/* Water Surface Ripples / Light Reflections */}
            <path
              d="M 1555 198 C 1575 204, 1595 204, 1612 198"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.85"
            />
            <path
              d="M 1685 204 C 1708 210, 1730 210, 1746 204"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.85"
            />
            <path
              d="M 1630 188 C 1645 192, 1660 192, 1672 188"
              stroke="#8CB8D4"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.65"
            />
            {/* Accent Shoreline Pebbles */}
            <circle cx="1645" cy="172" r="3.5" fill="#BAC0C8" stroke="#8E949D" strokeWidth="1.2" />
            <circle cx="1652" cy="166" r="2.4" fill="#D2D6DC" stroke="#8E949D" strokeWidth="1" />
            <circle cx="1615" cy="226" r="3.2" fill="#BAC0C8" stroke="#8E949D" strokeWidth="1.2" />
          </g>

          {/* Tree Cluster 1: Bottom-Left (Inside Fairway) */}
          <use href="#golf-tree-desktop" transform="translate(-130, 115) scale(1.05)" />
          <use href="#golf-tree-desktop" transform="translate(-75, 140) scale(0.92)" />
          <use href="#golf-tree-desktop" transform="translate(-20, 160) scale(0.78)" />

          {/* Tree Cluster 2: Top-Right */}
          <use href="#golf-tree-desktop" transform="translate(1485, -72) scale(0.92)" />
          <use href="#golf-tree-desktop" transform="translate(1558, -86) scale(1.28)" />
          <use href="#golf-tree-desktop" transform="translate(1635, -122) scale(1.02)" />
          <circle
            cx="1572"
            cy="-138"
            r="10"
            fill="#FFFFFF"
            stroke="#90949B"
            strokeWidth="3"
          />

          {/* Tree Cluster 3: Bottom-Right (Inside Fairway) */}
          <use href="#golf-tree-desktop" transform="translate(1995, 235) scale(1.05)" />
          <use href="#golf-tree-desktop" transform="translate(2055, 255) scale(0.92)" />
          <use href="#golf-tree-desktop" transform="translate(2110, 230) scale(0.82)" />

          {/* Scattered Grass Tufts (Cleanly Inside Fairway) */}
          <use href="#golf-grass-desktop" transform="translate(232, -88)" />
          <use href="#golf-grass-desktop" transform="translate(142, 198)" />
          <use href="#golf-grass-desktop" transform="translate(710, 265)" />
          <use href="#golf-grass-desktop" transform="translate(865, 118)" />
          <use href="#golf-grass-desktop" transform="translate(1225, 225)" />
          <use href="#golf-grass-desktop" transform="translate(1825, -86)" />
          <use href="#golf-grass-desktop" transform="translate(1870, 270)" />
          <use href="#golf-grass-desktop" transform="translate(2145, 160)" />
        </g>

        {/* Hidden centerline path */}
        <path
          ref={desktopCenterlineRef}
          d={centerlineD}
          fill="none"
          stroke="none"
          opacity="0"
          pointerEvents="none"
        />

        {/* Animated Light Green Stroke */}
        <path
          d={redStrokeD}
          fill="#94D43D"
          stroke="#94D43D"
          strokeWidth="2"
          strokeLinejoin="round"
          mask="url(#red-stroke-mask-desktop)"
          style={{
            opacity: isReady ? 1 : 0,
            transition: 'opacity 0.15s ease-out',
          }}
        />

        {/* Start Marker */}
        <g transform="translate(-32.1, 24.6) scale(0.72)">
          <path
            d="M112 55.5C112 86.1518 86.9279 111 56 111C25.0721 111 0 86.1518 0 55.5C0 24.8482 25.0721 0 56 0C86.9279 0 112 24.8482 112 55.5Z"
            fill="#FFFFFF"
          />
          <path
            d="M112 55.5C112 86.1518 86.9279 111 56 111C25.0721 111 0 86.1518 0 55.5C0 24.8482 25.0721 0 56 0C86.9279 0 112 24.8482 112 55.5Z"
            stroke="#4B4E54"
            strokeWidth="4"
            fill="none"
          />
          <path
            d="M60.4963 74.6546C70.9574 72.0464 77.3234 61.4515 74.7152 50.9904C72.1069 40.5292 61.5121 34.1632 51.0509 36.7715C40.5898 39.3797 34.2238 49.9746 36.832 60.4357C39.4403 70.8968 50.0351 77.2629 60.4963 74.6546Z"
            fill="#94D43D"
          />
        </g>

        {/* DOCKED MODE: Finish Line Badge */}
        {mode === 'docked' && (
          <g
            ref={desktopEndBadgeGroupRef}
            transform="translate(1960, -15) scale(0.74)"
            className="transition-transform duration-300"
          >
            <path
              d="M249 123.5C249 191.707 193.259 247 124.5 247C55.7405 247 0 191.707 0 123.5C0 55.2928 55.7405 0 124.5 0C193.259 0 249 55.2928 249 123.5Z"
              fill="#94D43D"
              stroke="#94D43D"
              strokeWidth="2.5"
            />
            <path
              d="M124.821 213.897C174.739 213.897 215.205 173.431 215.205 123.513C215.205 73.5953 174.739 33.1289 124.821 33.1289C74.9029 33.1289 34.4365 73.5953 34.4365 123.513C34.4365 173.431 74.9029 213.897 124.821 213.897Z"
              fill="#111418"
            />
            <text
              ref={desktopPercentageTextRef}
              x="124.5"
              y="130"
              fill="#FFFFFF"
              fontFamily="'Poppins', sans-serif"
              fontSize="48"
              fontWeight="500"
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {currentPercentage}%
            </text>
          </g>
        )}

        {/* DOCKED MODE: Desktop Golf Cart */}
        {mode === 'docked' && (
          <g ref={desktopCartGroupRef} transform="translate(8.25, 64.59)">
            <use href="#customizer-golf-cart-desktop" x="30" y="0" />
          </g>
        )}

        {/* TRAVEL MODE: Moving Head */}
        {mode === 'travel' && (
          <g ref={desktopMovingHeadRef} transform="translate(8.25, 64.59)">
            <use href="#customizer-golf-cart-desktop" x="0" y="0" />
            <g transform="translate(36, -88) scale(0.74)">
              <path
                d="M249 123.5C249 191.707 193.259 247 124.5 247C55.7405 247 0 191.707 0 123.5C0 55.2928 55.7405 0 124.5 0C193.259 0 249 55.2928 249 123.5Z"
                fill="#94D43D"
                stroke="#18181b"
                strokeWidth="3.5"
              />
              <path
                d="M124.821 213.897C174.739 213.897 215.205 173.431 215.205 123.513C215.205 73.5953 174.739 33.1289 124.821 33.1289C74.9029 33.1289 34.4365 73.5953 34.4365 123.513C34.4365 173.431 74.9029 213.897 124.821 213.897Z"
                fill="#111418"
              />
              <text
                ref={desktopPercentageTextRef}
                x="124.5"
                y="138"
                fill="#FFFFFF"
                fontFamily="'Poppins', sans-serif"
                fontSize="56"
                fontWeight="700"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                {currentPercentage}%
              </text>
            </g>
          </g>
        )}
      </svg>
    </div>
  );
};

export default DesktopGolfTrackSvg;
