import { useEffect, useRef } from "react";

// Ultra-fine print-editorial film-grain overlay inspired by baseline.agency.
// Generates a single crisp 160x160 monochrome noise tile during browser idle
// time (0ms main-thread TBT impact, zero continuous rAF repaint loops).
const GrainOverlay = () => {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el) return;

    const generateTile = () => {
      const tile = document.createElement("canvas");
      const size = 160;
      tile.width = size;
      tile.height = size;
      const ctx = tile.getContext("2d");
      if (!ctx) return;

      const imageData = ctx.createImageData(size, size);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        const bright = Math.random() > 0.5;
        // Subtle warm parchment / limestone plaster grain
        data[i] = bright ? 245 : 28;
        data[i + 1] = bright ? 236 : 22;
        data[i + 2] = bright ? 218 : 16;
        data[i + 3] = Math.floor(Math.random() * 20);
      }
      ctx.putImageData(imageData, 0, 0);
      el.style.backgroundImage = `url(${tile.toDataURL("image/png")})`;
    };

    const ric = window.requestIdleCallback as
      | ((cb: IdleRequestCallback, opts?: IdleRequestOptions) => number)
      | undefined;
    const cic = window.cancelIdleCallback as ((id: number) => void) | undefined;

    if (typeof ric === "function") {
      const id = ric(generateTile, { timeout: 1200 });
      return () => cic?.(id);
    }

    const timer = globalThis.setTimeout(generateTile, 250);
    return () => globalThis.clearTimeout(timer);
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9990] bg-repeat opacity-[0.42] mix-blend-multiply"
    />
  );
};

export default GrainOverlay;
