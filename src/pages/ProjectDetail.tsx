import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import type { MetaFunction } from "react-router";
import { Link, Navigate, useParams } from "react-router";
import ConfidentialPlaceholder from "@/components/ConfidentialPlaceholder";
import { getProjectBySlug, projects } from "@/data/projects";
import { playSfx } from "@/lib/sfx";
import Footer from "@/sections/Footer";

const SITE = "https://gustinrheza.com";

// Authentic headline metrics pulled strictly from each project's real engineering facts
const PROJECT_HIGHLIGHTS: Record<string, Array<{ value: string; label: string }>> = {
  "000": [
    { value: "30", label: "Backend Modules" },
    { value: "41", label: "Database Tables" },
    { value: "92", label: "Schema Migrations" },
    { value: "45", label: "Spec Suites in CI" },
  ],
  "001": [
    { value: "React", label: "Frontend Core" },
    { value: "Laravel", label: "Backend API" },
    { value: "2026", label: "Delivery Year" },
    { value: "NDA", label: "Client Status" },
  ],
  "002": [
    { value: "Next.js", label: "Web Framework" },
    { value: "Turborepo", label: "Monorepo Setup" },
    { value: "AI SaaS", label: "Product Domain" },
    { value: "2025", label: "Delivery Year" },
  ],
  "003": [
    { value: "Next.js", label: "Web Framework" },
    { value: "Motion", label: "Interactive UI" },
    { value: "Marketing", label: "Site Type" },
    { value: "2025", label: "Delivery Year" },
  ],
  "004": [
    { value: "GraphQL", label: "API Layer" },
    { value: "WS", label: "Live Subscriptions" },
    { value: "Redis", label: "Pub/Sub Engine" },
    { value: "AWS S3", label: "Media Storage" },
  ],
  "005": [
    { value: "TMDB", label: "External API" },
    { value: "React", label: "Frontend Core" },
    { value: "SPA", label: "Architecture" },
    { value: "2024", label: "Delivery Year" },
  ],
};

export const meta: MetaFunction = ({ params }) => {
  const project = getProjectBySlug(params.slug);
  if (!project) return [{ title: "Project Not Found | Gustin Rheza" }];

  const url = `${SITE}/projects/${project.slug}`;
  const image =
    !project.confidential && project.image ? `${SITE}${project.image}` : undefined;

  return [
    { title: `${project.title} | Gustin Rheza` },
    { name: "description", content: project.description },
    { name: "keywords", content: project.tags.join(", ") },
    { property: "og:type", content: "article" },
    { property: "og:url", content: url },
    { property: "og:title", content: `${project.title} | Gustin Rheza` },
    { property: "og:description", content: project.description },
    { name: "twitter:title", content: `${project.title} | Gustin Rheza` },
    { name: "twitter:description", content: project.description },
    ...(image
      ? [
          { property: "og:image", content: image },
          { property: "og:image:alt", content: project.title },
          { name: "twitter:image", content: image },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [{ name: "twitter:card", content: "summary" }]),
    { tagName: "link", rel: "canonical", href: url },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        name: project.title,
        description: project.description,
        url,
        dateCreated: project.year,
        genre: project.category,
        keywords: project.tags.join(", "),
        ...(image ? { image } : {}),
        author: {
          "@type": "Person",
          name: "Gustin Rheza",
          url: `${SITE}/`,
        },
      },
    },
  ];
};

const ROMAN = ["I", "II", "III", "IV", "V", "VI"] as const;

const chapters = [
  { id: "brief", num: "I", label: "Brief" },
  { id: "architecture", num: "II", label: "Architecture" },
  { id: "stack", num: "III", label: "Tech Stack" },
  { id: "impact", num: "IV", label: "Impact" },
];

const COLLAPSE_THRESHOLD = 8;

const ProjectDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const project = getProjectBySlug(slug);

  if (!project) {
    return <Navigate to="/" replace />;
  }

  return <ProjectDetailBody key={project.slug} project={project} />;
};

