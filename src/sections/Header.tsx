import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { Link } from "react-router";
import { Hero3DSlot } from "@/components/three/Lazy3DSlots";
import { useScene3DEnabled } from "@/components/three/scene3dContext";
import { useMagnetic } from "@/hooks/useMagnetic";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { heroScrollState } from "@/lib/heroScroll";
import { waitForPreloaderExit } from "@/lib/preloader";
import { playSfx } from "@/lib/sfx";

const stats = [
  { value: 1, suffix: "+", label: "Years of experience" },
  { value: 10, suffix: "+", label: "Projects shipped" },
  { text: "E2E", label: "Product engineering" },
] as const;

// Uses native CSS position:sticky inside a 240vh scroll wrapper + GSAP
// ScrollTrigger scrub (no DOM-reparenting `pin: true`, which breaks React 19
// reconciliation/hydration). Delivers silky 3-phase 3D parallax choreography.
const Header = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLParagraphElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const paragraphRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const phaseLabelRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scene3DEnabled = useScene3DEnabled();

  useMagnetic(ctaRef);

  const handleStageMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    pointerRef.current.x = Math.max(-1, Math.min(1, nx));
    pointerRef.current.y = Math.max(-1, Math.min(1, ny));
  };

  const handleStageLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Desktop sticky scroll-scrubbed 3-phase 3D choreography (IDEA → SYSTEM → PRODUCTION)
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: wrapperRef.current,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.45,
              onUpdate: (self) => {
                const p = self.progress;
                heroScrollState.progress = p;

                if (progressBarRef.current) {
                  progressBarRef.current.style.transform = `scaleX(${p})`;
                }
                if (pctRef.current) {
                  pctRef.current.textContent = `${String(Math.round(p * 100)).padStart(2, "0")}%`;
                }
                if (phaseLabelRef.current) {
                  phaseLabelRef.current.textContent =
                    p < 0.33
                      ? "01 · Idea"
                      : p < 0.7
                        ? "02 · System"
                        : "03 · Production";
                }
              },
            },
          });

          tl.to(
            wordmarkRef.current,
            { xPercent: -22, yPercent: -14, ease: "none" },
            0,
          );
          tl.to(headingRef.current, { yPercent: -14, ease: "none" }, 0);
          tl.to(paragraphRef.current, { yPercent: -18, ease: "none" }, 0);
        },
      );

      // Mobile / tablet fallback: simple gentle parallax
      mm.add(
        "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.to(wordmarkRef.current, {
            yPercent: -20,
            xPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: wrapperRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.5,
              onUpdate: (self) => {
                heroScrollState.progress = self.progress;
              },
            },
          });
        },
      );

      // Entrance reveal timeline
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let cancelled = false;
        let split: SplitText | undefined;
        let tl: gsap.core.Timeline | undefined;

        Promise.all([document.fonts.ready, waitForPreloaderExit()]).then(() => {
          if (cancelled || !headingRef.current) return;

          split = SplitText.create(headingRef.current, {
            type: "words,lines",
            mask: "lines",
            aria: "auto",
          });

          tl = gsap
            .timeline({ defaults: { ease: "power3.out" } })
            .from(split.words, { yPercent: 110, stagger: 0.05, duration: 0.82 })
            .from(paragraphRef.current, { opacity: 0, y: 18, duration: 0.6 }, "-=0.45")
            .from(ctaRef.current, { opacity: 0, scale: 0.92, duration: 0.5 }, "-=0.35")
            .from(
              statsRef.current?.children ?? [],
              { opacity: 0, y: 18, stagger: 0.08, duration: 0.5 },
              "-=0.25",
            );

          statsRef.current
            ?.querySelectorAll<HTMLElement>("[data-count]")
            .forEach((el) => {
              tl?.fromTo(
                el,
                { innerText: 0 },
                {
                  innerText: Number(el.dataset.count),
                  duration: 1,
                  ease: "power2.out",
                  snap: { innerText: 1 },
                },
                "<",
              );
            });
        });

        return () => {
          cancelled = true;
          tl?.kill();
          split?.revert();
        };
      });

      return () => {
        heroScrollState.progress = 0;
        mm.revert();
      };
    },
    { scope: wrapperRef },
  );

  return (
    <div ref={wrapperRef} id="home" className="relative lg:h-[230vh]">
      <section
        ref={sectionRef}
        onPointerMove={handleStageMove}
        onPointerLeave={handleStageLeave}
        className="relative min-h-screen overflow-hidden pt-14 text-ink lg:sticky lg:top-0 lg:h-screen"
      >
        {/* Subtle architectural background wordmark */}
        <p
          ref={wordmarkRef}
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-20 z-0 select-none text-[16vw] font-bold leading-none tracking-tighter text-[#d6d5ce]/70 will-change-transform sm:right-10 lg:text-[12rem]"
        >
          SYSTEMS
        </p>

        {/* Swiss Quad-Grid with hairline dividers & center '+' crosshair */}
        <div className="relative grid min-h-[calc(100vh-3.5rem)] grid-cols-1 border-t border-line lg:h-[calc(100vh-3.5rem)] lg:grid-cols-2 lg:grid-rows-[1.02fr_0.98fr]">
          {/* TOP-LEFT: CTAs + Positioning copy */}
          <div className="relative flex flex-col justify-between border-b border-line px-6 py-8 sm:px-12 lg:border-r lg:py-8">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[12px] -right-[12px] z-[14] hidden h-6 w-6 items-center justify-center lg:flex"
            >
              <span className="absolute h-px w-6 bg-ink/55" />
              <span className="absolute h-6 w-px bg-ink/55" />
            </span>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                ref={ctaRef}
                to="/#contact"
                data-cursor="link"
                onMouseEnter={() => playSfx("hover")}
                onClick={() => playSfx("click")}
                className="inline-flex items-center gap-3 rounded-full bg-ink px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-bg transition-colors hover:bg-ink/85 sm:text-sm sm:normal-case sm:tracking-normal"
              >
                Let&apos;s Build Something
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-bg text-ink">
                  <ArrowRight className="h-3 w-3" />
                </span>
              </Link>

              <Link
                to="/#work"
                data-cursor="link"
                onMouseEnter={() => playSfx("hover")}
                onClick={() => playSfx("click")}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-card/80 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink/40 hover:bg-card-hover sm:text-sm sm:normal-case sm:tracking-normal"
              >
                Selected Work
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <p
              ref={paragraphRef}
              className="mt-10 max-w-md text-base leading-relaxed text-muted will-change-transform sm:text-lg lg:mt-8"
            >
              <strong className="font-medium text-ink">
                I&apos;m Gustin Rheza, a software engineer
              </strong>{" "}
              focused on building reliable, scalable, and thoughtful digital
              products. I work across the stack — from architecture and backend
              systems to frontend experiences and production deployment.
            </p>
          </div>

          {/* TOP-RIGHT: Two-tone editorial display headline */}
          <div className="flex flex-col justify-between border-b border-line px-6 py-8 sm:px-12 lg:py-8">
            <p className="eyebrow text-muted">
              (End-to-End Product Engineering)
            </p>
            <h1
              ref={headingRef}
              className="display mt-6 max-w-[14ch] text-[clamp(2.5rem,5.6vw,5.2rem)] leading-[0.94] will-change-transform lg:mt-4"
            >
              <span className="text-muted">Build Products</span>
              <br />
              <span className="text-ink">From Idea to</span>
              <br />
              <span className="text-ink">Production.</span>
            </h1>
          </div>

          {/* BOTTOM-LEFT: Tabular proof metrics */}
          <div className="flex flex-col justify-between border-b border-line px-6 py-8 sm:px-12 lg:border-b-0 lg:border-r lg:py-8">
            <div className="hidden items-center justify-between text-[0.68rem] uppercase tracking-[0.2em] text-muted lg:flex">
              <span>(Scroll to explode 3D stack)</span>
              <span className="tabular-nums text-ink/75">Jakarta, ID · WIB</span>
            </div>

            <div
              ref={statsRef}
              className="mt-4 flex flex-wrap gap-10 sm:gap-14 lg:mt-auto"
            >
              {stats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-3xl font-semibold tabular-nums tracking-tight sm:text-5xl">
                    {"text" in stat ? (
                      stat.text
                    ) : (
                      <>
                        <span
                          data-count={stat.value}
                          className="inline-block min-w-[1ch]"
                        >
                          {stat.value}
                        </span>
                        {stat.suffix}
                      </>
                    )}
                  </p>
                  <p className="mt-1.5 text-[0.68rem] uppercase tracking-[0.18em] text-muted">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* BOTTOM-RIGHT: Interactive 3D Architectural Sculpture Slot */}
          <div className="relative flex flex-col justify-between p-4 sm:p-6">
            <div
              data-cursor="hover"
              className="relative flex min-h-[260px] flex-1 items-center justify-center overflow-hidden rounded-sm border border-line bg-[#dfded8]/65 lg:min-h-0"
            >
              <div className="pointer-events-none absolute inset-x-4 top-3 z-[14] flex items-center justify-between text-[0.62rem] uppercase tracking-[0.2em] text-muted">
                <span ref={phaseLabelRef} className="font-semibold text-ink/80">
                  01 · Idea
                </span>
                <span ref={pctRef} className="tabular-nums">
                  00%
                </span>
              </div>

              <div className="pointer-events-none absolute inset-x-4 bottom-3 z-[14] flex items-center justify-between text-[0.62rem] uppercase tracking-[0.2em] text-muted">
                <span>Idea → System → Production</span>
                <span className="inline-flex items-center gap-1.5 text-ink/70">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2451e6]" />
                  {scene3DEnabled ? "Interactive 3D" : "Blueprint View"}
                </span>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-[14] h-[2px] bg-ink/10"
              >
                <div
                  ref={progressBarRef}
                  className="h-full w-full origin-left bg-[#2451e6]"
                  style={{ transform: "scaleX(0)" }}
                />
              </div>

              <Hero3DSlot pointerRef={pointerRef} />

              {!scene3DEnabled && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 280 180"
                  className="h-44 w-auto text-ink/70"
                  fill="none"
                >
                  <polygon
                    points="140,22 214,62 140,102 66,62"
                    fill="#dcdbd5"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <polygon
                    points="140,56 202,88 140,120 78,88"
                    fill="#16170f"
                    stroke="#e7e6e1"
                    strokeWidth="1"
                  />
                  <polygon
                    points="140,94 220,134 140,168 60,134"
                    fill="#cbc9c1"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <circle cx="212" cy="62" r="4" fill="#2451e6" />
                </svg>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Header;
