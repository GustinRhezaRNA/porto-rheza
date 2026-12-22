import { ArrowUpRight, Lock } from "lucide-react";
import { useRef, useState } from "react";
import { Link, useViewTransitionState } from "react-router";
import ConfidentialPlaceholder from "@/components/ConfidentialPlaceholder";
import { ProjectPlane3DSlot } from "@/components/three/Lazy3DSlots";
import { useScene3DEnabled } from "@/components/three/scene3dContext";
import { projects, type Project } from "@/data/projects";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/scroll";
import { playSfx } from "@/lib/sfx";

const PROJECT_METRICS: Record<string, Array<{ v: string; l: string }>> = {
  "000": [
    { v: "30", l: "Modules" },
    { v: "41", l: "Tables" },
    { v: "92", l: "Migrations" },
    { v: "45", l: "Specs" },
  ],
  "001": [
    { v: "React", l: "UI Core" },
    { v: "Laravel", l: "API" },
    { v: "NDA", l: "Status" },
  ],
  "002": [
    { v: "Next.js", l: "App" },
    { v: "Turborepo", l: "Mono" },
    { v: "AI", l: "Agents" },
  ],
  "003": [
    { v: "Next.js", l: "Web" },
    { v: "Motion", l: "UX" },
  ],
  "004": [
    { v: "GraphQL", l: "API" },
    { v: "WS", l: "Realtime" },
    { v: "Redis", l: "Pub/Sub" },
  ],
  "005": [
    { v: "TMDB", l: "API" },
    { v: "SPA", l: "React" },
  ],
};

const ProjectCard = ({ project }: { project: Project }) => {
  const to = `/projects/${project.slug}`;
  const isTransitioning = useViewTransitionState(to);
  const scene3DEnabled = useScene3DEnabled();

  const cardWrapRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef(false);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });

  // Scroll-scrubbed depth reveal for tactile, cinematic scroll momentum
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          cardWrapRef.current,
          { y: 44, scale: 0.96 },
          {
            y: 0,
            scale: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: cardWrapRef.current,
              start: "top 90%",
              end: "top 40%",
              scrub: 0.6,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: cardWrapRef },
  );

  const handleFrameEnter = () => {
    hoveredRef.current = true;
    playSfx("hover");
  };

  const handleFrameLeave = () => {
    hoveredRef.current = false;
  };

  const handleFrameMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseRef.current.x = (e.clientX - rect.left) / Math.max(1, rect.width);
    mouseRef.current.y = 1 - (e.clientY - rect.top) / Math.max(1, rect.height);
  };

  return (
    <div ref={cardWrapRef} className="will-change-transform">
      <Link
        id={`project-${project.id}`}
        to={to}
        viewTransition
        data-cursor="view"
        data-cursor-label="View"
        onClick={() => playSfx("click")}
        onMouseEnter={handleFrameEnter}
        onMouseLeave={handleFrameLeave}
        className="group block overflow-hidden rounded-sm border border-line/70 bg-card/35 transition-colors duration-300 hover:border-ink/40"
      >
        {/* Visual Stage: 3D Encrypted Blueprint (NDA) or WebGL Shader Plane */}
        <div
          ref={frameRef}
          onPointerMove={handleFrameMove}
          className="relative aspect-[16/10] w-full overflow-hidden bg-card"
        >
          {project.confidential || !project.image ? (
            <ConfidentialPlaceholder
              variant={project.id === "000" ? "matrix" : "hub"}
              caption={
                project.id === "000"
                  ? "Encrypted Enterprise Architecture"
                  : "Encrypted E-RUPS Topology"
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
                  className="h-full w-full object-cover grayscale transition-all duration-700 ease-out group-hover:scale-[1.06] group-hover:grayscale-0"
                />
              </div>

              {scene3DEnabled && (
                <div className="pointer-events-none absolute right-3 top-3 z-[14] rounded-full border border-white/25 bg-ink/60 px-2.5 py-1 text-[0.58rem] uppercase tracking-[0.18em] text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                  WebGL Shader
                </div>
              )}
            </>
          )}
        </div>

        {/* Clean editorial metadata footer inside card */}
        <div className="flex flex-col justify-between gap-6 border-t border-line/60 p-6 sm:flex-row sm:items-end sm:p-8">
          <div className="max-w-lg">
            <div className="flex items-center gap-4 text-[0.68rem] uppercase tracking-[0.22em] text-muted">
              <span className="font-semibold text-ink tabular-nums">
                {project.id}
              </span>
              <span>{project.year}</span>
              <span>{project.category}</span>
            </div>
            <h3 className="display mt-3 text-2xl sm:text-3xl">
              {project.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-ink/65">
              {project.description}
            </p>
            {PROJECT_METRICS[project.id] && (
              <div className="mt-5 flex flex-wrap gap-6 border-t border-line/70 pt-4">
                {PROJECT_METRICS[project.id].map((m) => (
                  <div key={m.l}>
                    <p className="text-lg font-semibold tabular-nums leading-none text-ink">
                      {m.v}
                    </p>
                    <p className="mt-1 text-[0.58rem] uppercase tracking-[0.18em] text-muted">
                      {m.l}
                    </p>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-line px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.15em] text-ink/70"
                >
                  {tag}
                </span>
              ))}
              {project.confidential && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.15em] text-muted">
                  <Lock className="h-3 w-3" />
                  Confidential
                </span>
              )}
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-ink/30 px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ink transition-colors group-hover:bg-ink group-hover:text-bg sm:self-end">
            View Case
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </Link>
    </div>
  );
};

