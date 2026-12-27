import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/scroll";
import { playSfx } from "@/lib/sfx";

const HERO_SENTENCE = "So let's build something that lasts.";

// Classical Greek inscriptions on craft (τέχνη), architecture (ἀρχιτεκτονική),
// harmony (ἁρμονία), and endurance through time (χρόνος) surrounding the focal line.
const PARAGRAPHS = [
  "Πᾶσα κρίσις ἄρχεται πρὶν ἀναγνωσθῇ μία γραμμὴ λόγου. Ἡ τάξις, ὁ ῥυθμός, ἡ συμμετρία τῶν μερῶν δεικνύουσι τὴν ἀληθῆ τέχνην καὶ τὴν ἐπιμέλειαν τοῦ δημιουργοῦ.",
  "Πολλὰ ἔργα σήμερον ὁμοιάζουσιν ἀλλήλοις ἄνευ ψυχῆς καὶ μέτρου. Τὸ εὔκολον παρέρχεται ταχέως, ἡ δὲ ἀκριβὴς ἀρχιτεκτονικὴ μένει ἀκλόνητος ἐν τῷ χρόνῳ.",
  "Μέτρον ἄριστον καὶ ἁρμονία ἐστὶν ἡ βάσις παντὸς μεγάλου συστήματος. Ὅταν ἡ θεμελίωσις ᾖ στερεά, πᾶν τὸ ἐποικοδομούμενον ἀντέχει καὶ φωτίζει.",
  HERO_SENTENCE,
  "Οὐκ ἐν τῷ πολλῷ τὸ εὖ, ἀλλὰ ἐν τῷ εὖ τὸ πολύ. Ἕν σύστημα, μία ἀρχή, ἀπὸ τῆς πρώτης δομῆς μέχρι τῆς τελευταίας λεπτομερείας ἐπὶ τῆς ἐπιφανείας.",
  "Τέχνη μακρά, ὁ δὲ χρόνος δοκιμάζει πάντα. Ὅ τι μετὰ λόγου, ἐπιστήμης καὶ ὑπομονῆς κατεσκευάσθη, διαμένει ὡς μνημεῖον καθαρᾶς μορφῆς.",
  "Γνῶθι τὴν δομὴν ὑπὸ τὴν ἐπιφάνειαν. Τὸ ἀληθινὸν κάλλος γεννᾶται ἐκ τῆς σαφηνείας, τῆς ἀναλογίας καὶ τῆς ἀδιασπάστου ἑνότητος τοῦ ἔργου.",
];

// Classical Greek glyph ramps for dissolution & engraving halftone reveal
const ASCII_RAMP = "ΩΦΨΘΔΣΛΞΠΓαβγδεζηθλμπσφψω·. ";
const CORRUPT_CHARS = "ΩΦΨΘΔΣΛΞΠΓαβγδεζηθλμπσφψω";

type SampledPhoto = {
  cols: number;
  rows: number;
  lum: Uint8Array;
  r: Uint8Array;
  g: Uint8Array;
  b: Uint8Array;
  img: HTMLImageElement;
};

