import { ArrowUpRight, Lock } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useViewTransitionState } from "react-router";
import ConfidentialPlaceholder from "@/components/ConfidentialPlaceholder";
import {
  Hero3DSlot,
  ProjectPlane3DSlot,
} from "@/components/three/Lazy3DSlots";
import { useScene3DEnabled } from "@/components/three/scene3dContext";
import { projects, type Project } from "@/data/projects";
import { gsap, useGSAP } from "@/lib/gsap";
import { heroScrollState } from "@/lib/heroScroll";
import { scrollToTarget } from "@/lib/scroll";
import { playSfx } from "@/lib/sfx";

const HERO_STATS = [
  { value: "1+", label: "Years of experience" },
  { value: "10+", label: "Projects shipped" },
  { value: "E2E", label: "Product engineering" },
];

const MANIFESTO_WORDS =
  "I engineer software across the entire stack. Frontend interfaces, backend services, relational schemas, security, and production pipelines. Most teams bolt them together late. I build the baseline as one system.".split(
    " ",
  );

const PROJECT_METRICS: Record<string, Array<{ v: string; l: string }>> = {
  "000": [
    { v: "30", l: "Modules" },
    { v: "41", l: "Tables" },
    { v: "92", l: "Migrations" },
    { v: "45", l: "Spec Suites" },
  ],
  "001": [
    { v: "React", l: "Frontend" },
    { v: "Laravel", l: "Backend" },
    { v: "2026", l: "Year" },
  ],
  "002": [
    { v: "Next.js", l: "App" },
    { v: "Turborepo", l: "Monorepo" },
    { v: "AI", l: "Workflow" },
  ],
  "003": [
    { v: "Next.js", l: "Web" },
    { v: "Motion", l: "Interaction" },
  ],
  "004": [
    { v: "GraphQL", l: "API" },
    { v: "WS", l: "Realtime" },
    { v: "Redis", l: "Pub/Sub" },
  ],
  "005": [
    { v: "TMDB", l: "API" },
    { v: "React", l: "SPA" },
  ],
};

