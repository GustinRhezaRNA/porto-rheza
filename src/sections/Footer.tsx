import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/scroll";
import { playSfx } from "@/lib/sfx";

const socials = [
  { label: "GitHub", href: "https://github.com/GustinRhezaRNA" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/gustin-rheza" },
  { label: "Instagram", href: "https://www.instagram.com/rhezaazdy" },
  { label: "Email", href: "mailto:rezarna4@gmail.com" },
];

const Footer = () => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [wibTime, setWibTime] = useState<string>("--:--:--");

  // Client-only live clock for Jakarta (WIB / UTC+7) — prevents SSR hydration mismatch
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

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      let cancelled = false;
      let split: SplitText | undefined;
      let tween: gsap.core.Tween | undefined;

      document.fonts.ready.then(() => {
        if (cancelled || !headingRef.current) return;

        split = SplitText.create(headingRef.current, {
          type: "lines",
          mask: "lines",
        });

        tween = gsap.from(split.lines, {
          yPercent: 110,
          stagger: 0.12,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: headingRef.current,
            start: "top 85%",
            once: true,
          },
        });
      });

      return () => {
        cancelled = true;
        tween?.kill();
        split?.revert();
      };
    });

    return () => mm.revert();
  });

  return (
    <footer
      id="contact"
      className="relative z-[20] border-t border-white/10 bg-[#141411] px-6 py-12 text-[#e7e6e1] sm:px-12"
    >
      {/* Top meta row */}
      <div className="flex flex-col items-center gap-3 border-b border-white/15 pb-8 text-[0.68rem] uppercase tracking-[0.22em] text-[#e7e6e1]/55 sm:flex-row sm:justify-between">
        <span>Portfolio 2024–2026</span>
        <span className="inline-flex items-center gap-2 font-semibold text-[#e7e6e1]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2451e6]" />
          Available · Freelance & Full-Time
        </span>
        <span className="tabular-nums">Jakarta, ID · {wibTime} WIB</span>
      </div>

      {/* Main Dark Contrast CTA */}
      <div className="flex flex-col items-center py-20 text-center sm:py-28">
        <p className="eyebrow text-[#e7e6e1]/50">Start a conversation</p>
        <h2
          ref={headingRef}
          className="display mt-6 text-4xl text-[#e7e6e1] sm:text-6xl lg:text-7xl"
        >
          Interested In
          <br />
          Working Together?
        </h2>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <a
            href="mailto:rezarna4@gmail.com"
            data-cursor="link"
            onMouseEnter={() => playSfx("hover")}
            onClick={() => playSfx("click")}
            className="inline-flex items-center gap-2 rounded-full bg-[#e7e6e1] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#141411] transition-colors hover:bg-white sm:text-sm"
          >
            rezarna4@gmail.com
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>

      {/* Directory strip */}
      <div className="grid grid-cols-1 gap-8 border-t border-white/15 py-10 text-[0.72rem] uppercase tracking-[0.18em] text-[#e7e6e1]/55 sm:grid-cols-3">
        <div>
          <p className="text-[#e7e6e1]/35">Philosophy</p>
          <p className="mt-3 max-w-xs normal-case tracking-normal text-sm leading-relaxed text-[#e7e6e1]/75">
            Engineering with clarity, restraint, and durable architecture —
            every interaction earns its frame.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:items-center">
          <p className="text-[#e7e6e1]/35">Connect</p>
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
                className="rounded-full border border-white/20 px-4 py-2 text-[#e7e6e1]/75 transition-colors hover:bg-[#e7e6e1] hover:text-[#141411]"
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
            className="text-left text-[#e7e6e1]/80 transition-colors hover:text-white sm:text-right"
          >
            Back to top ↑
          </button>
          <span className="text-[#e7e6e1]/45">
            © {new Date().getFullYear()} Gustin Rheza — All rights reserved
          </span>
        </div>
      </div>

      {/* Oversized architectural brand sign-off */}
      <div className="overflow-hidden border-t border-white/10 pt-8">
        <p
          aria-hidden="true"
          className="display select-none whitespace-nowrap text-[clamp(2.8rem,11.5vw,10.5rem)] leading-[0.88] text-[#e7e6e1]/95"
        >
          Gustin Rheza<span className="text-[#2451e6]">.</span>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
