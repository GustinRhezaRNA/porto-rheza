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
      className="group block overflow-hidden rounded-sm border border-white/15 bg-[#191613] transition-colors duration-300 hover:border-[#c49a52]/45"
    >
      {/* Exact 21:10 aspect ratio matching all 4 screenshots (2.04 - 2.12) with zero edge cropping */}
      <div
        onPointerMove={handleMove}
        className="relative aspect-[21/10] w-full overflow-hidden bg-[#181512]"
      >
        {project.confidential || !project.image ? (
          <ConfidentialPlaceholder
            theme="dark"
            variant={project.id === "000" ? "matrix" : "hub"}
            caption={
              project.id === "000"
                ? "Modular Operations & Executive Reporting"
                : "Digital Shareholder Meeting (e-RUPS)"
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
                width={1920}
                height={914}
                loading="lazy"
                decoding="async"
                style={{
                  viewTransitionName: isTransitioning ? "project-hero" : "none",
                }}
                className="h-full w-full object-cover grayscale transition-all duration-700 ease-out group-hover:scale-[1.03] group-hover:grayscale-0"
              />
            </div>
          </>
        )}
      </div>

      {/* Card Footer */}
      <div className="flex flex-col justify-between gap-5 p-6 text-[#e7e6e1] sm:flex-row sm:items-end sm:p-7">
        <div className="max-w-xl">
          <div className="flex items-center gap-3 text-xs uppercase tracking-[0.16em] text-white/55">
            <span className="font-semibold text-white tabular-nums">
              {project.id}
            </span>
            <span>{project.year}</span>
            <span>{project.category}</span>
          </div>
          <h3 className="display mt-2.5 text-2xl text-white sm:text-3xl">
            {project.title}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-white/75 sm:text-base">
            {project.description}
          </p>

          {PROJECT_METRICS[project.id] && (
            <div className="mt-4 flex flex-wrap gap-6 border-t border-white/15 pt-4">
              {PROJECT_METRICS[project.id].map((m) => (
                <div key={m.l}>
                  <p className="text-lg font-semibold tabular-nums leading-none text-white">
                    {m.v}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.12em] text-white/55">
                    {m.l}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <div className="flex flex-wrap gap-2 sm:justify-end">
            {project.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/20 px-3 py-1 text-xs font-medium tracking-[0.06em] text-white/80"
              >
                {tag}
              </span>
            ))}
            {project.confidential && (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/25 px-3 py-1 text-xs font-medium tracking-[0.06em] text-white/80">
                <Lock className="h-3 w-3" />
                NDA
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors group-hover:bg-white group-hover:text-[#131313]">
            Open Case
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
};

// Living morphing Swiss Quad-Grid (Zone A — 720vh sticky):
// - Smoothly fades out Left & Top cells BEFORE grid exit sweep (0.86 -> 0.91)
//   so zero text squishing or layout glitch ever occurs exiting the final project.
// - Smoothly clips WebGL Canvas to Bottom-Right opening (`--webgl-clip`), fading
//   cleanly into `#131313` right as `s5` white sheet rises from below.
const HeroShowcaseZone = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const topLeftInnerRef = useRef<HTMLDivElement>(null);
  const topRightInnerRef = useRef<HTMLDivElement>(null);
  const bottomLeftInnerRef = useRef<HTMLDivElement>(null);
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
                  document.documentElement.style.setProperty("--webgl-opacity", "1");
                },
                onLeaveBack: () => {
                  document.documentElement.style.setProperty("--webgl-clip", "none");
                  document.documentElement.style.setProperty("--webgl-opacity", "1");
                },
                onUpdate: (self) => {
                  const p = self.progress;
                  heroScrollState.progress = p;

                  // 1. Living CSS grid crosshair morph (--col-r & --row-t)
                  // Because `s5` About sheet overlaps the last 100vh (`p = 0.84 -> 1.00`),
                  // brTrack finishes right at 0.84 and the white sheet rises smoothly over `#131313`!
                  let colR: number;
                  let rowT: number;
                  if (p <= 0.13) {
                    const t = clamp01(p / 0.13);
                    const e = t * t * (3 - 2 * t);
                    colR = lerp(45, 72, e);
                    rowT = lerp(46, 19, e);
                  } else if (p <= 0.86) {
                    colR = 72;
                    rowT = 19;
                  } else {
                    const t = clamp01((p - 0.86) / 0.12);
                    const e = t * t * (3 - 2 * t);
                    colR = lerp(72, 100, e);
                    rowT = lerp(19, 0, e);
                  }
                  stage.style.setProperty("--col-r", `${colR.toFixed(3)}%`);
                  stage.style.setProperty("--row-t", `${rowT.toFixed(3)}%`);

                  // 2. Fade H1 & intro copy cleanly out as top row compresses
                  const heroFade = 1 - clamp01(p / 0.1);
                  if (h1Ref.current) {
                    h1Ref.current.style.opacity = heroFade.toFixed(3);
                  }
                  if (introRef.current) {
                    introRef.current.style.opacity = heroFade.toFixed(3);
                  }

                  // 3. Smooth fade of Left & Top cells right as white `s5` sheet enters (83% -> 89%)
                  const exitFade = 1 - clamp01((p - 0.83) / 0.06);
                  if (topLeftInnerRef.current) {
                    topLeftInnerRef.current.style.opacity = exitFade.toFixed(3);
                  }
                  if (topRightInnerRef.current) {
                    topRightInnerRef.current.style.opacity = exitFade.toFixed(3);
                  }
                  if (bottomLeftInnerRef.current) {
                    bottomLeftInnerRef.current.style.opacity = exitFade.toFixed(3);
                  }

                  // 4. Light -> Dark backdrop transition
                  setIsDarkPhase(p >= 0.08);

                  // 5. Scroll `brTrack` smoothly through all 6 projects (10% -> 84%)
                  const trackScrollNorm = clamp01((p - 0.1) / 0.74);
                  const maxShift = Math.max(
                    0,
                    brTrack.scrollHeight - brPane.clientHeight,
                  );
                  const translateY = -trackScrollNorm * maxShift;
                  brTrack.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0)`;

                  // Smoothly fade BOTH HTML card and WebGL Canvas together as the last
                  // project expands (85% -> 96%), preventing any sudden WebGL pop-out.
                  const exitT = clamp01((p - 0.85) / 0.11);
                  const smoothExit = exitT * exitT * (3 - 2 * exitT);
                  const trackExitAlpha = 1 - smoothExit;
                  brPane.style.opacity = trackExitAlpha.toFixed(3);

                  // Pixel-perfect WebGL Canvas clip locked strictly INSIDE brPane (+2px
                  // safety margin below Top-Right's horizontal white border and right of
                  // Bottom-Left's vertical border so WebGL never eats the grid hairlines).
                  if (p < 0.965) {
                    const rect = brPane.getBoundingClientRect();
                    const topClip = Math.max(56, Math.ceil(rect.top) + 2);
                    const leftClip = Math.max(0, Math.ceil(rect.left) + 2);
                    document.documentElement.style.setProperty(
                      "--webgl-clip",
                      `inset(${topClip}px 0px 0px ${leftClip}px)`,
                    );
                    document.documentElement.style.setProperty(
                      "--webgl-opacity",
                      trackExitAlpha.toFixed(3),
                    );
                  } else {
                    document.documentElement.style.setProperty(
                      "--webgl-opacity",
                      "0",
                    );
                    document.documentElement.style.setProperty(
                      "--webgl-clip",
                      "inset(100% 0px 0px 0px)",
                    );
                  }

                  // 6. Word-by-word manifesto scrub (12% -> 24%)
                  const words = manifestoWordsRef.current;
                  const manifestoNorm = clamp01((p - 0.12) / 0.12);
                  words.forEach((wordEl, idx) => {
                    if (!wordEl) return;
                    const threshold = idx / Math.max(1, words.length);
                    const lit = clamp01((manifestoNorm - threshold) * 8 + 0.2);
                    wordEl.style.opacity = (0.2 + lit * 0.8).toFixed(3);
                  });

                  // 7. Left pane state & active case study tracking
                  if (p < 0.12) {
                    setLeftMode("stats");
                  } else if (p < 0.23) {
                    setLeftMode("manifesto");
                  } else {
                    setLeftMode("work");
                    const workNorm = clamp01((p - 0.23) / 0.6);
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
        document.documentElement.style.setProperty("--webgl-opacity", "1");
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
    const targetProgress = 0.27 + (idx / projects.length) * 0.58;
    const targetY = wrapper.offsetTop + totalScrollable * targetProgress;
    scrollToTarget(targetY);
  };

  const activeProject = projects[activeProjectIdx] ?? projects[0];
  const surfaceBg = isDarkPhase ? "bg-[#12100e]" : "bg-[#efece4]";
  const textPrimary = isDarkPhase ? "text-[#efece4]" : "text-[#171411]";
  const textMuted = isDarkPhase ? "text-[#efece4]/65" : "text-[#625b50]";
  const borderCol = isDarkPhase ? "border-[#c49a52]/25" : "border-[#171411]/15";

  return (
    <div id="home" className="relative">
      {/* DESKTOP LIVING MORPHING QUAD-GRID (720vh sticky) */}
      <div ref={wrapperRef} className="relative hidden lg:block lg:h-[720vh]">
        {/* Non-sticky anchor pinned at exact Selected Work start (p ≈ 0.273) so /#work always lands on Project 000 */}
        <div
          id="work"
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-[23.5%] h-px w-px"
        />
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
          {/* TOP-LEFT QUADRANT */}
          <div
            className={`relative z-[16] overflow-hidden border-b border-r px-8 py-4 transition-colors duration-500 xl:px-10 ${surfaceBg} ${borderCol}`}
          >
            {/* Moving '+' crosshair locked to bottom-right of Top-Left cell */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[11px] -right-[11px] z-[20] flex h-[22px] w-[22px] items-center justify-center"
            >
              <span
                className={`absolute h-px w-[22px] transition-colors duration-500 ${
                  isDarkPhase ? "bg-[#c49a52]/70" : "bg-[#8c6626]/70"
                }`}
              />
              <span
                className={`absolute h-[22px] w-px transition-colors duration-500 ${
                  isDarkPhase ? "bg-[#c49a52]/70" : "bg-[#8c6626]/70"
                }`}
              />
            </span>

            <div
              ref={topLeftInnerRef}
              className="flex h-full flex-col justify-between will-change-[opacity]"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="mailto:rezarna4@gmail.com"
                  data-cursor="link"
                  onMouseEnter={() => playSfx("hover")}
                  onClick={() => playSfx("click")}
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-sm px-4 py-2 text-xs font-semibold transition-colors ${
                    isDarkPhase
                      ? "bg-[#c49a52] text-[#12100e] hover:bg-[#d8b26a]"
                      : "bg-[#171411] text-[#efece4] hover:bg-[#2c2620]"
                  }`}
                >
                  {isDarkPhase ? "Start a project" : "Let's build something"}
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
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm bg-[#e5e0d4] px-4 py-2 text-xs font-medium text-[#171411] transition-colors hover:bg-[#dad3c3]"
                  >
                    Selected work
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {!isDarkPhase && (
                <p
                  ref={introRef}
                  className="max-w-md text-[0.92rem] leading-relaxed text-[#625b50] will-change-[opacity]"
                >
                  <strong className="font-medium text-[#171411]">
                    I&apos;m Gustin Rheza, a software engineer
                  </strong>{" "}
                  building reliable digital products from database schema and
                  APIs to frontend experiences and production deployment.
                </p>
              )}
            </div>
          </div>

          {/* TOP-RIGHT QUADRANT */}
          <div
            className={`relative z-[16] overflow-hidden border-b px-8 py-4 transition-colors duration-500 xl:px-10 ${surfaceBg} ${borderCol}`}
          >
            <div
              ref={topRightInnerRef}
              className="flex h-full flex-col justify-between will-change-[opacity]"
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

              {!isDarkPhase && (
                <h1
                  ref={h1Ref}
                  className="display max-w-[14ch] text-[clamp(2.4rem,4.5vw,4.5rem)] leading-[0.95] will-change-[opacity]"
                >
                  <span className="text-[#625b50]">Build products</span>
                  <br />
                  <span className="text-[#171411]">from idea to</span>
                  <br />
                  <em className="serif-classical font-semibold italic text-[#8c6626]">
                    production.
                  </em>
                </h1>
              )}
            </div>
          </div>

          {/* BOTTOM-LEFT QUADRANT */}
          <div
            className={`relative z-[16] overflow-hidden border-r px-8 py-6 transition-colors duration-500 xl:px-10 ${surfaceBg} ${borderCol}`}
          >
            <div
              ref={bottomLeftInnerRef}
              className="flex h-full flex-col justify-between will-change-[opacity]"
            >
              {leftMode === "stats" && (
                <>
                  <span className={`text-[0.68rem] uppercase tracking-[0.2em] ${textMuted}`}>
                    (Indonesia)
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
                  <span className="text-[0.68rem] uppercase tracking-[0.2em] text-white/60">
                    (01 · Engineering Principle)
                  </span>
                  <p className="max-w-xs text-lg leading-snug text-white/80">
                    One codebase rhythm from architecture and backend invariants
                    to the surface people interact with every day.
                  </p>
                  <span className="text-[0.65rem] uppercase tracking-[0.2em] text-white/60">
                    Keep scrolling to Selected Work ↓
                  </span>
                </>
              )}

              {leftMode === "work" && (
                <>
                  <div className="min-h-0">
                    <div className="flex items-center justify-between text-xs uppercase tracking-[0.16em] text-white/55">
                      <span>Case Study</span>
                      <span className="tabular-nums font-semibold text-white">
                        {activeProject.id} / 00{projects.length - 1}
                      </span>
                    </div>

                    <h2 className="display mt-3 text-2xl leading-tight text-white">
                      {activeProject.title}
                    </h2>
                    <p className="mt-1.5 text-xs uppercase tracking-[0.14em] text-white/55">
                      {activeProject.year} · {activeProject.category}
                    </p>
                    <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-white/75">
                      {activeProject.description}
                    </p>

                    <ul className="mt-4 space-y-1.5 border-t border-white/15 pt-3.5">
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
                              className={`flex w-full items-center gap-2.5 text-left text-sm transition-colors ${
                                act
                                  ? "font-semibold text-white"
                                  : "text-white/50 hover:text-white/85"
                              }`}
                            >
                              <span className="tabular-nums text-xs">
                                {p.id}
                              </span>
                              <span className="truncate">{p.title}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="shrink-0 pt-3">
                    <Link
                      to={`/projects/${activeProject.slug}`}
                      viewTransition
                      data-cursor="link"
                      onClick={() => playSfx("click")}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-white underline-offset-4 hover:underline"
                    >
                      Read Full Case Study
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    <div className="mt-3 h-[2px] w-full bg-white/15">
                      <div
                        ref={progressBarRef}
                        className="h-full w-full origin-left bg-[#c49a52]"
                        style={{ transform: "scaleX(0)" }}
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* BOTTOM-RIGHT QUADRANT (Expanding Cinema Viewport) */}
          <div
            ref={brPaneRef}
            className="relative overflow-hidden bg-transparent will-change-[opacity]"
          >
            <div ref={brTrackRef} className="will-change-transform">
              {/* 1. Opening 3D Classical Marble Bust Gallery Showcase */}
              <div className="p-4 xl:p-5">
                <div
                  className="relative flex h-[45vh] min-h-[300px] w-full items-center justify-center overflow-hidden rounded-sm bg-[#161310]"
                  style={{
                    backgroundImage:
                      "radial-gradient(ellipse 75% 70% at 50% 42%, rgba(196,154,82,0.14) 0%, rgba(22,19,16,0.96) 72%)",
                  }}
                >
                  <Hero3DSlot pointerRef={pointerRef} />
                  {!scene3DEnabled && (
                    <img
                      src="/olympus-fresco.webp"
                      alt="Classical Olympus fresco ceiling"
                      width={1600}
                      height={900}
                      fetchPriority="high"
                      decoding="async"
                      className="h-full w-full object-cover opacity-85"
                    />
                  )}
                  <span className="pointer-events-none absolute bottom-3 left-4 z-[14] text-xs uppercase tracking-[0.16em] text-[#efece4]/70">
                    Classical Marble Bust · Move Cursor &amp; Scroll
                  </span>
                </div>
              </div>

              {/* 2. Word-by-Word Scrubbed Engineering Manifesto */}
              <div className="px-10 py-20 xl:px-14">
                <p className="text-[0.68rem] uppercase tracking-[0.22em] text-white/60">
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

              {/* 3. All 6 Selected Work Case Studies */}
              <div className="space-y-12 px-8 pb-24 xl:px-12">
                <h2 className="sr-only">Selected Work</h2>
                {projects.map((project) => (
                  <CaseStudyCard key={project.id} project={project} />
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* MOBILE / TABLET CLEAN VERTICAL FLOW */}
      <div className="block bg-[#efece4] pt-14 text-[#171411] lg:hidden">
        <div className="border-b border-line px-6 py-10">
          <p className="eyebrow text-muted">(End-to-End Product Engineering)</p>
          <h1 className="display mt-4 text-4xl leading-[0.96] sm:text-5xl">
            <span className="text-muted">Build products</span>
            <br />
            <span>
              from idea to{" "}
              <em className="serif-classical font-semibold italic text-[#8c6626]">
                production.
              </em>
            </span>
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
              Start a project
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

        <div id="work-mobile" className="bg-[#12100e] px-6 py-16 text-[#efece4]">
          <h2 className="eyebrow text-white/65">Selected Work</h2>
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
