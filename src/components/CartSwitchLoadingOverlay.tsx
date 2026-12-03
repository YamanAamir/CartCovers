import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import cartCoversIcon from '../assets/Icon.webp';

export interface CartSwitchLoadingOverlayProps {
  isLoading: boolean;
  cartName: string;
}

const getStatusMessages = (cartName: string): string[] => [
  `Loading ${cartName} 3D model`,
  'Preparing custom studio bay',
  'Calibrating body paint & finish',
  'Preparing enclosures & accessories',
  'Setting up studio lighting',
  'Finalizing your customizer',
];

// Left -> Right Enter: semi-circle bows rightward as it sweeps from left edge (0) to right edge (100)
const buildEnterPath = (edgeX: number, controlX: number): string =>
  `M 0 0 L ${edgeX.toFixed(2)} 0 Q ${controlX.toFixed(2)} 50 ${edgeX.toFixed(2)} 100 L 0 100 Z`;

// Left -> Right Exit: left edge sweeps from 0 -> 100 bowing leftward like a receding semi-circle dome
const buildExitPath = (leftEdgeX: number, controlX: number): string =>
  `M 100 0 L 100 100 L ${leftEdgeX.toFixed(2)} 100 Q ${controlX.toFixed(2)} 50 ${leftEdgeX.toFixed(2)} 0 Z`;

const buildRimStrokePath = (edgeX: number, controlX: number): string =>
  `M ${edgeX.toFixed(2)} 0 Q ${controlX.toFixed(2)} 50 ${edgeX.toFixed(2)} 100`;

