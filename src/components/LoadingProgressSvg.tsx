import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useImperativeHandle,
  forwardRef,
} from 'react';
import gsap from 'gsap';
import DesktopGolfTrackSvg from './DesktopGolfTrackSvg';
import MobileGolfTrackSvg from './MobileGolfTrackSvg';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface LoadingProgressSvgHandle {
  play: () => void;
  pause: () => void;
  restart: () => void;
  seek: (progress: number) => void;
  setProgress: (progress: number) => void;
}

export interface LoadingProgressSvgProps {
  /** Initial or controlled progress (0 to 100). If omitted, GSAP auto-animates */
  progress?: number;
  /** Duration in seconds for full 0 -> 100 animation (default: 13) */
  duration?: number;
  /** Whether to start animation automatically on mount (default: true) */
  autoPlay?: boolean;
  /** Whether the animation should loop (default: false) */
  loop?: boolean;
  /** Callback fired on each progress update with current value (0 - 100) */
  onProgressUpdate?: (value: number) => void;
  /** Callback fired when progress reaches 100% */
  onComplete?: () => void;
  /** Display mode: 'docked' (badge sits at end target 100% and cart drives towards it)
   * or 'travel' (badge travels with the cart as it drives)
   * default: 'docked' (matches reference screenshot)
   */
  mode?: 'docked' | 'travel';
  /** Extra CSS class */
  className?: string;
  /** Optional override to force mobile track mode */
  forceMobile?: boolean;
  /** When true, progress pauses near 92% until isExternalReady becomes true */
  waitForExternalReady?: boolean;
  /** Signals that external stream/app finished loading and progress should finish to 100% */
  isExternalReady?: boolean;
}

// Redesigned Desktop championship dogleg centerline (elevated central ridge -> right valley -> putting green)
const CENTERLINE_D =
  'M 106 244 C 192 266, 266 244, 344 176 C 424 106, 512 92, 622 128 C 722 160, 790 278, 898 268 C 978 260, 1028 214, 1084 174';

// Redesigned Mobile winding fairway centerline (bottom-left tee -> right bend -> left sweep -> top-right green)
const MOBILE_CENTERLINE_D =
  'M 58 384 C 146 392, 232 368, 244 308 C 256 248, 156 238, 146 184 C 136 130, 218 106, 306 98';

