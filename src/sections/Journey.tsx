import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { playSfx } from "@/lib/sfx";

// Ordered chronologically so the horizontal scroll timeline reads left → right
const journeyData = [
  {
    year: "2024",
    company: "Serena Hills Puncak Bogor",
    role: "Landing Page Builder",
    period: "Dec 2024 – Feb 2025",
    summary: "Built marketing landing pages and responsive property showcases.",
  },
  {
    year: "2025",
    company: "PT. Ekata Technology Indonesia",
    role: "Front End Developer Intern",
    period: "Apr 2025 – Jul 2025",
    summary: "Developed reusable React interfaces and API integrations.",
  },
  {
    year: "2025",
    company: "BMKG (Meteorology, Climatology & Geophysics Agency)",
    role: "Web Developer Intern",
    period: "Jul 2025 - Aug 2025",
    summary: "Engineered internal web tooling and public data interfaces.",
  },
  {
    year: "2025",
    company: "PT. Aira Teknologi Indonesia",
    role: "Front End Developer Intern",
    period: "Jul 2025 – Nov 2025",
    summary: "Shipped AI SaaS workflows, landing experiences, and shared UI.",
  },
  {
    year: "2025",
    company: "PT. DOT Indonesia",
    role: "Front End Developer Intern",
    period: "Nov 2025 – Feb 2026",
    summary: "Delivered enterprise e-RUPS meeting interfaces with TypeScript.",
  },
  {
    year: "NOW",
    company: "Center for Environmental, Social, Governance Studies (CESGS)",
    role: "Fullstack Developer",
    period: "Jun 2026 – Now",
    summary: "Leading end-to-end architecture across React, NestJS, PostgreSQL & Docker.",
    current: true,
  },
];

// Sticky Horizontal Scroll-Scrubbed Timeline Marquee (native CSS sticky +
// GSAP ScrollTrigger scrub, zero `pin: true` DOM reparenting).
const Journey = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const track = trackRef.current;
          const viewport = viewportRef.current;
          if (!track || !viewport) return;

          const getDistance = () =>
            Math.max(0, track.scrollWidth - viewport.clientWidth + 96);

          gsap.to(track, {
            x: () => -getDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: wrapperRef.current,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.65,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                if (progressRef.current) {
                  progressRef.current.style.transform = `scaleX(${self.progress})`;
                }
                if (pctRef.current) {
                  pctRef.current.textContent = `${String(Math.round(self.progress * 100)).padStart(2, "0")}%`;
                }
              },
            },
          });
        },
      );

      return () => mm.revert();
    },
    { scope: wrapperRef },
  );

  return (
    <div
      ref={wrapperRef}
      id="journey"
      className="relative z-[20] border-t border-line bg-bg lg:h-[340vh]"
    >
      <section className="flex flex-col justify-center overflow-hidden py-24 text-ink lg:sticky lg:top-0 lg:h-screen lg:py-0">
        {/* Header */}
        <div className="px-6 sm:px-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="eyebrow flex items-center gap-2 text-muted">
                <span className="h-2 w-2 bg-[#8c6626]" />
                My Journey · Chronicle
              </p>
              <h2 className="display mt-4 text-4xl sm:text-6xl">
                Experience &amp;{" "}
                <em className="serif-classical font-semibold italic text-[#8c6626]">
                  Roles
                </em>
              </h2>
            </div>

            <div className="flex items-center gap-6 text-[0.68rem] uppercase tracking-[0.22em] text-muted">
              <span className="hidden lg:inline">2024 → Present</span>
              <span className="hidden lg:inline">Scroll to advance</span>
              <span ref={pctRef} className="hidden font-semibold text-ink tabular-nums lg:inline">
                00%
              </span>
            </div>
          </div>

          {/* Continuous scrubbed horizontal timeline rail */}
          <div className="relative mt-10 hidden h-[2px] w-full bg-line lg:block">
            <div
              ref={progressRef}
              className="h-full w-full origin-left bg-[#8c6626]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>

        {/* Horizontal Timeline Track (scrubbed on desktop, swipeable on mobile) */}
        <div
          ref={viewportRef}
          className="mt-10 w-full overflow-x-auto px-6 pb-4 sm:px-12 lg:overflow-x-visible lg:pb-0"
        >
          <div
            ref={trackRef}
            className="flex w-max items-stretch gap-6 will-change-transform lg:gap-8"
          >
            {journeyData.map((item, idx) => (
              <article
                key={item.company}
                data-cursor="hover"
                onMouseEnter={() => playSfx("hover")}
                className={`group relative flex w-[300px] shrink-0 flex-col justify-between rounded-sm border p-7 transition-colors duration-300 sm:w-[360px] lg:w-[400px] lg:p-8 ${
                  item.current
                    ? "border-ink bg-ink text-bg"
                    : "border-line bg-card/70 text-ink hover:border-ink/40 hover:bg-card"
                }`}
              >
                {/* Connector node dot pinned to top edge */}
                <span
                  aria-hidden="true"
                  className={`absolute -top-[5px] left-7 h-2.5 w-2.5 rounded-full ${
                    item.current ? "bg-[#c49a52] ring-2 ring-bg" : "bg-ink/45 group-hover:bg-[#8c6626]"
                  }`}
                />

                <div>
                  <div className="flex items-start justify-between gap-4">
                    <span
                      className={`display tabular-nums text-5xl sm:text-6xl ${
                        item.current ? "text-bg" : "text-ink/25 group-hover:text-ink/60"
                      }`}
                    >
                      {item.year}
                    </span>
                    <span
                      className={`text-[0.65rem] font-semibold uppercase tracking-[0.2em] tabular-nums ${
                        item.current ? "text-bg/65" : "text-muted"
                      }`}
                    >
                      0{idx + 1} / 0{journeyData.length}
                    </span>
                  </div>

                  <p
                    className={`mt-6 text-[0.66rem] font-semibold uppercase tracking-[0.2em] ${
                      item.current ? "text-bg/70" : "text-muted"
                    }`}
                  >
                    {item.role}
                  </p>
                  <h3 className="mt-2 text-xl font-semibold leading-snug tracking-tight sm:text-2xl">
                    {item.company}
                  </h3>
                  <p
                    className={`mt-3 text-sm leading-relaxed ${
                      item.current ? "text-bg/75" : "text-ink/65"
                    }`}
                  >
                    {item.summary}
                  </p>
                </div>

                <div
                  className={`mt-8 flex items-center justify-between border-t pt-4 text-[0.66rem] uppercase tracking-[0.2em] ${
                    item.current
                      ? "border-bg/15 text-bg/70"
                      : "border-line text-muted"
                  }`}
                >
                  <span>{item.period}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Journey;
