import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { scrollMotion } from "@/lib/scroll";

const GLYPHS = "@#%*=+-;:~./";

const MANIFESTO_LINES = [
  "Most software today ships fast",
  "and forgets how it feels to use.",
  "",
  "Great engineering disappears",
  "into clarity, speed, and trust.",
  "",
  "From architecture and APIs",
  "to interfaces that hold attention,",
  "every layer belongs to one system.",
  "",
  "A baseline is the line type sits on.",
  "Everything above it must earn its place.",
  "",
  "Let us build the product",
  "your users remember effortlessly.",
];

// Full-viewport pre-footer editorial stage inspired by baseline.agency's
// interactive ASCII / glyph-scramble manifesto canvas.
// Text near the pointer (or gentle traveling focal wave) resolves into
// crisp legible ink while outer characters scramble into muted monospace glyphs.
const ManifestoCanvas = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, inside: false });
  const sweepRef = useRef(0);

  // Native CSS sticky scroll sweep (no GSAP DOM-reparenting `pin: true`)
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.to(sweepRef, {
            current: 1,
            ease: "none",
            scrollTrigger: {
              trigger: wrapperRef.current,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.45,
            },
          });
        },
      );
      return () => mm.revert();
    },
    { scope: wrapperRef },
  );

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = section.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(section);

    // Deterministic glyph hash so letters flicker organically instead of randomly jumping
    const pickGlyph = (seed: number, step: number) => {
      const idx = Math.abs(Math.floor(Math.sin(seed * 12.9898 + step * 78.233) * 43758.5453)) % GLYPHS.length;
      return GLYPHS[idx];
    };

    const drawFrame = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height);

      const isMobile = width < 768;
      const fontSize = isMobile ? 12 : 14;
      const lineHeight = fontSize * 2.15;
      const charStep = fontSize * 0.66;
      const step = Math.floor(timeMs / 95);

      ctx.font = `500 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
      ctx.textBaseline = "middle";

      const p = pointerRef.current;
      const t = timeMs * 0.00055;
      const sweep = sweepRef.current;
      const focusX = p.inside
        ? p.x * width
        : width * (0.14 + sweep * 0.72 + Math.sin(t) * 0.08);
      const focusY = p.inside
        ? p.y * height
        : height * (0.5 + Math.cos(t * 0.85) * 0.14);
      const clearRadius =
        (isMobile ? 150 : Math.min(300, width * 0.24)) * (0.85 + sweep * 1.15);
      const outerRadius = clearRadius * 2.2;

      // Subtle architectural crosshair lines intersecting focal point
      ctx.strokeStyle = "rgba(22, 23, 15, 0.05)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(focusX, 0);
      ctx.lineTo(focusX, height);
      ctx.moveTo(0, focusY);
      ctx.lineTo(width, focusY);
      ctx.stroke();

      // Draw two symmetrical editorial columns on desktop, single centered block on mobile
      const columns = isMobile ? [0.08] : [0.07, 0.64];
      const totalH = MANIFESTO_LINES.length * lineHeight;
      const startY = Math.max(110, (height - totalH) * 0.52);

      // Subtle scroll offset depth
      const scrollShift = (scrollMotion.progress - 0.8) * 32;

      columns.forEach((colFrac, colIdx) => {
        const startX = width * colFrac;
        MANIFESTO_LINES.forEach((line, rowIdx) => {
          if (!line) return;
          const y = startY + rowIdx * lineHeight + (colIdx === 1 ? scrollShift : -scrollShift * 0.6);

          for (let c = 0; c < line.length; c++) {
            const ch = line[c];
            if (ch === " ") continue;
            const x = startX + c * charStep;
            const dist = Math.hypot(x - focusX, y - focusY);

            let glyph: string;
            let alpha: number;
            let color = "22, 23, 15";

            if (reduceMq.matches || dist < clearRadius) {
              glyph = ch;
              alpha = reduceMq.matches ? 0.22 : 0.72 * (1 - (dist / clearRadius) * 0.35);
              if (!reduceMq.matches && dist < clearRadius * 0.42 && (rowIdx + c) % 19 === 0) {
                color = "36, 81, 230"; // subtle surgical cobalt spark near cursor
                alpha = 0.82;
              }
            } else if (dist < outerRadius) {
              const norm = (dist - clearRadius) / (outerRadius - clearRadius);
              const scrambleChance = norm * 0.88;
              const hash = Math.abs(Math.sin(rowIdx * 31.7 + c * 17.3 + colIdx * 91.1));
              glyph = hash < scrambleChance ? pickGlyph(rowIdx * 100 + c + colIdx * 33, step) : ch;
              alpha = 0.42 * (1 - norm * 0.72);
            } else {
              glyph = pickGlyph(rowIdx * 100 + c + colIdx * 71, step);
              alpha = 0.09;
            }

            ctx.fillStyle = `rgba(${color}, ${alpha.toFixed(3)})`;
            ctx.fillText(glyph, x, y);
          }
        });
      });
    };

    if (reduceMq.matches) {
      drawFrame(0);
      return () => ro.disconnect();
    }

    let rafId = 0;
    let visible = false;

    const loop = (time: number) => {
      if (visible) {
        drawFrame(time);
      }
      rafId = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
      },
      { rootMargin: "120px" },
    );
    io.observe(section);

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = (e.clientX - rect.left) / Math.max(1, rect.width);
    pointerRef.current.y = (e.clientY - rect.top) / Math.max(1, rect.height);
    pointerRef.current.inside = true;
  };

  const handleLeave = () => {
    pointerRef.current.inside = false;
  };

  return (
    <div ref={wrapperRef} className="relative z-[20] bg-[#f7f6f2] lg:h-[185vh]">
      <section
        ref={sectionRef}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        aria-label="Engineering Manifesto"
        className="sticky top-0 flex h-[88vh] w-full items-center justify-center overflow-hidden border-t border-line bg-[#f7f6f2] px-6 py-24 text-ink sm:px-12 lg:h-screen"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Centered high-impact statement floating over the interactive canvas */}
        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <p className="eyebrow text-muted">Interactive Manifesto · Scroll &amp; Move Cursor</p>
          <h2 className="display mt-6 text-[clamp(2.6rem,7.2vw,6.25rem)] leading-[0.95]">
            <span className="text-[#2451e6]">So let&apos;s</span> build something
            <br />
            that lasts.
          </h2>
          <p className="mx-auto mt-8 max-w-md text-sm leading-relaxed text-ink/60 sm:text-base">
            Scroll or move your cursor to bring the noise into focus — the same
            way good architecture turns complexity into clarity.
          </p>
        </div>
      </section>
    </div>
  );
};

export default ManifestoCanvas;
