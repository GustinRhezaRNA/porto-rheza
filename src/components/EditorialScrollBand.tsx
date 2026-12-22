import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

// Sticky full-bleed aperture zoom reveal (zero GSAP DOM-reparenting `pin: true`)
// inspired by baseline.agency's "We rebuild the baseline" studio transition band.
const EditorialScrollBand = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const tickerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: wrapperRef.current,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.5,
            },
          });

          tl.fromTo(
            frameRef.current,
            { clipPath: "inset(14% 18% 14% 18% round 6px)" },
            { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none" },
            0,
          )
            .fromTo(
              imgRef.current,
              { scale: 1.32 },
              { scale: 1.0, ease: "none" },
              0,
            )
            .fromTo(
              textRef.current,
              { y: 64, opacity: 0.18 },
              { y: 0, opacity: 1, ease: "power2.out" },
              0.1,
            )
            .fromTo(
              tickerRef.current,
              { xPercent: 8 },
              { xPercent: -26, ease: "none" },
              0,
            );
        },
      );

      mm.add(
        "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.fromTo(
            imgRef.current,
            { scale: 1.18 },
            {
              scale: 1.0,
              ease: "none",
              scrollTrigger: {
                trigger: wrapperRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.5,
              },
            },
          );
        },
      );

      return () => mm.revert();
    },
    { scope: wrapperRef },
  );

  return (
    <div
      ref={wrapperRef}
      className="relative z-[20] h-[110vh] w-full bg-[#dcdbd5] lg:h-[210vh]"
    >
      <section
        aria-label="Engineering Philosophy Transition"
        className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden bg-[#dcdbd5]"
      >
        <div
          ref={frameRef}
          className="absolute inset-0 h-full w-full overflow-hidden will-change-transform"
        >
          <img
            ref={imgRef}
            src="/editorial-system.jpg"
            alt="Minimalist stacked architectural blocks representing modular product engineering"
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover object-center will-change-transform"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#e7e6e1]/88 via-[#e7e6e1]/40 to-transparent"
          />
        </div>

        <div
          ref={textRef}
          className="relative z-10 w-full px-6 py-24 text-ink will-change-transform sm:px-12"
        >
          <p className="eyebrow flex items-center gap-2 text-ink/60">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2451e6]" />
            The Architecture Shift
          </p>
          <h2 className="display mt-6 max-w-[14ch] text-[clamp(2.4rem,6.4vw,5.6rem)] leading-[0.94]">
            <span className="text-ink/50">Software built in fragments.</span>
            <br />
            <span className="text-ink">I build it as one system.</span>
          </h2>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-ink/75 sm:text-base">
            Frontend polish, backend invariants, database schemas, and
            production infrastructure — engineered as a single cohesive stack.
          </p>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-8 z-10 overflow-hidden border-y border-ink/15 bg-[#e7e6e1]/70 py-3 backdrop-blur-sm"
        >
          <div
            ref={tickerRef}
            className="flex w-max gap-12 whitespace-nowrap text-[0.72rem] font-semibold uppercase tracking-[0.28em] text-ink/80 will-change-transform"
          >
            <span>01 · Idea</span>
            <span>—</span>
            <span>02 · Architecture</span>
            <span>—</span>
            <span>03 · Data &amp; APIs</span>
            <span>—</span>
            <span>04 · Interface</span>
            <span>—</span>
            <span>05 · Production</span>
            <span>—</span>
            <span>01 · Idea</span>
            <span>—</span>
            <span>02 · Architecture</span>
            <span>—</span>
            <span>03 · Data &amp; APIs</span>
            <span>—</span>
            <span>04 · Interface</span>
            <span>—</span>
            <span>05 · Production</span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default EditorialScrollBand;
