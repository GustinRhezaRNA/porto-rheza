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
// Classical Renaissance "The Spark" Preloader:
// Two Michelangelo-inspired fresco hands glide inward across obsidian chiaroscuro
// toward a hair's breadth apart as progress reaches 100%, igniting a burnished gold
// spark before the curtain lifts to reveal the marble Hero & 3D Classical Bust.
const Preloader = () => {
  const [active, setActive] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const leftHandRef = useRef<HTMLImageElement>(null);
  const rightHandRef = useRef<HTMLImageElement>(null);
  const sparkGlowRef = useRef<HTMLDivElement>(null);
  const sparkCoreRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const phaseRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (isPreloaderPending()) {
      document.documentElement.setAttribute(PRELOADER_ATTR, "1");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActive(true);
    }
  }, []);

  useLayoutEffect(() => {
    if (!active || !stageRef.current || !contentRef.current) return;

    const stageEl = stageRef.current;
    const contentEl = contentRef.current;
    const leftHand = leftHandRef.current;
    const rightHand = rightHandRef.current;
    const sparkGlow = sparkGlowRef.current;
    const sparkCore = sparkCoreRef.current;
    const progressBar = progressBarRef.current;
    const counterEl = counterRef.current;
    const phaseEl = phaseRef.current;

    let settled = false;
    let exitTl: gsap.core.Timeline | undefined;
    const progress = { value: 0 };

    const introTl = gsap.fromTo(
      contentEl,
      { opacity: 0 },
      { opacity: 1, duration: 0.45, ease: "power2.out" },
    );

    const renderProgress = () => {
      const p = progress.value;
      const t = Math.max(0, Math.min(1, p / 100));
      const eased = 1 - Math.pow(1 - t, 2.2);
      const pct = Math.round(p);

      if (counterEl) {
        counterEl.textContent = pct < 10 ? `0${pct}` : String(pct);
      }

      if (progressBar) {
        gsap.set(progressBar, { scaleX: t });
      }

      // Glide left & right fresco hands steadily inward from -24% / +24% toward +2.5% / -2.5%
      if (leftHand) {
        gsap.set(leftHand, { xPercent: -24 + eased * 26.5 });
      }
      if (rightHand) {
        gsap.set(rightHand, { xPercent: 24 - eased * 26.5 });
      }

      // Warm burnished-gold aura intensifies as the two fingertips near contact
      const glowStrength = Math.pow(t, 2.4);
      if (sparkGlow) {
        gsap.set(sparkGlow, {
          opacity: 0.12 + glowStrength * 0.78,
          scale: 0.65 + glowStrength * 0.65,
        });
      }
      if (sparkCore) {
        gsap.set(sparkCore, {
          opacity: glowStrength * 0.95,
          scale: 0.3 + glowStrength * 0.9,
        });
      }

      if (phaseEl) {
        if (pct < 38) {
          phaseEl.textContent = "I · PROPORTION";
        } else if (pct < 82) {
          phaseEl.textContent = "II · SCULPTURE";
        } else {
          phaseEl.textContent = "III · IGNIS";
        }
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

          // Beat 1: Golden spark pulse right between the fingertips
          if (sparkGlow) {
            exitTl.to(
              sparkGlow,
              { scale: 1.85, opacity: 1, duration: 0.22, ease: "power3.out" },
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

          // Clear pre-hydration curtain right as the classical veil begins lifting
          exitTl.add(() => {
            document.documentElement.removeAttribute(PRELOADER_ATTR);
            window[PRELOADER_FLAG] = false;
            window.dispatchEvent(new Event(PRELOADER_EXIT_EVENT));
            stageEl.style.pointerEvents = "none";
          }, 0.18);

          // Beat 2: Hands part gently as the obsidian fresco veil lifts smoothly upward
          if (leftHand) {
            exitTl.to(
              leftHand,
              { xPercent: -8, opacity: 0, duration: 0.36, ease: "power2.in" },
              0.18,
            );
          }
          if (rightHand) {
            exitTl.to(
              rightHand,
              { xPercent: 8, opacity: 0, duration: 0.36, ease: "power2.in" },
              0.18,
            );
          }
          exitTl.to(
            contentEl,
            { opacity: 0, y: -18, duration: 0.32, ease: "power2.in" },
            0.2,
          );
          exitTl.to(
            stageEl,
            {
              clipPath: "inset(0% 0% 100% 0%)",
              duration: 0.62,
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
      className="fixed inset-0 z-[10002] flex select-none flex-col justify-between overflow-hidden bg-[#12100e] text-[#efece4] touch-none will-change-[clip-path]"
    >
      {/* Subtle misty atmospheric wash echoing the user's Renaissance fresco sky */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.14] blur-2xl saturate-75"
        style={{ backgroundImage: "url(/creation-fresco.webp)" }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 50% 50%, rgba(196,154,82,0.08) 0%, rgba(18,16,14,0.72) 60%, rgba(18,16,14,0.98) 100%)",
        }}
      />

      {/* Top Inscription Bar */}
      <div className="relative z-10 flex h-14 w-full shrink-0 items-center justify-between border-b border-[#c49a52]/20 px-6 sm:px-8 xl:px-10">
        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#efece4]/85">
          Gustin Rheza
        </span>
        <span className="serif-classical text-sm italic tracking-[0.18em] text-[#c49a52]/85">
          Indonesia · MMXXVI
        </span>
      </div>

      {/* Center Fresco Stage: Reaching Classical Hands + Golden Spark */}
      <div
        ref={contentRef}
        className="relative z-10 flex flex-1 flex-col items-center justify-center overflow-hidden px-4"
      >
        <p className="serif-classical mb-6 text-center text-lg italic tracking-[0.06em] text-[#efece4]/70 sm:mb-8 sm:text-2xl">
          From the first spark to durable craft
        </p>

        {/* Horizontal 2-Hand Composition */}
        <div className="relative flex w-full max-w-5xl items-center justify-center">
          {/* Fine architectural meridian behind the spark */}
          <span className="pointer-events-none absolute inset-x-8 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-[#c49a52]/25 to-transparent" />

          {/* Left Hand (glides rightward) */}
          <div className="relative flex w-1/2 justify-end overflow-visible">
            <img
              ref={leftHandRef}
              src="/fresco-hand-left.webp"
              alt=""
              width={720}
              height={502}
              decoding="async"
              className="pointer-events-none h-auto w-[108%] max-w-[460px] object-contain mix-blend-lighten will-change-transform"
            />
          </div>

          {/* Center Burnished-Gold Spark between fingertips */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
            <div
              ref={sparkGlowRef}
              className="h-28 w-28 rounded-full opacity-15 will-change-transform sm:h-40 sm:w-40"
              style={{
                background:
                  "radial-gradient(circle, rgba(242,211,148,0.65) 0%, rgba(196,154,82,0.25) 38%, rgba(196,154,82,0) 72%)",
              }}
            />
            <div
              ref={sparkCoreRef}
              className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fff3d6] opacity-0 shadow-[0_0_24px_6px_rgba(196,154,82,0.85)] will-change-transform"
            />
          </div>

          {/* Right Hand (glides leftward) */}
          <div className="relative flex w-1/2 justify-start overflow-visible">
            <img
              ref={rightHandRef}
              src="/fresco-hand-right.webp"
              alt=""
              width={720}
              height={502}
              decoding="async"
              className="pointer-events-none h-auto w-[108%] max-w-[460px] object-contain mix-blend-lighten will-change-transform"
            />
          </div>
        </div>
      </div>

      {/* Bottom Classical Bar + Counter */}
      <div className="relative z-10 border-t border-[#c49a52]/20 px-6 py-5 sm:px-8 sm:py-6 xl:px-10">
        {/* Burnished Gold Progress Rail */}
        <div className="pointer-events-none absolute inset-x-0 top-[-1px] h-[2px] overflow-hidden bg-transparent">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left scale-x-0 bg-[#c49a52] will-change-transform"
          />
        </div>

        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1">
            <span
              ref={phaseRef}
              className="serif-classical block text-sm italic tracking-[0.2em] text-[#c49a52]"
            >
              I · PROPORTION
            </span>
            <p className="text-xs uppercase tracking-[0.16em] text-[#efece4]/50">
              End-to-End Product Engineering
            </p>
          </div>

          <div className="flex items-baseline gap-1">
            <span
              ref={counterRef}
              className="serif-classical text-[clamp(3rem,7.5vw,5.6rem)] font-medium leading-[0.84] tabular-nums text-[#efece4]"
            >
              00
            </span>
            <span className="serif-classical text-lg italic text-[#c49a52] sm:text-2xl">
              %
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Preloader;