const ProjectDetailBody = ({ project }: { project: (typeof projects)[number] }) => {
  const [showAllArch, setShowAllArch] = useState(false);
  const [showAllImpact, setShowAllImpact] = useState(false);
  const [activeChapter, setActiveChapter] = useState("brief");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveChapter(entry.target.id);
          }
        });
      },
      { rootMargin: "-25% 0px -55% 0px" },
    );

    chapters.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const { detail } = project;
  const index = projects.findIndex((p) => p.slug === project.slug);
  const nextIndex = (index + 1) % projects.length;
  const prevIndex = (index - 1 + projects.length) % projects.length;
  const next = projects[nextIndex];
  const prev = projects[prevIndex];
  const currentRoman = ROMAN[index] ?? project.id;
  const prevRoman = ROMAN[prevIndex] ?? prev.id;
  const nextRoman = ROMAN[nextIndex] ?? next.id;
  const metrics = PROJECT_HIGHLIGHTS[project.id] ?? [
    { value: project.year, label: "Year" },
    { value: detail.role ?? "Engineer", label: "Role" },
  ];

  const archSteps = detail.architectureSteps ?? [];
  const visibleArchSteps =
    showAllArch || archSteps.length <= COLLAPSE_THRESHOLD
      ? archSteps
      : archSteps.slice(0, COLLAPSE_THRESHOLD);

  const visibleImpact =
    showAllImpact || detail.impact.length <= COLLAPSE_THRESHOLD
      ? detail.impact
      : detail.impact.slice(0, COLLAPSE_THRESHOLD);

  return (
    <>
      <main id="main-content" className="relative bg-bg pt-14 text-ink">
        {/* TOP CLASSICAL EDITORIAL NAVIGATION & META BAR */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-5 sm:px-12">
          <Link
            to="/#work"
            viewTransition
            data-cursor="link"
            onMouseEnter={() => playSfx("hover")}
            onClick={() => playSfx("click")}
            className="eyebrow inline-flex items-center gap-2 text-ink/75 transition-colors hover:text-[#8c6626]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Work
          </Link>

          <div className="flex flex-wrap items-center gap-4 text-[0.68rem] uppercase tracking-[0.2em] text-muted">
            <span className="serif-classical text-sm font-semibold italic text-[#8c6626]">
              Plate {currentRoman} / {ROMAN[projects.length - 1] ?? projects.length}
            </span>
            <span>·</span>
            <span>{project.year}</span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">{project.category}</span>
          </div>
        </div>

        {/* HERO: Classical editorial split headline + description + links */}
        <section className="px-6 pb-12 pt-12 sm:px-12 lg:pt-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-line bg-card/60 px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.15em] text-ink/80"
                  >
                    {tag}
                  </span>
                ))}
                {project.confidential && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8c6626]/45 bg-[#8c6626]/10 px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.15em] text-[#8c6626]">
                    <Lock className="h-3 w-3" />
                    Archivum Privatum · NDA
                  </span>
                )}
              </div>

              <h1 className="display mt-6 max-w-4xl text-[clamp(2.4rem,5.8vw,5.2rem)] leading-[0.95] text-ink">
                {project.title}
              </h1>
            </div>

            <div className="flex flex-col gap-6 lg:border-l lg:border-[#8c6626]/25 lg:pl-8">
              <p className="text-sm leading-relaxed text-ink/75 sm:text-base">
                {project.description}
              </p>

              {detail.role && (
                <p className="eyebrow text-muted">
                  Role:{" "}
                  <span className="serif-classical text-base font-semibold italic normal-case tracking-normal text-[#8c6626]">
                    {detail.role}
                  </span>
                </p>
              )}

              {project.confidential ? (
                <p className="text-xs leading-relaxed text-muted">
                  Protected under NDA. Source links and screenshots are omitted;
                  the breakdown below documents architecture and engineering impact.
                </p>
              ) : (
                (detail.liveUrl ||
                  detail.repoUrls?.repo ||
                  detail.repoUrls?.frontend ||
                  detail.repoUrls?.backend) && (
                  <div className="flex flex-wrap gap-2.5">
                    {detail.liveUrl && (
                      <a
                        href={detail.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        data-cursor="link"
                        onClick={() => playSfx("click")}
                        className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-bg transition-colors hover:bg-[#8c6626]"
                      >
                        View Live
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {detail.repoUrls?.repo && (
                      <a
                        href={detail.repoUrls.repo}
                        target="_blank"
                        rel="noreferrer"
                        data-cursor="link"
                        className="inline-flex items-center gap-2 rounded-full border border-ink/30 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-[#8c6626] hover:bg-ink hover:text-bg"
                      >
                        Repo
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {detail.repoUrls?.frontend && (
                      <a
                        href={detail.repoUrls.frontend}
                        target="_blank"
                        rel="noreferrer"
                        data-cursor="link"
                        className="inline-flex items-center gap-2 rounded-full border border-ink/30 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-[#8c6626] hover:bg-ink hover:text-bg"
                      >
                        Frontend
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {detail.repoUrls?.backend && (
                      <a
                        href={detail.repoUrls.backend}
                        target="_blank"
                        rel="noreferrer"
                        data-cursor="link"
                        className="inline-flex items-center gap-2 rounded-full border border-ink/30 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-[#8c6626] hover:bg-ink hover:text-bg"
                      >
                        Backend
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                )
              )}
            </div>
          </div>

          {/* FULL-WIDTH HERO STAGE: 21:10 ratio for crisp uncropped screenshots or Vitruvian NDA plate */}
          <div className="mt-12 overflow-hidden rounded-sm border border-[#8c6626]/25 bg-card">
            {project.confidential || !project.image ? (
              <ConfidentialPlaceholder
                className="min-h-[340px] sm:min-h-[420px]"
                variant={project.id === "000" ? "matrix" : "hub"}
                caption={
                  project.id === "000"
                    ? "Modular Operations & Executive Reporting"
                    : "Digital Shareholder Meeting (e-RUPS)"
                }
              />
            ) : (
              <div className="aspect-[21/10] w-full overflow-hidden bg-card">
                <img
                  src={project.image}
                  alt={project.title}
                  width={1920}
                  height={914}
                  fetchPriority="high"
                  decoding="async"
                  style={{ viewTransitionName: "project-hero" }}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            )}
          </div>

          {/* SWISS OUTCOME / SPEC METRICS STRIP */}
          <div className="mt-8 grid grid-cols-2 border-y border-line lg:grid-cols-4">
            {metrics.map((metric, i) => (
              <div
                key={metric.label}
                className={`py-6 pr-4 ${
                  i > 0 ? "pl-4 lg:border-l lg:border-line" : ""
                } ${i % 2 === 1 ? "border-l border-line pl-4" : ""} ${
                  i >= 2 ? "border-t border-line lg:border-t-0" : ""
                }`}
              >
                <p className="serif-classical text-4xl font-semibold italic text-ink sm:text-5xl">
                  {metric.value}
                </p>
                <p className="mt-1.5 text-[0.66rem] uppercase tracking-[0.2em] text-muted">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* STICKY CHAPTER RAIL + STRUCTURED CASE STUDY BODY */}
        <section className="px-6 py-16 sm:px-12 lg:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[240px_1fr]">
            {/* Sticky chapter index */}
            <aside className="hidden lg:block">
              <div className="sticky top-24">
                <p className="eyebrow text-muted">Case Chapters</p>
                <ul className="mt-5 space-y-2 border-t border-line pt-5">
                  {chapters.map((ch) => {
                    const isAct = activeChapter === ch.id;
                    return (
                      <li key={ch.id}>
                        <a
                          href={`#${ch.id}`}
                          className={`flex items-center gap-3 py-1.5 text-xs uppercase tracking-[0.18em] transition-colors ${
                            isAct
                              ? "font-semibold text-[#8c6626]"
                              : "text-muted hover:text-ink"
                          }`}
                        >
                          <span
                            className={`h-[2px] transition-all duration-300 ${
                              isAct ? "w-5 bg-[#8c6626]" : "w-2 bg-ink/20"
                            }`}
                          />
                          <span className="serif-classical text-sm italic">
                            {ch.num}
                          </span>
                          <span>{ch.label}</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </aside>

            {/* Content chapters */}
            <div className="space-y-24">
              {/* I BRIEF: Problem & Solution side-by-side */}
              <div id="brief" className="scroll-mt-24">
                <p className="serif-classical text-base font-semibold italic tracking-[0.16em] text-[#8c6626]">
                  I · Brief
                </p>
                <div className="mt-6 grid grid-cols-1 gap-8 border-t border-line pt-8 md:grid-cols-2">
                  <div>
                    <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6626]">
                      The Problem
                    </h2>
                    <p className="mt-4 text-base leading-relaxed text-ink/80">
                      {detail.problem}
                    </p>
                  </div>
                  <div className="md:border-l md:border-line md:pl-8">
                    <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6626]">
                      The Solution
                    </h2>
                    <p className="mt-4 text-base leading-relaxed text-ink/80">
                      {detail.solution}
                    </p>
                  </div>
                </div>
              </div>

              {/* II ARCHITECTURE */}
              {(detail.architecture || archSteps.length > 0) && (
                <div id="architecture" className="scroll-mt-24">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="serif-classical text-base font-semibold italic tracking-[0.16em] text-[#8c6626]">
                        II · Architecture
                      </p>
                      <h2 className="display mt-3 text-3xl sm:text-4xl">
                        How it&apos;s{" "}
                        <em className="serif-classical font-semibold italic text-[#8c6626]">
                          engineered
                        </em>
                      </h2>
                    </div>
                    {archSteps.length > 0 && (
                      <span className="eyebrow tabular-nums text-muted">
                        {archSteps.length} Implementation Steps
                      </span>
                    )}
                  </div>

                  {detail.architecture && (
                    <p className="mt-6 max-w-3xl border-l-2 border-[#8c6626]/65 pl-5 text-base leading-relaxed text-ink/80">
                      {detail.architecture}
                    </p>
                  )}

                  {visibleArchSteps.length > 0 && (
                    <ol className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
                      {visibleArchSteps.map((step, i) => (
                        <li
                          key={i}
                          className="flex gap-4 rounded-sm border border-line bg-card/55 p-5 text-sm leading-relaxed text-ink/80"
                        >
                          <span className="serif-classical text-base font-semibold italic text-[#8c6626]">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  )}

                  {archSteps.length > COLLAPSE_THRESHOLD && (
                    <button
                      type="button"
                      onClick={() => {
                        playSfx("select");
                        setShowAllArch((prev) => !prev);
                      }}
                      data-cursor="link"
                      className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#8c6626]/45 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bg"
                    >
                      {showAllArch
                        ? "Show Fewer Steps"
                        : `Show All ${archSteps.length} Engineering Steps`}
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${
                          showAllArch ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  )}
                </div>
              )}

              {/* III TECH STACK */}
              {detail.techStack.length > 0 && (
                <div id="stack" className="scroll-mt-24">
                  <p className="serif-classical text-base font-semibold italic tracking-[0.16em] text-[#8c6626]">
                    III · Tech Stack
                  </p>
                  <h2 className="display mt-3 text-3xl sm:text-4xl">
                    Tools &amp;{" "}
                    <em className="serif-classical font-semibold italic text-[#8c6626]">
                      layers
                    </em>
                  </h2>

                  <div className="mt-8 grid grid-cols-1 border-t border-line sm:grid-cols-2 lg:grid-cols-3">
                    {detail.techStack.map((group) => (
                      <div
                        key={group.group}
                        className="border-b border-line py-7 pr-6 sm:odd:pr-8 lg:border-r lg:px-6 lg:[&:nth-child(3n)]:border-r-0 lg:[&:nth-child(3n+1)]:pl-0"
                      >
                        <p className="eyebrow text-[#8c6626]">{group.group}</p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {group.items.map((item) => (
                            <span
                              key={item}
                              className="rounded-full border border-line bg-card/75 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-ink"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* IV IMPACT */}
              {detail.impact.length > 0 && (
                <div id="impact" className="scroll-mt-24">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="serif-classical text-base font-semibold italic tracking-[0.16em] text-[#8c6626]">
                        IV · Impact
                      </p>
                      <h2 className="display mt-3 text-3xl sm:text-4xl">
                        What it{" "}
                        <em className="serif-classical font-semibold italic text-[#8c6626]">
                          delivered
                        </em>
                      </h2>
                    </div>
                    <span className="eyebrow tabular-nums text-muted">
                      {detail.impact.length} Outcomes
                    </span>
                  </div>

                  <ul className="mt-8 divide-y divide-line border-y border-line">
                    {visibleImpact.map((point, i) => (
                      <li
                        key={i}
                        className="flex gap-5 py-5 text-sm leading-relaxed text-ink/80 sm:text-base"
                      >
                        <span className="serif-classical mt-0.5 text-base font-semibold italic text-[#8c6626]">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  {detail.impact.length > COLLAPSE_THRESHOLD && (
                    <button
                      type="button"
                      onClick={() => {
                        playSfx("select");
                        setShowAllImpact((prev) => !prev);
                      }}
                      data-cursor="link"
                      className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#8c6626]/45 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bg"
                    >
                      {showAllImpact
                        ? "Show Fewer Outcomes"
                        : `Show All ${detail.impact.length} Outcomes`}
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${
                          showAllImpact ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  )}
                </div>
              )}

              {/* Gallery (if any) */}
              {detail.gallery && detail.gallery.length > 0 && (
                <div>
                  <p className="eyebrow text-muted">Gallery</p>
                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {detail.gallery.map((src) => (
                      <div key={src} className="overflow-hidden rounded-sm border border-line bg-card">
                        <img
                          src={src}
                          alt={project.title}
                          width={1920}
                          height={914}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* PREV / NEXT CASE STUDY NAVIGATOR */}
        <section className="grid grid-cols-1 border-t border-line bg-card/60 sm:grid-cols-2">
          <Link
            to={`/projects/${prev.slug}`}
            viewTransition
            data-cursor="link"
            onClick={() => playSfx("click")}
            className="group flex flex-col justify-between border-b border-line px-6 py-12 transition-colors hover:bg-card-hover sm:border-b-0 sm:border-r sm:px-12"
          >
            <span className="eyebrow inline-flex items-center gap-2 text-[#8c6626]">
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              Previous · Plate {prevRoman}
            </span>
            <span className="display mt-4 text-2xl sm:text-3xl">
              {prev.title}
            </span>
          </Link>

          <Link
            to={`/projects/${next.slug}`}
            viewTransition
            data-cursor="link"
            onClick={() => playSfx("click")}
            className="group flex flex-col items-end justify-between px-6 py-12 text-right transition-colors hover:bg-card-hover sm:px-12"
          >
            <span className="eyebrow inline-flex items-center gap-2 text-[#8c6626]">
              Next · Plate {nextRoman}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
            <span className="display mt-4 text-2xl sm:text-3xl">
              {next.title}
            </span>
          </Link>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default ProjectDetail;
