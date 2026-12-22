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

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// Mounted in root.tsx outside <Outlet/> so it only runs once on initial document
// load of "/". Mirrors the exact 1:1 Swiss 4-quadrant Hero grid (55%/45% x 46%/54%
// beneath the 56px TopBar strip) and splits open into 4 directional shutters to
// reveal the live Hero and 3D RK65 keyboard underneath.
const Preloader = () => {
  const [active, setActive] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const topStripRef = useRef<HTMLDivElement>(null);
  const paneTLRef = useRef<HTMLDivElement>(null);
  const paneTRRef = useRef<HTMLDivElement>(null);
  const paneBLRef = useRef<HTMLDivElement>(null);
  const paneBRRef = useRef<HTMLDivElement>(null);

  const hLineRef = useRef<HTMLDivElement>(null);
  const vLineRef = useRef<HTMLDivElement>(null);
  const crosshairRef = useRef<HTMLDivElement>(null);

  const bar1Ref = useRef<HTMLSpanElement>(null);
  const bar2Ref = useRef<HTMLSpanElement>(null);
  const bar3Ref = useRef<HTMLSpanElement>(null);
  const lineProgressRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const phaseRef = useRef<HTMLSpanElement>(null);

  // Sync with the pre-hydration <head> boot script decision without causing an
  // SSR/hydration mismatch.
  useLayoutEffect(() => {
    if (isPreloaderPending()) {
      document.documentElement.setAttribute(PRELOADER_ATTR, "1");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActive(true);
    }
  }, []);

  useLayoutEffect(() => {
    if (
      !active ||
      !rootRef.current ||
      !topStripRef.current ||
      !paneTLRef.current ||
      !paneTRRef.current ||
      !paneBLRef.current ||
      !paneBRRef.current
    ) {
      return;
    }

    const rootEl = rootRef.current;
    const topStripEl = topStripRef.current;
    const paneTL = paneTLRef.current;
    const paneTR = paneTRRef.current;
    const paneBL = paneBLRef.current;
    const paneBR = paneBRRef.current;
    const hLine = hLineRef.current;
    const vLine = vLineRef.current;
    const crosshair = crosshairRef.current;
    const bar1 = bar1Ref.current;
    const bar2 = bar2Ref.current;
    const bar3 = bar3Ref.current;
    const lineProgress = lineProgressRef.current;
    const counterEl = counterRef.current;
    const phaseEl = phaseRef.current;

    let settled = false;
    let exitTl: gsap.core.Timeline | undefined;
    const progress = { value: 0 };

    // Entrance: draw the architectural hairlines outward from the crosshair
    // intersection and snap the '+' reticle into place.
    const introTl = gsap.timeline({ defaults: { ease: "power3.out" } });
    if (hLine) {
      introTl.fromTo(
        hLine,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.65 },
        0,
      );
    }
    if (vLine) {
      introTl.fromTo(
        vLine,
        { scaleY: 0 },
        { scaleY: 1, duration: 0.65 },
        0.05,
      );
    }
    if (crosshair) {
      introTl.fromTo(
        crosshair,
        { scale: 0.35, rotation: -45, opacity: 0 },
        { scale: 1, rotation: 0, opacity: 1, duration: 0.55, ease: "power4.out" },
        0.04,
      );
    }

    const renderProgress = () => {
      const p = progress.value;
      const pct = Math.round(p);

      if (counterEl) {
        counterEl.textContent = pct < 10 ? `0${pct}` : String(pct);
      }

      // Staggered 3-bar GR / ED.26 architectural emblem fill
      const b1 = clamp01(p / 45);
      const b2 = clamp01((p - 22) / 53);
      const b3 = clamp01((p - 55) / 45);

      if (bar1) gsap.set(bar1, { scaleX: b1 });
      if (bar2) gsap.set(bar2, { scaleX: b2 });
      if (bar3) gsap.set(bar3, { scaleX: b3 });
      if (lineProgress) gsap.set(lineProgress, { scaleX: p / 100 });

      if (phaseEl) {
        if (pct < 38) {
          phaseEl.textContent = "01 / 03 · TYPOGRAPHY";
        } else if (pct < 82) {
          phaseEl.textContent = "02 / 03 · 3D STAGE";
        } else {
          phaseEl.textContent = "03 / 03 · SYSTEM READY";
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

          // Clear the pre-hydration CSS curtain NOW so the live Hero & 3D RK65
          // underneath are immediately visible as the 4 shutters split open.
          document.documentElement.removeAttribute(PRELOADER_ATTR);
          window[PRELOADER_FLAG] = false;
          window.dispatchEvent(new Event(PRELOADER_EXIT_EVENT));

          // Release pointer capture immediately as shutters part.
          rootEl.style.pointerEvents = "none";

          // Architectural 4-quadrant shutter split matching Hero grid lines:
          // Top strip rises, crosshair locks 90deg & fades, then all 4 panes
          // slide outward inside their own overflow-hidden cells.
          const innerContents = rootEl.querySelectorAll<HTMLElement>(
            "[data-preloader-content]",
          );

          exitTl = gsap.timeline({
            onComplete: () => setActive(false),
          });

          if (crosshair) {
            exitTl.to(
              crosshair,
              {
                rotation: 90,
                scale: 1.25,
                duration: 0.22,
                ease: "power3.out",
              },
              0,
            );
            exitTl.to(
              crosshair,
              { opacity: 0, scale: 0.7, duration: 0.22, ease: "power2.in" },
              0.18,
            );
          }

          exitTl.to(
            innerContents,
            {
              opacity: 0,
              y: -10,
              duration: 0.24,
              ease: "power2.in",
            },
            0.05,
          );

          if (hLine || vLine) {
            exitTl.to(
              [hLine, vLine].filter(Boolean),
              {
                opacity: 0,
                duration: 0.26,
                ease: "power2.out",
              },
              0.18,
            );
          }

          // Top bar shutter lifts away cleanly
          exitTl.to(
            topStripEl,
            {
              yPercent: -102,
              duration: 0.62,
              ease: "expo.inOut",
            },
            0.16,
          );

          // 4 directional Swiss quadrant shutters split open in staggered sequence
          exitTl.to(
            paneTL,
            {
              yPercent: -102,
              duration: 0.74,
              ease: "expo.inOut",
            },
            0.2,
          );
          exitTl.to(
            paneTR,
            {
              xPercent: 102,
              duration: 0.74,
              ease: "expo.inOut",
            },
            0.25,
          );
          exitTl.to(
            paneBL,
            {
              xPercent: -102,
              duration: 0.74,
              ease: "expo.inOut",
            },
            0.28,
          );
          exitTl.to(
            paneBR,
            {
              yPercent: 102,
              duration: 0.78,
              ease: "expo.inOut",
            },
            0.32,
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
      value: 88,
      duration: PRELOADER_MIN_MS / 1000,
      ease: "power2.out",
      onUpdate: renderProgress,
      onComplete: () => {
        if (settled) return;
        gsap.to(progress, {
          value: 97,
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
      ref={rootRef}
      aria-hidden="true"
      role="presentation"
      className="fixed inset-0 z-[10002] flex select-none flex-col overflow-hidden text-white touch-none"
    >
      {/* Top 56px strip aligned 1:1 with TopBar */}
      <div className="relative h-14 w-full shrink-0 overflow-hidden">
        <div
          ref={topStripRef}
          className="flex h-full w-full items-center justify-between border-b border-white/12 bg-[#131313] px-6 will-change-transform sm:px-8 xl:px-10"
        >
          <span
            data-preloader-content
            className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/85"
          >
            Gustin Rheza
          </span>
          <span
            data-preloader-content
            className="text-[11px] uppercase tracking-[0.22em] text-white/45"
          >
            Indonesia · ED.26
          </span>
        </div>
      </div>

      {/* Main 4-quadrant Swiss architectural grid aligned 1:1 with Hero */}
      <div className="relative grid h-[calc(100vh-3.5rem)] w-full grid-cols-[50%_50%] grid-rows-[46%_54%] lg:grid-cols-[55%_45%]">
        {/* Architectural Hairlines & Crosshair '+' locked to exact intersection */}
        <div
          ref={hLineRef}
          className="pointer-events-none absolute left-0 right-0 top-[46%] z-20 h-px origin-[50%_50%] bg-white/18 will-change-transform lg:origin-[55%_50%]"
        />
        <div
          ref={vLineRef}
          className="pointer-events-none absolute bottom-0 left-[50%] top-0 z-20 w-px origin-[50%_46%] bg-white/18 will-change-transform lg:left-[55%]"
        />
        <div
          ref={crosshairRef}
          className="pointer-events-none absolute left-[50%] top-[46%] z-30 -ml-[11px] -mt-[11px] flex h-[22px] w-[22px] items-center justify-center will-change-transform lg:left-[55%]"
        >
          <span className="absolute h-px w-[22px] bg-white/75" />
          <span className="absolute h-[22px] w-px bg-white/75" />
          <span className="h-[3px] w-[3px] bg-[#2451e6]" />
        </div>

        {/* QUADRANT 1: TOP-LEFT (exits UP) */}
        <div className="relative overflow-hidden">
          <div
            ref={paneTLRef}
            className="flex h-full w-full flex-col justify-between border-b border-white/12 bg-[#131313] p-5 will-change-transform sm:p-8 xl:p-10"
          >
            <div
              data-preloader-content
              className="text-[0.68rem] uppercase tracking-[0.2em] text-white/40"
            >
              (Portfolio · System)
            </div>
            <div data-preloader-content className="space-y-1.5">
              <p className="display text-2xl text-white sm:text-3xl lg:text-4xl">
                Gustin Rheza
              </p>
              <p className="text-xs uppercase tracking-[0.2em] text-white/45">
                Software Engineer
              </p>
            </div>
          </div>
        </div>

        {/* QUADRANT 2: TOP-RIGHT (exits RIGHT) */}
        <div className="relative overflow-hidden">
          <div
            ref={paneTRRef}
            className="flex h-full w-full flex-col justify-between border-l border-white/12 bg-[#131313] p-5 will-change-transform sm:p-8 xl:p-10"
          >
            <div
              data-preloader-content
              className="text-[0.68rem] uppercase tracking-[0.2em] text-white/45"
            >
              (End-to-End Product Engineering)
            </div>
            <div
              data-preloader-content
              className="hidden max-w-[20ch] text-right self-end text-xs leading-relaxed text-white/40 sm:block"
            >
              Architecture, interfaces, and production deployment built as one
              baseline.
            </div>
          </div>
        </div>

        {/* QUADRANT 3: BOTTOM-LEFT (exits LEFT) — GR / ED.26 Bar-Mark Progress Emblem */}
        <div className="relative overflow-hidden">
          <div
            ref={paneBLRef}
            className="flex h-full w-full flex-col justify-between border-r border-white/12 bg-[#131313] p-5 will-change-transform sm:p-8 xl:p-10"
          >
            <span
              ref={phaseRef}
              data-preloader-content
              className="text-[0.65rem] tabular-nums uppercase tracking-[0.18em] text-white/45 sm:text-[0.68rem] sm:tracking-[0.2em]"
            >
              01 / 03 · TYPOGRAPHY
            </span>

            {/* Signature Stacked Bar-Mark Emblem matching Footer.tsx */}
            <div
              data-preloader-content
              className="flex w-full max-w-[18.5rem] flex-col items-start gap-2.5"
            >
              <div className="flex w-full items-center gap-2 sm:gap-3">
                <span className="w-9 shrink-0 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75 sm:w-10 sm:text-[11px]">
                  GR
                </span>
                <span className="relative block h-2.5 w-[72%] overflow-hidden bg-white/12 sm:h-3">
                  <span
                    ref={bar1Ref}
                    className="block h-full w-full origin-left scale-x-0 bg-white will-change-transform"
                  />
                </span>
              </div>

              <div className="flex w-full items-center gap-2 sm:gap-3">
                <span className="w-9 shrink-0 sm:w-10" />
                <span className="relative block h-2.5 flex-1 overflow-hidden bg-white/12 sm:h-3">
                  <span
                    ref={bar2Ref}
                    className="block h-full w-full origin-left scale-x-0 bg-white/85 will-change-transform"
                  />
                </span>
              </div>

              <div className="flex w-full items-center gap-2 sm:gap-3">
                <span className="w-9 shrink-0 text-[10px] uppercase tracking-[0.2em] text-white/45 sm:w-10 sm:text-[11px]">
                  ED.26
                </span>
                <span className="relative block h-2.5 w-[58%] overflow-hidden bg-white/12 sm:h-3">
                  <span
                    ref={bar3Ref}
                    className="block h-full w-full origin-left scale-x-0 bg-[#2451e6] will-change-transform"
                  />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* QUADRANT 4: BOTTOM-RIGHT (exits DOWN, revealing 3D RK65 Keyboard) */}
        <div className="relative overflow-hidden">
          <div
            ref={paneBRRef}
            className="flex h-full w-full flex-col justify-between border-t border-white/12 bg-[#131313] p-5 will-change-transform sm:p-8 xl:p-10"
          >
            <div
              data-preloader-content
              className="flex items-center justify-between text-[0.68rem] uppercase tracking-[0.2em] text-white/40"
            >
              <span>(Initializing)</span>
              <span className="hidden sm:inline">WebGL · 3D</span>
            </div>

            <div data-preloader-content className="flex flex-col items-end">
              <div className="flex items-start gap-1">
                <span
                  ref={counterRef}
                  className="display text-[clamp(3.6rem,11vw,9.5rem)] leading-[0.82] tabular-nums text-white"
                >
                  00
                </span>
                <span className="mt-1 text-base font-medium text-white/45 sm:mt-2 sm:text-2xl">
                  %
                </span>
              </div>
              <div className="mt-4 h-[2px] w-full max-w-[16rem] overflow-hidden bg-white/12">
                <div
                  ref={lineProgressRef}
                  className="h-full w-full origin-left scale-x-0 bg-white will-change-transform"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Preloader;