export const LoadingProgressSvg = forwardRef<LoadingProgressSvgHandle, LoadingProgressSvgProps>(
  (
    {
      progress: controlledProgress,
      duration = 13,
      autoPlay = true,
      loop = false,
      onProgressUpdate,
      onComplete,
      mode = 'docked',
      className = '',
      forceMobile,
      waitForExternalReady = false,
      isExternalReady = false,
    },
    ref
  ) => {
    // Desktop refs
    const desktopCenterlineRef = useRef<SVGPathElement>(null);
    const desktopMaskPathRef = useRef<SVGPathElement>(null);
    const desktopCartGroupRef = useRef<SVGGElement>(null);
    const desktopMovingHeadRef = useRef<SVGGElement>(null);
    const desktopEndBadgeGroupRef = useRef<SVGGElement>(null);
    const desktopPercentageTextRef = useRef<SVGTextElement>(null);

    // Mobile refs
    const mobileCenterlineRef = useRef<SVGPathElement>(null);
    const mobileStrokePathRef = useRef<SVGPathElement>(null);
    const mobileCartGroupRef = useRef<SVGGElement>(null);
    const mobilePercentageTextRef = useRef<SVGTextElement>(null);

    const [currentPercentage, setCurrentPercentage] = useState(0);
    const [isReady, setIsReady] = useState(false);
    const timelineRef = useRef<gsap.core.Tween | null>(null);
    const progressObj = useRef({ value: 0 });
    const hasCompletedRef = useRef(false);
    const onCompleteRef = useRef(onComplete);
    useEffect(() => {
      onCompleteRef.current = onComplete;
    }, [onComplete]);
    const desktopTotalLengthRef = useRef(1120);
    const mobileTotalLengthRef = useRef(470);

    const [isMobile, setIsMobile] = useState(() => {
      if (typeof window !== 'undefined') {
        return window.innerWidth < 768;
      }
      return false;
    });

    useEffect(() => {
      const handleResize = () => {
        setIsMobile(window.innerWidth < 768);
      };
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }, []);

    const activeIsMobile = forceMobile !== undefined ? forceMobile : isMobile;

    // Apply progress update to both Desktop and Mobile elements synchronously
    const applyProgress = (norm: number) => {
      const clamped = Math.max(0, Math.min(1, norm));
      const pct = Math.round(clamped * 100);
      setCurrentPercentage(pct);
      if (onProgressUpdate) onProgressUpdate(pct);

      // --- 1. Desktop Track Animation ---
      if (desktopCenterlineRef.current) {
        const totalLen = desktopTotalLengthRef.current || 1120;
        const startDist = 26;
        const endDist = Math.max(startDist + 10, totalLen - 64);
        const carDist = startDist + clamped * (endDist - startDist);
        const maskDist =
          clamped <= 0 ? 0 : clamped >= 0.999 ? totalLen : Math.min(totalLen, carDist);

        if (desktopMaskPathRef.current) {
          desktopMaskPathRef.current.style.strokeDashoffset = `${totalLen - maskDist}`;
        }

        try {
          const pt = desktopCenterlineRef.current.getPointAtLength(carDist);
          const delta = 2.5;
          const ptNext = desktopCenterlineRef.current.getPointAtLength(
            Math.min(totalLen, carDist + delta)
          );
          const ptPrev = desktopCenterlineRef.current.getPointAtLength(
            Math.max(0, carDist - delta)
          );
          const angleRad = Math.atan2(ptNext.y - ptPrev.y, ptNext.x - ptPrev.x);
          const angleDeg = (angleRad * 180) / Math.PI;

          if (desktopCartGroupRef.current) {
            desktopCartGroupRef.current.setAttribute(
              'transform',
              `translate(${pt.x}, ${pt.y}) rotate(${angleDeg})`
            );
          }
        } catch {
          // Element may be unrendered
        }

        if (desktopPercentageTextRef.current) {
          desktopPercentageTextRef.current.textContent = `${pct}%`;
        }

        if (mode === 'travel' && desktopMovingHeadRef.current) {
          try {
            const pt = desktopCenterlineRef.current.getPointAtLength(carDist);
            const delta = 2.5;
            const ptNext = desktopCenterlineRef.current.getPointAtLength(
              Math.min(totalLen, carDist + delta)
            );
            const ptPrev = desktopCenterlineRef.current.getPointAtLength(
              Math.max(0, carDist - delta)
            );
            const angleRad = Math.atan2(ptNext.y - ptPrev.y, ptNext.x - ptPrev.x);
            const angleDeg = (angleRad * 180) / Math.PI;
            desktopMovingHeadRef.current.setAttribute(
              'transform',
              `translate(${pt.x}, ${pt.y}) rotate(${angleDeg})`
            );
          } catch {}
        }
      }

      // --- 2. Mobile S-Curve Animation ---
      if (mobileCenterlineRef.current) {
        const mTotalLen = mobileTotalLengthRef.current || 470;
        const startDist = 14;
        const endDist = Math.max(startDist + 10, mTotalLen - 34);
        const carDist = startDist + clamped * (endDist - startDist);
        const revealDist = clamped <= 0 ? 0 : clamped >= 0.999 ? mTotalLen : carDist;

        if (mobileStrokePathRef.current) {
          mobileStrokePathRef.current.style.strokeDashoffset = `${mTotalLen - revealDist}`;
        }

        try {
          const pt = mobileCenterlineRef.current.getPointAtLength(carDist);
          const delta = 3.0;
          const ptNext = mobileCenterlineRef.current.getPointAtLength(
            Math.min(mTotalLen, carDist + delta)
          );
          const ptPrev = mobileCenterlineRef.current.getPointAtLength(
            Math.max(0, carDist - delta)
          );
          const angleRad = Math.atan2(ptNext.y - ptPrev.y, ptNext.x - ptPrev.x);
          const angleDeg = (angleRad * 180) / Math.PI;

          if (mobileCartGroupRef.current) {
            mobileCartGroupRef.current.setAttribute(
              'transform',
              `translate(${pt.x}, ${pt.y}) rotate(${angleDeg}) scale(0.38)`
            );
          }
        } catch {
          // Element may be unrendered
        }

        if (mobilePercentageTextRef.current) {
          mobilePercentageTextRef.current.textContent = `${pct}%`;
        }
      }
    };

    // Initialize SVG total lengths before first paint
    useIsomorphicLayoutEffect(() => {
      if (desktopCenterlineRef.current) {
        try {
          const len = desktopCenterlineRef.current.getTotalLength();
          if (len > 0) {
            desktopTotalLengthRef.current = len;
            if (desktopMaskPathRef.current) {
              desktopMaskPathRef.current.style.strokeDasharray = `${len}`;
              desktopMaskPathRef.current.style.strokeDashoffset = `${len}`;
            }
          }
        } catch {}
      }

      if (mobileCenterlineRef.current) {
        try {
          const mLen = mobileCenterlineRef.current.getTotalLength();
          if (mLen > 0) {
            mobileTotalLengthRef.current = mLen;
            if (mobileStrokePathRef.current) {
              mobileStrokePathRef.current.style.strokeDasharray = `${mLen}`;
              mobileStrokePathRef.current.style.strokeDashoffset = `${mLen}`;
            }
          }
        } catch {}
      }

      applyProgress(progressObj.current.value);
      setIsReady(true);
    }, [activeIsMobile]);

    // Setup GSAP animation
    useEffect(() => {
      if (controlledProgress !== undefined) {
        progressObj.current.value = controlledProgress / 100;
        applyProgress(progressObj.current.value);
        return;
      }

      if (!autoPlay) return;
      if (hasCompletedRef.current) return;

      if (timelineRef.current) {
        timelineRef.current.kill();
      }

      // If already ready on mount or resize, don't reset back to 0
      if (waitForExternalReady && isExternalReady) {
        return;
      }

      const targetValue = waitForExternalReady ? 0.92 : 1;
      const startValue = progressObj.current.value > 0 ? progressObj.current.value : 0;
      const remainingDuration = Math.max(0.5, duration * (1 - startValue));

      applyProgress(startValue);

      timelineRef.current = gsap.to(progressObj.current, {
        value: targetValue,
        duration: remainingDuration,
        ease: waitForExternalReady ? 'power2.out' : 'power2.inOut',
        repeat: loop && !waitForExternalReady ? -1 : 0,
        repeatDelay: loop ? 1.2 : 0,
        onUpdate: () => {
          applyProgress(progressObj.current.value);
        },
        onComplete: () => {
          if (!waitForExternalReady && !hasCompletedRef.current) {
            hasCompletedRef.current = true;
            applyProgress(1);
            onCompleteRef.current?.();
          }
        },
      });

      return () => {
        if (timelineRef.current) timelineRef.current.kill();
      };
    }, [controlledProgress, autoPlay, duration, loop, mode, activeIsMobile, waitForExternalReady]);

    // When external stream signals loadingComplete, finish smoothly to 100% and fire onComplete
    useEffect(() => {
      if (!waitForExternalReady || !isExternalReady || hasCompletedRef.current) return;

      if (timelineRef.current) {
        timelineRef.current.kill();
      }

      timelineRef.current = gsap.to(progressObj.current, {
        value: 1,
        duration: 0.45,
        ease: 'power2.out',
        onUpdate: () => {
          applyProgress(progressObj.current.value);
        },
        onComplete: () => {
          if (!hasCompletedRef.current) {
            hasCompletedRef.current = true;
            applyProgress(1);
            onCompleteRef.current?.();
          }
        },
      });
    }, [waitForExternalReady, isExternalReady]);

    // Imperative API
    useImperativeHandle(ref, () => ({
      play: () => timelineRef.current?.play(),
      pause: () => timelineRef.current?.pause(),
      restart: () => {
        if (timelineRef.current) {
          timelineRef.current.restart();
        } else {
          progressObj.current.value = 0;
          applyProgress(0);
        }
      },
      seek: (p: number) => {
        const val = Math.max(0, Math.min(1, p));
        if (timelineRef.current) {
          timelineRef.current.progress(val);
        } else {
          progressObj.current.value = val;
          applyProgress(val);
        }
      },
      setProgress: (pct: number) => {
        const val = Math.max(0, Math.min(100, pct)) / 100;
        progressObj.current.value = val;
        applyProgress(val);
      },
    }));

    return (
      <div className={`relative w-full ${className}`}>
        <DesktopGolfTrackSvg
          activeIsMobile={activeIsMobile}
          isReady={isReady}
          mode={mode}
          currentPercentage={currentPercentage}
          centerlineD={CENTERLINE_D}
          desktopCenterlineRef={desktopCenterlineRef}
          desktopMaskPathRef={desktopMaskPathRef}
          desktopCartGroupRef={desktopCartGroupRef}
          desktopMovingHeadRef={desktopMovingHeadRef}
          desktopEndBadgeGroupRef={desktopEndBadgeGroupRef}
          desktopPercentageTextRef={desktopPercentageTextRef}
        />

        <MobileGolfTrackSvg
          activeIsMobile={activeIsMobile}
          isReady={isReady}
          currentPercentage={currentPercentage}
          mobileCenterlineD={MOBILE_CENTERLINE_D}
          mobileCenterlineRef={mobileCenterlineRef}
          mobileStrokePathRef={mobileStrokePathRef}
          mobileCartGroupRef={mobileCartGroupRef}
          mobilePercentageTextRef={mobilePercentageTextRef}
        />
      </div>
    );
  }
);

LoadingProgressSvg.displayName = 'LoadingProgressSvg';
export default LoadingProgressSvg;