// Baseline-inspired Pinned Split-Pane Selected Work showcase:
// Left column stays pinned showing giant active index (000 → 005) & jump links,
// while the right column scrolls vertically through all 6 3D/WebGL case studies.
const Projects = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        itemRefs.current.forEach((el, idx) => {
          if (!el) return;
          ScrollTrigger.create({
            trigger: el,
            start: "top 55%",
            end: "bottom 45%",
            onEnter: () => setActiveIndex(idx),
            onEnterBack: () => setActiveIndex(idx),
          });
        });
      });
      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  const active = projects[activeIndex] ?? projects[0];

  return (
    <section
      ref={sectionRef}
      id="work"
      className="relative border-t border-line px-6 py-24 text-ink sm:px-12"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[320px_1fr] xl:grid-cols-[360px_1fr]">
        {/* LEFT: Pinned live index rail */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="eyebrow flex items-center gap-2 text-muted">
            <span className="h-2 w-2 bg-ink" />
            Selected Work
          </p>

          <h2 className="display mt-5 text-4xl sm:text-5xl">
            Work &amp;
            <br />
            Systems
          </h2>

          {/* Oversized tabular live counter */}
          <div className="mt-8 border-y border-line py-6">
            <p className="display tabular-nums text-6xl text-ink sm:text-7xl">
              {active.id}
              <span className="ml-2 text-xl font-normal text-muted">
                / 00{projects.length - 1}
              </span>
            </p>
            <p className="mt-3 text-sm font-semibold leading-snug text-ink">
              {active.title}
            </p>
            <p className="mt-1 text-[0.68rem] uppercase tracking-[0.2em] text-muted">
              {active.year} · {active.category}
            </p>
          </div>

          {/* Clickable jump index list */}
          <nav aria-label="Project index" className="mt-6 hidden lg:block">
            <ul className="space-y-1">
              {projects.map((p, idx) => {
                const isAct = idx === activeIndex;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      data-cursor="link"
                      onClick={() => {
                        playSfx("select");
                        scrollToTarget(`#project-${p.id}`);
                      }}
                      className={`flex w-full items-center gap-3 py-1.5 text-left text-xs transition-colors ${
                        isAct
                          ? "font-semibold text-ink"
                          : "text-muted hover:text-ink"
                      }`}
                    >
                      <span
                        className={`h-[2px] transition-all duration-300 ${
                          isAct ? "w-5 bg-[#2451e6]" : "w-2 bg-ink/20"
                        }`}
                      />
                      <span className="tabular-nums text-[0.65rem]">{p.id}</span>
                      <span className="truncate">{p.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* More links */}
          <div className="mt-8 flex items-center gap-4 text-[0.68rem] uppercase tracking-[0.2em] text-muted">
            <span>More on</span>
            <a
              href="https://github.com/GustinRhezaRNA"
              target="_blank"
              rel="noreferrer"
              data-cursor="link"
              onMouseEnter={() => playSfx("hover")}
              className="text-ink underline underline-offset-4 hover:text-[#2451e6]"
            >
              GitHub
            </a>
            <a
              href="https://gitlab.com/rezarna4"
              target="_blank"
              rel="noreferrer"
              data-cursor="link"
              onMouseEnter={() => playSfx("hover")}
              className="text-ink underline underline-offset-4 hover:text-[#2451e6]"
            >
              GitLab
            </a>
          </div>
        </aside>

        {/* RIGHT: Scrolling showcase stack */}
        <div className="flex flex-col gap-16">
          {projects.map((project, idx) => (
            <div
              key={project.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
            >
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Projects;
