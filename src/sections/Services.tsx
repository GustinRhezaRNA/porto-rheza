import {
  Code2,
  Database,
  Rocket,
  Server,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import { Services3DSlot } from "@/components/three/Lazy3DSlots";
import { useScene3DEnabled } from "@/components/three/scene3dContext";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { playSfx } from "@/lib/sfx";

type Service = {
  icon: LucideIcon;
  title: string;
  description: string;
  tags: string[];
  layerLabel: string;
};

const services: Service[] = [
  {
    icon: Code2,
    title: "Frontend Engineering",
    description:
      "Building responsive, accessible, and maintainable interfaces with a focus on usability, performance, and clean architecture.",
    tags: ["REACT", "NEXTJS", "TAILWIND"],
    layerLabel: "Layer 01 · UI Surface",
  },
  {
    icon: Server,
    title: "Backend Engineering",
    description:
      "Designing APIs and application services with clear architecture, reliable business logic, and scalability in mind.",
    tags: ["NESTJS", "FASTAPI", "REST"],
    layerLabel: "Layer 02 · Service Nodes",
  },
  {
    icon: Database,
    title: "Data & APIs",
    description:
      "Designing data models and API layers that keep applications consistent, efficient, and easy to evolve.",
    tags: ["GRAPHQL", "POSTGRESQL", "PRISMA"],
    layerLabel: "Layer 03 · Data Schema",
  },
  {
    icon: ShieldCheck,
    title: "Authentication & Security",
    description:
      "Implementing authentication, authorization, session management, and access control across applications.",
    tags: ["JWT", "OAUTH", "SESSIONS"],
    layerLabel: "Layer 04 · Trust Lattice",
  },
  {
    icon: Rocket,
    title: "Deployment & Infrastructure",
    description:
      "Taking applications from local development to production with containerization, automation, and reliable deployment workflows.",
    tags: ["DOCKER", "AWS", "CI/CD"],
    layerLabel: "Layer 05 · Cloud Runtime",
  },
];

const Services = () => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const scene3DEnabled = useScene3DEnabled();

  // Scroll-driven automatic 3D layer isolation as user scrolls past each card
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        cardRefs.current.forEach((card, idx) => {
          if (!card) return;
          ScrollTrigger.create({
            trigger: card,
            start: "top 60%",
            end: "bottom 40%",
            onEnter: () => setActiveIndex(idx),
            onEnterBack: () => setActiveIndex(idx),
          });
        });
      });
      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  const handleSelect = (idx: number) => {
    if (idx !== activeIndex) {
      setActiveIndex(idx);
      playSfx("select");
    }
  };

  const activeService = services[activeIndex] ?? services[0];

  return (
    <section
      ref={sectionRef}
      id="service"
      className="relative border-t border-line px-6 py-24 text-ink sm:px-12"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.35fr]">
        {/* Left: Sticky editorial header + Scroll-synced 3D System Stack */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <p className="eyebrow flex items-center gap-2 text-muted">
            <span className="h-2 w-2 bg-ink" /> Engineering Scope
          </p>
          <h2 className="display mt-6 text-4xl sm:text-6xl">
            How I
            <br />
            Build
          </h2>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink/60">
            Scroll through the stack — or hover any card — to isolate each layer
            inside the live 3D system architecture.
          </p>

          {/* 3D System Stack Viewport */}
          <div className="relative mt-8 h-[320px] w-full overflow-hidden rounded-sm border border-line bg-[#dfded8]/60 sm:h-[380px]">
            <div className="pointer-events-none absolute inset-x-4 top-3 z-[14] flex items-center justify-between text-[0.62rem] uppercase tracking-[0.2em] text-muted">
              <span>{activeService.layerLabel}</span>
              <span className="tabular-nums text-ink/80">
                0{activeIndex + 1} / 0{services.length}
              </span>
            </div>

            <Services3DSlot activeIndex={activeIndex} />

            {!scene3DEnabled && (
              <div className="flex h-full items-center justify-center">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 200"
                  className="h-44 w-auto"
                  fill="none"
                >
                  {services.map((_, i) => {
                    const y = 38 + i * 28;
                    const active = i === activeIndex;
                    return (
                      <polygon
                        key={i}
                        points={`110,${y - 16} 174,${y} 110,${y + 16} 46,${y}`}
                        fill={active ? "#16170f" : "#dcdbd5"}
                        stroke={active ? "#2451e6" : "#16170f"}
                        strokeOpacity={active ? 1 : 0.35}
                        strokeWidth={active ? 1.8 : 1}
                      />
                    );
                  })}
                </svg>
              </div>
            )}

            <div className="pointer-events-none absolute inset-x-4 bottom-3 z-[14] flex items-center justify-between text-[0.62rem] uppercase tracking-[0.18em] text-muted">
              <span>{activeService.title}</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2451e6]" />
                {scene3DEnabled ? "Scroll-Synced 3D" : "Isometric Map"}
              </span>
            </div>
          </div>

          {/* Slim horizontal layer indicator bar */}
          <div className="mt-4 flex gap-1.5">
            {services.map((s, i) => (
              <button
                key={s.title}
                type="button"
                aria-label={`Focus ${s.title}`}
                onClick={() => handleSelect(i)}
                className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                  i === activeIndex ? "bg-[#2451e6]" : "bg-ink/15 hover:bg-ink/35"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Right: Tall scroll-beat discipline cards */}
        <div className="flex flex-col gap-6 lg:pb-16">
          {services.map((service, idx) => {
            const Icon = service.icon;
            const isActive = idx === activeIndex;
            return (
              <button
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                type="button"
                key={service.title}
                data-cursor="hover"
                onMouseEnter={() => handleSelect(idx)}
                onFocus={() => handleSelect(idx)}
                onClick={() => handleSelect(idx)}
                aria-pressed={isActive}
                className={`group flex min-h-[210px] flex-col justify-between rounded-sm border p-8 text-left transition-all duration-500 sm:p-10 ${
                  isActive
                    ? "border-ink bg-ink text-bg shadow-sm"
                    : "border-line bg-card text-ink hover:border-ink/40 hover:bg-card-hover"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-sm transition-colors ${
                        isActive ? "bg-[#2451e6] text-white" : "bg-ink text-bg"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span
                      className={`text-[0.68rem] font-semibold uppercase tracking-[0.22em] tabular-nums ${
                        isActive ? "text-bg/60" : "text-muted"
                      }`}
                    >
                      0{idx + 1} / 0{services.length}
                    </span>
                  </div>

                  <h3 className="mt-6 text-2xl font-semibold tracking-tight sm:text-3xl">
                    {service.title}
                  </h3>
                  <p
                    className={`mt-3 max-w-lg text-sm leading-relaxed sm:text-base ${
                      isActive ? "text-bg/75" : "text-ink/60"
                    }`}
                  >
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {service.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`rounded-full border px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.15em] ${
                        isActive
                          ? "border-bg/25 text-bg/85"
                          : "border-line text-ink/70"
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Services;
