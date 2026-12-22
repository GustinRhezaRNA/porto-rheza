import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

// Sticky full-bleed aperture zoom reveal.
// Headline starts hidden while the aperture is small, revealing only once the
// image opens up — and no bottom ticker strip for clean editorial restraint.
const EditorialScrollBand = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          // Ensure text is genuinely hidden (autoAlpha: 0 sets opacity:0 + visibility:hidden)
          // while the aperture is small at the beginning of the scroll.
          gsap.set(textRef.current, { autoAlpha: 0, y: 40 });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: wrapperRef.current,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.65,
            },
          });

          tl.fromTo(
            frameRef.current,
            { clipPath: "inset(16% 22% 16% 22% round 6px)" },
            { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", duration: 0.65 },
            0,
          )
            .fromTo(
              imgRef.current,
              { scale: 1.3 },
              { scale: 1.0, ease: "none", duration: 1 },
              0,
            )
            // Text stays completely hidden until aperture is nearly full-bleed
            .to(
              textRef.current,
              { autoAlpha: 1, y: 0, ease: "power2.out", duration: 0.32 },
              0.52,
            );
        },
      );

      mm.add(
        "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.set(textRef.current, { autoAlpha: 0, y: 28 });
          gsap.fromTo(
            imgRef.current,
            { scale: 1.15 },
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
          gsap.to(textRef.current, {
            autoAlpha: 1,
            y: 0,
            duration: 0.6,
            ease: "power2.out",
            scrollTrigger: {
              trigger: wrapperRef.current,
              start: "top 40%",
              once: true,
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
      className="relative z-[20] h-[110vh] w-full bg-[#e7e6e1] lg:h-[320vh]"
    >
      <section
        aria-label="Engineering Philosophy Transition"
        className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden bg-[#e7e6e1]"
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
            className="absolute inset-0 bg-gradient-to-r from-[#e7e6e1]/90 via-[#e7e6e1]/45 to-transparent"
          />
        </div>

        <div
          ref={textRef}
          className="invisible relative z-10 w-full px-6 py-24 text-ink opacity-0 will-change-transform sm:px-12"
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
      </section>
    </div>
  );
};

export default EditorialScrollBand;
