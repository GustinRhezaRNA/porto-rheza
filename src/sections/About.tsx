import { m } from "framer-motion";
import { staggerContainer, staggerItem } from "@/lib/motion";

const pillars = [
  {
    index: "I",
    title: "Frontend Craft",
    body: "Responsive, accessible interfaces built with React, Next.js, TypeScript, and disciplined design systems.",
  },
  {
    index: "II",
    title: "Backend & Data",
    body: "Clean API boundaries, relational schema modeling, caching, and queues across NestJS, FastAPI, GraphQL, PostgreSQL, and Redis.",
  },
  {
    index: "III",
    title: "Auth & Reliability",
    body: "JWT, OIDC SSO, role-inheritance access control, automated test suites, rate limiting, and auditable operational logs.",
  },
  {
    index: "IV",
    title: "Ship to Production",
    body: "Docker containerization, CI/CD pipelines, staging parity, deploy health gates, and ongoing post-release iteration.",
  },
];

// Clean warm marble editorial profile sheet (scales smoothly up from Zone A's obsidian backdrop).
const About = () => {
  return (
    <section
      id="about"
      className="relative scroll-mt-16 bg-[#f7f4ec] px-6 py-24 text-ink sm:px-12 lg:py-32"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-center">
        <p className="eyebrow text-muted">(About · Engineer Profile)</p>
        <p className="eyebrow text-muted">Indonesia · Full-Stack</p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-[1.25fr_0.75fr]">
        <h2 className="display text-[clamp(2rem,4.4vw,3.9rem)] leading-[1.06] tracking-[-0.03em]">
          <span className="text-muted">
            Most teams split UI, backend, and deployment into separate silos.
          </span>{" "}
          <span className="text-ink">
            I design, engineer, and ship the entire product as{" "}
            <em className="serif-classical font-semibold italic text-[#8c6626]">
              one durable system.
            </em>
          </span>
        </h2>

        <div className="flex flex-col justify-between gap-8 lg:pl-8">
          <p className="text-sm leading-relaxed text-ink/70 sm:text-base">
            I&apos;m Gustin Rheza, a Software Engineer with 1+ years of hands-on
            delivery across startups, technology companies, and government
            agencies. From stakeholder requirements and database modeling to
            interactive interfaces and production releases, every layer stays
            aligned.
          </p>
        </div>
      </div>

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
            <span className="serif-classical text-lg font-semibold italic text-[#8c6626]">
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