export const CartSwitchLoadingOverlay: React.FC<CartSwitchLoadingOverlayProps> = ({
  isLoading,
  cartName,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [isMounted, setIsMounted] = useState(isLoading);
  const [prevLoading, setPrevLoading] = useState(isLoading);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const leadWavePathRef = useRef<SVGPathElement | null>(null);
  const mainCurtainPathRef = useRef<SVGPathElement | null>(null);
  const accentArcPathRef = useRef<SVGPathElement | null>(null);
  const outerRingLayerRef = useRef<HTMLDivElement | null>(null);
  const centerLogoLayerRef = useRef<HTMLDivElement | null>(null);
  const textLayerRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const displayCartName = cartName.trim() || 'Golf Cart';
  const messages = getStatusMessages(displayCartName);

  // Mount immediately when loading starts (avoiding synchronous setState in useEffect)
  if (isLoading !== prevLoading) {
    setPrevLoading(isLoading);
    if (isLoading) {
      setStepIndex(0);
      if (!isMounted) {
        setIsMounted(true);
      }
    }
  }

  // GSAP Left-to-Right Semi-Circle Curved Curtain + Multi-Layer Parallax Enter & Exit Animations
  useLayoutEffect(() => {
    if (!isMounted) return;

    timelineRef.current?.kill();

    const rootEl = rootRef.current;
    const leadWave = leadWavePathRef.current;
    const mainCurtain = mainCurtainPathRef.current;
    const accentArc = accentArcPathRef.current;
    const outerRing = outerRingLayerRef.current;
    const centerLogo = centerLogoLayerRef.current;
    const textLayer = textLayerRef.current;

    if (!rootEl || !leadWave || !mainCurtain || !accentArc) return;

    if (isLoading) {
      // --- ENTER (Left -> Right): Semi-circle arch sweeps in from left to cover viewport ---
      const curveState = { p: 0 };

      const applyEnterFrame = () => {
        const p = curveState.p;
        const bulge = Math.sin(Math.PI * p);

        const mainEdgeX = p * 100;
        const mainCtrlX = mainEdgeX + 54 * bulge;

        const leadEdgeX = Math.min(100, mainEdgeX + 7 * bulge);
        const leadCtrlX = leadEdgeX + 68 * bulge;

        mainCurtain.setAttribute('d', buildEnterPath(mainEdgeX, mainCtrlX));
        mainCurtain.style.opacity = '1';

        leadWave.setAttribute('d', buildEnterPath(leadEdgeX, leadCtrlX));
        leadWave.style.opacity = `${Math.min(1, bulge * 1.4)}`;

        accentArc.setAttribute('d', buildRimStrokePath(mainEdgeX, mainCtrlX));
        accentArc.style.opacity = `${(bulge * 0.8).toFixed(3)}`;
      };

      applyEnterFrame();

      gsap.set(rootEl, { opacity: 1 });
      gsap.set(outerRing, { x: -115, scale: 0.88, opacity: 0 });
      gsap.set(centerLogo, { x: -72, scale: 0.94, opacity: 0 });
      gsap.set(textLayer, { x: -44, opacity: 0 });

      const tl = gsap.timeline();
      tl.to(
        curveState,
        {
          p: 1,
          duration: 0.9,
          ease: 'power3.inOut',
          onUpdate: applyEnterFrame,
        },
        0
      )
        .to(
          outerRing,
          {
            x: 0,
            scale: 1,
            opacity: 1,
            duration: 0.76,
            ease: 'power3.out',
          },
          0.26
        )
        .to(
          centerLogo,
          {
            x: 0,
            scale: 1,
            opacity: 1,
            duration: 0.7,
            ease: 'power3.out',
          },
          0.34
        )
        .to(
          textLayer,
          {
            x: 0,
            opacity: 1,
            duration: 0.62,
            ease: 'power3.out',
          },
          0.42
        );

      timelineRef.current = tl;
    } else {
      // --- EXIT (Left -> Right): Content glides right, then semi-circle dome sweeps out to the right & fades ---
      const curveState = { p: 0 };

      const applyExitFrame = () => {
        const p = curveState.p;
        const bulge = Math.sin(Math.PI * p);

        const mainLeftX = p * 100;
        const mainCtrlX = mainLeftX - 54 * bulge;

        const trailLeftX = Math.max(0, mainLeftX - 7 * bulge);
        const trailCtrlX = trailLeftX - 68 * bulge;

        const curtainFade = Math.max(0, 1 - Math.pow(p, 2.4));

        mainCurtain.setAttribute('d', buildExitPath(mainLeftX, mainCtrlX));
        mainCurtain.style.opacity = `${curtainFade.toFixed(3)}`;

        leadWave.setAttribute('d', buildExitPath(trailLeftX, trailCtrlX));
        leadWave.style.opacity = `${(Math.min(1, bulge * 1.35) * curtainFade).toFixed(3)}`;

        accentArc.setAttribute('d', buildRimStrokePath(mainLeftX, mainCtrlX));
        accentArc.style.opacity = `${(bulge * 0.8 * curtainFade).toFixed(3)}`;
      };

      const tl = gsap.timeline({
        onComplete: () => {
          mainCurtain.style.opacity = '1';
          setIsMounted(false);
        },
      });

      tl.to(
        textLayer,
        {
          x: 52,
          opacity: 0,
          duration: 0.38,
          ease: 'power2.in',
        },
        0
      )
        .to(
          centerLogo,
          {
            x: 86,
            scale: 0.94,
            opacity: 0,
            duration: 0.44,
            ease: 'power2.in',
          },
          0.05
        )
        .to(
          outerRing,
          {
            x: 120,
            scale: 0.88,
            opacity: 0,
            duration: 0.48,
            ease: 'power2.in',
          },
          0.09
        )
        .to(
          curveState,
          {
            p: 1,
            duration: 0.9,
            ease: 'power3.inOut',
            onUpdate: applyExitFrame,
          },
          0.14
        );

      timelineRef.current = tl;
    }

    return () => {
      timelineRef.current?.kill();
    };
  }, [isLoading, isMounted]);

  // Cycle status text & segmented progress dashes while loading
  useEffect(() => {
    if (!isLoading) return;
    const interval = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % messages.length);
    }, 2200);
    return () => clearInterval(interval);
  }, [isLoading, messages.length]);

  if (!isMounted) return null;

  const activeStep = isLoading ? stepIndex % messages.length : messages.length - 1;

  return (
    <div
      ref={rootRef}
      id="viewport-cart-switching-overlay"
      className={`absolute inset-0 z-30 flex flex-col items-center justify-center px-5 select-none overflow-hidden ${
        isLoading ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
      role="status"
      aria-live="polite"
      aria-hidden={!isLoading}
      aria-label={`Loading ${displayCartName}`}
    >
      {/* GSAP Left-to-Right Semi-Circle Curved Parallax Curtain (CartCovers Forest Theme, No Glow) */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        {/* Secondary Parallax Deep Forest Wave Plane */}
        <path
          ref={leadWavePathRef}
          d="M 0 0 L 0 0 Q 0 50 0 100 L 0 100 Z"
          fill="#1b2c21"
        />

        {/* Primary Matte Dark Forest Curtain */}
        <path
          ref={mainCurtainPathRef}
          d="M 0 0 L 0 0 Q 0 50 0 100 L 0 100 Z"
          fill="#0d1510"
        />

        {/* Crisp Solid CartCovers Lime Rim Along Semi-Circle Edge */}
        <path
          ref={accentArcPathRef}
          d="M 0 0 Q 0 50 0 100"
          fill="none"
          stroke="#94DF25"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Concentric Circular Loader + Centered CartCovers Icon */}
      <div className="relative z-10 w-[184px] h-[184px] sm:w-[222px] sm:h-[222px] flex items-center justify-center">
        {/* Parallax Depth 1: Outer Rotating Dashed Ring + Hairline Tracks */}
        <div ref={outerRingLayerRef} className="absolute inset-0 will-change-transform">
          <svg
            viewBox="0 0 220 220"
            className="absolute inset-0 w-full h-full animate-[spin_28s_linear_infinite]"
            aria-hidden="true"
          >
            <circle
              cx="110"
              cy="110"
              r="102"
              fill="none"
              stroke="rgba(148, 223, 37, 0.28)"
              strokeWidth="1.25"
              strokeDasharray="4 6"
            />
          </svg>

          <svg
            viewBox="0 0 220 220"
            className="absolute inset-0 w-full h-full"
            aria-hidden="true"
          >
            <circle
              cx="110"
              cy="110"
              r="88"
              fill="none"
              stroke="rgba(255, 255, 255, 0.14)"
              strokeWidth="1"
            />
            <circle
              cx="110"
              cy="110"
              r="78"
              fill="none"
              stroke="rgba(148, 223, 37, 0.14)"
              strokeWidth="2.5"
            />
          </svg>
        </div>

        {/* Parallax Depth 2: Sweeping CartCovers Green Arc + Center Icon */}
        <div
          ref={centerLogoLayerRef}
          className="absolute inset-0 flex items-center justify-center will-change-transform"
        >
          <svg
            viewBox="0 0 220 220"
            className="absolute inset-0 w-full h-full animate-[spin_2.2s_linear_infinite]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="cartCoversArcGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#94DF25" stopOpacity="1" />
                <stop offset="65%" stopColor="#70AC1F" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#70AC1F" stopOpacity="0.08" />
              </linearGradient>
            </defs>
            <circle
              cx="110"
              cy="110"
              r="78"
              fill="none"
              stroke="url(#cartCoversArcGradient)"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeDasharray="310 190"
            />
          </svg>

          <div className="relative z-10 flex items-center justify-center w-[92px] h-[92px] sm:w-[110px] sm:h-[110px]">
            <img
              src={cartCoversIcon}
              alt="CartCovers"
              className="w-full h-full rounded-full object-contain shadow-[0_8px_28px_rgba(0,0,0,0.38)]"
              draggable={false}
            />
          </div>
        </div>
      </div>

      {/* Parallax Depth 3: Status Text & 6 Segmented Progress Dashes */}
      <div
        ref={textLayerRef}
        className="relative z-10 flex flex-col items-center will-change-transform"
      >
        <p className="mt-6 sm:mt-7 text-sm sm:text-[17px] font-medium text-white/95 font-['Poppins',sans-serif] tracking-wide text-center px-4">
          {messages[activeStep]}
        </p>

        <div
          className="mt-3.5 sm:mt-4 flex items-center justify-center gap-2"
          aria-hidden="true"
        >
          {messages.map((_, idx) => {
            const isActive = idx === activeStep;
            return (
              <span
                key={idx}
                className={`h-[2.5px] rounded-full transition-all duration-300 ${
                  isActive ? 'w-7 bg-[#94DF25]' : 'w-4 bg-white/20'
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CartSwitchLoadingOverlay;
