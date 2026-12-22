import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { scrollMotion } from "@/lib/scroll";

const items = [
  "NEXTJS",
  "REACT",
  "TYPESCRIPT",
  "TAILWIND",
  "NESTJS",
  "FASTAPI",
  "GRAPHQL",
  "POSTGRESQL",
  "PRISMA",
  "DOCKER",
  "AWS",
];

const RotatingBadge = () => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const content = items.join("     /     ");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = trackRef.current;
        if (!el) return;

        // Modulate skew subtly from scroll velocity while keeping marquee smooth
        let currentSkew = 0;
        const onTick = () => {
          const targetSkew = Math.max(-6, Math.min(6, scrollMotion.velocity * 0.25));
          currentSkew += (targetSkew - currentSkew) * 0.1;
          gsap.set(el, { skewX: currentSkew });
        };
        gsap.ticker.add(onTick);
        return () => gsap.ticker.remove(onTick);
      });
      return () => mm.revert();
    },
    { scope: wrapRef },
  );

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="relative z-[20] overflow-hidden border-y border-line bg-card py-5 sm:py-6"
    >
      <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-20 bg-gradient-to-r from-card to-transparent" />
      <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-20 bg-gradient-to-l from-card to-transparent" />

      <div ref={trackRef} className="will-change-transform">
        <div className="flex w-max animate-marquee will-change-transform">
          <span className="whitespace-nowrap px-8 text-sm tracking-[0.35em] text-ink/70 sm:text-base">
            {content}
          </span>
          <span className="whitespace-nowrap px-8 text-sm tracking-[0.35em] text-ink/70 sm:text-base">
            {content}
          </span>
        </div>
      </div>
    </div>
  );
};

export default RotatingBadge;
