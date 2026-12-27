import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import {
  PRELOADER_ATTR,
  PRELOADER_CAP_MS,
  PRELOADER_EXIT_EVENT,
  PRELOADER_FLAG,
  PRELOADER_MIN_MS,
  PRELOADER_SESSION_KEY,
  isPreloaderPending,
} from "@/lib/preloader";
import { waitForScene3DReady } from "@/lib/webgl";

// Mounted in root.tsx outside <Outlet/> so it only runs once on initial load of "/".
// Full-bleed Classical Renaissance "The Spark" Preloader:
// Two Michelangelo-inspired fresco hands extend edge-to-edge across the entire
// obsidian viewport (zero framing boxes) and glide steadily inward as progress
// climbs 00 -> 100%, accompanied only by a subtle small loading counter.
const Preloader = () => {
  const [active, setActive] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const handsWrapRef = useRef<HTMLDivElement>(null);
  const leftHandRef = useRef<HTMLImageElement>(null);
  const rightHandRef = useRef<HTMLImageElement>(null);
  const sparkGlowRef = useRef<HTMLDivElement>(null);
  const sparkCoreRef = useRef<HTMLDivElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (isPreloaderPending()) {
      document.documentElement.setAttribute(PRELOADER_ATTR, "1");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActive(true);
    }
  }, []);

  useLayoutEffect(() => {
    if (!active || !stageRef.current || !handsWrapRef.current) return;

    const stageEl = stageRef.current;
    const handsWrap = handsWrapRef.current;
    const leftHand = leftHandRef.current;
    const rightHand = rightHandRef.current;
    const sparkGlow = sparkGlowRef.current;
    const sparkCore = sparkCoreRef.current;
    const metaEl = metaRef.current;
    const progressBar = progressBarRef.current;
    const counterEl = counterRef.current;

    let settled = false;
    let exitTl: gsap.core.Timeline | undefined;
    const progress = { value: 0 };

    const introTl = gsap.fromTo(
      handsWrap,
      { opacity: 0 },
      { opacity: 1, duration: 0.4, ease: "power2.out" },
    );

    const renderProgress = () => {
      const p = progress.value;
      const t = Math.max(0, Math.min(1, p / 100));
      const eased = 1 - Math.pow(1 - t, 2.2);
      const pct = Math.round(p);

      if (counterEl) {
        counterEl.textContent = `${pct < 10 ? `0${pct}` : String(pct)}%`;
      }

      if (progressBar) {
        gsap.set(progressBar, { scaleX: t });
      }

      // Full-bleed edge-to-edge hands glide smoothly inward until fingertips nearly touch
      if (leftHand) {
        gsap.set(leftHand, { xPercent: -18 + eased * 18 });
      }
      if (rightHand) {
        gsap.set(rightHand, { xPercent: 18 - eased * 18 });
      }

      const glowStrength = Math.pow(t, 2.3);
      if (sparkGlow) {
        gsap.set(sparkGlow, {
          opacity: 0.08 + glowStrength * 0.8,
          scale: 0.65 + glowStrength * 0.7,
        });
      }
      if (sparkCore) {
        gsap.set(sparkCore, {
          opacity: glowStrength * 0.95,
          scale: 0.3 + glowStrength * 0.9,
        });
      }
    };

    renderProgress();

    const finish = () => {
      if (settled) return;
      settled = true;
      gsap.killTweensOf(progress);

      gsap.to(progress, {
        value: 100,
        duration: 0.24,
        ease: "power2.out",
        onUpdate: renderProgress,
        onComplete: () => {
          try {
            sessionStorage.setItem(PRELOADER_SESSION_KEY, "1");
          } catch {
            // Private browsing / restricted storage fallback.
          }

          exitTl = gsap.timeline({
            onComplete: () => setActive(false),
          });

          if (sparkGlow) {
            exitTl.to(
              sparkGlow,
              { scale: 1.9, opacity: 1, duration: 0.22, ease: "power3.out" },
              0,
            );
          }
          if (sparkCore) {
            exitTl.to(
              sparkCore,
              { scale: 2.1, opacity: 1, duration: 0.2, ease: "power3.out" },
              0,
            );
          }

          exitTl.add(() => {
            document.documentElement.removeAttribute(PRELOADER_ATTR);
            window[PRELOADER_FLAG] = false;
            window.dispatchEvent(new Event(PRELOADER_EXIT_EVENT));
            stageEl.style.pointerEvents = "none";
          }, 0.18);

          if (leftHand) {
            exitTl.to(
              leftHand,
              { xPercent: -7, opacity: 0, duration: 0.34, ease: "power2.in" },
              0.18,
            );
          }
          if (rightHand) {
            exitTl.to(
              rightHand,
              { xPercent: 7, opacity: 0, duration: 0.34, ease: "power2.in" },
              0.18,
            );
          }
          if (metaEl) {
            exitTl.to(
              metaEl,
              { opacity: 0, y: 8, duration: 0.24, ease: "power2.in" },
              0.16,
            );
          }
          exitTl.to(
            stageEl,
            {
              clipPath: "inset(0% 0% 100% 0%)",
              duration: 0.6,
              ease: "expo.inOut",
            },
            0.24,
          );
        },
      });
    };

    const ready = Promise.race([
      Promise.all([
        document.fonts.ready,
        waitForScene3DReady(),
        new Promise((resolve) => setTimeout(resolve, PRELOADER_MIN_MS)),
      ]),
      new Promise((resolve) => setTimeout(resolve, PRELOADER_CAP_MS)),
    ]);

    gsap.to(progress, {
      value: 90,
      duration: PRELOADER_MIN_MS / 1000,
      ease: "power2.out",
      onUpdate: renderProgress,
      onComplete: () => {
        if (settled) return;
        gsap.to(progress, {
          value: 98,
          duration: (PRELOADER_CAP_MS - PRELOADER_MIN_MS) / 1000,
          ease: "power1.out",
          onUpdate: renderProgress,
        });
      },
    });

    ready.then(finish);

    return () => {
      settled = true;
      introTl.kill();
      exitTl?.kill();
      gsap.killTweensOf(progress);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      role="presentation"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
      className="fixed inset-0 z-[10002] flex select-none items-center justify-center overflow-hidden bg-[#0c0a08] text-[#efece4] touch-none will-change-[clip-path]"
    >
      {/* Soft warm atmospheric fresko haze behind the hands */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.16] blur-2xl saturate-75"
        style={{ backgroundImage: "url(/creation-fresco.webp)" }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 50% 50%, rgba(196,154,82,0.08) 0%, rgba(12,10,8,0.68) 58%, rgba(12,10,8,0.96) 100%)",
        }}
      />

      {/* Full-Bleed Edge-to-Edge Reaching Classical Hands (zero rectangular container seam) */}
      <div
        ref={handsWrapRef}
        className="pointer-events-none relative flex h-full w-screen items-center justify-between overflow-hidden"
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 2%, black 22%, black 78%, transparent 98%)",
          maskImage:
            "linear-gradient(to bottom, transparent 2%, black 22%, black 78%, transparent 98%)",
        }}
      >
        {/* Left Hand anchored flush to left viewport edge */}
        <div className="flex h-full w-1/2 items-center justify-start overflow-visible">
          <img
            ref={leftHandRef}
            src="/fresco-hand-left.webp"
            alt=""
            width={960}
            height={712}
            decoding="async"
            className="h-auto w-[104%] max-w-none -ml-[4%] object-contain mix-blend-screen will-change-transform"
          />
        </div>

        {/* Center Burnished-Gold Spark between fingertips */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
          <div
            ref={sparkGlowRef}
            className="h-32 w-32 rounded-full opacity-10 will-change-transform sm:h-48 sm:w-48"
            style={{
              background:
                "radial-gradient(circle, rgba(246,217,156,0.65) 0%, rgba(196,154,82,0.22) 38%, rgba(196,154,82,0) 72%)",
            }}
          />
          <div
            ref={sparkCoreRef}
            className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fff5dc] opacity-0 shadow-[0_0_24px_6px_rgba(196,154,82,0.85)] will-change-transform"
          />
        </div>

        {/* Right Hand anchored flush to right viewport edge */}
        <div className="flex h-full w-1/2 items-center justify-end overflow-visible">
          <img
            ref={rightHandRef}
            src="/fresco-hand-right.webp"
            alt=""
            width={960}
            height={712}
            decoding="async"
            className="h-auto w-[104%] max-w-none -mr-[4%] object-contain mix-blend-screen will-change-transform"
          />
        </div>
      </div>

      {/* Minimal, understated small loading indicator pinned cleanly at bottom center */}
      <div
        ref={metaRef}
        className="pointer-events-none absolute bottom-7 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-2"
      >
        <div className="flex items-center gap-2.5 text-[11px] uppercase tracking-[0.22em] text-[#efece4]/60">
          <span className="serif-classical text-xs italic tracking-[0.18em] text-[#c49a52]">
            Gustin Rheza
          </span>
          <span className="text-[#efece4]/25">·</span>
          <span ref={counterRef} className="tabular-nums text-[#efece4]/75">
            00%
          </span>
        </div>
        <div className="h-[1.5px] w-28 overflow-hidden bg-[#efece4]/15">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left scale-x-0 bg-[#c49a52] will-change-transform"
          />
        </div>
      </div>
    </div>
  );
};

export default Preloader;
