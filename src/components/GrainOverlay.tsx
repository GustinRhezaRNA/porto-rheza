import { useEffect, useRef } from "react";

// Ultra-fine print-editorial film-grain overlay inspired by baseline.agency.
// Generates a single crisp 180x180 monochrome noise tile rendered with
// background-repeat so every grain speck stays 1:1 physical pixel fine (never stretched).
const GrainOverlay = () => {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el) return;

    const tile = document.createElement("canvas");
    const size = 180;
    tile.width = size;
    tile.height = size;
    const ctx = tile.getContext("2d");
    if (!ctx) return;

    const imageData = ctx.createImageData(size, size);
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      const v = Math.random() > 0.5 ? 255 : 0;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = Math.floor(Math.random() * 24);
    }
    ctx.putImageData(imageData, 0, 0);
    el.style.backgroundImage = `url(${tile.toDataURL("image/png")})`;

    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMq.matches) return;

    let rafId = 0;
    let lastTime = 0;
    const tick = (time: number) => {
      if (time - lastTime >= 110) {
        lastTime = time;
        const ox = Math.floor(Math.random() * size);
        const oy = Math.floor(Math.random() * size);
        el.style.backgroundPosition = `${ox}px ${oy}px`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9990] bg-repeat opacity-[0.45] mix-blend-multiply"
    />
  );
};

export default GrainOverlay;
