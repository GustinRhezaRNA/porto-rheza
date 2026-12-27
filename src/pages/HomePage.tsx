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
  { property: "og:image", content: "https://gustinrheza.com/olympus-fresco.webp" },
  { property: "og:image:alt", content: "Gustin Rheza — Classical Editorial Software Engineering Portfolio" },
  { name: "twitter:card", content: "summary_large_image" },
  { name: "twitter:title", content: "Gustin Rheza | Software Engineer" },
  {
    name: "twitter:description",
    content:
      "Software Engineer building and shipping digital products end-to-end with modern web technologies.",
  },
  { name: "twitter:image", content: "https://gustinrheza.com/olympus-fresco.webp" },
  { tagName: "link", rel: "canonical", href: "https://gustinrheza.com/" },
];

const HomePage = () => {
  const aboutScaleRef = useRef<HTMLDivElement>(null);

  // Seamless Baseline-style `s5` Dark -> White scale-up overlap:
  // `lg:-mt-[100vh]` pulls the white About sheet directly over the tail of Zone A's
  // pinned `#131313` stage — eliminating the dead black gap between CineBox and About!
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        if (!aboutScaleRef.current) return;
        gsap.fromTo(
          aboutScaleRef.current,
          { scale: 0.68, borderRadius: "16px" },
          {
            scale: 1,
            borderRadius: "0px",
            ease: "none",
            scrollTrigger: {
              trigger: aboutScaleRef.current,
              start: "top bottom",
              end: "top 10%",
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
      <main id="main-content">
        {/* ZONE A: Living Morphing Swiss Quad-Grid (Hero -> Manifesto -> Selected Work) */}
        <HeroShowcaseZone />

        {/* ZONE B (`s5`): Overlaps Zone A's tail (`lg:-mt-[100vh]`) so white About sheet rises directly over dark backdrop */}
        <div className="relative z-[25] lg:-mt-[100vh]">
          <div
            ref={aboutScaleRef}
            className="origin-top overflow-hidden bg-[#f7f4ec] shadow-[0_-24px_80px_rgba(18,16,14,0.48)] will-change-transform"
          >
            <About />
          </div>
        </div>

        {/* Siblings with zero transform or z-20 ancestor so Services sticky 3D (<Canvas z-12>) & Journey stay 100% visible */}
        <div className="bg-[#efece4]">
          <div className="[--marquee-speed:18s] sm:[--marquee-speed:25s] lg:[--marquee-speed:30s]">
            <RotatingBadge />
          </div>
          <Services />
          <Journey />
        </div>

        {/* ZONE C: Exact Baseline 620vh Zoom-Out Manifesto -> ASCII Halftone -> Photo -> CTA */}
        <StandoutStage />
      </main>

      {/* Dark Matte Footer with Curtain Parallax Reveal */}
      <Footer />
    </>
  );
};

export default HomePage;
