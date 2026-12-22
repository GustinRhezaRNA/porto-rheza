import { useRef } from "react";
import type { MetaFunction } from "react-router";
import StandoutStage from "@/components/StandoutStage";
import { gsap, useGSAP } from "@/lib/gsap";
import About from "@/sections/About";
import RotatingBadge from "@/sections/Badge";
import Footer from "@/sections/Footer";
import HeroShowcaseZone from "@/sections/HeroShowcaseZone";
import Journey from "@/sections/Journey";
import Services from "@/sections/Services";

const DESCRIPTION =
  "Gustin Rheza is a Software Engineer based in Indonesia, building and shipping digital products end-to-end with React, Next.js, NestJS, TypeScript, and modern web technologies.";

export const meta: MetaFunction = () => [
  { title: "Gustin Rheza | Software Engineer" },
  { name: "description", content: DESCRIPTION },
  {
    name: "keywords",
    content:
      "Gustin Rheza, Software Engineer, Full-Stack Engineer, Product Engineer, React, Next.js, NestJS, TypeScript, FastAPI, GraphQL, PostgreSQL, Indonesia",
  },
  { property: "og:type", content: "website" },
  { property: "og:url", content: "https://gustinrheza.com/" },
  { property: "og:title", content: "Gustin Rheza | Software Engineer" },
  {
    property: "og:description",
    content:
      "Software Engineer building and shipping digital products end-to-end, from frontend experiences and backend systems to deployment and production.",
  },
  { name: "twitter:title", content: "Gustin Rheza | Software Engineer" },
  {
    name: "twitter:description",
    content:
      "Software Engineer building and shipping digital products end-to-end with modern web technologies.",
  },
  { tagName: "link", rel: "canonical", href: "https://gustinrheza.com/" },
];

const HomePage = () => {
  const aboutScaleRef = useRef<HTMLDivElement>(null);

  // Baseline Studio `s5` Dark -> White scale-up unveil:
  // Applied strictly to the opening white About sheet so Services & Journey
  // below never inherit an ancestor `transform` that would break position:sticky.
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        if (!aboutScaleRef.current) return;
        gsap.fromTo(
          aboutScaleRef.current,
          { scale: 0.62, borderRadius: "14px" },
          {
            scale: 1,
            borderRadius: "0px",
            ease: "none",
            scrollTrigger: {
              trigger: aboutScaleRef.current,
              start: "top bottom",
              end: "top 15%",
              scrub: 0.35,
            },
          },
        );
      },
    );
    return () => mm.revert();
  });

  return (
    <>
      {/* ZONE A: Living Morphing Swiss Quad-Grid (Hero -> Manifesto -> Selected Work) */}
      <HeroShowcaseZone />

      {/* ZONE B (`s5`): White sheet scales up 0.62 -> 1.0 out of Zone A's dark #131313 exit */}
      <div className="relative z-[20] bg-[#131313]">
        <div
          ref={aboutScaleRef}
          className="origin-top overflow-hidden bg-white will-change-transform"
        >
          <About />
        </div>
      </div>

      {/* Siblings with zero transform or z-20 ancestor so Services sticky 3D (<Canvas z-12>) & Journey stay 100% visible */}
      <div className="bg-[#e7e6e1]">
        <div className="[--marquee-speed:18s] sm:[--marquee-speed:25s] lg:[--marquee-speed:30s]">
          <RotatingBadge />
        </div>
        <Services />
        <Journey />
      </div>

      {/* ZONE C: Exact Baseline 620vh Zoom-Out Manifesto -> ASCII Halftone -> Photo -> CTA */}
      <StandoutStage />

      {/* Dark Matte Footer with Curtain Parallax Reveal */}
      <Footer />
    </>
  );
};

export default HomePage;
