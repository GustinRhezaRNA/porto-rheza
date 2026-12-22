import { m } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { playSfx } from "@/lib/sfx";

const pillars = [
  {
    index: "01",
    title: "Frontend Craft",
    body: "Responsive, accessible, high-motion interfaces with React, Next.js, TypeScript, and disciplined design systems.",
  },
  {
    index: "02",
    title: "Backend & Data",
    body: "Clean API boundaries, relational schema design, caching, and background jobs across NestJS, FastAPI, GraphQL, PostgreSQL & Redis.",
  },
  {
    index: "03",
    title: "Auth & Reliability",
    body: "JWT, OIDC SSO, role-inheritance access control, automated testing, rate limiting, and auditable operational history.",
  },
  {
    index: "04",
    title: "Ship to Production",
    body: "Docker containerization, CI/CD pipelines, staging/production parity, health gates, and ongoing post-launch iteration.",
  },
];

// Baseline-inspired editorial profile band replacing the old plain bullet list.
const About = () => {
  return (
    <section
      id="about"
      className="relative z-[20] scroll-mt-16 border-t border-line bg-bg px-6 py-24 text-ink sm:px-12 lg:py-32"
    >
      {/* Top Swiss meta header */}
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-center">
        <p className="eyebrow flex items-center gap-2 text-muted">
          <span className="h-2 w-2 bg-ink" />
          (About · Engineer Profile)
        </p>
        <p className="eyebrow text-muted">Based in Indonesia · Working E2E</p>
      </div>

      {/* Main two-tone editorial manifesto */}
      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-[1.25fr_0.75fr]">
        <h2 className="display text-[clamp(2rem,4.4vw,3.9rem)] leading-[1.06] tracking-[-0.03em]">
          <span className="text-muted">
            Most teams split UI, backend, and deployment into silos.
          </span>{" "}
          <span className="text-ink">
            I design, engineer, and ship the entire product as one durable
            system.
          </span>
        </h2>

        <div className="flex flex-col justify-between gap-8 lg:pl-8">
          <p className="text-sm leading-relaxed text-ink/70 sm:text-base">
            I&apos;m Gustin Rheza, a Software Engineer with 1+ years of hands-on
            delivery across startups, tech companies, and government agencies.
            From stakeholder requirements and database modeling to interactive
            interfaces and production releases — every layer stays aligned.
          </p>

          <div>
            <Link
              to="/#work"
              data-cursor="link"
              onMouseEnter={() => playSfx("hover")}
              onClick={() => playSfx("click")}
              className="inline-flex items-center gap-2 rounded-full border border-ink/30 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-bg"
            >
              Explore Case Studies
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* 4-column Swiss hairline pillar grid */}
      <m.div
        {...staggerContainer}
        className="mt-16 grid grid-cols-1 border-t border-line sm:grid-cols-2 lg:grid-cols-4"
      >
        {pillars.map((pillar, i) => (
          <m.div
            key={pillar.index}
            variants={staggerItem.variants}
            className={`border-b border-line py-8 pr-6 lg:border-b-0 ${
              i > 0 ? "sm:pl-6 lg:border-l" : ""
            } ${i % 2 === 0 ? "sm:border-l-0 lg:first:border-l-0" : ""}`}
          >
            <span className="eyebrow tabular-nums text-[#2451e6]">
              {pillar.index}
            </span>
            <h3 className="mt-4 text-xl font-semibold tracking-tight text-ink">
              {pillar.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-ink/65">
              {pillar.body}
            </p>
          </m.div>
        ))}
      </m.div>
    </section>
  );
};

export default About;
