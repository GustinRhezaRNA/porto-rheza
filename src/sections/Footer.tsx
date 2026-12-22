import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/scroll";
import { playSfx } from "@/lib/sfx";

const socials = [
  { label: "GitHub", href: "https://github.com/GustinRhezaRNA" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/gustin-rheza" },
  { label: "Instagram", href: "https://www.instagram.com/rhezaazdy" },
  { label: "Email", href: "mailto:rezarna4@gmail.com" },
];

// Dark matte footer (#101010) with Baseline-inspired curtain clip-path + parallax
// unmask and a crafted Swiss architectural signature brand lockup at the base.
const Footer = () => {
  const footerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [wibTime, setWibTime] = useState<string>("--:--:--");

  useEffect(() => {
    const format = () => {
      try {
        return new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Jakarta",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date());
      } catch {
        return new Date().toTimeString().slice(0, 8);
      }
    };
    const bootId = window.setTimeout(() => setWibTime(format()), 0);
    const id = window.setInterval(() => setWibTime(format()), 1000);
    return () => {
      window.clearTimeout(bootId);
      window.clearInterval(id);
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          if (!innerRef.current) return;
          gsap.fromTo(
            innerRef.current,
            { y: -120, clipPath: "inset(120px 0px 0px 0px)" },
            {
              y: 0,
              clipPath: "inset(0px 0px 0px 0px)",
              ease: "none",
              scrollTrigger: {
                trigger: footerRef.current,
                start: "top bottom",
                end: "top 15%",
                scrub: 0.4,
              },
            },
          );
        },
      );
      return () => mm.revert();
    },
    { scope: footerRef },
  );

  return (
    <footer
      ref={footerRef}
      id="contact"
      data-dark-surface="true"
      className="relative z-[20] overflow-hidden border-t border-white/10 bg-[#101010] text-[#e7e6e1]"
    >
      <div ref={innerRef} className="px-6 py-14 will-change-transform sm:px-12">
        {/* Top meta row */}
        <div className="flex flex-col items-center gap-3 border-b border-white/12 pb-8 text-xs uppercase tracking-[0.18em] text-white/55 sm:flex-row sm:justify-between">
          <span>Portfolio 2024 - 2026</span>
          <span className="font-semibold text-white">
            Available for freelance &amp; full-time work
          </span>
          <span className="tabular-nums">Jakarta, Indonesia · {wibTime} WIB</span>
        </div>

        {/* Center CTA */}
        <div className="flex flex-col items-center py-20 text-center sm:py-24">
          <h2 className="display text-4xl text-white sm:text-6xl lg:text-7xl">
            Interested In
            <br />
            Working Together?
          </h2>

          <div className="mt-10">
            <a
              href="mailto:rezarna4@gmail.com"
              data-cursor="link"
              onMouseEnter={() => playSfx("hover")}
              onClick={() => playSfx("click")}
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-[#101010] transition-colors hover:bg-[#e7e6e1]"
            >
              rezarna4@gmail.com
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Directory strip */}
        <div className="grid grid-cols-1 gap-8 border-t border-white/12 py-10 text-xs uppercase tracking-[0.16em] text-white/55 sm:grid-cols-3">
          <div>
            <p className="text-white/40">Philosophy</p>
            <p className="mt-3 max-w-xs normal-case tracking-normal text-sm leading-relaxed text-white/75">
              Engineering with clarity, restraint, and durable architecture.
              Every interaction earns its frame.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:items-center">
            <p className="text-white/40">Connect</p>
            <div className="mt-2 flex flex-wrap gap-2.5 sm:justify-center">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  target={social.href.startsWith("http") ? "_blank" : undefined}
                  rel={social.href.startsWith("http") ? "noreferrer" : undefined}
                  data-cursor="link"
                  onMouseEnter={() => playSfx("hover")}
                  onClick={() => playSfx("click")}
                  className="rounded-full border border-white/20 px-4 py-2 text-white/80 transition-colors hover:bg-white hover:text-[#101010]"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 sm:items-end">
            <button
              type="button"
              data-cursor="link"
              onMouseEnter={() => playSfx("hover")}
              onClick={() => {
                playSfx("whoosh");
                scrollToTarget(0);
              }}
              className="text-left text-white/85 transition-colors hover:text-white sm:text-right"
            >
              Back to top ↑
            </button>
            <span className="text-white/45">
              © {new Date().getFullYear()} Gustin Rheza. All rights reserved.
            </span>
          </div>
        </div>

        {/* Crafted Swiss Architectural Brand Signature Lockup */}
        <div className="mt-4 grid grid-cols-1 items-end gap-10 border-t border-white/12 pt-10 lg:grid-cols-[1fr_auto]">
          {/* Left: Architectural dual-weight wordmark + editorial coordinates + handwritten SVG signature */}
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-4 text-xs uppercase tracking-[0.2em] text-white/45">
              <span>Index 00 · Personal Monogram</span>
              <span className="hidden h-px w-10 bg-white/20 sm:inline-block" />
              <span className="tabular-nums">-6.2088° S · 106.8456° E</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
              <span
                aria-hidden="true"
                className="select-none text-[clamp(2.4rem,6vw,5.4rem)] font-light uppercase leading-[0.9] tracking-[0.14em] text-white/40"
              >
                Gustin
              </span>
              <span
                aria-hidden="true"
                className="display select-none text-[clamp(2.8rem,7vw,6.2rem)] uppercase leading-[0.88] tracking-[-0.04em] text-white"
              >
                Rheza
              </span>
            </div>

            {/* Minimal calligraphic SVG signature stroke */}
            <div className="flex items-center gap-5 pt-1">
              <svg
                aria-hidden="true"
                viewBox="0 0 210 42"
                className="h-9 w-auto text-white/75"
                fill="none"
              >
                <path
                  d="M8 29C14 14 27 7 34 11C39 14 23 30 16 32C11 33 25 25 41 21C49 19 46 31 53 30C61 29 66 15 73 16C78 17 72 29 79 29C87 29 94 18 102 18C108 18 104 29 113 28C123 27 132 10 138 11C143 12 132 30 143 29C154 28 164 21 178 21C188 21 196 22 203 20"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M22 36C66 33 126 31 196 34"
                  stroke="currentColor"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                  strokeLinecap="round"
                />
              </svg>
              <span className="text-xs uppercase tracking-[0.18em] text-white/45">
                Software Engineer
              </span>
            </div>
          </div>

          {/* Right: Signature Stacked Architectural Bar-Mark Emblem (echoes TopBar & Baseline craft) */}
          <div
            data-cursor="hover"
            className="group flex flex-col items-start gap-3 self-end lg:items-end"
          >
            <div
              aria-hidden="true"
              className="flex flex-col items-end gap-2.5"
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-white/70">
                  GR
                </span>
                <span className="block h-3 w-36 bg-white transition-all duration-500 group-hover:w-44 sm:w-48 sm:group-hover:w-56" />
              </div>
              <div className="flex items-center gap-3">
                <span className="block h-3 w-52 bg-white/85 transition-all duration-500 group-hover:bg-white sm:w-64" />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs uppercase tracking-[0.22em] text-white/45">
                  ED.26
                </span>
                <span className="block h-3 w-28 bg-white/45 transition-all duration-500 group-hover:w-36 group-hover:bg-[#2451e6] sm:w-36 sm:group-hover:w-44" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
