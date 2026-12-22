import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/scroll";
import { playSfx } from "@/lib/sfx";

const GLYPHS = "@#%*=+-;:~./";

const LEFT_COLUMN_LINES = [
  "Most digital products today ship fast",
  "and forget how they feel to use.",
  "",
  "Templates pile on templates until",
  "every interface looks indistinguishable.",
  "",
  "Great engineering does the opposite:",
  "it disappears into clarity, speed,",
  "and quiet structural reliability.",
  "",
  "From database invariants and APIs",
  "to the motion frame under your cursor,",
  "every layer belongs to one system.",
];

const RIGHT_COLUMN_LINES = [
  "A baseline is the line type sits on.",
  "Everything built above it must earn",
  "its place in the layout and the stack.",
  "",
  "No brittle handoffs between UI and",
  "backend. No guesswork in production.",
  "",
  "Clean architecture lets teams move",
  "faster six months from now — not",
  "just on launch week.",
  "",
  "When the foundation is sharp, the",
  "product speaks before you explain it.",
];

// Full-viewport 420vh sticky CTA & Manifesto choreography inspired directly
// by baseline.agency's `.LW-vgW_stage`:
//   Beat 1 (00–28%): Opening statement sharpens in from soft blur ("So let's build something that lasts.")
//   Beat 2 (28–45%): Opening statement blurs & dissolves away as ASCII manifesto decodes into focus
//   Beat 3 (45–74%): Full interactive two-column engineering manifesto (scroll + cursor focus lens)
//   Beat 4 (74–100%): Essay blurs back into ASCII noise -> Final CTA sharpens cleanly out of blur
const ManifestoCanvas = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const openingRef = useRef<HTMLDivElement>(null);
  const finalCtaRef = useRef<HTMLDivElement>(null);
  const phaseTextRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const pointerRef = useRef({ x: 0.5, y: 0.5, inside: false });
  const progressRef = useRef(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          // Initial visual states at scroll progress 0
          gsap.set(openingRef.current, {
            autoAlpha: 0.25,
            scale: 0.92,
            filter: "blur(14px)",
            y: 20,
          });
          gsap.set(finalCtaRef.current, {
            autoAlpha: 0,
            scale: 0.9,
            filter: "blur(22px)",
            y: 36,
            pointerEvents: "none",
          });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: wrapperRef.current,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.6,
              onUpdate: (self) => {
                const p = self.progress;
                progressRef.current = p;

                if (barRef.current) {
                  barRef.current.style.transform = `scaleX(${p})`;
                }
                if (pctRef.current) {
                  pctRef.current.textContent = `${String(Math.round(p * 100)).padStart(2, "0")}%`;
                }
                if (phaseTextRef.current) {
                  phaseTextRef.current.textContent =
                    p < 0.34
                      ? "01 · Statement"
                      : p < 0.74
                        ? "02 · Manifesto (Move Cursor)"
                        : "03 · Let's Build";
                }
              },
            },
          });

          // Beat 1 (0.00 -> 0.16): Opening statement snaps from soft blur to razor sharp
          tl.to(
            openingRef.current,
            {
              autoAlpha: 1,
              scale: 1,
              filter: "blur(0px)",
              y: 0,
              duration: 0.16,
              ease: "power2.out",
            },
            0,
          )
            // Beat 1 hold (0.16 -> 0.28), then Beat 2 (0.28 -> 0.44): blur & dissolve outward
            .to(
              openingRef.current,
              {
                autoAlpha: 0,
                scale: 1.12,
                filter: "blur(24px)",
                y: -24,
                duration: 0.16,
                ease: "power2.in",
              },
              0.28,
            )
            // Beat 3 (0.44 -> 0.74): Canvas holds full attention while essay decodes & reacts
            // Beat 4 (0.76 -> 0.92): Final CTA sharpens cleanly out of blur into crisp focus
            .to(
              finalCtaRef.current,
              {
                autoAlpha: 1,
                scale: 1,
                filter: "blur(0px)",
                y: 0,
                pointerEvents: "auto",
                duration: 0.16,
                ease: "power2.out",
              },
              0.76,
            )
            // Hold final CTA cleanly to 1.00
            .to({}, { duration: 0.08 }, 0.92);
        },
      );

      // Mobile / reduced-motion: show Final CTA cleanly without sticky blur lock
      mm.add(
        "(max-width: 1023px), (prefers-reduced-motion: reduce)",
        () => {
          gsap.set(openingRef.current, { display: "none" });
          gsap.set(finalCtaRef.current, {
            autoAlpha: 1,
            scale: 1,
            filter: "none",
            y: 0,
            pointerEvents: "auto",
          });
        },
      );

      return () => {
        progressRef.current = 0;
        mm.revert();
      };
    },
    { scope: wrapperRef },
  );

  // Interactive 2D ASCII/glyph manifesto canvas driven by BOTH scroll progress & pointer
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = section.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(section);

    const pickGlyph = (seed: number, step: number) => {
      const idx =
        Math.abs(
          Math.floor(Math.sin(seed * 12.9898 + step * 78.233) * 43758.5453),
        ) % GLYPHS.length;
      return GLYPHS[idx];
    };

    const smoothstep = (edge0: number, edge1: number, x: number) => {
      const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
      return t * t * (3 - 2 * t);
    };

    const drawFrame = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height);

      const isMobile = width < 1024;
      const p = isMobile ? 0.5 : progressRef.current;

      // Envelope: subtle ambient glyphs during Beat 1, full crisp essay in Beat 2–3,
      // dissolving back into faint scrambled noise as Beat 4 CTA enters.
      const enterEnv = smoothstep(0.26, 0.46, p);
      const exitEnv = 1 - smoothstep(0.7, 0.86, p);
      const essayClarity = isMobile ? 0.25 : enterEnv * exitEnv;
      const ambientNoise = isMobile ? 0.14 : 0.1 + essayClarity * 0.9;

      const fontSize = isMobile ? 12 : width > 1320 ? 17 : 15;
      const lineHeight = fontSize * 2.15;
      const charStep = fontSize * 0.64;
      const step = Math.floor(timeMs / 95);

      ctx.font = `500 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
      ctx.textBaseline = "middle";

      const ptr = pointerRef.current;
      const t = timeMs * 0.0005;
      const sweepNorm = smoothstep(0.34, 0.72, p);

      const focusX = ptr.inside
        ? ptr.x * width
        : width * (0.18 + sweepNorm * 0.64 + Math.sin(t) * 0.05);
      const focusY = ptr.inside
        ? ptr.y * height
        : height * (0.42 + Math.cos(t * 0.85) * 0.12);

      // Focal lens widens dramatically during Beat 3 so the essay reads effortlessly
      const baseRadius = isMobile ? 130 : Math.min(360, width * 0.28);
      const clearRadius = baseRadius * (0.45 + essayClarity * 1.15);
      const outerRadius = clearRadius * 2.1;

      // Subtle crosshair lines intersecting focal lens
      if (!isMobile && essayClarity > 0.05) {
        ctx.strokeStyle = `rgba(22, 23, 15, ${(0.07 * essayClarity).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(focusX, 0);
        ctx.lineTo(focusX, height);
        ctx.moveTo(0, focusY);
        ctx.lineTo(width, focusY);
        ctx.stroke();
      }

      const columns = isMobile
        ? [{ xFrac: 0.08, lines: LEFT_COLUMN_LINES }]
        : [
            { xFrac: 0.08, lines: LEFT_COLUMN_LINES },
            { xFrac: 0.54, lines: RIGHT_COLUMN_LINES },
          ];

      const totalH = LEFT_COLUMN_LINES.length * lineHeight;
      const startY = Math.max(108, (height - totalH) * 0.52);

      columns.forEach(({ xFrac, lines }, colIdx) => {
        const startX = width * xFrac;
        lines.forEach((line, rowIdx) => {
          if (!line) return;
          const y = startY + rowIdx * lineHeight;

          for (let c = 0; c < line.length; c++) {
            const ch = line[c];
            if (ch === " ") continue;
            const x = startX + c * charStep;
            const dist = Math.hypot(x - focusX, y - focusY);

            let glyph: string;
            let alpha: number;
            let color = "22, 23, 15";

            if (reduceMq.matches) {
              glyph = ch;
              alpha = 0.22;
            } else if (essayClarity > 0.15 && dist < clearRadius) {
              glyph = ch;
              const centerBoost = 1 - (dist / clearRadius) * 0.28;
              alpha = (0.14 + essayClarity * 0.78) * centerBoost;
              if (dist < clearRadius * 0.35 && (rowIdx + c) % 23 === 0) {
                color = "36, 81, 230";
                alpha = Math.min(0.9, alpha + 0.1);
              }
            } else if (dist < outerRadius) {
              const norm = Math.max(
                0,
                (dist - clearRadius) / Math.max(1, outerRadius - clearRadius),
              );
              // Higher scramble probability when essay is entering/exiting or further from focus
              const scrambleChance = 1 - essayClarity * (1 - norm * 0.92);
              const hash = Math.abs(
                Math.sin(rowIdx * 31.7 + c * 17.3 + colIdx * 91.1),
              );
              glyph =
                hash < scrambleChance
                  ? pickGlyph(rowIdx * 100 + c + colIdx * 37, step)
                  : ch;
              alpha = ambientNoise * (0.48 * (1 - norm * 0.7));
            } else {
              glyph = pickGlyph(rowIdx * 100 + c + colIdx * 71, step);
              alpha = 0.08 + essayClarity * 0.08;
            }

            ctx.fillStyle = `rgba(${color}, ${Math.min(0.92, alpha).toFixed(3)})`;
            ctx.fillText(glyph, x, y);
          }
        });
      });
    };

    if (reduceMq.matches) {
      drawFrame(0);
      return () => ro.disconnect();
    }

    let rafId = 0;
    let visible = false;

    const loop = (time: number) => {
      if (visible) {
        drawFrame(time);
      }
      rafId = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
      },
      { rootMargin: "150px" },
    );
    io.observe(section);

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = (e.clientX - rect.left) / Math.max(1, rect.width);
    pointerRef.current.y = (e.clientY - rect.top) / Math.max(1, rect.height);
    pointerRef.current.inside = true;
  };

  const handleLeave = () => {
    pointerRef.current.inside = false;
  };

  return (
    <div
      ref={wrapperRef}
      className="relative z-[20] bg-[#f7f6f2] lg:h-[420vh]"
    >
      <section
        ref={sectionRef}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        aria-label="Engineering Manifesto & Call to Action"
        className="sticky top-0 flex min-h-[88vh] w-full items-center justify-center overflow-hidden border-t border-line bg-[#f7f6f2] px-6 py-24 text-ink sm:px-12 lg:h-screen"
      >
        {/* Interactive ASCII / Manifesto Canvas Layer */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* BEAT 1: Opening Statement (Sharpens in -> Blurs & Dissolves Out) */}
        <div
          ref={openingRef}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center will-change-transform"
        >
          <p className="eyebrow text-muted">Keep scrolling</p>
          <h2 className="display mt-6 max-w-4xl text-[clamp(2.8rem,7.6vw,6.8rem)] leading-[0.94]">
            <span className="text-[#2451e6]">So let&apos;s</span> make your
            <br />
            product stand out.
          </h2>
        </div>

        {/* BEAT 4: Final Action CTA (Sharpens in out of blur after the Manifesto) */}
        <div
          ref={finalCtaRef}
          className="relative z-20 mx-auto flex max-w-4xl flex-col items-center text-center will-change-transform"
        >
          <p className="eyebrow flex items-center gap-2 text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2451e6]" />
            Ready to build?
          </p>
          <h2 className="display mt-6 text-[clamp(2.6rem,7vw,6.2rem)] leading-[0.94]">
            <span className="text-muted">From raw idea to</span>
            <br />
            <span className="text-ink">production system</span>
            <span className="text-[#2451e6]">.</span>
          </h2>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-ink/65 sm:text-base">
            Available for freelance product engineering, full-stack consulting,
            and long-term engineering roles.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href="mailto:rezarna4@gmail.com"
              data-cursor="link"
              onMouseEnter={() => playSfx("hover")}
              onClick={() => playSfx("click")}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-bg transition-colors hover:bg-ink/85 sm:text-sm"
            >
              Start a Project
              <ArrowUpRight className="h-4 w-4" />
            </a>

            <button
              type="button"
              data-cursor="link"
              onMouseEnter={() => playSfx("hover")}
              onClick={() => {
                playSfx("click");
                scrollToTarget("#work");
              }}
              className="inline-flex items-center gap-2 rounded-full border border-ink/25 bg-[#f7f6f2]/85 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bg sm:text-sm"
            >
              Revisit Work
            </button>
          </div>
        </div>

        {/* Minimal bottom scroll progress HUD (desktop) */}
        <div className="pointer-events-none absolute inset-x-12 bottom-7 z-20 hidden items-center justify-between text-[0.64rem] uppercase tracking-[0.22em] text-muted lg:flex">
          <span ref={phaseTextRef} className="font-semibold text-ink/75">
            01 · Statement
          </span>
          <div className="mx-8 h-[2px] flex-1 bg-ink/10">
            <div
              ref={barRef}
              className="h-full w-full origin-left bg-[#2451e6]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
          <span ref={pctRef} className="tabular-nums text-ink/75">
            00%
          </span>
        </div>
      </section>
    </div>
  );
};

export default ManifestoCanvas;