const CaseStudyCard = ({ project }: { project: Project }) => {
  const to = `/projects/${project.slug}`;
  const isTransitioning = useViewTransitionState(to);
  const scene3DEnabled = useScene3DEnabled();
  const hoveredRef = useRef(false);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseRef.current.x = (e.clientX - rect.left) / Math.max(1, rect.width);
    mouseRef.current.y = 1 - (e.clientY - rect.top) / Math.max(1, rect.height);
  };

  return (
    <Link
      to={to}
      viewTransition
      data-cursor="view"
      data-cursor-label="View"
      onClick={() => playSfx("click")}
      onMouseEnter={() => {
        hoveredRef.current = true;
        playSfx("hover");
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
      className="group block overflow-hidden rounded-sm border border-white/12 bg-[#1a1a17] transition-colors duration-300 hover:border-white/30"
    >
      {/* Visual Stage: Live 3D Topology (NDA) or WebGL GLSL Shader Plane */}
      <div
        onPointerMove={handleMove}
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#20201c]"
      >
        {project.confidential || !project.image ? (
          <ConfidentialPlaceholder
            variant={project.id === "000" ? "matrix" : "hub"}
            caption={
              project.id === "000"
                ? "Client · Server · DB Architecture"
                : "Digital E-RUPS Governance Hub"
            }
          />
        ) : (
          <>
            <ProjectPlane3DSlot
              image={project.image}
              hoveredRef={hoveredRef}
              mouseRef={mouseRef}
            />
            <div
              className={`absolute inset-0 ${
                scene3DEnabled ? "opacity-0" : "opacity-100"
              }`}
            >
              <img
                src={project.image}
                alt={project.title}
                loading="lazy"
                decoding="async"
                style={{
                  viewTransitionName: isTransitioning ? "project-hero" : "none",
                }}
                className="h-full w-full object-cover grayscale transition-all duration-700 ease-out group-hover:scale-[1.04] group-hover:grayscale-0"
              />
            </div>
          </>
        )}
      </div>

      {/* Card Footer */}
      <div className="flex flex-col justify-between gap-5 p-6 text-[#e7e6e1] sm:flex-row sm:items-end sm:p-8">
        <div className="max-w-xl">
          <div className="flex items-center gap-3 text-[0.68rem] uppercase tracking-[0.2em] text-white/45">
            <span className="font-semibold text-white tabular-nums">
              {project.id}
            </span>
            <span>{project.year}</span>
            <span>{project.category}</span>
          </div>
          <h3 className="display mt-2.5 text-2xl text-white sm:text-3xl">
            {project.title}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-white/60">
            {project.description}
          </p>

          {PROJECT_METRICS[project.id] && (
            <div className="mt-5 flex flex-wrap gap-6 border-t border-white/10 pt-4">
              {PROJECT_METRICS[project.id].map((m) => (
                <div key={m.l}>
                  <p className="text-base font-semibold tabular-nums leading-none text-white">
                    {m.v}
                  </p>
                  <p className="mt-1 text-[0.58rem] uppercase tracking-[0.18em] text-white/45">
                    {m.l}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <div className="flex flex-wrap gap-1.5 sm:justify-end">
            {project.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/15 px-2.5 py-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-white/65"
              >
                {tag}
              </span>
            ))}
            {project.confidential && (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/20 px-2.5 py-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-white/70">
                <Lock className="h-2.5 w-2.5" />
                NDA
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-white transition-colors group-hover:bg-white group-hover:text-[#131313]">
            Open Case
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
};

// Exact Baseline Studio Zone A living morphing Swiss Quad-Grid:
// - Uses native CSS `position: sticky` inside a 720vh wrapper (zero React 19 pin crash)
// - Animates `--col-r` (45% -> 72% -> 100%) and `--row-t` (46% -> 18% -> 0%)
// - Transitions backdrop smoothly from warm `#e7e6e1` -> dark `#131313`
// - Scrolls `brTrack` vertically through 3D Hero Monolith -> Word-scrub Manifesto -> All 6 Projects
// - Pinned Top & Left quadrants sit at z-[16] opaque so they cleanly clip 3D WebGL cards scrolling under them!
const HeroShowcaseZone = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const brPaneRef = useRef<HTMLDivElement>(null);
  const brTrackRef = useRef<HTMLDivElement>(null);
  const manifestoWordsRef = useRef<Array<HTMLSpanElement | null>>([]);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  const [isDarkPhase, setIsDarkPhase] = useState(false);
  const [leftMode, setLeftMode] = useState<"stats" | "manifesto" | "work">("stats");
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const scene3DEnabled = useScene3DEnabled();

  useEffect(() => {
    if (!stageRef.current) return;
    stageRef.current.style.setProperty("--col-r", "45%");
    stageRef.current.style.setProperty("--row-t", "46%");
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const stage = stageRef.current;
          const brPane = brPaneRef.current;
          const brTrack = brTrackRef.current;
          if (!stage || !brPane || !brTrack) return;

          const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
          const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

          gsap.to(
            {},
            {
              scrollTrigger: {
                trigger: wrapperRef.current,
                start: "top top",
                end: "bottom bottom",
                scrub: 0.35,
                invalidateOnRefresh: true,
                onLeave: () => {
                  document.documentElement.style.setProperty("--webgl-clip", "none");
                },
                onLeaveBack: () => {
                  document.documentElement.style.setProperty("--webgl-clip", "none");
                },
                onUpdate: (self) => {
                  const p = self.progress;
                  heroScrollState.progress = p;

                  // 1. Living CSS grid crosshair morph (--col-r & --row-t)
                  let colR: number;
                  let rowT: number;
                  if (p <= 0.14) {
                    const t = clamp01(p / 0.14);
                    const e = t * t * (3 - 2 * t);
                    colR = lerp(45, 72, e);
                    rowT = lerp(46, 17, e);
                  } else if (p <= 0.9) {
                    colR = 72;
                    rowT = 17;
                  } else {
                    const t = clamp01((p - 0.9) / 0.1);
                    const e = t * t * (3 - 2 * t);
                    colR = lerp(72, 100, e);
                    rowT = lerp(17, 0, e);
                  }
                  stage.style.setProperty("--col-r", `${colR.toFixed(3)}%`);
                  stage.style.setProperty("--row-t", `${rowT.toFixed(3)}%`);

                  // 2. Fade H1 & intro copy out as crosshair collapses top row
                  const heroFade = 1 - clamp01(p / 0.11);
                  if (h1Ref.current) {
                    h1Ref.current.style.opacity = heroFade.toFixed(3);
                  }
                  if (introRef.current) {
                    introRef.current.style.opacity = heroFade.toFixed(3);
                  }

                  // 3. Light -> Dark backdrop transition once crosshair locks (~10%)
                  setIsDarkPhase(p >= 0.09);

                  // 4. Scroll `brTrack` smoothly inside the expanding Bottom-Right pane (12% -> 90%)
                  const trackScrollNorm = clamp01((p - 0.1) / 0.8);
                  const maxShift = Math.max(
                    0,
                    brTrack.scrollHeight - brPane.clientHeight,
                  );
                  const translateY = -trackScrollNorm * maxShift;
                  brTrack.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0)`;

                  // Pixel-perfect clip of global WebGL Canvas to Bottom-Right opening while in Zone A
                  if (p > 0.002 && p < 0.992) {
                    const rect = brPane.getBoundingClientRect();
                    const topClip = Math.max(56, Math.round(rect.top));
                    const leftClip = Math.max(0, Math.round(rect.left));
                    document.documentElement.style.setProperty(
                      "--webgl-clip",
                      `inset(${topClip}px 0px 0px ${leftClip}px)`,
                    );
                  } else {
                    document.documentElement.style.setProperty("--webgl-clip", "none");
                  }

                  // 5. Word-by-word manifesto scrub (14% -> 28%)
                  const words = manifestoWordsRef.current;
                  const manifestoNorm = clamp01((p - 0.14) / 0.14);
                  words.forEach((wordEl, idx) => {
                    if (!wordEl) return;
                    const threshold = idx / Math.max(1, words.length);
                    const lit = clamp01((manifestoNorm - threshold) * 8 + 0.2);
                    wordEl.style.opacity = (0.2 + lit * 0.8).toFixed(3);
                  });

                  // 6. Left pane state & active case study tracking
                  if (p < 0.13) {
                    setLeftMode("stats");
                  } else if (p < 0.27) {
                    setLeftMode("manifesto");
                  } else {
                    setLeftMode("work");
                    const workNorm = clamp01((p - 0.27) / 0.62);
                    const idx = Math.min(
                      projects.length - 1,
                      Math.floor(workNorm * projects.length),
                    );
                    setActiveProjectIdx(idx);
                    if (progressBarRef.current) {
                      progressBarRef.current.style.transform = `scaleX(${workNorm})`;
                    }
                  }
                },
              },
            },
          );
        },
      );

      return () => {
        heroScrollState.progress = 0;
        document.documentElement.style.setProperty("--webgl-clip", "none");
        mm.revert();
      };
    },
    { scope: wrapperRef },
  );

  const handleStageMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    pointerRef.current.y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
  };

  const handleStageLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  };

  const jumpToCaseInZone = (idx: number) => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const totalScrollable = wrapper.offsetHeight - window.innerHeight;
    const targetProgress = 0.29 + (idx / projects.length) * 0.58;
    const targetY = wrapper.offsetTop + totalScrollable * targetProgress;
    scrollToTarget(targetY);
  };

  const activeProject = projects[activeProjectIdx] ?? projects[0];
  const surfaceBg = isDarkPhase ? "bg-[#131313]" : "bg-[#e7e6e1]";
  const textPrimary = isDarkPhase ? "text-[#e7e6e1]" : "text-[#16170f]";
  const textMuted = isDarkPhase ? "text-white/50" : "text-[#7a7a72]";
  const borderCol = isDarkPhase ? "border-white/12" : "border-[#16170f]/16";

  return (
    <div id="home" className="relative">
      {/* DESKTOP LIVING MORPHING QUAD-GRID (720vh sticky) */}
      <div ref={wrapperRef} className="relative hidden lg:block lg:h-[720vh]">
        <section
          ref={stageRef}
          data-dark-surface={isDarkPhase ? "true" : "false"}
          onPointerMove={handleStageMove}
          onPointerLeave={handleStageLeave}
          className={`sticky top-0 h-screen w-full overflow-hidden pt-14 transition-colors duration-500 ${surfaceBg} ${textPrimary}`}
          style={{
            display: "grid",
            gridTemplateColumns: "calc(100% - var(--col-r, 45%)) var(--col-r, 45%)",
            gridTemplateRows: "var(--row-t, 46%) calc(100% - var(--row-t, 46%))",
          }}
        >
          {/* TOP-LEFT QUADRANT (z-[16] opaque mask) */}
          <div
            className={`relative z-[16] flex flex-col justify-between overflow-hidden border-b border-r px-10 py-7 transition-colors duration-500 ${surfaceBg} ${borderCol}`}
          >
            {/* Moving '+' crosshair locked to bottom-right of Top-Left cell */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[11px] -right-[11px] z-[20] flex h-[22px] w-[22px] items-center justify-center"
            >
              <span
                className={`absolute h-px w-[22px] transition-colors duration-500 ${
                  isDarkPhase ? "bg-white/45" : "bg-[#16170f]/55"
                }`}
              />
              <span
                className={`absolute h-[22px] w-px transition-colors duration-500 ${
                  isDarkPhase ? "bg-white/45" : "bg-[#16170f]/55"
                }`}
              />
            </span>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="mailto:rezarna4@gmail.com"
                data-cursor="link"
                onMouseEnter={() => playSfx("hover")}
                onClick={() => playSfx("click")}
                className={`inline-flex items-center gap-2 rounded-sm px-4 py-2.5 text-xs font-semibold transition-colors ${
                  isDarkPhase
                    ? "bg-white text-[#131313] hover:bg-[#e7e6e1]"
                    : "bg-[#16170f] text-[#e7e6e1] hover:bg-[#2a2b22]"
                }`}
              >
                {isDarkPhase ? "Start a conversation" : "Let's build something"}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              {!isDarkPhase && (
                <button
                  type="button"
                  data-cursor="link"
                  onMouseEnter={() => playSfx("hover")}
                  onClick={() => {
                    playSfx("click");
                    jumpToCaseInZone(0);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-sm bg-[#d5d4cd] px-4 py-2.5 text-xs font-medium text-[#16170f] transition-colors hover:bg-[#c9c8c0]"
                >
                  Selected work
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <p
              ref={introRef}
              className="max-w-md text-[0.95rem] leading-relaxed text-[#7a7a72] will-change-[opacity]"
            >
              <strong className="font-medium text-[#16170f]">
                I&apos;m Gustin Rheza, a software engineer
              </strong>{" "}
              building reliable digital products from database schema and APIs
              to frontend experiences and production deployment.
            </p>
          </div>

          {/* TOP-RIGHT QUADRANT (z-[16] opaque mask) */}
          <div
            className={`relative z-[16] flex flex-col justify-between overflow-hidden border-b px-10 py-7 transition-colors duration-500 ${surfaceBg} ${borderCol}`}
          >
            <div className="flex items-center justify-between text-[0.68rem] uppercase tracking-[0.2em]">
              <span className={textMuted}>
                (End-to-End Product Engineering)
              </span>
              {isDarkPhase && (
                <span className="text-white/70">
                  {leftMode === "work"
                    ? `Selected Work · ${activeProject.id} / 00${projects.length - 1}`
                    : "Philosophy · One System"}
                </span>
              )}
            </div>

            <h1
              ref={h1Ref}
              className="display max-w-[14ch] text-[clamp(2.5rem,4.6vw,4.6rem)] leading-[0.95] will-change-[opacity]"
            >
              <span className="text-[#7a7a72]">Build products</span>
              <br />
              <span className="text-[#16170f]">from idea to</span>
              <br />
              <span className="text-[#16170f]">production.</span>
            </h1>
          </div>

          {/* BOTTOM-LEFT QUADRANT (z-[16] opaque mask; swaps Stats -> Manifesto Echo -> Active Case Summary) */}
          <div
            className={`relative z-[16] flex flex-col justify-between overflow-hidden border-r px-10 py-8 transition-colors duration-500 ${surfaceBg} ${borderCol}`}
          >
            {leftMode === "stats" && (
              <>
                <span className={`text-[0.68rem] uppercase tracking-[0.2em] ${textMuted}`}>
                  (Production Track · Jakarta, ID)
                </span>
                <div className="flex flex-wrap gap-10">
                  {HERO_STATS.map((s) => (
                    <div key={s.label}>
                      <p className="text-4xl font-semibold tabular-nums tracking-tight">
                        {s.value}
                      </p>
                      <p className={`mt-1 text-xs ${textMuted}`}>{s.label}</p>
                    </div>
                  ))}
                </div>
              </>
            )}

            {leftMode === "manifesto" && (
              <>
                <span className="text-[0.68rem] uppercase tracking-[0.2em] text-white/45">
                  (01 · Engineering Principle)
                </span>
                <p className="max-w-xs text-lg leading-snug text-white/75">
                  One codebase rhythm from architecture and backend invariants
                  to the surface people interact with every day.
                </p>
                <span className="text-[0.65rem] uppercase tracking-[0.2em] text-white/40">
                  Keep scrolling to Selected Work ↓
                </span>
              </>
            )}

            {leftMode === "work" && (
              <>
                <div>
                  <div className="flex items-center justify-between text-[0.66rem] uppercase tracking-[0.2em] text-white/45">
                    <span>Case Study</span>
                    <span className="tabular-nums text-white">
                      {activeProject.id} / 00{projects.length - 1}
                    </span>
                  </div>

                  <h2 className="display mt-5 text-2xl leading-tight text-white xl:text-3xl">
                    {activeProject.title}
                  </h2>
                  <p className="mt-2 text-[0.66rem] uppercase tracking-[0.18em] text-white/45">
                    {activeProject.year} · {activeProject.category}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-white/60">
                    {activeProject.description}
                  </p>

                  {/* Clickable index links */}
                  <ul className="mt-6 space-y-1.5 border-t border-white/10 pt-5">
                    {projects.map((p, idx) => {
                      const act = idx === activeProjectIdx;
                      return (
                        <li key={p.id}>
                          <button
                            type="button"
                            data-cursor="link"
                            onClick={() => {
                              playSfx("select");
                              jumpToCaseInZone(idx);
                            }}
                            className={`flex w-full items-center gap-2.5 text-left text-xs transition-colors ${
                              act
                                ? "font-semibold text-white"
                                : "text-white/40 hover:text-white/80"
                            }`}
                          >
                            <span className="tabular-nums text-[0.62rem]">
                              {p.id}
                            </span>
                            <span className="truncate">{p.title}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div>
                  <Link
                    to={`/projects/${activeProject.slug}`}
                    viewTransition
                    data-cursor="link"
                    onClick={() => playSfx("click")}
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:underline underline-offset-4"
                  >
                    Read Full Case Study
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <div className="mt-4 h-[2px] w-full bg-white/15">
                    <div
                      ref={progressBarRef}
                      className="h-full w-full origin-left bg-white"
                      style={{ transform: "scaleX(0)" }}
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* BOTTOM-RIGHT QUADRANT (Expanding 45%x54% -> 72%x83% Cinema Viewport) */}
          <div
            ref={brPaneRef}
            id="work"
            className="relative overflow-hidden bg-transparent"
          >
            <div ref={brTrackRef} className="will-change-transform">
              {/* 1. Opening Clean Studio 3D Showcase Frame (visible immediately in Hero!) */}
              <div className="p-5">
                <div className="relative flex h-[48vh] min-h-[340px] w-full items-center justify-center overflow-hidden rounded-sm bg-[#f5f4f0]">
                  <Hero3DSlot pointerRef={pointerRef} />
                  {!scene3DEnabled && (
                    <img
                      src="/editorial-system.jpg"
                      alt="Architectural studio monolith"
                      fetchPriority="high"
                      className="h-full w-full object-cover"
                    />
                  )}
                  <span className="pointer-events-none absolute bottom-3 left-4 z-[14] text-[0.62rem] uppercase tracking-[0.2em] text-[#16170f]/55">
                    Scroll to expand
                  </span>
                </div>
              </div>

              {/* 2. Word-by-Word Scrubbed Engineering Manifesto */}
              <div className="px-10 py-24 xl:px-14">
                <p className="text-[0.68rem] uppercase tracking-[0.22em] text-white/45">
                  We build the baseline
                </p>
                <p className="display mt-8 max-w-3xl text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.18] tracking-[-0.025em] text-white">
                  {MANIFESTO_WORDS.map((word, idx) => (
                    <span
                      key={idx}
                      ref={(el) => {
                        manifestoWordsRef.current[idx] = el;
                      }}
                      className="inline-block opacity-20"
                    >
                      {word}&nbsp;
                    </span>
                  ))}
                </p>
              </div>

              {/* 3. All 6 Selected Work Case Studies Scrolling Cleanly Inside Right Pane */}
              <div className="space-y-12 px-8 pb-32 xl:px-12">
                {projects.map((project) => (
                  <CaseStudyCard key={project.id} project={project} />
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* MOBILE / TABLET CLEAN VERTICAL FLOW (Zero scroll-locking, 100% touch-friendly) */}
      <div className="block bg-[#e7e6e1] pt-14 text-[#16170f] lg:hidden">
        <div className="border-b border-line px-6 py-10">
          <p className="eyebrow text-muted">(End-to-End Product Engineering)</p>
          <h1 className="display mt-4 text-4xl leading-[0.96] sm:text-5xl">
            <span className="text-muted">Build products</span>
            <br />
            <span>from idea to production.</span>
          </h1>
          <p className="mt-6 text-base leading-relaxed text-ink/75">
            I&apos;m Gustin Rheza, a software engineer building reliable digital
            products from architecture and APIs to frontend experiences and
            deployment.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="mailto:rezarna4@gmail.com"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-ink px-5 py-2.5 text-sm font-medium text-bg"
            >
              Start a conversation
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href="#work-mobile"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-card px-5 py-2.5 text-sm font-medium text-ink"
            >
              Selected work
            </a>
          </div>
          <div className="mt-8 flex flex-wrap gap-8 border-t border-line pt-6">
            {HERO_STATS.map((s) => (
              <div key={s.label}>
                <p className="text-3xl font-semibold tabular-nums">{s.value}</p>
                <p className="mt-1 text-xs text-muted">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div id="work-mobile" className="bg-[#131313] px-6 py-16 text-[#e7e6e1]">
          <p className="eyebrow text-white/50">Selected Work</p>
          <div className="mt-8 space-y-10">
            {projects.map((project) => (
              <CaseStudyCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroShowcaseZone;