// Exact frame-by-frame recreation of baseline.agency's 620vh `.LW-vgW_stage`:
//  0%–12%:  Zoomed in tightly on centered blue/ink "So let's build something that lasts." on #fff
// 12%–46%:  Camera continuously zooms OUT revealing 7 Swiss columns of manifesto prose;
//           outer columns unevenly fade in grayscale & corrupt into ASCII symbols while
//           the center cobalt sentence anchors the frame
// 46%–72%:  All prose dissolves into a monochrome ASCII field that reorganizes into a
//           live ASCII luminance halftone of `/editorial-system.jpg`
// 72%–86%:  Color-tinted pixel/ASCII clusters expand radially from center into the crisp photo
// 86%–100%: Full photo settles -> bg-black/75 + SVG architectural grid + rising white DOM CTA
const StandoutStage = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0);
  const [ctaShown, setCtaShown] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.to(progressRef, {
            current: 1,
            ease: "none",
            scrollTrigger: {
              trigger: wrapperRef.current,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.35,
              onUpdate: (self) => {
                progressRef.current = self.progress;
                setCtaShown(self.progress >= 0.85);
              },
            },
          });
        },
      );

      mm.add(
        "(max-width: 1023px), (prefers-reduced-motion: reduce)",
        () => {
          progressRef.current = 1;
          setCtaShown(true);
        },
      );

      return () => {
        progressRef.current = 0;
        mm.revert();
      };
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

    // Lazy-sample `/olympus-fresco.webp` into a luminance + RGB grid only when
    // the visitor approaches StandoutStage (saves initial network payload & CPU).
    let sampled: SampledPhoto | null = null;
    let photoStarted = false;
    const photo = new Image();
    photo.decoding = "async";
    photo.onload = () => {
      const cols = 132;
      const rows = 58;
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const octx = off.getContext("2d");
      if (!octx) return;
      octx.drawImage(photo, 0, 0, cols, rows);
      const data = octx.getImageData(0, 0, cols, rows).data;
      const total = cols * rows;
      const lum = new Uint8Array(total);
      const r = new Uint8Array(total);
      const g = new Uint8Array(total);
      const b = new Uint8Array(total);
      for (let i = 0; i < total; i++) {
        const idx = i * 4;
        r[i] = data[idx];
        g[i] = data[idx + 1];
        b[i] = data[idx + 2];
        lum[i] = Math.round(
          0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2],
        );
      }
      sampled = { cols, rows, lum, r, g, b, img: photo };
      if (reduceMq.matches) drawFrame(0);
    };

    const ensurePhotoLoaded = () => {
      if (photoStarted) return;
      photoStarted = true;
      photo.src = "/olympus-fresco.webp";
    };

    // Word-wrap helper for building crisp 7-column newspaper text lines
    const wrapParagraph = (text: string, maxChars: number): string[] => {
      const words = text.split(" ");
      const out: string[] = [];
      let line = "";
      for (const w of words) {
        if ((line + " " + w).trim().length <= maxChars) {
          line = (line + " " + w).trim();
        } else {
          if (line) out.push(line);
          line = w;
        }
      }
      if (line) out.push(line);
      return out;
    };

    type ColLine = { text: string; isHero: boolean };

    const buildColumnLines = (colOffset: number): ColLine[] => {
      const lines: ColLine[] = [];
      const order = PARAGRAPHS.map(
        (_, i) => PARAGRAPHS[(i + colOffset) % PARAGRAPHS.length],
      );
      // Repeat slightly so tall columns stay filled cleanly
      const doubled = [...order, ...order.slice(0, 3)];
      for (const para of doubled) {
        if (para === HERO_SENTENCE) {
          lines.push({ text: HERO_SENTENCE, isHero: true });
          lines.push({ text: "", isHero: false });
        } else {
          const wrapped = wrapParagraph(para, 34);
          wrapped.forEach((l) => lines.push({ text: l, isHero: false }));
          lines.push({ text: "", isHero: false });
        }
      }
      return lines;
    };

    // 5 generous readable columns (16-18px at 1.0x zoom!) where column 2 (middle) anchors HERO_SENTENCE
    const columnOffsets = [2, 5, 0, 4, 1];
    const columnsData = columnOffsets.map((off) => buildColumnLines(off));
    const centerCol = 2;
    const heroLineIdx = columnsData[centerCol].findIndex((l) => l.isHero);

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

    const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
    const smoothstep = (a: number, b: number, x: number) => {
      const t = clamp01((x - a) / (b - a));
      return t * t * (3 - 2 * t);
    };
    const hash2 = (x: number, y: number, s: number) => {
      const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
      return n - Math.floor(n);
    };

    const drawCoverImage = (img: HTMLImageElement, alpha: number) => {
      const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      const viewAspect = width / Math.max(1, height);
      let dw = width;
      let dh = height;
      let dx = 0;
      let dy = 0;
      if (viewAspect > imgAspect) {
        dh = width / imgAspect;
        dy = (height - dh) * 0.5;
      } else {
        dw = height * imgAspect;
        dx = (width - dw) * 0.5;
      }
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    };

    const drawFrame = (timeMs: number) => {
      const isMobile = width < 1024;
      const p = isMobile || reduceMq.matches ? 1 : progressRef.current;

      // Warm Pentelic parchment background for classical editorial manifesto
      ctx.fillStyle = "#f7f4ec";
      ctx.fillRect(0, 0, width, height);

      // Phase weights matching baseline.agency exact timeline
      const zoomOut = smoothstep(0.03, 0.46, p);
      const corruptAmt = smoothstep(0.16, 0.56, p);
      const proseFadeOut = 1 - smoothstep(0.5, 0.66, p);
      const halftoneIn = smoothstep(0.52, 0.72, p);
      const ditherReveal = smoothstep(0.72, 0.87, p);
      const fullPhotoAlpha = smoothstep(0.82, 0.9, p);

      const step = Math.floor(timeMs / 110);

      // --- LAYER 1: 5-COLUMN READABLE CAMERA ZOOM-OUT MANIFESTO (0% -> 64%) ---
      if (proseFadeOut > 0.01) {
        // Camera starts zoomed 2.75x onto HERO_SENTENCE, zooming smoothly out to crisp 1.0x (16-18px!)
        const camScale = 2.75 - zoomOut * 1.75;
        const baseFont = Math.max(15, Math.min(18, width / 84));
        const colW = width / 4.45;
        const lineH = baseFont * 1.5;

        ctx.save();
        ctx.translate(width * 0.5, height * 0.5);
        ctx.scale(camScale, camScale);

        ctx.font = `400 ${baseFont}px Georgia, 'Inter Variable', serif`;
        ctx.textBaseline = "middle";

        // Measure hero line with its classical italic font so its center anchors at (0, 0)
        ctx.font = `italic 600 ${baseFont * 1.15}px 'Cormorant Garamond Variable', Georgia, serif`;
        const heroWidth = ctx.measureText(HERO_SENTENCE).width;
        const centerColX = -heroWidth * 0.5;
        const heroY = heroLineIdx * lineH;
        ctx.font = `400 ${baseFont}px Georgia, 'Inter Variable', serif`;

        columnsData.forEach((lines, colIdx) => {
          // Surrounding columns fade in progressively as camera pulls back (empty white at start!)
          const distFromCenterCol = Math.abs(colIdx - centerCol);
          const colAppear =
            colIdx === centerCol
              ? 1
              : smoothstep(
                  0.13 + (distFromCenterCol - 1) * 0.06,
                  0.3 + (distFromCenterCol - 1) * 0.07,
                  p,
                );
          if (colAppear <= 0.01) return;

          // Center column paragraphs above & below HERO_SENTENCE ALSO start completely invisible (0% -> 11% = pure empty white around the sentence!)
          const centerNeighborsAppear = smoothstep(0.11, 0.25, p);

          const colX = centerColX + (colIdx - centerCol) * colW;
          const visibleHalfW = (width * 0.56) / camScale;
          if (colX + colW < -visibleHalfW || colX > visibleHalfW) return;

          const visibleHalfH = (height * 0.58) / camScale;

          lines.forEach((entry, rowIdx) => {
            if (!entry.text) return;
            const y = rowIdx * lineH - heroY;
            if (y < -visibleHalfH || y > visibleHalfH) return;

            // Hero line itself stays razor-sharp antique bronze during zoom-out, then corrupts late
            if (entry.isHero && colIdx === centerCol) {
              const heroCorrupt = smoothstep(0.46, 0.62, p);
              const goldAmt = smoothstep(0.06, 0.16, p);
              ctx.font = `italic 600 ${baseFont * 1.15}px 'Cormorant Garamond Variable', Georgia, serif`;

              if (heroCorrupt < 0.05) {
                if (goldAmt < 0.99) {
                  const prefix = "So let's ";
                  const rest = HERO_SENTENCE.slice(prefix.length);
                  const pw = ctx.measureText(prefix).width;
                  ctx.fillStyle = `rgba(140, 102, 38, ${proseFadeOut.toFixed(3)})`;
                  ctx.fillText(prefix, colX, y);
                  const r = Math.round(23 + (140 - 23) * goldAmt);
                  const g = Math.round(20 + (102 - 20) * goldAmt);
                  const b = Math.round(17 + (38 - 17) * goldAmt);
                  ctx.fillStyle = `rgba(${r},${g},${b},${proseFadeOut.toFixed(3)})`;
                  ctx.fillText(rest, colX + pw, y);
                } else {
                  ctx.fillStyle = `rgba(140, 102, 38, ${proseFadeOut.toFixed(3)})`;
                  ctx.fillText(HERO_SENTENCE, colX, y);
                }
              } else {
                let cx = colX;
                for (let c = 0; c < entry.text.length; c++) {
                  const ch = entry.text[c];
                  const h = hash2(c, rowIdx, step);
                  const glyph =
                    ch !== " " && h < heroCorrupt
                      ? CORRUPT_CHARS[Math.floor(h * 99) % CORRUPT_CHARS.length]
                      : ch;
                  ctx.fillStyle = `rgba(140, 102, 38, ${(proseFadeOut * (1 - heroCorrupt * 0.45)).toFixed(3)})`;
                  ctx.fillText(glyph, cx, y);
                  cx += ctx.measureText(ch).width;
                }
              }
              ctx.font = `400 ${baseFont}px Georgia, 'Inter Variable', serif`;
              return;
            }

            const lineAppear =
              colIdx === centerCol ? centerNeighborsAppear : colAppear;
            if (lineAppear <= 0.01) return;

            // Surrounding prose lines: organic grayscale fade & per-character ASCII corruption
            const edgeFactor = Math.min(1, distFromCenterCol / 3.2);
            const rowDist = Math.min(1, Math.abs(y) / (height * 0.55));
            const localCorrupt = clamp01(
              corruptAmt * (0.45 + edgeFactor * 0.65 + rowDist * 0.25),
            );
            const baseOpacity =
              proseFadeOut *
              lineAppear *
              (0.78 - edgeFactor * 0.26 - rowDist * 0.22);

            if (localCorrupt < 0.05) {
              ctx.fillStyle = `rgba(26, 26, 24, ${Math.max(0.06, baseOpacity).toFixed(3)})`;
              ctx.fillText(entry.text, colX, y);
            } else {
              let cx = colX;
              for (let c = 0; c < entry.text.length; c++) {
                const ch = entry.text[c];
                const charW = ctx.measureText(ch).width;
                if (ch !== " ") {
                  const h = hash2(c + colIdx * 19, rowIdx, step);
                  const staticNoise = hash2(c * 3 + colIdx * 11, rowIdx * 7, 1);
                  const isCorrupted = h < localCorrupt * 0.72;
                  const glyph = isCorrupted
                    ? CORRUPT_CHARS[
                        Math.floor(hash2(c, rowIdx + colIdx, step) * 99) %
                          CORRUPT_CHARS.length
                      ]
                    : ch;
                  const alpha =
                    baseOpacity * (0.32 + staticNoise * 0.68) * (isCorrupted ? 0.75 : 1);
                  ctx.fillStyle = `rgba(26, 26, 24, ${Math.max(0.04, alpha).toFixed(3)})`;
                  ctx.fillText(glyph, cx, y);
                }
                cx += charW;
              }
            }
          });
        });

        ctx.restore();
      }

      // --- LAYER 2: ASCII LUMINANCE HALFTONE & RADIAL COLOR DITHER OF `/editorial-system.jpg` (52% -> 88%) ---
      if (halftoneIn > 0.01 && fullPhotoAlpha < 0.99 && sampled) {
        const { cols, rows, lum, r, g, b } = sampled;
        const cellW = width / cols;
        const cellH = height / rows;
        const asciiFont = Math.max(8, Math.min(13, cellH * 0.92));

        ctx.font = `600 ${asciiFont}px Georgia, 'Inter Variable', serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        const maxDist = Math.hypot(cols * 0.5, rows * 0.5);

        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            const i = row * cols + col;
            const L = lum[i];
            const normDist =
              Math.hypot(col - cols * 0.5, row - rows * 0.5) / maxDist;
            const jitter = hash2(col, row, 2) * 0.18;

            const x = col * cellW;
            const y = row * cellH;

            // Color-block dither wave expanding outward from center (72% -> 87%)
            const cellColorAmt = smoothstep(
              normDist * 0.78 + jitter - 0.16,
              normDist * 0.78 + jitter + 0.08,
              ditherReveal,
            );

            if (cellColorAmt > 0.35) {
              ctx.fillStyle = `rgba(${r[i]}, ${g[i]}, ${b[i]}, ${(cellColorAmt * halftoneIn).toFixed(3)})`;
              ctx.fillRect(x, y, cellW + 0.7, cellH + 0.7);
            } else {
              // Monochrome ASCII luminance halftone portrait of the studio monolith
              const rampIdx = Math.min(
                ASCII_RAMP.length - 1,
                Math.floor((L / 255) * (ASCII_RAMP.length - 1)),
              );
              const ch = ASCII_RAMP[rampIdx];
              if (ch !== " ") {
                const darkness = 1 - L / 255;
                const alpha = halftoneIn * (0.16 + darkness * 0.76);
                ctx.fillStyle = `rgba(22, 23, 15, ${alpha.toFixed(3)})`;
                ctx.fillText(ch, x + cellW * 0.5, y + cellH * 0.5);
              }
            }
          }
        }
        ctx.textAlign = "start";
      }

      // --- LAYER 3: FULL CRISP STUDIO PHOTO SETTLE (82% -> 100%) ---
      if (fullPhotoAlpha > 0.01 && sampled) {
        drawCoverImage(sampled.img, fullPhotoAlpha);
      }
    };

    // Load the background photo only when within 1200px of viewport
    const preloadIo = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          ensurePhotoLoaded();
          preloadIo.disconnect();
        }
      },
      { rootMargin: "1200px 0px" },
    );
    preloadIo.observe(section);

    if (reduceMq.matches) {
      drawFrame(0);
      return () => {
        preloadIo.disconnect();
        ro.disconnect();
      };
    }

    let rafId = 0;
    let running = false;

    const loop = (time: number) => {
      if (!running) return;
      drawFrame(time);
      rafId = requestAnimationFrame(loop);
    };

    // Only run the 60fps rAF loop while StandoutStage is actually on screen
    // (zero idle CPU/main-thread work while user is at Hero/Work/About).
    const io = new IntersectionObserver(
      (entries) => {
        const isVisible = entries.some((e) => e.isIntersecting);
        if (isVisible && !running) {
          ensurePhotoLoaded();
          running = true;
          rafId = requestAnimationFrame(loop);
        } else if (!isVisible && running) {
          running = false;
          cancelAnimationFrame(rafId);
        }
      },
      { rootMargin: "160px" },
    );
    io.observe(section);

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      preloadIo.disconnect();
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={wrapperRef} className="relative z-[20] bg-[#f7f4ec] lg:h-[620vh]">
      <section
        ref={sectionRef}
        data-shown={ctaShown ? "true" : "false"}
        data-dark-surface={ctaShown ? "true" : "false"}
        aria-label="Engineering Manifesto & Final Call to Action"
        className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden bg-[#f7f4ec]"
      >
        {/* Full-screen procedural zoom-out -> engraving halftone -> Olympus ceiling fresco */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Soft top warm parchment seam blend */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#f7f4ec] to-transparent transition-opacity duration-500 ${
            ctaShown ? "opacity-0" : "opacity-100"
          }`}
        />

        {/* Final DOM CTA Layer mounting cleanly over the settled Olympus fresco (85% -> 100%) */}
        <div
          className={`absolute inset-0 z-10 flex flex-col justify-between transition-opacity duration-700 ${
            ctaShown
              ? "pointer-events-auto opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          {/* Warm obsidian chiaroscuro scrim + burnished gold classical grid */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#12100e]/70">
            <svg className="h-full w-full opacity-25" xmlns="http://www.w3.org/2000/svg">
              <line x1="28%" y1="0" x2="28%" y2="100%" stroke="#c49a52" strokeWidth="1" />
              <line x1="72%" y1="0" x2="72%" y2="100%" stroke="#c49a52" strokeWidth="1" />
              <line x1="0" y1="22%" x2="100%" y2="22%" stroke="#c49a52" strokeWidth="1" />
              <line x1="0" y1="78%" x2="100%" y2="78%" stroke="#c49a52" strokeWidth="1" />
            </svg>
          </div>

          <div className="relative z-10 h-16" />

          {/* Centered rising headline & primary action */}
          <div className="relative z-10 mx-auto max-w-4xl px-6 text-center text-[#efece4]">
            <h2
              className={`display text-[clamp(2.5rem,6.4vw,5.4rem)] leading-[0.96] transition-all duration-700 ${
                ctaShown ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              }`}
            >
              Let&apos;s build what&apos;s
              <br />
              <em className="serif-classical font-medium italic text-[#c49a52]">
                next for your product.
              </em>
            </h2>

            <div
              className={`mt-9 flex flex-wrap items-center justify-center gap-3.5 transition-all delay-150 duration-700 ${
                ctaShown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
              }`}
            >
              <a
                href="mailto:rezarna4@gmail.com"
                data-cursor="link"
                onMouseEnter={() => playSfx("hover")}
                onClick={() => playSfx("click")}
                className="inline-flex items-center justify-center rounded-full bg-[#c49a52] px-7 py-3.5 text-sm font-semibold text-[#12100e] transition-colors hover:bg-[#d8b26a]"
              >
                Send a message
              </a>
              <button
                type="button"
                data-cursor="link"
                onMouseEnter={() => playSfx("hover")}
                onClick={() => {
                  playSfx("click");
                  scrollToTarget("#work");
                }}
                className="inline-flex items-center justify-center rounded-full border border-[#efece4]/35 px-6 py-3.5 text-sm font-medium text-[#efece4] transition-colors hover:border-[#c49a52] hover:bg-[#c49a52]/15"
              >
                Revisit case studies
              </button>
            </div>
          </div>

          {/* Bottom bar matching Baseline's quiet bottom-left / bottom-right footer-lead strip */}
          <div
            className={`relative z-10 flex flex-col justify-between gap-4 px-6 pb-8 text-xs text-white/70 transition-all delay-200 duration-700 sm:flex-row sm:items-end sm:px-12 ${
              ctaShown ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }`}
          >
            <p className="max-w-sm leading-relaxed">
              Available for full-stack product engineering, frontend architecture,
              and end-to-end delivery from Indonesia.
            </p>
            <p className="text-[0.68rem] uppercase tracking-[0.2em] text-white/65">
              React · Next.js · NestJS · TypeScript · PostgreSQL · Docker
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default StandoutStage;
