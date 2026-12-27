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
      className="relative z-[20] overflow-hidden border-t border-[#c49a52]/20 bg-[#12100e] text-[#efece4]"
    >
      <div ref={innerRef} className="px-6 py-14 will-change-transform sm:px-12">
        {/* Top meta row */}
        <div className="flex flex-col items-center gap-3 border-b border-white/15 pb-8 text-xs uppercase tracking-[0.18em] text-[#efece4]/65 sm:flex-row sm:justify-between">
          <span>Portfolio MMXXIV – MMXXVI</span>
          <span className="font-semibold text-[#c49a52]">
            Available for freelance &amp; full-time work
          </span>
          <span className="tabular-nums">Indonesia · {wibTime} WIB</span>
        </div>

        {/* Center CTA */}
        <div className="flex flex-col items-center py-20 text-center sm:py-24">
          <h2 className="display text-4xl text-[#efece4] sm:text-6xl lg:text-7xl">
            Interested In
            <br />
            <em className="serif-classical font-medium italic text-[#c49a52]">
              Working Together?
            </em>
          </h2>

          <div className="mt-10">
            <a
              href="mailto:rezarna4@gmail.com"
              data-cursor="link"
              onMouseEnter={() => playSfx("hover")}
              onClick={() => playSfx("click")}
              className="inline-flex items-center gap-2 rounded-full bg-[#c49a52] px-7 py-3.5 text-sm font-semibold text-[#12100e] transition-colors hover:bg-[#d8b26a]"
            >
              rezarna4@gmail.com
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Directory strip */}
        <div className="grid grid-cols-1 gap-8 border-t border-white/15 py-10 text-xs uppercase tracking-[0.16em] text-white/65 sm:grid-cols-3">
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
            <span suppressHydrationWarning className="text-white/60">
              © {new Date().getFullYear()} Gustin Rheza. All rights reserved.
            </span>
          </div>
        </div>

        {/* Bottom Brand Lockup: Bold original `.display` wordmark left + stacked bar-mark emblem right */}
        <div className="mt-4 grid grid-cols-1 items-end gap-8 border-t border-white/15 pt-10 lg:grid-cols-[1fr_auto]">
          <p
            aria-hidden="true"
            className="display select-none text-[clamp(2.8rem,8.5vw,7.5rem)] leading-[0.9] text-white"
          >
            Gustin Rheza
          </p>

          {/* Right: Signature Stacked Architectural Bar-Mark Emblem */}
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
                <span className="serif-classical text-sm italic tracking-[0.18em] text-[#c49a52]/80">
                  MMXXVI
                </span>
                <span className="block h-3 w-28 bg-[#c49a52]/70 transition-all duration-500 group-hover:w-36 group-hover:bg-[#c49a52] sm:w-36 sm:group-hover:w-44" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
