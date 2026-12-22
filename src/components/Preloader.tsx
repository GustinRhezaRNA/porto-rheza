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

const ROW_ONE = ["G", "U", "S", "T", "I", "N"] as const;
const ROW_TWO = ["R", "H", "E", "Z", "A"] as const;
const ALL_LETTERS = [...ROW_ONE, ...ROW_TWO];
const DISPLAY_CHARS = ["G", "u", "s", "t", "i", "n", " ", "R", "h", "e", "z", "a"];
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

// Mounted in root.tsx outside <Outlet/> so it only runs once on initial document
// load of "/". Styled directly after the Hero's Monochrome RK65 mechanical
// keyboard: sequential tactile keystrokes type out GUSTIN RHEZA, an odometer
// rolls 00 -> 100, and pressing the cobalt ENTER key lifts the architectural
// curtain to reveal the live Hero + 3D RK65 underneath.
const Preloader = () => {
  const [active, setActive] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const keyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const enterKeyRef = useRef<HTMLDivElement>(null);
  const typedTextRef = useRef<HTMLSpanElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const ledRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const hundredsStripRef = useRef<HTMLDivElement>(null);
  const tensStripRef = useRef<HTMLDivElement>(null);
  const onesStripRef = useRef<HTMLDivElement>(null);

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
    const enterEl = enterKeyRef.current;
    const typedEl = typedTextRef.current;
    const caretEl = caretRef.current;
    const knobEl = knobRef.current;
    const progressBarEl = progressBarRef.current;
    const hundredsEl = hundredsStripRef.current;
    const tensEl = tensStripRef.current;
    const onesEl = onesStripRef.current;

    let settled = false;
    let exitTl: gsap.core.Timeline | undefined;
    let triggeredCount = 0;
    const progress = { value: 0 };

    // Subtle deck entrance
    const introTl = gsap.fromTo(
      contentEl,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.42, ease: "power3.out" },
    );

    // Trigger tactile press + illuminate on key index i (0..10)
    const pressKey = (idx: number) => {
      const keyEl = keyRefs.current[idx];
      if (!keyEl) return;

      const cap = keyEl.querySelector<HTMLElement>("[data-keycap]");
      const legend = keyEl.querySelector<HTMLElement>("[data-legend]");

      if (cap) {
        gsap
          .timeline()
          .to(cap, {
            y: 4,
            boxShadow: "0 1px 0 #090908",
            backgroundColor: "#e7e6e1",
            borderColor: "rgba(255,255,255,0.85)",
            duration: 0.08,
            ease: "power2.in",
          })
          .to(cap, {
            y: 0,
            boxShadow: "0 5px 0 #090908",
            duration: 0.16,
            ease: "back.out(2.2)",
          });
      }

      if (legend) {
        gsap.to(legend, {
          color: "#16170f",
          duration: 0.08,
        });
      }
    };

    const renderProgress = () => {
      const p = progress.value;
      const pct = Math.min(100, Math.max(0, Math.round(p)));

      // Drive 3-column mechanical odometer via GPU yPercent
      const hundreds = Math.floor(pct / 100);
      const tens = Math.floor((pct % 100) / 10);
      const ones = pct % 10;

      if (hundredsEl) gsap.set(hundredsEl, { yPercent: -hundreds * 50 });
      if (tensEl) gsap.set(tensEl, { yPercent: -tens * 10 });
      if (onesEl) gsap.set(onesEl, { yPercent: -ones * 10 });
      if (progressBarEl) gsap.set(progressBarEl, { scaleX: p / 100 });
      if (knobEl) gsap.set(knobEl, { rotation: (p / 100) * 270 });

      // Map 0% -> 92% across all 11 letter keys sequentially
      const targetKeys = Math.min(
        ALL_LETTERS.length,
        Math.floor((p / 90) * ALL_LETTERS.length),
      );

      while (triggeredCount < targetKeys) {
        pressKey(triggeredCount);
        triggeredCount += 1;
      }

      // Sync typed wordmark above the keyboard ("Gustin Rheza")
      if (typedEl) {
        // Insert space automatically once "Gustin" (6 keys) completes
        const visibleChars =
          triggeredCount <= 6 ? triggeredCount : triggeredCount + 1;
        typedEl.textContent = DISPLAY_CHARS.slice(0, visibleChars).join("");
      }

      // Light up the 3 RK65-style vertical indicator LEDs progressively
      const thresholds = [25, 62, 95];
      thresholds.forEach((t, i) => {
        const led = ledRefs.current[i];
        if (!led) return;
        const lit = pct >= t;
        led.style.backgroundColor = lit
          ? i === 2
            ? "#2451e6"
            : "#e7e6e1"
          : "rgba(255,255,255,0.16)";
      });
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
          // Ensure every letter key has fired even on ultra-fast loads
          while (triggeredCount < ALL_LETTERS.length) {
            pressKey(triggeredCount);
            triggeredCount += 1;
          }
          if (typedEl) typedEl.textContent = "Gustin Rheza";
          if (caretEl) caretEl.style.backgroundColor = "#2451e6";

          try {
            sessionStorage.setItem(PRELOADER_SESSION_KEY, "1");
          } catch {
            // Private browsing / restricted storage fallback.
          }

          exitTl = gsap.timeline({
            onComplete: () => setActive(false),
          });

          // Beat 1: Cobalt ENTER key presses down with crisp mechanical travel
          if (enterEl) {
            const enterCap = enterEl.querySelector<HTMLElement>("[data-keycap]");
            if (enterCap) {
              exitTl
                .to(
                  enterCap,
                  {
                    y: 4,
                    boxShadow: "0 1px 0 #10256e",
                    backgroundColor: "#3763f2",
                    duration: 0.1,
                    ease: "power2.in",
                  },
                  0.04,
                )
                .to(
                  enterCap,
                  {
                    y: 0,
                    boxShadow: "0 5px 0 #10256e",
                    backgroundColor: "#2451e6",
                    duration: 0.16,
                    ease: "back.out(2.4)",
                  },
                  0.14,
                );
            }
          }

          // Clear pre-hydration curtain right before the wipe lifts so the live
          // Hero + 3D RK65 keyboard are visibly revealed underneath.
          exitTl.add(() => {
            document.documentElement.removeAttribute(PRELOADER_ATTR);
            window[PRELOADER_FLAG] = false;
            window.dispatchEvent(new Event(PRELOADER_EXIT_EVENT));
            stageEl.style.pointerEvents = "none";
          }, 0.22);

          // Beat 2: Keyboard deck lifts slightly & dissolves while the full dark
          // architectural curtain wipes smoothly upward.
          exitTl.to(
            contentEl,
            {
              y: -24,
              scale: 0.97,
              opacity: 0,
              duration: 0.36,
              ease: "power3.in",
            },
            0.22,
          );

          exitTl.to(
            stageEl,
            {
              clipPath: "inset(0% 0% 100% 0%)",
              duration: 0.78,
              ease: "expo.inOut",
            },
            0.28,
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
      ease: "power1.out",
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
      className="fixed inset-0 z-[10002] flex select-none flex-col justify-between overflow-hidden bg-[#131313] text-white touch-none will-change-[clip-path]"
    >
      {/* Top Meta Bar */}
      <div className="flex h-14 w-full shrink-0 items-center justify-between border-b border-white/10 px-6 sm:px-8 xl:px-10">
        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/80">
          Gustin Rheza
        </span>
        <span className="text-[11px] uppercase tracking-[0.22em] text-white/45">
          Indonesia · ED.26
        </span>
      </div>

      {/* Center Stage: Typed Editorial Name + Tactile Monochrome RK65 Keycap Deck */}
      <div
        ref={contentRef}
        className="flex flex-1 flex-col items-center justify-center px-4 sm:px-8"
      >
        {/* Live typed output line (clean Swiss typography, zero fake terminal chrome) */}
        <div className="mb-7 flex min-h-[2.4rem] items-center justify-center gap-1.5 sm:mb-9 sm:min-h-[3.2rem]">
          <span
            ref={typedTextRef}
            className="display text-3xl text-white sm:text-5xl"
          />
          <span
            ref={caretRef}
            className="inline-block h-7 w-[2.5px] bg-white/85 transition-colors duration-200 sm:h-10"
          />
        </div>

        {/* Monochrome RK65-Inspired Tactile Keycap Chassis */}
        <div className="relative rounded-lg border border-white/15 bg-[#1a1a18] p-3 shadow-[0_28px_70px_rgba(0,0,0,0.65)] sm:p-5">
          {/* Top chassis hardware detail + 3 signature RK65 indicator bars */}
          <div className="mb-3 flex items-center justify-between px-0.5 sm:mb-4">
            <span className="text-[10px] uppercase tracking-[0.22em] text-white/35">
              RK65 · BOOT SEQUENCE
            </span>
            <div className="flex items-center gap-1.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  ref={(el) => {
                    ledRefs.current[i] = el;
                  }}
                  className="block h-[3px] w-3 rounded-[1px] bg-white/15 transition-colors duration-200"
                />
              ))}
            </div>
          </div>

          {/* Flush 7-column RK65 matrix: Row 1 (GUSTIN + Rotary Knob), Row 2 (RHEZA + 2u Cobalt ENTER) */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
            {ROW_ONE.map((letter, idx) => (
              <div
                key={letter}
                ref={(el) => {
                  keyRefs.current[idx] = el;
                }}
                className="h-10 w-10 pb-[5px] sm:h-16 sm:w-16"
              >
                <div
                  data-keycap
                  className="flex h-full w-full items-start justify-between rounded-[6px] border border-white/15 bg-[#262623] p-1.5 shadow-[0_5px_0_#090908] will-change-transform sm:rounded-[7px] sm:p-2"
                >
                  <span
                    data-legend
                    className="text-[11px] font-semibold leading-none text-white/65 sm:text-sm"
                  >
                    {letter}
                  </span>
                </div>
              </div>
            ))}

            {/* Signature RK65 Brushed Aluminum Rotary Knob (rotates 0 -> 270deg with progress) */}
            <div className="flex h-10 w-10 items-center justify-center pb-[5px] sm:h-16 sm:w-16">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#121210] shadow-[0_4px_0_#080807] sm:h-14 sm:w-14">
                <div
                  ref={knobRef}
                  className="relative flex h-7 w-7 items-center justify-center rounded-full border border-white/30 bg-gradient-to-b from-[#d8d7d0] via-[#b8b7b0] to-[#8e8d86] will-change-transform sm:h-11 sm:w-11"
                >
                  <span className="h-4 w-4 rounded-full bg-[#1a1a18]/85 sm:h-7 sm:w-7" />
                  <span className="absolute top-[3px] h-1.5 w-[2px] rounded-full bg-[#2451e6] sm:top-[4px] sm:h-2" />
                </div>
              </div>
            </div>

            {ROW_TWO.map((letter, rowIdx) => {
              const idx = ROW_ONE.length + rowIdx;
              return (
                <div
                  key={letter}
                  ref={(el) => {
                    keyRefs.current[idx] = el;
                  }}
                  className="h-10 w-10 pb-[5px] sm:h-16 sm:w-16"
                >
                  <div
                    data-keycap
                    className="flex h-full w-full items-start justify-between rounded-[6px] border border-white/15 bg-[#262623] p-1.5 shadow-[0_5px_0_#090908] will-change-transform sm:rounded-[7px] sm:p-2"
                  >
                    <span
                      data-legend
                      className="text-[11px] font-semibold leading-none text-white/65 sm:text-sm"
                    >
                      {letter}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* 2u Cobalt Accent ENTER Keycap — flush with right edge */}
            <div
              ref={enterKeyRef}
              className="col-span-2 h-10 pb-[5px] sm:h-16"
            >
              <div
                data-keycap
                className="flex h-full w-full items-center justify-between rounded-[6px] border border-white/20 bg-[#2451e6] px-2.5 shadow-[0_5px_0_#10256e] will-change-transform sm:rounded-[7px] sm:px-3.5"
              >
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white sm:text-xs">
                  Enter
                </span>
                <span className="text-xs leading-none text-white/90 sm:text-sm">
                  ↵
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer Strip: Subtle Label + Mechanical Rolling Odometer */}
      <div className="relative border-t border-white/10 px-6 py-5 sm:px-8 sm:py-6 xl:px-10">
        {/* Hairline progress rail along the top of the bottom strip */}
        <div className="pointer-events-none absolute left-0 right-0 top-[-1px] h-[2px] overflow-hidden bg-transparent">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left scale-x-0 bg-[#2451e6] will-change-transform"
          />
        </div>

        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-[0.2em] text-white/45">
              (End-to-End Product Engineering)
            </p>
            <p className="text-xs text-white/60">
              Loading typography &amp; 3D workspace
            </p>
          </div>

          {/* 3-Column Rolling Odometer Counter (00 -> 100%) */}
          <div className="display flex items-start text-[clamp(2.8rem,7vw,5.5rem)] leading-none tabular-nums text-white">
            {/* Hundreds reel (0 or 1 — collapses gracefully when 0 via opacity) */}
            <div className="relative h-[1em] overflow-hidden">
              <div
                ref={hundredsStripRef}
                className="flex flex-col will-change-transform"
              >
                <span className="flex h-[1em] items-center justify-center opacity-20">
                  0
                </span>
                <span className="flex h-[1em] items-center justify-center text-white">
                  1
                </span>
              </div>
            </div>

            {/* Tens reel */}
            <div className="relative h-[1em] overflow-hidden">
              <div
                ref={tensStripRef}
                className="flex flex-col will-change-transform"
              >
                {DIGITS.map((d) => (
                  <span
                    key={`t-${d}`}
                    className="flex h-[1em] items-center justify-center"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>

            {/* Ones reel */}
            <div className="relative h-[1em] overflow-hidden">
              <div
                ref={onesStripRef}
                className="flex flex-col will-change-transform"
              >
                {DIGITS.map((d) => (
                  <span
                    key={`o-${d}`}
                    className="flex h-[1em] items-center justify-center"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>

            <span className="ml-1 mt-1 text-base font-medium text-white/45 sm:text-xl">
              %
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Preloader;
